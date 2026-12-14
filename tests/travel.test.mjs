// Run after npm run build. Only the temporary DB and the child server are used.
import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { mkdtemp, rm } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { once } from "node:events";
import { spawn } from "node:child_process";
import { createServer } from "node:net";

test("Road geometry follows the chosen order and converts OSRM coordinates", async (t) => {
  const { getRoad, roadKey, describe } = await import("../src/lib/road.ts");
  const key = roadKey([
    { lat: 13.72, lng: 100.5 },
    { lat: 13.73, lng: 100.55 },
  ]);
  assert.equal(key, "100.50000,13.72000;100.55000,13.73000");
  const segment = { duration: 1200, distance: 5100 };
  const mock = t.mock.method(globalThis, "fetch", async () =>
    Response.json({
      code: "Ok",
      routes: [
        {
          ...segment,
          legs: [segment],
          geometry: {
            coordinates: [
              [100.5, 13.72],
              [100.55, 13.73],
            ],
          },
        },
      ],
    }),
  );
  const signal = new AbortController().signal;
  const road = await getRoad(key, signal, false);
  assert.deepEqual(road.line, [
    [13.72, 100.5],
    [13.73, 100.55],
  ]);
  assert.equal(describe(road), "5,1 km · 20 phút");
  await getRoad(key, signal, false);
  assert.equal(mock.mock.callCount(), 1);
});

test("Bangkok discovery, visitor actions and consultation receipts", async (t) => {
  const folder = await mkdtemp(join(tmpdir(), "krung-tests-"));
  const password = randomUUID();
  const socket = createServer().listen(0, "127.0.0.1");
  await once(socket, "listening");
  const port = socket.address().port;
  await new Promise((resolve) => socket.close(resolve));
  const child = spawn(
    process.execPath,
    ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", String(port)],
    {
      env: {
        ...process.env,
        ADMIN_USERNAME: "tester",
        ADMIN_PASSWORD: password,
        KRUNG_DB_PATH: join(folder, "test.db"),
      },
      windowsHide: true,
    },
  );
  t.after(async () => {
    if (child.exitCode === null) {
      const done = once(child, "exit");
      child.kill();
      await done;
    }
    await rm(folder, { recursive: true, force: true, maxRetries: 3 });
  });
  child.stderr.pipe(process.stderr);
  for await (const chunk of child.stdout) {
    if (chunk.toString().includes("Ready in")) break;
  }
  async function send(url, body, cookie = "", status = 200, method = body ? "POST" : "GET") {
    const res = await fetch("http://127.0.0.1:" + port + "/api/" + url, {
      method,
      body: JSON.stringify(body),
      headers: { "Content-Type": "application/json", cookie },
    });
    const data = await res.json();
    assert.equal(res.status, status, url + " " + (data.error ?? ""));
    return { ...data, cookie: res.headers.get("set-cookie")?.split(";")[0] };
  }
  const places = (await send("destinations")).items;
  await t.test("Search tolerates transposed letters and indexes visit stops", async () => {
    const ids = async (q) =>
      (await send("destinations?search=" + encodeURIComponent(q))).items.map((d) => d.id);
    assert.deepEqual(await ids("thongolr"), await ids("thonglor"));
    assert.ok((await ids("thonglor")).length);
    assert.deepEqual(await ids("iconsiam"), [places[0].id]);
    const bangRak = places.find((d) => d.slug === "pho-co-bang-rak-charoen-krung");
    assert.deepEqual(await ids(bangRak.name), [bangRak.id]);
    assert.deepEqual(await ids("zzzzzzz"), []);
  });
  await t.test("Page content and recoverable loading states", async () => {
    for (const [path, expected] of [
      ["/", "Điểm Đến &amp; Góc Phố"],
      ["/diem-den/" + places[0].slug, "Thông Tin Tham Quan"],
      ["/hanh-trinh", "Đang tải nội dung"],
      ["/ban-do", "Đang tải bản đồ"],
      ["/missing-krung-page", "Không tìm thấy trang"],
    ]) {
      const response = await fetch("http://127.0.0.1:" + port + path);
      assert.equal(response.status, path === "/missing-krung-page" ? 404 : 200, path);
      assert.ok((await response.text()).includes(expected), path);
    }
  });
  assert.ok(places.length >= 8 && places.every((d) => d.point));
  assert.deepEqual(
    (await send("destinations?search=pho%20co")).items,
    (await send("destinations?search=phố%20cổ")).items,
  );
  const action = "destinations/" + places[0].id + "/engage";
  await send(action, { action: "rate", score: 6 }, "", 400);
  const first = await send(action, { action: "rate", score: 2 });
  await t.test("Photo reviews require a vote and a valid image", async () => {
    const url = "http://127.0.0.1:" + port + "/api/destinations/" + places[0].id + "/reviews";
    const body = new FormData();
    body.set("comment", "Test");
    const post = (cookie) => fetch(url, { method: "POST", headers: { cookie }, body });
    assert.equal((await post("")).status, 403);
    body.set("photo", new Blob(["invalid"]), "file.jpg");
    assert.equal((await post(first.cookie)).status, 400);
    const sharp = (await import("sharp")).default;
    const png = await sharp({ create: { width: 10, height: 10, channels: 3, background: "red" } })
      .png()
      .toBuffer();
    body.set("photo", new Blob([png]), "photo.png");
    assert.equal((await post(first.cookie)).status, 200);
    const { items } = await (await fetch(url)).json();
    assert.equal(items.length, 1);
    assert.equal(items[0].mine, 0);
    const mine = await fetch(url, { headers: { cookie: first.cookie } });
    assert.equal((await mine.json()).score, 2);
    const image = await fetch(url + "?photo=" + items[0].id);
    assert.equal(image.headers.get("content-type"), "image/webp");
    body.delete("photo");
    body.set("remove", "on");
    assert.equal((await post(first.cookie)).status, 200);
    assert.equal((await fetch(url + "?photo=" + items[0].id)).status, 404);
  });
  assert.equal(first.item.reviewsCount, 1);
  assert.equal(
    (await send(action, { action: "rate", score: 4 }, first.cookie)).item.reviewsCount,
    1,
  );
  const other = await send(action, { action: "rate", score: 3 });
  assert.equal(other.item.rating, "3,5");
  await send(action, { action: "like" }, first.cookie);
  assert.equal((await send(action, { action: "like" }, first.cookie)).item.likesCount, 1);
  assert.equal((await send(action, { action: "unlike" }, first.cookie)).item.likesCount, 0);
  await send("inquiries", { visitorName: "Fixture", visitorPhone: "123" }, "", 400);
  const note = "Ngày 1\n" + places[0].name;
  const { item } = await send(
    "inquiries",
    { visitorName: "Fixture", visitorPhone: "0900000000", type: "itinerary", note },
    "",
    201,
  );
  const { cookie } = await send("auth/login", { username: "tester", password });
  assert.equal((await send("inquiries", undefined, cookie)).items[0].note, note);
  const status = "Đã phản hồi";
  await send("inquiries/" + item.id, { status }, cookie, 200, "PATCH");
  assert.deepEqual((await send("inquiries/status", { ids: [item.id] })).items, [
    { id: item.id, status },
  ]);
  const point = { lat: 13.72, lng: 100.5, label: "Test" };
  const created = await send("destinations", { ...places[0], point }, cookie, 201);
  assert.deepEqual(created.item.point, point);
  await send(
    "destinations/" + created.item.id,
    { point: { ...point, lat: 200 } },
    cookie,
    400,
    "PATCH",
  );
  assert.equal(
    (await send("destinations/" + created.item.id, { point: null }, cookie, 200, "PATCH")).item
      .point,
    null,
  );
});
