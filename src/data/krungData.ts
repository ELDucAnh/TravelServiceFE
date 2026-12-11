import { ExperienceItem, HeroSlide, StayProperty, TravelPost } from "@/types/krung";

export const CLOUD_IMAGE_URL =
  "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005635_6590354a-216c-40a2-9f84-93abe97dc7b1.png&w=2400&q=85";

export const INTERIOR_THUMBS = [
  {
    url: "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005420_531ca3bc-da2a-48a8-9506-30b46f6725a5.png&w=500&q=85",
    alt: "Không gian sảnh & phòng khách sạn",
  },
  {
    url: "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005422_3d48e291-6d44-46fa-a18e-ab2f7c791839.png&w=500&q=85",
    alt: "Phòng ngủ hạng Deluxe",
  },
  {
    url: "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005426_0b8053b2-b0af-4629-85b1-5800d8f100d0.png&w=500&q=85",
    alt: "Ban công nhìn ra thành phố Bangkok",
  },
];

export const AVATARS = [
  "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005635_2bc44540-0fec-4b94-9f47-722c00c851dd.png&w=120&q=85",
  "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005635_fee8e948-a5dc-4e86-9ecc-dc8dbce6b660.png&w=120&q=85",
  "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005635_ce259660-2765-42ee-a5b0-3afee70b11aa.png&w=120&q=85",
];

export const HERO_SLIDES: HeroSlide[] = [
  {
    index: 0,
    titleLines: ["CHÀO MỪNG ĐẾN BANGKOK"],
    titleVariant: "1",
    photoUrl:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005348_d02f5076-330a-4062-960b-b000a310d6e4.png&w=2400&q=85",
    photoPosition: "center 62%",
    captionTitle: "Vé Bay & Khách Sạn",
    captionDesc:
      "Đặt vé máy bay, khách sạn Bangkok và Combo Tiết Kiệm đồng bộ trong một giao dịch duy nhất.",
    thumbLabel: "Đặt vé máy bay & khách sạn Bangkok",
  },
  {
    index: 1,
    titleLines: ["CHỌN KHÁCH SẠN ĐẸP"],
    titleVariant: "2",
    photoUrl:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005347_2a7781a6-ffd1-48f1-bb19-051b67063047.png&w=2400&q=85",
    photoPosition: "center 55%",
    captionTitle: "Khách Sạn Tuyển Chọn",
    captionDesc:
      "Từ khách sạn boutique trung tâm đến biệt thự ven sông, giá cuối minh bạch cùng ưu đãi thành viên.",
    thumbLabel: "Khách sạn & khu nghỉ dưỡng Bangkok",
  },
  {
    index: 2,
    titleLines: ["COMBO BAY", "& PHÒNG"],
    titleVariant: "3",
    photoUrl:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005347_73725010-6ca6-46d8-a732-fc33275a02e0.png&w=2400&q=85",
    photoPosition: "center 40%",
    captionTitle: "Combo Tiết Kiệm 15%",
    captionDesc:
      "Gộp vé máy bay khứ hồi và khách sạn Bangkok đồng bộ giờ bay, tiết kiệm hơn hẳn khi đặt lẻ.",
    thumbLabel: "Combo Vé Máy Bay + Khách Sạn",
  },
];

export const RAIL_THUMBNAILS = [
  {
    slideTarget: 2,
    order: 0,
    alt: "Combo Vé Máy Bay & Khách Sạn Bangkok",
    url: "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005347_2697af01-b81b-4c9e-bb4f-7200cb1aa1e8.png&w=400&q=85",
  },
  {
    slideTarget: 1,
    order: 1,
    alt: "Khách sạn trung tâm & ven sông Bangkok",
    url: "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005347_e2768ec3-714b-47bc-b03e-4fc6794d5dd9.png&w=400&q=85",
  },
  {
    slideTarget: 0,
    order: 2,
    alt: "Vé máy bay & Lưu trú Bangkok",
    url: "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005347_c5667173-fd6e-4dcb-9547-6c4518e19388.png&w=400&q=85",
  },
];

const RAW_STAYS: Omit<StayProperty, "photo1400">[] = [
  {
    id: 1,
    name: "Riverside Teak Villa",
    area: "Khlong San, Bangkok",
    districtKey: "riverside",
    category: "Khách sạn 5★ ven sông",
    priceUsd: 1300,
    priceLabel: "$1,300",
    rating: "4,8",
    reviewsCount: 128,
    photo700:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005347_d7535a9a-29c3-4714-9c2a-4b8934ed1df2.png&w=700&q=85",
    tagline: "Hỗ trợ Combo Vé Máy Bay + Phòng tiết kiệm đến 15%",
    about:
      "Nằm bên bờ sông Chao Phraya thuộc quận Khlong San và kết nối nhanh từ sân bay Suvarnabhumi (BKK), Riverside Teak Villa cung cấp phòng suite hướng sông chuẩn 5 sao. Bạn có thể đặt lẻ từng đêm với chính sách hủy phòng linh hoạt hoặc gộp chung vé máy bay khứ hồi trong một giao dịch để nhận ưu đãi Combo lên đến 15%.",
    highlights: ["Giảm 15% khi đặt Combo", "Hủy phòng miễn phí trước 48h", "Cách sân bay BKK 35 phút"],
  },
  {
    id: 2,
    name: "Baan Suan Teak House",
    area: "Thonburi, Bangkok",
    districtKey: "riverside",
    category: "Khách sạn nghỉ dưỡng",
    priceUsd: 1200,
    priceLabel: "$1,200",
    rating: "4,8",
    reviewsCount: 96,
    photo700:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005405_6867b7fa-e6ec-4c5c-a810-aea29a94cce4.png&w=700&q=85",
    tagline: "Phòng gia đình rộng rãi · Đồng bộ giờ nhận phòng theo chuyến bay",
    about:
      "Tọa lạc tại khu vườn yên tĩnh Thonburi, Baan Suan Teak House nổi bật với các hạng phòng gia đình liền kề, bữa sáng tự chọn miễn phí và tùy chọn nhận phòng sớm khớp với giờ hạ cánh chuyến bay từ Việt Nam. Hỗ trợ xuất hóa đơn điện tử tức thì và đổi ngày lưu trú linh hoạt.",
    highlights: ["Bao gồm bữa sáng mỗi ngày", "Hỗ trợ Check-in sớm", "Phòng gia đình 4–6 khách"],
  },
  {
    id: 3,
    name: "Sathorn Sky Condo",
    area: "Sathorn, Bangkok",
    districtKey: "silom",
    category: "Khách sạn căn hộ 4★",
    priceUsd: 170,
    priceLabel: "$170",
    rating: "4,8",
    reviewsCount: 214,
    photo700:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005408_78f07613-5823-4ef1-94a9-cbf8977e5c38.png&w=700&q=85",
    tagline: "Cách BTS Chong Nonsi 3 phút · Bán chạy nhất gói Combo cuối tuần",
    about:
      "Sathorn Sky Condo là khách sạn căn hộ tầng cao được yêu thích hàng đầu bởi du khách công tác lẫn cặp đôi từ TP.HCM và Hà Nội. Vị trí ngay trục BTS Chong Nonsi giúp di chuyển thẳng về sân bay nhanh chóng, giá phòng minh bạch đã gồm thuế phí và hỗ trợ gộp vé máy bay khứ hồi cực kỳ tiết kiệm.",
    highlights: ["Gần ga BTS Chong Nonsi", "Giá đã bao gồm thuế phí", "Thanh toán thẻ / chuyển khoản"],
  },
  {
    id: 4,
    name: "Velvet Night Suite",
    area: "Silom, Bangkok",
    districtKey: "silom",
    category: "Khách sạn boutique 4★",
    priceUsd: 120,
    priceLabel: "$120",
    rating: "4,8",
    reviewsCount: 165,
    photo700:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005408_816e6775-3733-4270-8e1f-bbf270fe3fff.png&w=700&q=85",
    tagline: "Trung tâm Silom · Nhận xác nhận đặt phòng tức thì",
    about:
      "Nằm giữa trung tâm Silom gần công viên Lumpini và các trạm trung chuyển tàu điện MRT/BTS, Velvet Night Suite mang đến các phòng Deluxe ấm cúng với nhận phòng 24 giờ cho các chuyến bay đêm. Đặt trực tuyến với mã xác nhận phòng gửi qua email ngay lập tức.",
    highlights: ["Xác nhận đặt phòng tức thì", "Lễ tân 24h cho chuyến bay đêm", "Wi-Fi tốc độ cao miễn phí"],
  },
  {
    id: 5,
    name: "Lantern Deck House",
    area: "Bang Rak, Bangkok",
    districtKey: "riverside",
    category: "Khách sạn tiết kiệm 3★",
    priceUsd: 70,
    priceLabel: "$70",
    rating: "4,8",
    reviewsCount: 184,
    photo700:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005408_bf9bfa74-cb9c-4055-a632-b725670fdc9d.png&w=700&q=85",
    tagline: "Giá tốt nhất khu Bang Rak · Phù hợp săn Deal Vé + Phòng",
    about:
      "Lựa chọn kinh tế thông minh ngay trung tâm Bang Rak, cách ga BTS Saphan Taksin vài phút đi bộ. Lantern Deck House sở hữu phòng sạch đẹp, yên tĩnh và thường xuyên áp dụng mã giảm giá cuối tuần khi kết hợp cùng vé máy bay khứ hồi đi Bangkok.",
    highlights: ["Mức giá tối ưu nhất", "Gần BTS Saphan Taksin", "Áp dụng mã giảm thành viên"],
  },
  {
    id: 6,
    name: "Skyline Pool Cabana",
    area: "Sukhumvit, Bangkok",
    districtKey: "sukhumvit",
    category: "Khách sạn hiện đại 4★",
    priceUsd: 105,
    priceLabel: "$105",
    rating: "4,8",
    reviewsCount: 149,
    photo700:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005413_84e12590-d5b2-4676-9600-c31c6cd0b0f4.png&w=700&q=85",
    tagline: "Khu Sukhumvit – Thonglor · Tiện kết nối Airport Rail Link",
    about:
      "Tọa lạc trên trục Sukhumvit sầm uất, Skyline Pool Cabana kết nối thuận tiện với tuyến tàu sân bay Airport Rail Link và BTS Thonglor. Hồ bơi tầng thượng miễn phí cho toàn bộ khách lưu trú, hỗ trợ thay đổi ngày nhận phòng linh hoạt khi chuyến bay đổi giờ.",
    highlights: ["Kết nối nhanh tàu sân bay", "Hồ bơi tầng thượng", "Đổi ngày phòng dễ dàng"],
  },
  {
    id: 7,
    name: "Grand River Residence",
    area: "Charoen Krung, Bangkok",
    districtKey: "riverside",
    category: "Khách sạn hạng sang 5★",
    priceUsd: 1300,
    priceLabel: "$1,300",
    rating: "4,8",
    reviewsCount: 88,
    photo700:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005414_da006178-018e-4ed8-b340-f6a70f18f1bc.png&w=700&q=85",
    tagline: "Suite 3 phòng ngủ · Ưu đãi Combo hạng Thương gia + Khách sạn",
    about:
      "Grand River Residence trên đại lộ Charoen Krung mang đến không gian lưu trú chuẩn 5 sao cho nhóm bạn và gia đình đông thành viên. Dễ dàng kết hợp cùng vé máy bay hạng Phổ thông Đặc biệt hoặc Thương gia để hưởng trọn gói dịch vụ ưu tiên tại sân bay và khách sạn.",
    highlights: ["Hạng Suite 3 phòng ngủ", "Gói Combo vé Thương gia", "Thanh toán an toàn 24/7"],
  },
  {
    id: 8,
    name: "Palm Court Resort",
    area: "Bang Na, Bangkok",
    districtKey: "bangna",
    category: "Resort gần sân bay BKK",
    priceUsd: 1200,
    priceLabel: "$1,200",
    rating: "4,8",
    reviewsCount: 112,
    photo700:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005417_3c7632ad-341c-4e40-b370-db3c3aaf479e.png&w=700&q=85",
    tagline: "Chỉ 20 phút tới sân bay Suvarnabhumi · Phù hợp bay sáng sớm",
    about:
      "Nằm ở phía Đông Bangkok tại khu Bang Na, Palm Court Resort chỉ cách sân bay quốc tế Suvarnabhumi (BKK) khoảng 20 phút di chuyển. Rất lý tưởng để nghỉ ngơi trước chuyến bay sớm hoặc đặt trọn gói Combo Vé máy bay + Khách sạn nhiều đêm với mức giá ưu đãi.",
    highlights: ["Cách sân bay BKK 20 phút", "Check-out muộn linh hoạt", "Hủy miễn phí tùy hạng phòng"],
  },
];

export const STAYS: StayProperty[] = RAW_STAYS.map((s) => ({
  ...s,
  photo1400: s.photo700.replace("&w=700&", "&w=1400&"),
}));

export const TRAVEL_POSTS: TravelPost[] = [
  {
    id: "combo-sgn-bkk-4n3d",
    badge: "Combo Tiết Kiệm · Giảm 15%",
    duration: "Vé Khứ Hồi + 3 Đêm Phòng",
    title: "Combo Bay + Khách Sạn 4N3Đ: TP.HCM (SGN) – Bangkok & Riverside Villa",
    subtitle:
      "Đặt gộp vé máy bay thẳng khứ hồi và 3 đêm phòng hướng sông chỉ trong một giao dịch — tiết kiệm đến 15% so với đặt lẻ từng dịch vụ.",
    coverUrl: HERO_SLIDES[0].photoUrl,
    author: "Ploy Sirikul · Bộ phận Vé & Khách sạn",
    authorAvatar: AVATARS[0],
    priceEstimate: "Từ $890 / khách",
    relatedStayId: 1,
    highlights: [
      "Vé máy bay khứ hồi SGN ⇄ BKK (đã gồm thuế phí & 7kg xách tay + 20kg ký gửi)",
      "03 đêm nghỉ tại Riverside Teak Villa hoặc khách sạn 5★ tương đương",
      "Đồng bộ giờ hạ cánh với giờ nhận phòng, hạn chế rủi ro hết vé mùa cao điểm",
    ],
    itinerary: [
      {
        day: "Chặng đi",
        title: "Bay thẳng TP.HCM (SGN) → Suvarnabhumi (BKK) & Nhận phòng",
        detail:
          "Khởi hành chuyến bay sáng hoặc trưa tùy chọn hãng bay; vé điện tử & mã xác nhận phòng đồng bộ gửi về email ngay sau khi đặt.",
      },
      {
        day: "Ngày 2",
        title: "Trọn ngày lưu trú tại Khlong San, Bangkok",
        detail:
          "Đã bao gồm bữa sáng tiêu chuẩn tại khách sạn; hỗ trợ đổi ngày trả phòng hoặc nâng hạng phòng trực tiếp qua đội ngũ Krung Travel.",
      },
      {
        day: "Ngày 3",
        title: "Tận hưởng tiện ích khách sạn & giữ hành lý miễn phí",
        detail:
          "Dễ dàng yêu cầu trả phòng muộn (Late Check-out) tùy tình trạng phòng trống trước giờ ra sân bay.",
      },
      {
        day: "Chặng về",
        title: "Trả phòng & Bay thẳng Bangkok (BKK) → TP.HCM (SGN)",
        detail:
          "Tùy chọn chuyến bay chiều hoặc tối muộn để tối ưu thời gian lưu trú tại Bangkok.",
      },
    ],
  },
  {
    id: "combo-han-bkk-3n2d",
    badge: "Combo Gia Đình · Giá Tốt",
    duration: "Vé Khứ Hồi + 2 Đêm Phòng",
    title: "Combo Bay + Khách Sạn 3N2Đ: Hà Nội (HAN) – Bangkok & Baan Suan",
    subtitle:
      "Tùy chọn linh hoạt hãng hàng không và hạng phòng gia đình tại Thonburi, hoàn tất vé bay lẫn phòng nghỉ chỉ với 1 lần thanh toán.",
    coverUrl: HERO_SLIDES[1].photoUrl,
    author: "Minh Quân · Chuyên viên Đặt chỗ",
    authorAvatar: AVATARS[1],
    priceEstimate: "Từ $640 / khách",
    relatedStayId: 2,
    highlights: [
      "Vé máy bay thẳng khứ hồi HAN ⇄ BKK giờ bay đẹp cho gia đình",
      "02 đêm hạng phòng Gia đình kèm bữa sáng tại Baan Suan Teak House",
      "Tự do đổi giờ bay hoặc nâng hạng phòng theo nhu cầu cá nhân",
    ],
    itinerary: [
      {
        day: "Chặng đi",
        title: "Bay thẳng Hà Nội (HAN) → Bangkok (BKK) & Check-in sớm",
        detail:
          "Hệ thống tự động ghép khung giờ bay khớp giờ nhận phòng để gia đình có trẻ nhỏ không phải chờ đợi lâu tại sảnh.",
      },
      {
        day: "Ngày 2",
        title: "Nghỉ dưỡng trọn ngày & hỗ trợ đổi lịch bay 24/7",
        detail:
          "Toàn bộ thông tin mã đặt chỗ hãng bay (PNR) và voucher khách sạn được quản lý tập trung trong mục Chuyến Đi Của Tôi.",
      },
      {
        day: "Chặng về",
        title: "Trả phòng & Bay về Hà Nội (HAN)",
        detail:
          "Nhận thông báo nhắc giờ làm thủ tục trực tuyến trước giờ khởi hành 24 giờ.",
      },
    ],
  },
  {
    id: "combo-weekend-sathorn-3n2d",
    badge: "Deal Cuối Tuần · Tiết Kiệm",
    duration: "Vé Bay + 2 Đêm Suite",
    title: "Combo Cuối Tuần 3N2Đ: Vé Máy Bay + Khách Sạn Sathorn Sky Condo",
    subtitle:
      "Giải pháp bay nhanh – ở đẹp ngay trung tâm BTS Sathorn, giá minh bạch không phí ẩn dành cho cặp đôi và khách công tác.",
    coverUrl: HERO_SLIDES[2].photoUrl,
    author: "Linh Đan · Tư vấn Combo",
    authorAvatar: AVATARS[2],
    priceEstimate: "Từ $520 / khách",
    relatedStayId: 3,
    highlights: [
      "Vé máy bay khứ hồi linh hoạt từ TP.HCM / Hà Nội / Đà Nẵng",
      "02 đêm căn hộ tầng cao Sathorn Sky Condo ngay sát trạm BTS",
      "Áp dụng ưu đãi thành viên mới và giữ giá tốt trong mùa cao điểm",
    ],
    itinerary: [
      {
        day: "Thứ 6",
        title: "Chuyến bay chiều tối đến Bangkok & Check-in Sathorn",
        detail:
          "Lễ tân hỗ trợ nhận phòng nhanh 24/7; thuận tiện di chuyển bằng tàu điện từ sân bay về trung tâm Sathorn.",
      },
      {
        day: "Thứ 7",
        title: "Lưu trú trung tâm Silom – Sathorn",
        detail:
          "Thoải mái tận hưởng không gian phòng tầng cao và có thể gia hạn thêm đêm phòng bất cứ lúc nào.",
      },
      {
        day: "Chủ Nhật",
        title: "Trả phòng & Bay chuyến tối về Việt Nam",
        detail:
          "Gửi hành lý miễn phí tại khách sạn trước khi di chuyển ra sân bay BKK.",
      },
    ],
  },
];

export const EXPERIENCES: ExperienceItem[] = [
  {
    id: "flight-sgn-bkk",
    title: "Vé Máy Bay TP.HCM (SGN) → Bangkok (BKK)",
    duration: "2g 00p · Bay thẳng mỗi ngày · 7kg xách tay",
    priceUsd: 78,
    area: "Vé máy bay một chiều / khứ hồi",
    imageUrl: RAIL_THUMBNAILS[2].url,
    description:
      "Đặt vé bay thẳng từ Tân Sơn Nhất đến Suvarnabhumi hoặc Don Mueang cùng nhiều khung giờ bay linh hoạt, giá hiển thị đã bao gồm thuế phí sân bay.",
  },
  {
    id: "flight-han-bkk",
    title: "Vé Máy Bay Hà Nội (HAN) → Bangkok (BKK)",
    duration: "1g 55p · Bay thẳng khứ hồi · Đổi lịch dễ dàng",
    priceUsd: 85,
    area: "Vé máy bay một chiều / khứ hồi",
    imageUrl: RAIL_THUMBNAILS[1].url,
    description:
      "So sánh nhanh giờ bay sáng – chiều từ các hãng hàng không uy tín, nhận vé điện tử qua email ngay sau khi xác nhận đặt chỗ.",
  },
  {
    id: "combo-silom-3n2d",
    title: "Combo Vé Máy Bay + Khách Sạn 4★ Silom / Sathorn (3N2Đ)",
    duration: "Vé khứ hồi + 2 Đêm phòng trung tâm BTS",
    priceUsd: 245,
    area: "Combo Tiết Kiệm · Giảm 15%",
    imageUrl: RAIL_THUMBNAILS[0].url,
    description:
      "Gộp vé máy bay và 2 đêm khách sạn Silom hoặc Sathorn trong một giao dịch duy nhất, tiết kiệm đến 15% so với khi đặt riêng lẻ.",
  },
  {
    id: "combo-riverside-4n3d",
    title: "Combo Vé Máy Bay + Khách Sạn Ven Sông 5★ (4N3Đ)",
    duration: "Vé khứ hồi + 3 Đêm hạng sang · Hủy linh hoạt",
    priceUsd: 490,
    area: "Combo Cao Cấp · Giảm 15%",
    imageUrl: INTERIOR_THUMBS[0].url,
    description:
      "Đồng bộ lịch hạ cánh và giờ nhận phòng tại các khách sạn 5 sao khu Khlong San – Thonburi, kèm tùy chọn nâng hạng phòng và hành lý ký gửi.",
  },
];

export const TESTIMONIALS = [
  {
    name: "Nguyễn Minh Anh",
    trip: "Combo SGN – BKK + Riverside Teak Villa",
    avatar: AVATARS[0],
    quote:
      "Mình đặt gói Combo Vé máy bay + Khách sạn 4N3Đ trên Krung Travel rẻ hơn hẳn lúc tự tách vé và phòng riêng, giờ bay khớp luôn với giờ nhận phòng nên rất nhàn.",
  },
  {
    name: "Trần Gia Huy",
    trip: "Vé khứ hồi HAN – BKK + Sathorn Sky Condo",
    avatar: AVATARS[1],
    quote:
      "Giá phòng và giá vé hiển thị rõ ràng ngay từ đầu không bị đội phí ẩn ở bước cuối. Lúc mình cần đổi chuyến bay về muộn hơn, đội ngũ hỗ trợ xử lý rất nhanh.",
  },
  {
    name: "Phạm Thảo Vy",
    trip: "Khách sạn Baan Suan Teak House · 4 khách",
    avatar: AVATARS[2],
    quote:
      "Gia đình mình đặt phòng liền kề kèm vé máy bay đi Bangkok dịp cuối năm. Thao tác đặt nhanh gọn, quản lý tất cả mã vé và phòng chung một chỗ rất tiện.",
  },
];
