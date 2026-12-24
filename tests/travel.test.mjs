// Run after npm run build. Only the local Supabase fixture and the child server are used.
import test from "node:test";
import assert from "node:assert/strict";
import { startServer } from "./server.mjs";
import { startAuth, directorySeed } from "./auth-server.mjs";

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
  const { env, password, settingsVersion, reads } = await startAuth(t);
  const { baseUrl } = await startServer(t, env);
  async function send(url, body, cookie = "", status = 200, method = body ? "POST" : "GET") {
    const res = await fetch(baseUrl + "/api/" + url, {
      method,
      body: JSON.stringify(body),
      headers: { "Content-Type": "application/json", cookie },
    });
    const data = await res.json();
    assert.equal(res.status, status, url + " " + (data.error ?? ""));
    const cookies = res.headers.getSetCookie();
    return { ...data, cookie: cookies.map((v) => v.split(";")[0]).join("; "), cookies };
  }
  await t.test("Newsletter validates and normalizes addresses before writing", async () => {
    await send("newsletter", { email: "invalid" }, "", 400);
    assert.ok((await send("newsletter", { email: " QA@example.test " })).ok);
    await send("newsletter", { email: "unavailable@example.test" }, "", 503);
  });
  await t.test("Anonymous pages share a catalog cache across visitor cookies", async () => {
    const home = await fetch(baseUrl + "/");
    assert.equal(home.status, 200);
    const html = await home.text();
    assert.ok(!html.includes("fonts.googleapis.com"));
    assert.ok(reads.articles > 0 && reads.combos > 0 && reads.places > 0);
    const first = { ...reads };
    const listing = await fetch(baseUrl + "/combo", {
      headers: { cookie: "krung-visitor=00000000-0000-4000-8000-000000000123" },
    });
    assert.equal(listing.status, 200);
    await listing.text();
    assert.deepEqual(reads, first);
  });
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
      ["/", "Combo Châu Á Nổi Bật"],
      ["/combo", "Tất Cả Combo Châu Á Trọn Gói"],
      ["/chuyen-bay", "Giữ Chỗ Chuyến Bay Châu Á"],
      ["/dang-nhap", "Đăng Nhập"],
      ["/dang-ky", "Đăng Ký"],
      ["/diem-den/bangkok", "Combo Trọn Gói"],
      ["/diem-den/" + places[0].slug, "Thông Tin Tham Quan"],
      ["/hanh-trinh", "Đang tải nội dung"],
      ["/ban-do", "Đang tải bản đồ"],
      ["/missing-krung-page", "Không tìm thấy trang"],
    ]) {
      const response = await fetch(baseUrl + path);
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
  assert.match(first.cookie, /^krung-visitor=/);
  await t.test("Photo reviews require a vote and a valid image", async () => {
    const url = baseUrl + "/api/destinations/" + places[0].id + "/reviews";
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
  const { item, cookie: receiptCookie } = await send(
    "inquiries",
    { visitorName: "Fixture", visitorPhone: "0900000000", type: "itinerary", note },
    "",
    201,
  );
  const login = (role) => send("auth/login", { email: role + "@example.test", password });
  const { cookie, cookies, user } = await login("admin");
  await t.test("Protected pages and APIs verify the session and the database role", async () => {
    const page = (path, cookie = "") => fetch(baseUrl + path, { redirect: "manual", headers: { cookie } });
    assert.match(cookies.join(" "), /krung-auth=.*HttpOnly.*SameSite=lax/i);
    for (const path of ["/admin", "/admin/khach-hang", "/tai-khoan/ho-so"]) {
      const res = await page(path);
      assert.equal(res.status, 307);
      assert.equal(new URL(res.headers.get("location")).pathname, "/dang-nhap");
    }
    await send("inquiries", undefined, "", 401);
    await send("admin/users", undefined, "", 401);
    const customer = await login("customer");
    assert.equal(customer.user.role, "CUSTOMER");
    assert.equal((await send("auth/me", undefined, customer.cookie)).user.role, "CUSTOMER");
    const denied = await page("/admin", customer.cookie);
    assert.equal(denied.status, 307);
    assert.match(denied.headers.get("location"), /tai-khoan\?access=denied/);
    await send("inquiries", undefined, customer.cookie, 403);
    await send("admin/users", undefined, customer.cookie, 403);
    const staff = await login("staff");
    const change = { id: customer.user.id, role: "STAFF" };
    await send("inquiries", undefined, staff.cookie);
    await send("settings", {}, staff.cookie, 403, "PATCH");
    await send("admin/users", change, staff.cookie, 403, "PATCH");
    await send("admin/users", { ...change, id: user.id }, cookie, 403, "PATCH");
    const adminPage = await page("/admin", cookie);
    assert.equal(adminPage.status, 200);
    assert.match(await adminPage.text(), /Đang tải trang quản trị/);
    assert.equal((await send("admin/users", undefined, cookie)).users.length, 3);
    await send("admin/users", change, cookie, 200, "PATCH");
    await send("inquiries", undefined, customer.cookie);
    await send("admin/users", { ...change, role: "CUSTOMER" }, cookie, 200, "PATCH");
    await send("inquiries", undefined, customer.cookie, 403);
    const logout = await send("auth/logout", {}, staff.cookie);
    assert.match(logout.cookies.join(" "), /krung-auth=;/);
    await send("inquiries", undefined, staff.cookie, 401);
    const crossSite = await fetch(baseUrl + "/api/auth/logout", {
      method: "POST", headers: { cookie, origin: "https://other.example", "Content-Type": "application/json" }, body: "{}",
    });
    assert.equal(crossSite.status, 403);
  });
  await t.test("CMS drafts, publishing, edit conflicts and deletion respect roles", async () => {
    const staff = await login("staff");
    const customer = await login("customer");
    const kind = "articles";
    const value = {
      slug: "cms-integration-test", title: "Private CMS draft", excerpt: "Secret content QA",
      category: "CAM_NANG", coverImage: "https://example.test/cover.jpg", content: ["Text"],
      readMinutes: 3, tags: [], author: "Editor", published: false, featured: false,
    };
    const url = "admin/content";
    await send(url, { kind, value }, "", 401);
    await send(url, { kind, value }, customer.cookie, 403);
    await send(url, { kind, value: { ...value, coverImage: "data:,invalid" } }, staff.cookie, 400);
    const { id, version } = await send(url, { kind, value }, staff.cookie);
    assert.ok(id && version);
    await send(url, { kind: "faqs", version, value: [] }, staff.cookie, 403);
    const read = () => fetch(baseUrl + "/bai-viet/" + value.slug);
    async function assertHidden() {
      const response = await read();
      const html = await response.text();
      // Next.js can flush the loading shell with 200 before resolving notFound().
      assert.ok(response.status === 404 || (response.status === 200 && html.includes("noindex")));
      assert.match(html, /Không tìm thấy trang/);
      assert.doesNotMatch(html, /Private CMS draft|New title|Secret content QA/);
    }
    await assertHidden();
    assert.ok(!(await (await fetch(baseUrl + "/thong-tin")).text()).includes(value.title));
    const live = await send(url, { kind, id, version, published: true }, staff.cookie);
    assert.ok(live.version && live.version !== version);
    const publicPage = await read();
    assert.equal(publicPage.status, 200);
    assert.ok((await publicPage.text()).includes(value.title));
    await send(url, { kind, id, version, remove: true }, cookie, 409);
    const updated = await send(url, { kind, id, version: live.version, value: { ...value, title: "New title" } }, cookie);
    await assertHidden();
    await send(url, { kind, id, version: updated.version, remove: true }, cookie);
    await send(url, { kind, id, version: updated.version, remove: true }, cookie, 409);
    const media = new FormData();
    media.set("image", new Blob(["bad image"]), "bad.jpg");
    const upload = (cookie) => fetch(baseUrl + "/api/admin/media", { method: "POST", headers: { cookie }, body: media });
    assert.equal((await upload(customer.cookie)).status, 403);
    assert.equal((await upload(staff.cookie)).status, 400);
  });
  await t.test("Shared image library resizes uploads and protects referenced images", async () => {
    const staff = await login("staff");
    const customer = await login("customer");
    const media = "admin/media";
    await send(media, undefined, "", 401);
    await send(media, undefined, customer.cookie, 403);
    const sharp = (await import("sharp")).default;
    const bytes = await sharp({ create: { width: 2160, height: 1080, channels: 3, background: "red" } }).png().toBuffer();
    for (const name of ["in-use.png", "free.png"]) {
      const body = new FormData();
      body.set("image", new Blob([bytes], { type: "image/png" }), name);
      const res = await fetch(baseUrl + "/api/" + media, { method: "POST", headers: { cookie: staff.cookie }, body });
      assert.equal(res.status, 201);
      assert.match((await res.json()).url, /\/krung-media\/.+\.webp$/);
    }
    const { items, canDelete } = await send(media, undefined, staff.cookie);
    assert.equal(canDelete, false);
    assert.equal(items.filter(i => !i.path).length, 2);
    const free = items.find(i => i.name === "free.png");
    const used = items.find(i => i.name === "in-use.png");
    assert.deepEqual([free.width, free.height], [1920, 960]);
    assert.deepEqual(used.sources, ["Banner · Bản nháp"]);
    await send(media, { path: "../free.png" }, cookie, 400, "DELETE");
    await send(media, { path: free.path }, staff.cookie, 403, "DELETE");
    await send(media, { path: used.path }, cookie, 409, "DELETE");
    await send(media, { path: free.path }, cookie, 200, "DELETE");
    await send(media, { path: free.path }, cookie, 404, "DELETE");
  });
  await t.test("Directory validates each public list, admin role and stale updates", async () => {
    const staff = await login("staff");
    const url = "admin/content";
    for (const [kind, value] of Object.entries(directorySeed)) {
      const body = { kind, version: settingsVersion, value };
      await send(url, { ...body, value: [{}] }, cookie, 400);
      await send(url, body, staff.cookie, 403);
      const saved = await send(url, body, cookie);
      assert.equal(saved.id, kind);
      await send(url, body, cookie, 409);
      if (kind === "airports") {
        await send(url, { ...body, version: saved.version, value: {
          ...value, origins: [...value.origins, value.origins[0]],
        } }, cookie, 400);
      }
    }
  });
  await t.test("Only admins can update FAQ and contact details shown to visitors", async () => {
    const staff = await login("staff");
    const faq = { id: "demo", category: "CHUNG", question: "Test FAQ content?", answer: "New FAQ answer" };
    const data = { kind: "faqs", version: settingsVersion, value: [faq] };
    const brand = { brandName: "Krung Test", brandTagline: "Test tagline", contactEmail: "info@example.test",
      contactPhone: "0900000000", officeAddress: "Test office" };
    const contact = { kind: "brand", version: settingsVersion, value: brand };
    for (const body of [data, contact]) {
      await send("admin/content", body, staff.cookie, 403);
      await send("admin/content", body, cookie);
      await send("admin/content", body, cookie, 409);
    }
    const faqPage = await (await fetch(baseUrl + "/hoi-dap")).text();
    assert.ok(faqPage.includes(faq.question));
    const contactPage = await (await fetch(baseUrl + "/lien-he")).text();
    assert.ok(contactPage.includes("mailto:" + brand.contactEmail));
    assert.ok(contactPage.includes(brand.officeAddress));
  });
  await t.test("Registration, confirmation, profile and password recovery", async () => {
    const credentials = { email: "customer@example.test", password };
    const profile = { name: "Fixture", phone: "0900000000" };
    await send("auth/register", { ...credentials, ...profile, role: "ADMIN" }, "", 400);
    const signup = await send("auth/register", { ...credentials, ...profile });
    assert.ok(signup.message && !signup.user);
    const confirmation = await fetch(baseUrl + "/api/auth/callback?code=confirm", {
      headers: { cookie: signup.cookie }, redirect: "manual",
    });
    assert.equal(new URL(confirmation.headers.get("location")).pathname, "/tai-khoan");
    const session = await login("customer");
    await send("auth/profile", { ...profile, role: "ADMIN" }, session.cookie, 400);
    assert.equal((await send("auth/profile", profile, session.cookie)).user.name, profile.name);
    const newPassword = password + "!";
    await send("auth/password", { currentPassword: "wrong", newPassword }, session.cookie, 403);
    await send("auth/password", { currentPassword: password, newPassword }, session.cookie);
    const forgot = await send("auth/forgot", { email: credentials.email });
    await send("auth/password", { code: "recover", newPassword: password }, forgot.cookie);
    await login("customer");
  });
  assert.equal((await send("inquiries", undefined, cookie)).items[0].note, note);
  const status = "Đã phản hồi";
  await send("inquiries/" + item.id, { status }, cookie, 200, "PATCH");
  assert.deepEqual((await send("inquiries/status", { ids: [item.id] })).items, []);
  assert.deepEqual((await send("inquiries/status", { ids: [item.id] }, receiptCookie)).items, [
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
