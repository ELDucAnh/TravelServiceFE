import {
  AirlineBaggageRule,
  ContactInquiry,
  FaqItem,
  InfoArticle,
  PolicyItem,
  VisaRequirement,
} from "@/types/info";

export const AIRLINE_BAGGAGE_RULES: AirlineBaggageRule[] = [
  {
    id: "bag-vn",
    airline: "Vietnam Airlines",
    airlineCode: "VN",
    color: "#0c4a6e",
    carryOn: "12kg (1 kiện tối đa 10kg + 1 phụ kiện 2kg)",
    checkedEconomy: "23kg (Đông Nam Á) · 2 x 23kg (Nhật Bản)",
    checkedBusiness: "32kg (Đông Nam Á) · 2 x 32kg (Đông Bắc Á)",
    checkInOnline: "Mở trước 24 tiếng – đóng trước 1 tiếng",
    counterCloseBefore: "Đóng quầy 50 phút trước giờ bay quốc tế",
    specialNotes: "Miễn phí xe đẩy trẻ em gấp gọn & hỗ trợ suất ăn đặc biệt đặt trước 24h.",
  },
  {
    id: "bag-nh",
    airline: "ANA (All Nippon Airways)",
    airlineCode: "NH",
    color: "#1d4ed8",
    carryOn: "10kg (kích thước tổng 3 chiều ≤ 115cm)",
    checkedEconomy: "2 kiện x 23kg (tổng 46kg)",
    checkedBusiness: "2 kiện x 32kg (tổng 64kg)",
    checkInOnline: "Mở trước 24 tiếng qua website / ứng dụng ANA",
    counterCloseBefore: "Đóng quầy 60 phút trước giờ khởi hành",
    specialNotes: "Chấp nhận gộp hành lý theo từng kiện tối đa 23kg/kiện, không vượt quá 158cm.",
  },
  {
    id: "bag-jl",
    airline: "Japan Airlines",
    airlineCode: "JL",
    color: "#991b1b",
    carryOn: "10kg (1 túi xách tay + 1 túi cá nhân)",
    checkedEconomy: "2 kiện x 23kg (tổng 46kg)",
    checkedBusiness: "3 kiện x 32kg",
    checkInOnline: "Mở trước 24 tiếng – đóng trước 60 phút",
    counterCloseBefore: "Đóng quầy 60 phút trước giờ bay",
    specialNotes: "Tổng kích thước mỗi kiện ký gửi cho phép lên đến 203cm — rộng nhất tuyến Nhật.",
  },
  {
    id: "bag-ke",
    airline: "Korean Air",
    airlineCode: "KE",
    color: "#0284c7",
    carryOn: "10kg (Phổ thông) · 18kg (Thương gia)",
    checkedEconomy: "1 kiện x 23kg",
    checkedBusiness: "2 kiện x 32kg",
    checkInOnline: "Mở trước 48 tiếng – đóng trước 60 phút",
    counterCloseBefore: "Đóng quầy 50 phút (Incheon T2: 60 phút)",
    specialNotes: "Đáp và khởi hành tại Nhà ga T2 sân bay Incheon, có quầy Self Bag Drop tự động.",
  },
  {
    id: "bag-sq",
    airline: "Singapore Airlines",
    airlineCode: "SQ",
    color: "#b45309",
    carryOn: "7kg (Phổ thông) · 2 x 7kg (Thương gia)",
    checkedEconomy: "25kg (Economy Lite) · 30kg (Standard/Flexi)",
    checkedBusiness: "40kg",
    checkInOnline: "Mở trước 48 tiếng – đóng trước 90 phút",
    counterCloseBefore: "Đóng quầy 40–50 phút trước giờ cất cánh",
    specialNotes: "Cho phép ký gửi sớm trước 24h tại khu Jewel Changi (Early Check-in Lounge).",
  },
  {
    id: "bag-tg",
    airline: "Thai Airways",
    airlineCode: "TG",
    color: "#581c87",
    carryOn: "7kg (tối đa 56 x 45 x 25cm)",
    checkedEconomy: "20kg – 30kg tùy hạng vé đặt chỗ",
    checkedBusiness: "40kg",
    checkInOnline: "Mở trước 24 tiếng – đóng trước 60 phút",
    counterCloseBefore: "Đóng quầy 50 phút trước giờ bay",
    specialNotes: "Tặng hành lý miễn cước thêm cho thiết bị thể thao / golf theo chương trình đoàn.",
  },
  {
    id: "bag-br",
    airline: "EVA Air",
    airlineCode: "BR",
    color: "#15803d",
    carryOn: "7kg (Phổ thông) · 2 x 7kg (Royal Laurel)",
    checkedEconomy: "2 kiện x 23kg (Basic/Standard)",
    checkedBusiness: "2 kiện x 32kg",
    checkInOnline: "Mở trước 48 tiếng – đóng trước 60 phút",
    counterCloseBefore: "Đóng quầy 60 phút trước giờ khởi hành",
    specialNotes: "Hỗ trợ chọn suất ăn trước trực tuyến tới 24h trước giờ bay.",
  },
  {
    id: "bag-vj",
    airline: "Vietjet Air",
    airlineCode: "VJ",
    color: "#b91c1c",
    carryOn: "7kg (túi chính + túi nhỏ đeo vai)",
    checkedEconomy: "20kg (đã kèm trong gói Deluxe Krung Travel)",
    checkedBusiness: "40kg – 60kg (Hạng SkyBoss / Business)",
    checkInOnline: "Mở trước 24 tiếng – đóng trước 60 phút",
    counterCloseBefore: "Đóng quầy 50 phút trước giờ bay quốc tế",
    specialNotes: "Khuyên mua thêm gói hành lý trước 3 tiếng khởi hành để tiết kiệm 40% so với tại sân bay.",
  },
];

export const ASIA_VISA_REQUIREMENTS: VisaRequirement[] = [
  {
    id: "visa-th",
    country: "Thái Lan",
    cities: "Bangkok · Phuket · Chiang Mai",
    slug: "thai-lan",
    visaRequired: false,
    visaSummary: "Miễn thị thực cho công dân Việt Nam",
    maxStay: "Tối đa 60 ngày",
    processingTime: "Nhập cảnh trực tiếp",
    passportValidity: "Còn hạn tối thiểu 6 tháng",
    feeEstimate: "Miễn phí",
    documents: [
      "Hộ chiếu gốc còn hạn trên 6 tháng và ít nhất 2 trang trống.",
      "Xác nhận vé máy bay khứ hồi & đặt phòng khách sạn (in sẵn hoặc bản PDF).",
      "Khai báo thẻ nhập cảnh số TDAC (nếu áp dụng tại thời điểm bay).",
    ],
    entryNotes:
      "Nên mang theo tiền mặt tương đương 10.000 THB/người (hoặc thẻ tín dụng quốc tế) để xuất trình nếu hải quan kiểm tra ngẫu nhiên.",
  },
  {
    id: "visa-sg",
    country: "Singapore",
    cities: "Singapore · Sentosa",
    slug: "singapore",
    visaRequired: false,
    visaSummary: "Miễn thị thực cho công dân Việt Nam",
    maxStay: "Tối đa 30 ngày",
    processingTime: "Nhập cảnh trực tiếp + SG Arrival Card",
    passportValidity: "Còn hạn tối thiểu 6 tháng",
    feeEstimate: "Miễn phí (SGAC miễn phí 100%)",
    documents: [
      "Hộ chiếu phổ thông còn hạn ít nhất 6 tháng.",
      "Tờ khai điện tử SG Arrival Card (điền online trong vòng 3 ngày trước khi hạ cánh).",
      "Vé máy bay khứ hồi + xác nhận lưu trú khách sạn tại Singapore.",
    ],
    entryNotes:
      "Công dân Việt Nam có hộ chiếu gắn chip được đi qua cổng nhập cảnh tự động (Automated Lanes) tại sân bay Changi cực nhanh.",
  },
  {
    id: "visa-id",
    country: "Indonesia (Bali)",
    cities: "Bali · Ubud · Seminyak",
    slug: "indonesia-bali",
    visaRequired: false,
    visaSummary: "Miễn thị thực ASEAN cho công dân Việt Nam",
    maxStay: "Tối đa 30 ngày (không gia hạn)",
    processingTime: "Nhập cảnh trực tiếp",
    passportValidity: "Còn hạn tối thiểu 6 tháng",
    feeEstimate: "Miễn phí visa · Thuế du lịch Bali ~150.000 IDR (~240.000₫)",
    documents: [
      "Hộ chiếu còn hạn trên 6 tháng, không rách hoặc mờ trang thông tin.",
      "Khai báo hải quan điện tử e-CD (All Indonesia) trong 72 giờ trước chuyến bay.",
      "Nộp phí du lịch Love Bali (150.000 IDR/khách) trực tuyến hoặc tại sân bay DPS.",
    ],
    entryNotes:
      "Krung Travel hỗ trợ điền sẵn tờ khai e-CD và hướng dẫn nộp thuế Bali trực tuyến trước ngày khởi hành.",
  },
  {
    id: "visa-jp",
    country: "Nhật Bản",
    cities: "Tokyo · Phú Sĩ · Kyoto · Osaka",
    slug: "nhat-ban",
    visaRequired: true,
    visaSummary: "Cần xin Visa du lịch (Hỗ trợ nộp qua đại lý ủy thác)",
    maxStay: "15 ngày (Single) · 15–30 ngày (Multiple)",
    processingTime: "5 – 8 ngày làm việc",
    passportValidity: "Còn hạn tối thiểu 6 tháng",
    feeEstimate: "Từ 1.200.000₫ – 1.800.000₫ (tùy diện hồ sơ)",
    documents: [
      "Hộ chiếu gốc + 2 ảnh 4.5 x 3.5cm nền trắng mới chụp trong 6 tháng.",
      "Giấy tờ chứng minh công việc (HĐLĐ / GPKD) và chứng minh tài chính (sổ tiết kiệm từ 100 triệu hoặc sao kê lương 6 tháng).",
      "Lịch trình chi tiết, xác nhận giữ chỗ vé máy bay & khách sạn (Krung Travel cung cấp miễn phí).",
    ],
    entryNotes:
      "Khách đăng ký Combo Nhật Bản trọn gói tại Krung Travel được áp dụng diện hồ sơ đơn giản hóa và tỷ lệ đậu trên 98%.",
  },
  {
    id: "visa-kr",
    country: "Hàn Quốc",
    cities: "Seoul · Đảo Nami · Busan",
    slug: "han-quoc",
    visaRequired: true,
    visaSummary: "Cần xin Visa du lịch (Miễn visa riêng đảo Jeju)",
    maxStay: "15 – 30 ngày",
    processingTime: "8 – 12 ngày làm việc (qua KVAC)",
    passportValidity: "Còn hạn tối thiểu 6 tháng",
    feeEstimate: "Từ 1.500.000₫ – 2.200.000₫",
    documents: [
      "Hộ chiếu gốc, CCCD photo công chứng & ảnh 3.5 x 4.5cm nền trắng.",
      "Hồ sơ công việc (VssID BHXH / hợp đồng lao động) hoặc đăng ký kinh doanh.",
      "Sao kê ngân hàng 3–6 tháng hoặc sổ tiết kiệm tối thiểu 120 triệu VNĐ.",
    ],
    entryNotes:
      "Khách có hộ khẩu TP.HCM, Hà Nội, Đà Nẵng đủ điều kiện xin Visa Đại đô thị 5 năm (C-3-91) đi lại nhiều lần cực thuận tiện.",
  },
  {
    id: "visa-tw",
    country: "Đài Loan",
    cities: "Đài Bắc · Cửu Phần · Đài Trung",
    slug: "dai-loan",
    visaRequired: true,
    visaSummary: "E-Visa miễn phí nếu có Visa Nhật/Hàn/Mỹ/Úc/Schengen còn hạn",
    maxStay: "14 ngày (E-Visa) · 14–30 ngày (Visa dán)",
    processingTime: "E-Visa: duyệt tức thì · Visa dán: 5–7 ngày làm việc",
    passportValidity: "Còn hạn tối thiểu 6 tháng",
    feeEstimate: "E-Visa: Miễn phí · Visa dán: ~1.650.000₫",
    documents: [
      "Hộ chiếu còn hạn ≥ 6 tháng + tờ khai nhập cảnh điện tử Đài Loan.",
      "Nếu dùng E-Visa (TAC): Visa Nhật/Hàn/Mỹ/Canada/Anh/Schengen còn hạn hoặc hết hạn trong vòng 10 năm.",
      "Nếu xin Visa dán / Quan Hồng (theo đoàn): Hộ chiếu + ảnh 4x6 + hồ sơ công việc/tài chính.",
    ],
    entryNotes:
      "Đoàn từ 5 khách đi Combo Đài Loan tại Krung Travel được hỗ trợ xin E-Visa Quan Hồng hoàn toàn không cần chứng minh tài chính.",
  },
];

export const TRAVEL_POLICIES: PolicyItem[] = [
  {
    id: "pol-flight",
    code: "CS-01",
    title: "Chính Sách Giữ Chỗ, Đổi & Hoàn Vé Máy Bay",
    summary:
      "Krung Travel áp dụng quy trình giữ chỗ xác nhận trước khi thanh toán giúp bạn yên tâm chốt lịch bay và hồ sơ visa.",
    highlights: [
      "Giữ chỗ PNR miễn phí từ 12 – 24 giờ (tùy hạng vé & hãng hàng không).",
      "Không thu phí ẩn: báo giá đã bao gồm đầy đủ thuế phí sân bay & hành lý gói tiêu chuẩn.",
      "Hỗ trợ đổi ngày/giờ bay 24/7 qua Hotline 1900 6888.",
    ],
    details: [
      "Đổi ngày/giờ bay: Áp dụng theo điều kiện hạng vé của từng hãng hàng không (Vietnam Airlines, ANA, JAL, Korean Air, Singapore Airlines, EVA Air...). Krung Travel miễn 100% phí dịch vụ hỗ trợ lần đổi đầu tiên.",
      "Hoàn/hủy vé: Với các vé có nhãn 'Hỗ trợ hoàn vé', tiền hoàn sẽ được chuyển về tài khoản khách hàng trong 7 – 15 ngày làm việc sau khi hãng xác nhận (trừ phí hoàn theo biểu phí công khai của hãng).",
      "Sai tên hành khách: Hỗ trợ xử lý hiệu chỉnh tên miễn phí trong vòng 2 giờ sau xuất vé (với các hãng hỗ trợ) hoặc theo biểu phí đổi tên của hãng.",
    ],
  },
  {
    id: "pol-combo",
    code: "CS-02",
    title: "Chính Sách Đặt, Dời Lịch & Hủy Combo Trọn Gói",
    summary:
      "Minh bạch từng mốc thời gian hủy/dời lịch đối với cả khách lẻ, gia đình và đoàn doanh nghiệp MICE.",
    highlights: [
      "Gửi form đăng ký giữ chỗ ban đầu hoàn toàn chưa phát sinh thanh toán.",
      "Cho phép chuyển nhượng suất Combo cho người thân trước 10 ngày khởi hành (nếu chưa xuất vé máy bay).",
      "Chính sách bảo lưu cọc linh hoạt khi xảy ra trường hợp bất khả kháng / thiên tai.",
    ],
    details: [
      "Hủy trước 20 ngày khởi hành: Hoàn 100% tiền cọc (trừ chi phí visa đã nộp Lãnh sự quán nếu có).",
      "Hủy từ 10 – 19 ngày trước khởi hành: Phí hủy 30% tổng giá trị Combo hoặc hỗ trợ dời sang ngày khởi hành kế tiếp không mất phí dịch vụ.",
      "Hủy trong vòng 9 ngày trước khởi hành: Phí hủy 50% – 80% tùy tình trạng xuất vé máy bay và thanh toán phòng khách sạn đối tác.",
    ],
  },
  {
    id: "pol-insurance",
    code: "CS-03",
    title: "Chính Sách Bảo Hiểm Du Lịch Quốc Tế (Tối Đa 1 Tỷ VNĐ)",
    summary:
      "Bảo vệ toàn diện cho hành khách trước rủi ro y tế, thất lạc hành lý và chậm/hủy chuyến bay quốc tế.",
    highlights: [
      "Bồi thường chi phí y tế & tai nạn du lịch nước ngoài lên đến 1.000.000.000₫ / khách.",
      "Hỗ trợ bồi thường chậm chuyến bay từ 6 tiếng liên tiếp (lên đến 2.000.000₫/chặng).",
      "Bảo vệ hành lý ký gửi bị thất lạc hoặc hư hỏng theo hóa đơn thực tế.",
    ],
    details: [
      "Mọi Combo Châu Á trọn gói tại Krung Travel đều đã bao gồm sẵn gói bảo hiểm du lịch quốc tế Chubb / Bảo Việt.",
      "Khách đặt vé máy bay lẻ trên /chuyen-bay có thể yêu cầu kích hoạt thêm gói bảo hiểm chuyến bay quốc tế chỉ từ 180.000₫/chuyến.",
      "Hỗ trợ cấp cứu y tế đa ngôn ngữ 24/7 tại Thái Lan, Nhật Bản, Hàn Quốc, Singapore, Đài Loan và Indonesia.",
    ],
  },
  {
    id: "pol-privacy",
    code: "CS-04",
    title: "Cam Kết Bảo Mật Thông Tin Hành Khách & Hộ Chiếu",
    summary:
      "Thông tin cá nhân, số hộ chiếu và lịch trình của bạn chỉ được sử dụng cho mục đích xuất vé, đặt phòng và hỗ trợ thị thực.",
    highlights: [
      "Không chia sẻ dữ liệu khách hàng cho bên thứ ba ngoài hãng bay, khách sạn và đối tác bảo hiểm liên quan.",
      "Khách hàng có toàn quyền kiểm tra lại đơn đã gửi trong mục Tài khoản cá nhân.",
      "Hóa đơn điện tử VAT xuất đầy đủ cho khách cá nhân & doanh nghiệp.",
    ],
    details: [
      "Dữ liệu hộ chiếu, ngày sinh và liên hệ được mã hóa khi chuyển tới hệ thống xuất vé GDS của hãng hàng không.",
      "Mọi phản hồi về trạng thái đơn Combo hoặc mã PNR chuyến bay đều được thông báo trực tiếp qua chuông thông báo tài khoản, email và hotline chính thức 1900 6888.",
    ],
  },
];

export const SEED_INFO_ARTICLES: InfoArticle[] = [
  {
    id: "art-checkin-asia",
    slug: "kinh-nghiem-lam-thu-tuc-san-bay-quoc-te-khong-lo-tre-chuyen",
    title: "Kinh nghiệm làm thủ tục sân bay quốc tế SGN/HAN: Mốc giờ vàng & mẹo qua cửa nhanh",
    category: "SAN_BAY",
    excerpt:
      "Nên có mặt trước mấy tiếng, cách check-in online chọn ghế đẹp, và những lưu ý quan trọng khi đi qua khu vực xuất cảnh Tân Sơn Nhất & Nội Bài.",
    content: [
      "Với các chuyến bay quốc tế đi Thái Lan, Nhật Bản, Hàn Quốc, Singapore hay Đài Loan, bạn nên có mặt tại Nhà ga Quốc tế T2 trước giờ khởi hành tối thiểu 2,5 đến 3 tiếng — đặc biệt vào khung giờ cao điểm buổi sáng (07:00 – 10:00) và khuya (21:00 – 23:30).",
      "Mẹo quan trọng nhất để tiết kiệm 30–45 phút xếp hàng là làm thủ tục trực tuyến (Online Check-in) ngay khi hãng mở cổng (thường trước 24 – 48 giờ). Khi đến sân bay, bạn chỉ cần đi thẳng vào làn Baggage Drop để gửi vali ký gửi thay vì xếp hàng chung.",
      "Đừng quên kiểm tra kỹ 3 vật dụng bắt buộc luôn để trong túi nhỏ dễ lấy: Hộ chiếu gốc còn hạn trên 6 tháng, thẻ lên máy bay (Boarding Pass) và bản in hoặc PDF xác nhận vé khứ hồi + khách sạn. Pin sạc dự phòng (tối đa 100Wh/27.000mAh) tuyệt đối phải để trong hành lý xách tay, không để trong vali ký gửi.",
      "Nếu bạn đặt Combo hoặc Chuyến bay qua Krung Travel, đội ngũ tư vấn sẽ gửi nhắc lịch check-in online tự động trước 24 giờ và hướng dẫn vị trí quầy/cửa đón xe tại sân bay đến.",
    ],
    coverImage:
      "https://images.unsplash.com/photo-1573275497579-fdcdc8a17115?auto=format&fit=crop&w=1200&q=85",
    author: "Ban Biên Tập Krung Travel",
    readMinutes: 4,
    updatedAt: "2026-12-10",
    tags: ["Check-in", "Sân bay T2", "Kinh nghiệm bay"],
    featured: true,
    published: true,
  },
  {
    id: "art-baggage-liquid",
    slug: "quy-dinh-hanh-ly-xach-tay-chat-long-pin-du-phong-bay-quoc-te",
    title: "Quy định hành lý xách tay, chất lỏng 100ml & pin sạc dự phòng khi bay Châu Á",
    category: "HANH_LY",
    excerpt:
      "Tổng hợp chuẩn quốc tế về mỹ phẩm, nước hoa, pin lithium, thuốc men và những món quà đặc sản dễ bị giữ lại tại cửa an ninh.",
    content: [
      "Theo quy định an ninh hàng không quốc tế, mọi chất lỏng, gel, kem dưỡng da, nước hoa hoặc xịt khoáng mang lên cabin đều phải đựng trong chai lọ có dung tích tối đa 100ml/chai (tính theo dung tích in trên bao bì, không tính lượng còn lại bên trong).",
      "Tất cả chai lọ chất lỏng này cần đặt gọn trong 1 túi zip nhựa trong suốt dung tích không quá 1 lít (tối đa 10 chai x 100ml). Nếu mang chai lớn hơn 100ml như dầu gội, nước tẩy trang hay mật ong, bạn bắt buộc phải đóng gói kỹ trong hành lý ký gửi.",
      "Đối với pin sạc dự phòng, máy ảnh, laptop và thuốc lá điện tử (lưu ý: Thái Lan & Singapore cấm mang thuốc lá điện tử nhập cảnh): pin lithium phải mang theo người hoặc để trong hành lý xách tay để đảm bảo an toàn cháy nổ trong khoang hàng.",
      "Với các tuyến bay mua sắm mạnh như Nhật Bản (ANA, JAL, Vietnam Airlines) hay Đài Loan (EVA Air), hành khách hạng Phổ thông đã được tặng sẵn 2 kiện x 23kg — rất thoải mái để đóng gói mỹ phẩm, bánh kẹo và đồ gia dụng trong hành lý ký gửi.",
    ],
    coverImage:
      "https://images.unsplash.com/photo-1545569341-9eb8b30979d9?auto=format&fit=crop&w=1200&q=85",
    author: "Minh Quân · Chuyên gia Hàng không",
    readMinutes: 5,
    updatedAt: "2026-12-08",
    tags: ["Hành lý xách tay", "Chất lỏng", "Pin dự phòng"],
    featured: true,
    published: true,
  },
  {
    id: "art-visa-japan-korea",
    slug: "bi-quyet-chuan-bi-ho-so-visa-nhat-ban-han-quoc-dau-ngay-lan-dau",
    title: "Bí quyết chuẩn bị hồ sơ Visa Nhật Bản & Hàn Quốc đậu ngay lần đầu cho người đi lần đầu",
    category: "VISA",
    excerpt:
      "Checklist chi tiết giấy tờ công việc, tài chính và những lỗi nhỏ khiến hồ sơ dễ bị yêu cầu bổ sung khi xin visa Đông Bắc Á.",
    content: [
      "Nhật Bản và Hàn Quốc là hai thị trường được du khách Việt yêu thích nhất quanh năm. Để hồ sơ xét duyệt suôn sẻ ngay lần đầu, yếu tố quan trọng nhất là sự đồng nhất giữa 3 nhóm giấy tờ: Nhân thân, Công việc và Tài chính.",
      "Về công việc: Nhân viên văn phòng cần có Hợp đồng lao động (hoặc quyết định bổ nhiệm), đơn xin nghỉ phép trùng khớp ngày bay và ảnh chụp quá trình đóng BHXH trên ứng dụng VssID. Chủ doanh nghiệp nộp Giấy phép đăng ký kinh doanh và biên lai nộp thuế 3 tháng gần nhất.",
      "Về tài chính: Sao kê tài khoản nhận lương 6 tháng có dấu đỏ ngân hàng cùng sổ tiết kiệm tối thiểu 100–120 triệu VNĐ (mở trước ít nhất 1 tháng) sẽ tăng độ tin cậy rất cao. Tránh chuyển một khoản tiền lớn bất thường vào tài khoản ngay sát ngày nộp hồ sơ.",
      "Khách đặt vé máy bay hoặc Combo trọn gói tại Krung Travel sẽ được hỗ trợ xuất xác nhận đặt chỗ (booking confirmation) đúng chuẩn Lãnh sự quán và kiểm tra hồ sơ miễn phí trước ngày nộp.",
    ],
    coverImage:
      "https://images.unsplash.com/photo-1744542318508-e936f0b90593?auto=format&fit=crop&w=1200&q=85",
    author: "Thu Hà · Bộ phận Thị thực",
    readMinutes: 6,
    updatedAt: "2026-12-12",
    tags: ["Visa Nhật Bản", "Visa Hàn Quốc", "Hồ sơ du lịch"],
    featured: true,
    published: true,
  },
  {
    id: "art-sgac-bali-entry",
    slug: "huong-dan-khai-bao-nhap-canh-dien-tu-singapore-va-bali",
    title: "Hướng dẫn khai báo nhập cảnh điện tử SG Arrival Card (Singapore) & e-CD (Bali) trong 5 phút",
    category: "VISA",
    excerpt:
      "Dù được miễn visa, du khách đi Singapore và Bali vẫn cần hoàn tất tờ khai điện tử trước giờ bay để qua cửa hải quan mượt mà.",
    content: [
      "Đi Singapore: Trong vòng 3 ngày trước khi hạ cánh tại sân bay Changi, bạn truy cập trang chính thức của ICA (hoặc ứng dụng MyICA Mobile) để điền SG Arrival Card hoàn toàn miễn phí. Tuyệt đối cảnh giác với các website trung gian thu phí khai hộ.",
      "Sau khi điền xong, bạn sẽ nhận email xác nhận kèm mã vạch. Nếu sử dụng hộ chiếu gắn chip Việt Nam, bạn có thể quét hộ chiếu trực tiếp tại cổng nhập cảnh tự động (Automated Clearance Initiative) chỉ mất khoảng 20 giây.",
      "Đi Bali (Indonesia): Trước khi bay 2–3 ngày, hành khách cần hoàn tất tờ khai hải quan điện tử e-CD (nhận mã QR để quét lúc lấy hành lý xong) và đóng thuế du lịch tỉnh Bali 150.000 IDR/người qua cổng Love Bali chính thức.",
      "Mẹo nhỏ: Hãy chụp ảnh màn hình toàn bộ mã QR trước khi lên máy bay phòng trường hợp sân bay đến chưa có kết nối Wifi/eSIM ngay.",
    ],
    coverImage:
      "https://images.unsplash.com/photo-1506816561089-5cc37b3aa9b0?auto=format&fit=crop&w=1200&q=85",
    author: "Ban Biên Tập Krung Travel",
    readMinutes: 4,
    updatedAt: "2026-12-06",
    tags: ["Singapore", "Bali", "Nhập cảnh điện tử"],
    featured: false,
    published: true,
  },
  {
    id: "art-best-season-asia",
    slug: "lich-du-lich-chau-a-4-mua-di-dau-dep-nhat-tung-thang",
    title: "Lịch du lịch Châu Á 4 mùa: Nên đặt vé đi Thái Lan, Nhật, Hàn, Đài Loan vào tháng nào?",
    category: "CAM_NANG",
    excerpt:
      "Gợi ý thời điểm săn vé máy bay & combo giá tốt nhất tương ứng với mùa hoa anh đào, mùa lá đỏ, biển xanh Phuket – Bali và lễ hội cuối năm.",
    content: [
      "Tháng 11 – Tháng 3 (Mùa khô Đông Nam Á & Mùa tuyết Đông Bắc Á): Thời điểm vàng đi Bangkok, Phuket, Singapore và Đài Bắc với thời tiết mát mẻ, ít mưa. Nếu muốn ngắm tuyết và trượt tuyết, Tokyo – Phú Sĩ hay Seoul – Đảo Nami tháng 12 đến tháng 2 là lựa chọn tuyệt vời.",
      "Tháng 3 – Tháng 4 (Mùa hoa anh đào): Nhật Bản (Tokyo, Kyoto, Osaka) và Hàn Quốc (Seoul, Jinhae) bước vào mùa cao điểm đẹp nhất năm. Bạn nên giữ chỗ vé máy bay hoặc Combo trước 2–3 tháng để có giờ bay đẹp và giá tốt.",
      "Tháng 5 – Tháng 9 (Mùa biển đảo Bali & Hè gia đình): Bali bước vào mùa nắng đẹp nhất năm (ít mưa, hoàng hôn rực rỡ tại Uluwatu). Singapore & Bangkok cũng có nhiều ưu đãi mua sắm Great Sale mùa hè phù hợp cho gia đình có trẻ nhỏ nghỉ hè.",
      "Tháng 10 – Tháng 11 (Mùa lá đỏ): Kyoto, Phú Sĩ, Seoul và Cửu Phần (Đài Loan) rực rỡ sắc thu, nhiệt độ 12–20°C cực kỳ dễ chịu để dạo phố và nghỉ dưỡng tắm khoáng nóng Onsen.",
    ],
    coverImage:
      "https://images.unsplash.com/photo-1618554990350-1e9a181414bd?auto=format&fit=crop&w=1200&q=85",
    author: "Lan Chi · Thiết kế Hành trình",
    readMinutes: 5,
    updatedAt: "2026-12-11",
    tags: ["Mùa đẹp Châu Á", "Săn vé", "Lịch trình"],
    featured: false,
    published: true,
  },
  {
    id: "art-flight-insurance",
    slug: "tai-sao-nen-co-bao-hiem-du-lich-khi-bay-quoc-te",
    title: "3 lý do bảo hiểm du lịch quốc tế là vật bất ly thân khi bay Châu Á",
    category: "CHINH_SACH",
    excerpt:
      "Từ sự cố trễ chuyến, thất lạc hành lý đến chi phí y tế đắt đỏ tại Nhật Bản hay Singapore — hiểu đúng quyền lợi bảo hiểm giúp chuyến đi an tâm tuyệt đối.",
    content: [
      "Nhiều du khách thường chỉ quan tâm đến bảo hiểm khi xin visa, nhưng thực tế tại các quốc gia có chi phí y tế cao như Nhật Bản, Singapore hay Hàn Quốc, một lần khám cấp cứu thông thường có thể tiêu tốn từ 5 đến 20 triệu VNĐ.",
      "Ngoài quyền lợi y tế lên tới 1 tỷ VNĐ, gói bảo hiểm du lịch quốc tế còn chi trả trực tiếp cho các sự cố hay gặp nhất khi bay: trễ chuyến bay từ 6 tiếng trở lên, thất lạc hoặc đến chậm hành lý ký gửi, mất giấy tờ thông hành.",
      "Khi có sự cố về chuyến bay hoặc hành lý, bạn chỉ cần xin giấy xác nhận bất thường (Flight Delay Certificate hoặc PIR tại quầy hành lý sân bay) và gửi cho tư vấn viên Krung Travel để được hỗ trợ làm hồ sơ bồi thường nhanh chóng.",
    ],
    coverImage:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005348_d02f5076-330a-4062-960b-b000a310d6e4.png&w=1400&q=85",
    author: "Bộ phận Chăm sóc Khách hàng",
    readMinutes: 3,
    updatedAt: "2026-12-05",
    tags: ["Bảo hiểm du lịch", "Trễ chuyến", "Quyền lợi hành khách"],
    featured: false,
    published: true,
  },
];

export const SEED_FAQS: FaqItem[] = [
  {
    id: "faq-1",
    category: "CHUNG",
    question: "Krung Travel hiện cung cấp những dịch vụ nào?",
    answer:
      "Krung Travel cung cấp cả hai giải pháp đồng bộ cho hành trình Châu Á: (1) Combo Du Lịch Trọn Gói (vé bay khứ hồi, khách sạn 4–5★, xe đưa đón sân bay, HDV tiếng Việt và bảo hiểm) và (2) Tra cứu, đặt giữ chỗ Chuyến bay quốc tế Châu Á (khứ hồi & một chiều) từ các hãng hàng không hàng đầu.",
  },
  {
    id: "faq-2",
    category: "CHUYEN_BAY",
    question: "Khi gửi form đặt giữ chỗ chuyến bay, tôi có phải thanh toán online ngay không?",
    answer:
      "Không. Bạn chỉ cần điền thông tin hành khách và chọn chuyến bay trên trang /chuyen-bay để hệ thống tạo mã giữ chỗ (PNR). Trong vòng 15 phút, chuyên viên vé máy bay sẽ kiểm tra hạng ghế chính xác, gửi xác nhận giá cuối cùng và hướng dẫn thanh toán xuất vé.",
  },
  {
    id: "faq-3",
    category: "CHUYEN_BAY",
    question: "Giá chuyến bay hiển thị trên Krung Travel đã bao gồm thuế phí và hành lý chưa?",
    answer:
      "Tất cả giá chuyến bay hiển thị đều đã bao gồm thuế phí sân bay và hạn mức hành lý tiêu chuẩn ghi rõ trên từng thẻ chuyến bay (ví dụ 23kg Vietnam Airlines, 2x23kg ANA/JAL/EVA Air, hoặc gói 20kg Deluxe với Vietjet Air) — cam kết không phát sinh phí ẩn.",
  },
  {
    id: "faq-4",
    category: "CHUYEN_BAY",
    question: "Tôi có thể đặt vé máy bay khứ hồi kết hợp với xe đưa đón sân bay hoặc khách sạn không?",
    answer:
      "Có! Trong bước đặt chuyến bay bạn có thể ghi chú nhu cầu xe đón sân bay, hoặc tham khảo mục Combo Trọn Gói cùng điểm đến để được tối ưu chi phí hơn 15–20% so với đặt lẻ từng phần.",
  },
  {
    id: "faq-5",
    category: "HANH_LY",
    question: "Tôi có thể mua thêm hành lý ký gửi hoặc chọn chỗ ngồi trước khi bay không?",
    answer:
      "Hoàn toàn được. Bạn có thể chọn gói hành lý ký gửi thêm, ưu tiên vị trí ghế (cửa sổ / lối đi / hàng rộng chân) và suất ăn đặc biệt (ăn chay, suất trẻ em) ngay trong bước 2 của biểu mẫu giữ chỗ chuyến bay.",
  },
  {
    id: "faq-6",
    category: "HANH_LY",
    question: "Nên có mặt tại sân bay quốc tế trước giờ bay bao lâu?",
    answer:
      "Quầy thủ tục quốc tế thường mở trước 3 tiếng và đóng trước 50–60 phút giờ khởi hành. Bạn nên có mặt tại Nhà ga Quốc tế T2 trước tối thiểu 2,5 – 3 tiếng và ưu tiên làm thủ tục trực tuyến (Online Check-in) trước 24 giờ.",
  },
  {
    id: "faq-7",
    category: "VISA",
    question: "Đi những nước Châu Á nào được miễn Visa cho hộ chiếu Việt Nam?",
    answer:
      "Công dân Việt Nam mang hộ chiếu phổ thông còn hạn trên 6 tháng được miễn thị thực khi du lịch Thái Lan (tối đa 60 ngày), Singapore (tối đa 30 ngày) và Indonesia / Bali (tối đa 30 ngày). Riêng Nhật Bản, Hàn Quốc và Đài Loan cần xin visa/e-visa trước chuyến đi.",
  },
  {
    id: "faq-8",
    category: "VISA",
    question: "Krung Travel có hỗ trợ xuất booking vé máy bay để nộp hồ sơ xin Visa không?",
    answer:
      "Có. Khách hàng đặt giữ chỗ chuyến bay hoặc đăng ký Combo Nhật Bản, Hàn Quốc, Đài Loan tại Krung Travel đều được hỗ trợ cung cấp xác nhận đặt chỗ máy bay & khách sạn đúng chuẩn Lãnh sự quán hoàn toàn miễn phí.",
  },
  {
    id: "faq-9",
    category: "COMBO",
    question: "Combo trọn gói của Krung Travel bao gồm những dịch vụ gì?",
    answer:
      "Mỗi combo đều bao gồm vé máy bay khứ hồi kèm hành lý ký gửi, khách sạn 4–5★ vị trí trung tâm (kèm buffet sáng), xe riêng đưa đón sân bay theo giờ hạ cánh, hướng dẫn viên tiếng Việt và bảo hiểm du lịch quốc tế 1 tỷ VNĐ.",
  },
  {
    id: "faq-10",
    category: "COMBO",
    question: "Công ty tôi muốn đặt Combo hoặc vé đoàn riêng cho 30–100 nhân sự thì sao?",
    answer:
      "Bạn có thể truy cập trang Theo đoàn (/doan) hoặc gửi yêu cầu tại trang Liên hệ (/lien-he). Đội ngũ MICE sẽ gửi 2 phương án báo giá vé đoàn + khách sạn hội nghị + Gala Dinner kèm xuất hóa đơn VAT trong ngày.",
  },
  {
    id: "faq-11",
    category: "CHINH_SACH",
    question: "Nếu hồ sơ Visa không đạt thì vé máy bay hoặc cọc Combo xử lý ra sao?",
    answer:
      "Với các chuyến bay có nhãn 'Hỗ trợ hoàn vé' (ANA, JAL, Vietnam Airlines, Korean Air...) và các gói Combo trọn gói, Krung Travel hỗ trợ hoàn hoặc dời lịch theo chính sách bảo vệ rủi ro visa khi có văn bản thông báo từ Lãnh sự quán.",
  },
  {
    id: "faq-12",
    category: "CHINH_SACH",
    question: "Tôi xem lại Combo đã lưu, Chuyến bay đã đặt và trạng thái xử lý ở đâu?",
    answer:
      "Sau khi đăng nhập bằng Email hoặc Google, bạn vào mục Tài khoản để theo dõi toàn bộ Combo đã lưu, Đơn đăng ký Combo, Đơn chuyến bay (mã PNR) và nhận thông báo ngay khi tư vấn viên cập nhật trạng thái.",
  },
];

export const SEED_CONTACT_INQUIRIES: ContactInquiry[] = [
  {
    id: "inq-seed-1",
    code: "LH-402185",
    userId: "user-cust-1",
    fullName: "Nguyễn Minh Anh",
    phone: "0908 886 246",
    email: "khach@krungtravel.vn",
    topic: "Hỗ trợ Visa & Nhập cảnh",
    message:
      "Mình muốn hỏi nếu đã có Visa Hàn Quốc còn hạn thì đi Đài Loan tháng 1/2027 có đăng ký E-Visa miễn phí được không?",
    status: "DA_PHAN_HOI",
    adminReply:
      "Chào Minh Anh, hộ chiếu Việt Nam có Visa Hàn Quốc (visa dán, còn hạn hoặc hết hạn trong 10 năm) hoàn toàn đủ điều kiện xin E-Visa Đài Loan miễn phí. Krung Travel hỗ trợ khai miễn phí khi bạn đặt vé hoặc combo nhé!",
    createdAt: "2026-12-13T09:10:00.000Z",
    updatedAt: "2026-12-13T09:40:00.000Z",
  },
  {
    id: "inq-seed-2",
    code: "LH-519042",
    userId: null,
    fullName: "Lê Hoàng Nam",
    phone: "0934 555 219",
    email: "hoangnam.corp@techvn.com",
    topic: "Đặt vé máy bay đoàn / Doanh nghiệp",
    message:
      "Công ty mình cần đặt 25 vé khứ hồi SGN - SIN bay Singapore Airlines vào giữa tháng 1/2027 và cần xuất hóa đơn VAT, nhờ tư vấn báo giá đoàn.",
    status: "MOI",
    adminReply: "",
    createdAt: "2026-12-15T16:45:00.000Z",
    updatedAt: "2026-12-15T16:45:00.000Z",
  },
];
