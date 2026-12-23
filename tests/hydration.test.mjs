import test from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { startAuth } from "./auth-server.mjs";
import { startServer } from "./server.mjs";

test("CMS renders after hydration and allows navigation from login to the editor", async (t) => {
  const now = new Date().toISOString();
  const order = {
    full_name: "QA",
    phone: "0900000000",
    created_at: now,
    estimated_total: 1200000,
  };
  const { env, password } = await startAuth(t, {
    bookings: [
      {
        ...order,
        id: "a",
        code: "QA-1",
        status: "CONFIRMED",
        combo_departure_id: "schedule-1",
        product_snapshot: {
          comboId: "c1",
          comboTitle: "Combo QA",
          departureDate: "2027-10-01",
        },
      },
      {
        ...order,
        id: "b",
        code: "QA-2",
        status: "CANCELLED",
        flight_schedule_id: "schedule-2",
        product_snapshot: {
          flightId: "f1",
          routeLabel: "QA flight",
          departDate: "2027-11-01",
        },
      },
    ],
  });
  const { baseUrl } = await startServer(t, env);
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const page = await browser.newPage({ baseURL: baseUrl });
  page.setDefaultTimeout(10000);
  await page.route("**/*", (route) =>
    route
      .request()
      .url()
      .startsWith(baseUrl + "/")
      ? route.continue()
      : route.abort(),
  );
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));

  // A successful HTML response alone misses crashes when React takes over.
  await page.goto("/dang-nhap");
  await page.getByRole("button", { name: "Quên mật khẩu?" }).click();
  await page.getByRole("button", { name: "Quay lại đăng nhập" }).click();
  await page.locator("#login-email").fill("admin@example.test");
  await page.locator('input[type="password"]').fill(password);
  await page.locator('form button[type="submit"]').click();
  await page.waitForURL(baseUrl + "/admin");
  const dashboard = page.locator(".kt-dashboard");
  await dashboard.waitFor();
  const metrics = dashboard.locator(".db-metric strong");
  const values = await metrics.allTextContents();
  assert.deepEqual([values[0], values[2], values[3]], ["2", "50%", "50%"]);
  assert.equal(values[1].replace(/\D/g, ""), "1200000");
  assert.equal(await dashboard.locator(".db-plot button").count(), 7);
  await dashboard
    .getByRole("button", { name: /1 combo, 1 chuyến bay/ })
    .focus();
  await dashboard
    .locator(".db-detail")
    .filter({ hasText: "1 combo · 1 chuyến bay" })
    .waitFor();
  await dashboard.getByRole("button", { name: "Ngày", exact: true }).click();
  assert.equal(await dashboard.locator(".db-plot button").count(), 24);
  await dashboard.getByRole("button", { name: "Kỳ trước" }).click();
  await dashboard
    .getByText("Chưa có đơn trong kỳ này.", { exact: true })
    .waitFor();
  assert.equal(await metrics.first().textContent(), "0");
  await dashboard.getByRole("button", { name: "Tháng", exact: true }).click();
  assert.equal(await metrics.first().textContent(), "2");
  await dashboard.getByRole("button", { name: "Chuyến bay (1)" }).click();
  await dashboard.getByText("QA-2", { exact: true }).waitFor();
  await page.setViewportSize({ width: 390, height: 844 });
  assert.ok(
    await dashboard.evaluate(
      (el) => el.getBoundingClientRect().right <= innerWidth,
    ),
  );
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.locator('aside a[href="/admin/thong-tin"]').click();
  await page.getByRole("button", { name: /Viết Cẩm Nang Mới/i }).click();
  await page.getByRole("dialog").waitFor();
  const choose = "Chọn từ thư viện";
  const tiles = page.locator("dialog.media-dialog .media-tile");
  await page.getByRole("button", { name: choose }).first().click();
  await tiles.first().click();
  assert.equal(await page.getByLabel("Đường dẫn ảnh").first().inputValue(), "https://example.test/one.jpg");

  await page.goto("/admin/combo/moi");
  const gallery = page.locator(".media-field").nth(1);
  await gallery.getByRole("button", { name: choose }).click();
  await tiles.first().click();
  await tiles.nth(1).click();
  await page.getByRole("button", { name: "Thêm vào album" }).click();
  await gallery.getByLabel("Dời ảnh 1 sang phải").click();
  await gallery.getByText("Làm bìa").first().click();
  assert.equal(await page.getByLabel("Đường dẫn ảnh").first().inputValue(), "https://example.test/two.jpg");
  await gallery.getByLabel("Gỡ ảnh 1").click();
  assert.equal(await gallery.locator(".media-album > div").count(), 1);

  const sharp = (await import("sharp")).default;
  const buffer = await sharp({
    create: { width: 20, height: 10, channels: 3, background: "blue" },
  }).png().toBuffer();
  const mimeType = "image/png";
  await gallery.locator('input[type="file"]').setInputFiles([
    { name: "thanh-pho.png", mimeType, buffer },
    { name: "invalid.png", mimeType, buffer: Buffer.from("invalid") },
    { name: "bien.png", mimeType, buffer },
  ]);
  await gallery.getByText("Đã tải 2 ảnh.").waitFor();
  assert.match(await gallery.getByRole("alert").innerText(), /invalid.png/);
  assert.equal(await gallery.locator(".media-album > div").count(), 3);

  await page.goto("/admin/thu-vien-anh");
  await page.getByRole("button", { name: "Chưa dùng 2" }).click();
  await page.getByLabel("Tìm ảnh").fill("bien");
  await page.locator(".media-tile").filter({ hasText: "bien.png" }).click();
  page.once("dialog", dialog => dialog.accept());
  await page.getByRole("button", { name: "Xóa khỏi kho" }).click();
  await page.getByRole("button", { name: "Chưa dùng 1" }).waitFor();
  await page.goto("/admin/danh-muc");
  const panel = page.locator(".cms-panel");
  await panel.getByRole("button", { name: "Cảm nhận" }).click();
  await panel.getByRole("button", { name: "Thêm mới" }).click();
  await panel.getByLabel("Tên khách").fill("Khách kiểm thử");
  await panel.getByLabel("Chuyến đi").fill("Tokyo");
  await panel.locator("textarea").fill("Trải nghiệm QA mới");
  await panel.getByLabel("Đường dẫn ảnh").fill("https://example.test/one.jpg");
  await panel.getByRole("button", { name: "Lưu thay đổi" }).click();
  await panel.getByText("Khách kiểm thử").waitFor();
  await page.goto("/");
  await page.getByText("Trải nghiệm QA mới", { exact: false }).first().waitFor();
  assert.deepEqual(errors, []);
});

test("Guest requests both products, staff reviews cancellation and records a carrier PNR", async (t) => {
  const { SEED_FLIGHTS } = await import("../src/data/flightsData.ts");
  const { SEED_COMBOS } = await import("../src/data/asiaCombos.ts");
  const snake = (row) =>
    Object.fromEntries(
      Object.entries(row).map(([k, v]) => [
        k.replace(/[A-Z]/g, (x) => "_" + x.toLowerCase()),
        v,
      ]),
    );
  const bookings = [];
  const date = "2099-06-01";
  const { env, password } = await startAuth(t, {
    bookings,
    flights: [
      {
        ...snake(SEED_FLIGHTS[0]),
        published: true,
        flight_schedules: [
          {
            id: "flight",
            depart_date: date,
            seats_left: 4,
            capacity: 4,
            economy: 2000000,
            premium_economy: 3000000,
            business: 5000000,
            published: true,
          },
        ],
      },
    ],
    combos: [
      {
        ...snake(SEED_COMBOS[0]),
        published: true,
        combo_departures: [
          {
            id: "combo",
            start_date: date,
            seats_left: 20,
            capacity: 20,
            price_adult: 3000000,
            price_child: 1000000,
            published: true,
          },
        ],
      },
    ],
  });
  const { baseUrl } = await startServer(t, env);
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const open = async () => {
    const page = await browser.newPage({ baseURL: baseUrl });
    page.setDefaultTimeout(8000);
    await page.route("**/*", (r) =>
      r
        .request()
        .url()
        .startsWith(baseUrl + "/")
        ? r.continue()
        : r.abort(),
    );
    page.on("dialog", (dialog) => dialog.accept());
    return page;
  };
  const guest = await open();
  guest.on("pageerror", (e) => console.log(e.message.slice(0, 100)));
  async function submit(prefix) {
    const modal = guest.getByRole("dialog");
    await modal
      .locator(prefix === "fl" ? "#fl-name" : "#reg-fullname")
      .fill("Guest QA");
    await modal.locator("#" + prefix + "-phone").fill("0900000000");
    await modal.locator("#" + prefix + "-email").fill("qa@example.test");
    await modal.locator("button[type=submit]").click();
    await modal.locator("input[type=checkbox]").check();
    const res = guest.waitForResponse(
      (r) => r.request().method() === "POST" && r.url().endsWith("/api/travel"),
    );
    await modal.locator("button[type=submit]").click();
    assert.equal((await res).status(), 201);
    await modal.getByRole("link", { name: /Xem/ }).click();
    await guest.getByText("Lịch sử đơn", { exact: true }).waitFor();
  }
  await Promise.all([
    guest.waitForResponse((r) => r.url().endsWith("/api/travel")),
    guest.goto("/chuyen-bay"),
  ]);
  await guest.locator(".flight-card:visible").first().waitFor();
  await guest.locator("#fl-search-depart:visible").first().fill("2099-06-02");
  await guest
    .getByText("Không tìm thấy chuyến bay khớp bộ lọc")
    .first()
    .waitFor();
  await guest.locator("#fl-search-depart:visible").first().fill(date);
  await guest.locator(".flight-card:visible .btn-primary").first().click();
  await submit("fl");
  assert.equal(bookings[0].estimated_total, 4000000);
  await Promise.all([
    guest.waitForResponse((r) => r.url().endsWith("/api/travel")),
    guest.goto("/combo"),
  ]);
  await guest
    .getByRole("link", { name: /Xem chi tiết/ })
    .first()
    .click();
  await guest.locator(".book-now-btn:visible").first().click();
  await submit("reg");
  await guest.getByRole("button", { name: "Yêu cầu hủy đơn" }).click();
  await guest.getByText(/Đang chờ duyệt hủy/).waitFor();
  const staff = await open();
  await staff.goto("/dang-nhap");
  await staff.locator("#login-email").fill("admin@example.test");
  await staff.locator("input[type=password]").fill(password);
  await staff.locator("form button[type=submit]").click();
  await staff.waitForURL(baseUrl + "/admin");
  await staff.goto("/admin/dang-ky/KT-2");
  await staff.locator("#reg-status").selectOption("HUY");
  await staff.getByRole("button", { name: "Lưu cập nhật" }).click();
  await staff.getByText("Đơn đã kết thúc.").waitFor();
  assert.equal(bookings[1].status, "CANCELLED");
  await staff.goto("/admin/don-chuyen-bay");
  await staff.getByRole("button", { name: "Cập nhật" }).click();
  await staff.locator("#reg-status").selectOption("DA_XUAT_VE");
  await staff.getByPlaceholder("Ví dụ 7XK9LM").fill("qa1234");
  await staff.getByRole("button", { name: "Lưu cập nhật" }).click();
  await staff.getByRole("dialog").waitFor({ state: "hidden" });
  assert.equal(bookings[0].pnr, "QA1234");
  assert.equal(bookings[0].ticket_issued, true);
  await guest.goto("/tai-khoan/chuyen-bay");
  await guest.getByText(/QA1234/).waitFor();
});

test("Only the active hero loads at full size and a slow switch keeps the old slide", async (t) => {
  const banners = [1, 2, 3].map(id => ({
    id,
    section: "home",
    published: true,
    title_lines: ["Banner " + id],
    caption_title: "Banner " + id,
    title_variant: "1",
    photo_url: "https://images.higgs.ai/banner-" + id + "?w=2400&q=85",
  }));
  const { env } = await startAuth(t, { banners });
  const { baseUrl } = await startServer(t, env);
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const page = await browser.newPage({
    baseURL: baseUrl,
    viewport: { width: 1280, height: 800 },
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(8000);
  const sharp = (await import("sharp")).default;
  const body = await sharp({
    create: { width: 200, height: 100, channels: 3, background: "blue" },
  }).png().toBuffer();
  const full = [];
  const gate = Promise.withResolvers();
  await page.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (url.origin === baseUrl) return route.continue();
    if (url.hostname !== "images.higgs.ai") return route.abort();
    if (url.pathname.startsWith("/banner-") && Number(url.searchParams.get("w")) > 192) {
      full.push([url.pathname, url.searchParams.get("w")]);
      if (url.pathname === "/banner-3") await gate.promise;
    }
    return route.fulfill({ contentType: "image/png", body });
  });
  await page.goto("/");
  const active = page.locator('.slide.is-active img[data-photo="ready"]');
  await active.waitFor();
  assert.equal(await active.getAttribute("fetchpriority"), "high");
  assert.deepEqual(full, [["/banner-1", "1280"]]);
  try {
    await page.getByRole("button", { name: "Banner 3" }).click();
    await page.locator('.slide-photo img[src*="banner-3"]').waitFor({ state: "attached" });
    assert.match(await active.getAttribute("src"), /banner-1/);
  } finally {
    gate.resolve();
  }
  await page.locator('.slide.is-active img[src*="banner-3"][data-photo="ready"]').waitFor();
  assert.deepEqual(full, [["/banner-1", "1280"], ["/banner-3", "1280"]]);
});
