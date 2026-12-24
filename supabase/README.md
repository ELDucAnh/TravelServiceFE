# Cơ sở dữ liệu Krung Travel

Project [krung-travel](https://supabase.com/dashboard/project/ptrtflkntsqocjdyskca/editor)
thuộc tổ chức `se347`. Migration [20261219100308](migrations/20261219100308_krung_travel_schema.sql)
tạo 18 bảng trong `public`, các hàm hỗ trợ trong `krung_private` và bucket `krung-media`.
Các migration tiếp theo bổ sung quyền quản trị, RPC nghiệp vụ và bảng thứ 19
`newsletter_subscriptions`. Supabase quản lý `auth.users` và `storage.objects`.

## Quan hệ chính

```mermaid
erDiagram
    AUTH_USERS ||--|| PROFILES : "hồ sơ"
    DESTINATIONS ||--o{ PLACES : "địa điểm"
    DESTINATIONS ||--o{ COMBOS : "combo"
    DESTINATIONS ||--o{ FLIGHTS : "chuyến bay"
    PLACES o|--o{ ARTICLES : "địa điểm liên quan"
    PLACES ||--o{ REVIEWS : "đánh giá"
    PROFILES o|--o{ REVIEWS : "viết"
    COMBOS ||--o{ COMBO_DEPARTURES : "lịch khởi hành"
    FLIGHTS ||--o{ FLIGHT_SCHEDULES : "lịch bay"
    COMBO_DEPARTURES o|--o{ BOOKINGS : "đơn combo"
    FLIGHT_SCHEDULES o|--o{ BOOKINGS : "đơn bay"
    PROFILES o|--o{ BOOKINGS : "chủ đơn"
    BOOKINGS ||--|{ BOOKING_HISTORY : "thay đổi trạng thái"
    PROFILES o|--o{ INQUIRIES : "liên hệ"
    PROFILES o|--o{ NOTIFICATIONS : "nhận"
    PROFILES o|--o{ ITINERARIES : "lưu hành trình"
    PROFILES o|--o{ FAVORITES : "yêu thích"
    PLACES o|--o{ FAVORITES : "lưu điểm"
    COMBOS o|--o{ FAVORITES : "lưu combo"
    FLIGHTS o|--o{ FAVORITES : "lưu chuyến"
```

Ba bảng nội dung độc lập gồm `banners` (trang chủ và Bangkok), `experiences` và
`site_settings` (thương hiệu, FAQ, chính sách, visa, hành lý, cảm nhận và sân bay).
Các mục đã xuất bản được đọc công khai. Không đưa thông tin riêng tư vào các mục này.

## Quy tắc lưu dữ liệu

- Giữ ID dạng chuỗi của sản phẩm và các ID số 1–8 của địa điểm Bangkok để tương thích
  với hành trình cũ. Địa điểm mới tự nhận ID từ 1000. Khi thay đổi dữ liệu mẫu, giữ
  nguyên thứ tự 8 địa điểm đầu trong `SEED_DESTINATIONS`.
- Dùng số nguyên VND. Giá, số chỗ còn lại và sức chứa thuộc từng ngày khởi hành.
  Vì dữ liệu gốc chỉ có số chỗ còn lại, lần nạp đầu lấy số đó làm sức chứa ban đầu.
  Các ngày bay và giá mẫu được giữ nguyên. Ảnh mẫu vẫn dùng URL gốc.
- Mỗi đơn tham chiếu đúng một lịch. Backend tin cậy kiểm tra giá và lịch, lưu thông tin
  sản phẩm tại thời điểm đặt vào `product_snapshot` và dùng lại cùng `request_id`
  khi gửi lại một yêu cầu. `code` là mã nội bộ. `pnr` chỉ dành cho mã do hãng cấp.
- Đơn mới ở `PENDING`. Có thể chuyển qua `CONTACTED` trước khi xác nhận.
  Khi chuyển sang `CONFIRMED`, trigger trừ chỗ cho người lớn và trẻ em trong cùng
  giao dịch. Chỉ hủy đơn đã xác nhận mới hoàn chỗ. `COMPLETED` và `CANCELLED` là
  trạng thái cuối. Lịch sử tự ghi khi tạo đơn và mỗi lần chuyển trạng thái.
- `cancel_requested_at` đánh dấu yêu cầu chờ duyệt, độc lập với trạng thái giữ chỗ.
  RPC `travel('requestCancel', ...)` kiểm tra chủ đơn và phiên bản. Nhân viên xử lý
  bằng cách chuyển sang `CANCELLED` hoặc giữ nguyên trạng thái và phản hồi lý do.
  `ticket_issued` ghi nhận việc xuất vé thủ công, yêu cầu PNR do hãng cung cấp.
  `booking_history.event` phân biệt thay đổi trạng thái, yêu cầu hủy, từ chối hủy và xuất vé.
- Đơn, liên hệ, đánh giá, yêu thích và lịch trình có thể gắn với tài khoản hoặc khách.
  RPC `travel` kiểm tra `auth.uid()` hoặc mã khách từ cookie. PostgreSQL chỉ lưu giá trị băm của mã khách.
  Schema `krung_private` lưu tùy chọn, phiên bản lịch trình và ảnh đánh giá. Thông báo gắn với tài khoản.
- RPC `save_product` ghi sản phẩm và lịch trong một giao dịch, giữ số chỗ đã bán.
  RPC `subscribe` ghi email chuẩn hóa, trả cùng kết quả khi đăng ký lại.

## Quyền truy cập

| Vai trò | Phạm vi |
| --- | --- |
| Khách chưa đăng nhập | Đọc danh mục, nội dung và đánh giá công khai. Đặt chỗ, liên hệ, lưu lịch trình, yêu thích, đánh giá và đăng ký bản tin. |
| CUSTOMER | Sửa thông tin hồ sơ của mình, lưu yêu thích và hành trình, gửi yêu cầu và đánh giá, đọc đơn, lịch sử và thông báo của mình. |
| STAFF | Quản lý danh mục, duyệt đánh giá, xem hồ sơ và xử lý đơn, liên hệ, quản lý ảnh. |
| ADMIN | Có quyền của nhân viên, sửa cấu hình website, đọc danh sách bản tin và đổi vai trò tài khoản khác. |

Trigger tạo hồ sơ `CUSTOMER` từ ID của Supabase Auth. Không lấy vai trò từ dữ liệu
do người đăng ký nhập. RPC `set_profile_role` kiểm tra ADMIN bằng `auth.uid()` và
chặn tự đổi vai trò. RPC và trigger kiểm tra dữ liệu đặt chỗ, xử lý liên hệ và tạo thông báo.

[Migration thư viện ảnh](migrations/20261219164302_media_library.sql) bổ sung
RPC `media_library()` cho STAFF và ADMIN, tổng hợp metadata tệp và các trường ảnh
đã lưu qua `krung_private.media_sources()`. Khi thêm trường ảnh mới, cập nhật hàm
này để thư viện nhận biết nơi sử dụng và bảo vệ tệp khi xóa.

Bucket `krung-media` cho phép đọc công khai theo URL. STAFF và ADMIN có thể thêm
ảnh vào thư mục của mình. Chỉ ADMIN được xóa ảnh chưa sử dụng. Chính sách DELETE
kiểm tra lại qua `krung_private.media_unused()` khi gọi Storage.
Chỉ lưu ảnh JPEG, PNG, WebP, AVIF tối đa 5 MiB. Không tải giấy tờ cá nhân lên bucket này.

## Quản trị viên đầu tiên

Chủ dự án đối chiếu email đã xác nhận trong Authentication → Users, sao chép UID
của người quản trị đã chọn, thay `UID_DA_XAC_MINH` rồi chạy trong SQL Editor.
Câu lệnh trả về một dòng nếu cấp quyền thành công.

```sql
update public.profiles p
set role = 'ADMIN'
from auth.users u
where p.id = u.id and u.id = 'UID_DA_XAC_MINH'::uuid
  and u.email_confirmed_at is not null
  and not exists (select 1 from public.profiles where role = 'ADMIN')
returning p.id, p.role;
```

Tải lại trang và mở `/admin/khach-hang` để quản lý quyền các tài khoản tiếp theo.

## Tái tạo trên một project Supabase trống

1. Áp dụng migration theo thứ tự trong thư mục `migrations`. Bản trên `krung-travel`
   đã có trong lịch sử migration, không cần chạy lại.
2. Từ thư mục gốc, chạy `npm run db:seed:generate`. Chương trình chỉ đọc dữ liệu
   công khai trong `src/data` và tạo `supabase/seed.sql`, tệp này được Git bỏ qua.
3. Chạy nội dung tệp đó trong SQL Editor của project đích. Seed dùng
   `ON CONFLICT DO NOTHING` để giữ các hàng đã tồn tại. Seed không sao chép SQLite,
   tài khoản cũ, yêu cầu liên hệ hoặc khóa phiên.
4. Kiểm tra 8 điểm đến, 8 địa điểm, 11 combo với 22 lịch, 14 chuyến với 55 lịch,
   9 bài viết, 6 banner, 4 trải nghiệm và 7 nhóm cấu hình.
5. Chạy riêng [check.sql](check.sql), [check-business.sql](check-business.sql), [check-workflow.sql](check-workflow.sql) và [check-media.sql](check-media.sql) trong SQL Editor với dữ liệu mẫu. Kiểm thử dùng
   các tài khoản tạm, mô phỏng vai trò PostgreSQL và kết thúc bằng `ROLLBACK`.
   Đây là kiểm thử chính sách và trigger, chưa kiểm thử gửi email hay đăng nhập OAuth.
6. Điền `.env.local`, chạy `npm run build` rồi `npm run test:supabase`.
   Khi schema thay đổi, sinh lại [kiểu TypeScript](../src/types/database.ts) từ schema `public`.
