# TravelServiceFE · Krung Travel

Đồ án SE347 dùng Next.js 15, React 19 và TypeScript. Dùng Node.js 22.18 trở lên
để chạy kiểm thử trực tiếp từ tệp TypeScript. Đã kiểm tra với Node.js 24.

## Chạy trên máy cá nhân

1. Chạy `npm ci` tại thư mục chứa `package.json`.
2. Nếu chưa có `.env.local`, sao chép `.env.example` thành `.env.local`.
3. Vào **Connect** trong Supabase Dashboard để lấy URL và publishable key.
   Với project trống, [chạy migration và nạp dữ liệu mẫu](supabase/README.md#tái-tạo-trên-một-project-supabase-trống).
4. Chạy `npm run dev` rồi mở [localhost:3000](http://localhost:3000).

| Biến | Giá trị |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL dạng `https://<project-ref>.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Publishable key bắt đầu bằng `sb_publishable_` |
| `APP_URL` | Origin của web, ví dụ `http://localhost:3000`. Dùng URL HTTPS thật khi triển khai. |
| `NEXT_PUBLIC_GOOGLE_AUTH` | Mặc định `false`. Chỉ bật sau khi đã cấu hình Google trên Supabase Auth. |

Các biến `NEXT_PUBLIC_*` xuất hiện trong mã gửi cho trình duyệt.
Không dùng khóa secret, `service_role` hay mật khẩu database ở đây.
Git bỏ qua `.env.local`. Khi đổi cấu hình, khởi động lại dev server
hoặc chạy lại `npm run build` trước khi dùng bản production.

## Đăng nhập và phân quyền

1. Trong Supabase → Authentication → URL Configuration, đặt Site URL trùng với
   `APP_URL`. Thêm `http://localhost:3000/api/auth/callback` và
   `http://localhost:3000/dat-lai-mat-khau` vào [Redirect URLs](https://supabase.com/docs/guides/auth/redirect-urls).
   Khi triển khai, thêm hai đường dẫn tương ứng trên tên miền HTTPS.
2. Mở [đăng ký](http://localhost:3000/dang-ky), xác nhận email trên cùng trình duyệt
   rồi [đăng nhập](http://localhost:3000/dang-nhap). Nếu dùng [SMTP mặc định](https://supabase.com/docs/guides/auth/auth-smtp),
   dùng email của thành viên dự án để thử. Cần SMTP riêng để gửi cho người ngoài nhóm.
3. Mọi tài khoản mới có vai trò `CUSTOMER`. Chủ dự án [cấp ADMIN đầu tiên](supabase/README.md#quản-trị-viên-đầu-tiên)
   sau khi kiểm tra UID đã xác nhận. Từ đó quản trị viên đổi quyền cho người khác
   ở [Khách hàng](http://localhost:3000/admin/khach-hang). Nhân viên xem được hồ sơ
   và xử lý nghiệp vụ, không thể đổi quyền hoặc sửa cấu hình website.

Next.js lưu phiên bằng cookie HttpOnly, xác nhận người dùng qua Supabase Auth và đọc
`profiles.role` trên máy chủ. Quyền của tài khoản lấy từ Supabase.

## Dashboard thống kê

STAFF và ADMIN mở `/admin` để xem đơn combo và chuyến bay theo ngày tạo, tính theo giờ Việt Nam.
Tuần bắt đầu từ thứ Hai. Dùng mũi tên để xem kỳ trước hoặc quay lại kỳ hiện tại.

- Tỷ lệ xác nhận và hủy tính trên tổng số đơn tạo trong kỳ, theo trạng thái hiện tại.
  Giá trị xác nhận cộng giá ước tính lúc đặt của các đơn đã xác nhận hoặc hoàn thành.
  Hệ thống chưa ghi nhận tiền thực thu.
- Bảng xếp hạng combo tính cả đơn đã hủy. Lượt lưu địa điểm và danh sách chờ tiếp nhận
  phản ánh tình trạng hiện tại, độc lập với kỳ thống kê.
- Nút **Làm mới số liệu** tải lại đơn, liên hệ và lượt lưu. Dashboard dùng dữ liệu từ API
  quản trị và danh mục công khai, không cần thêm bảng hay chạy migration.

## CMS quản lý nội dung

| Màn hình | Thao tác | Ai được sửa |
| --- | --- | --- |
| `/admin/thong-tin` | Viết, sửa, ẩn, xuất bản và xóa bài. Xem bài công khai ở `/bai-viet/[slug]` và `/thong-tin` | STAFF, ADMIN |
| `/admin/diem-den` | Nội dung điểm đến châu Á, ảnh bìa, trạng thái và đánh dấu nổi bật | STAFF, ADMIN |
| `/admin/thu-vien-anh` | Tải nhiều ảnh, tìm và chọn lại ảnh, tra cứu nơi sử dụng | STAFF, ADMIN. Chỉ ADMIN được xóa tệp chưa dùng |
| `/admin/banner` | Ảnh trang chủ, thứ tự, tiêu đề, chú thích, vị trí ảnh, ẩn và hiện | STAFF, ADMIN |
| `/admin/combo`, `/admin/chuyen-bay` | Quản lý sản phẩm, lịch, giá, sức chứa và trạng thái xuất bản | STAFF, ADMIN |
| `/admin/dang-ky`, `/admin/don-chuyen-bay`, `/admin/lien-he` | Xử lý đơn và phản hồi khách | STAFF, ADMIN |
| `/admin/cau-hinh` | Thông tin liên hệ, chân trang, danh sách và thứ tự FAQ | ADMIN |
| `/admin/danh-muc` | Hành lý, visa, chính sách, cảm nhận khách hàng và sân bay đi/đến | ADMIN |

Trong **Danh mục nội dung**, chọn một nhóm để tìm, thêm hoặc sửa mục. Dùng mũi tên
để đổi thứ tự khi ô tìm kiếm trống. Thay đổi được lưu vào `site_settings` theo phiên
bản của từng nhóm. Hai danh sách sân bay dùng chung một phiên bản. Thay đổi ở đây
chỉ cập nhật lựa chọn tìm kiếm, không sửa lịch bay hay các đơn đã đặt.

Nội dung đọc từ Supabase theo phiên. Khi ghi qua `/api/admin/content`, API kiểm tra quyền,
dữ liệu và mốc cập nhật gần nhất. Nếu gặp HTTP 409 do có người vừa sửa, sao chép
phần đang soạn rồi tải lại trước khi lưu. RLS vẫn áp dụng trên database.

### Thư viện ảnh

- Chọn **Tải ảnh lên** trong thư viện hoặc form combo, banner, bài viết và điểm đến.
  Mỗi ảnh JPEG, PNG, WebP hoặc AVIF tối đa 5 MiB và 40 megapixel. API tự xoay,
  thu nhỏ cạnh dài về tối đa 1920 px và lưu WebP trong bucket công khai `krung-media`.
  Chỉ tải ảnh được phép công khai, kể cả khi đang soạn bản nháp.
- Chọn **Chọn từ thư viện** để dùng lại ảnh. Album combo hỗ trợ chọn nhiều ảnh,
  đổi thứ tự và đặt ảnh bìa. Ảnh liên kết giữ URL gốc và chỉ hiện khi còn được
  dùng trong nội dung đã lưu. Hệ thống không sao chép chúng sang Storage.
- Hủy form, xóa bài hoặc gỡ khỏi album vẫn giữ tệp đã tải lên. Trong **Chưa dùng**,
  ADMIN có thể xem chi tiết và xác nhận **Xóa khỏi kho**. Thư viện kiểm tra các
  trường ảnh đã lưu, kể cả bản nháp. Ảnh trong form chưa lưu hoặc dùng ở website
  khác không được tính.

## Dữ liệu nghiệp vụ

Supabase PostgreSQL lưu danh mục, lịch khởi hành, đơn, liên hệ, thông báo, đánh giá,
yêu thích, tìm kiếm gần đây, lịch trình và đăng ký nhận ưu đãi. Ứng dụng không cần
SQLite hoặc localStorage. Tệp dữ liệu cũ và dữ liệu riêng đã có trong trình duyệt
không được tự động nhập, sửa hoặc xóa.

- Khi đã đăng nhập, dữ liệu cá nhân gắn với tài khoản Supabase Auth.
- Khi chưa đăng nhập, cookie HttpOnly `krung-visitor` nhận diện khách trong tối đa
  một năm. Xóa cookie sẽ mất quyền xem lại dữ liệu khách. Dữ liệu này tách riêng
  với dữ liệu của tài khoản sau khi đăng nhập.
- `/api/travel` xử lý nghiệp vụ của khách. `/api/admin/travel` yêu cầu quyền quản lý.
  Giá được tính lại từ lịch trong database. Chỗ chỉ bị trừ khi xác nhận đơn.
- `/api/newsletter` lưu email duy nhất trong `newsletter_subscriptions`. ADMIN có
  quyền đọc danh sách. Việc gửi bản tin chưa được tích hợp.

## Quy trình đặt chỗ

1. Khách chọn lịch, số khách và dịch vụ. Chuyến bay đi từ Việt Nam dùng giờ Việt Nam.
   Ngày về là ngày dự kiến để nhân viên xác nhận, chưa có kho ghế riêng cho chiều về.
2. Sau khi gửi, khách nhận mã đơn nội bộ. Đơn chưa trừ chỗ. Xem lịch sử và gửi yêu cầu hủy
   ở `/tai-khoan/dang-ky` hoặc `/tai-khoan/chuyen-bay`, dùng đúng tài khoản hoặc phiên khách ban đầu.
3. STAFF và ADMIN vào `/admin/dang-ky` hoặc `/admin/don-chuyen-bay` để xử lý.
   Xác nhận đơn trừ chỗ người lớn và trẻ em. Với chuyến bay, nhân viên nhập PNR do hãng cấp
   khi ghi nhận đã xuất vé. Website chưa kết nối với hãng để phát hành vé.
4. Mở bộ lọc **Chờ duyệt hủy**. Duyệt hủy sẽ hoàn ghế đã trừ. Khi từ chối phải nhập lý do.
   Đơn đã hoàn thành hoặc đã hủy không thể thay đổi trạng thái.
5. Nếu đơn thay đổi trong lúc chỉnh sửa, tải lại để xem phiên bản mới trước khi tiếp tục.

## Hiệu năng trang công khai

- Trình duyệt chọn ảnh theo kích thước và mật độ điểm ảnh. URL từ Higgs và Unsplash
  dùng bộ đổi kích thước của nguồn. Next.js tối ưu WebP trong bucket `krung-media`
  của project đã cấu hình. Ảnh từ nguồn khác giữ URL gốc.
- Trang chủ ưu tiên banner đầu, chuẩn bị trước một ảnh kế tiếp khi đang hiển thị.
  Fontsource cung cấp phông chữ trong bản build. Mã form đặt chỗ tải khi khách mở form.
- Khách chưa đăng nhập dùng chung cache danh mục trên server với chu kỳ làm mới 60 giây.
  Ghi dữ liệu qua CMS, đặt chỗ và đánh giá sẽ làm mới cache liên quan. Khi sửa trực tiếp
  trong Supabase, lần truy cập đầu sau thời hạn có thể vẫn nhận dữ liệu cũ trong lúc cập nhật.
  Bản nháp, phiên, đơn hàng và dữ liệu cá nhân không dùng chung cache.
- Đo sau `npm run build` bằng `npm run measure:home`. Mỗi lượt dùng trình duyệt mới
  ở 390 và 1366 px trên cùng server. Ghi nhận TTFB, LCP và dung lượng tải xong sau
  DOMContentLoaded 5,5 giây. Lặp lại vài lần khi so sánh vì mạng và cache CDN có thể thay đổi.

## Kiểm tra

| Lệnh | Phạm vi |
| --- | --- |
| `npm run lint` | ESLint cho `src`, `tests` và chương trình tạo dữ liệu mẫu |
| `npm run typecheck` | TypeScript ở chế độ strict |
| `npm run check` | Lint, build production và kiểm thử cục bộ |
| `npm run test:browser` | Sau khi build, kiểm tra dashboard, đăng nhập, trình soạn thảo, đặt chỗ, duyệt hủy và ghi nhận PNR bằng Chromium với dữ liệu tạm. Cài trình duyệt lần đầu bằng `npx playwright install chromium --only-shell`. |
| `npm test` | Chạy lại kiểm thử sau khi build, dùng máy chủ mô phỏng Auth, PostgREST và RPC |
| `npm run measure:home` | Đo trang chủ production trên máy bằng Chromium và dữ liệu công khai từ Supabase |
| `npm run test:supabase` | Sau khi build, kiểm tra PostgreSQL, Storage và cấu hình Auth bằng khóa công khai, không gửi thư |
| `npm run db:seed:generate` | Tạo `supabase/seed.sql` trên máy, không tự ghi dữ liệu lên cloud |

Khi ứng dụng đang chạy, có thể kiểm tra trực tiếp hai endpoint.

- [`/api/health`](http://localhost:3000/api/health) dùng chung kiểm tra Supabase bên dưới.
- [`/api/health/supabase`](http://localhost:3000/api/health/supabase) kiểm tra bảng
  `destinations` và Storage bằng khóa công khai. HTTP 200 khi cả hai truy vấn thành công.
  Khi nhận HTTP 503, kiểm tra hai cờ `database`, `storage`, cấu hình và trạng thái project.

## Phạm vi tích hợp

- [Thiết kế database, ERD và cách tái tạo dữ liệu](supabase/README.md).
  Các client dùng kiểu sinh từ schema thật trong `src/types/database.ts`.
- `src/lib/supabase/client.ts` tạo client cho trình duyệt.
- `src/lib/supabase/server.ts` tạo client riêng cho từng request.
  Route Handler cập nhật phiên cần truyền đối tượng `Headers` và trả các header đó cùng phản hồi.
- `src/data` chứa nguồn seed và tài nguyên hiển thị. Sửa seed không thay đổi dữ liệu đã nạp.
- Chạy [check-business.sql](supabase/check-business.sql) trong SQL Editor để thử quyền
  khách, lịch trình, đặt chỗ, sửa sản phẩm và bản tin. Các bản ghi thử được rollback.
