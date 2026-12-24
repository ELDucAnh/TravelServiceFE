import type {
  AsiaDestination,
  ComboPackage,
} from "@/types/combo";

export const HERO_FALLBACK_PHOTO =
  "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005348_d02f5076-330a-4062-960b-b000a310d6e4.png&w=1400&q=85";

export const COMBO_HERO_SLIDES = [
  {
    index: 0,
    titleLines: ["COMBO CHÂU Á TRỌN GÓI"],
    titleVariant: "1" as const,
    photoUrl:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005348_d02f5076-330a-4062-960b-b000a310d6e4.png&w=2400&q=85",
    photoPosition: "center 62%",
    captionTitle: "Trọn Gói Tận Nơi",
    captionDesc:
      "Vé máy bay khứ hồi, khách sạn 4–5★, xe đưa đón sân bay và hướng dẫn viên tiếng Việt đồng bộ từ A đến Z.",
    thumbUrl:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005347_c5667173-fd6e-4dcb-9547-6c4518e19388.png&w=400&q=85",
    thumbLabel: "Bangkok & Chao Phraya trọn gói",
  },
  {
    index: 1,
    titleLines: ["GIA ĐÌNH & THEO ĐOÀN"],
    titleVariant: "2" as const,
    photoUrl:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005347_2a7781a6-ffd1-48f1-bb19-051b67063047.png&w=2400&q=85",
    photoPosition: "center 55%",
    captionTitle: "Thiết Kế Theo Nhóm",
    captionDesc:
      "Từ kỳ nghỉ gia đình 3 thế hệ, cặp đôi trăng mật đến đoàn doanh nghiệp MICE 20–100 khách khắp Châu Á.",
    thumbUrl:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005347_e2768ec3-714b-47bc-b03e-4fc6794d5dd9.png&w=400&q=85",
    thumbLabel: "Combo Gia đình & Doanh nghiệp",
  },
  {
    index: 2,
    titleLines: ["KHÁM PHÁ", "CHÂU Á"],
    titleVariant: "3" as const,
    photoUrl:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005347_73725010-6ca6-46d8-a732-fc33275a02e0.png&w=2400&q=85",
    photoPosition: "center 40%",
    captionTitle: "8 Kinh Đô Châu Á",
    captionDesc:
      "Thái Lan, Nhật Bản, Hàn Quốc, Singapore, Đài Loan và Bali — lưu combo yêu thích và đăng ký giữ chỗ nhanh chóng.",
    thumbUrl:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005347_2697af01-b81b-4c9e-bb4f-7200cb1aa1e8.png&w=400&q=85",
    thumbLabel: "Hành trình đa quốc gia Châu Á",
  },
];

export const SEED_ASIA_DESTINATIONS: AsiaDestination[] = [
  {
    id: "dest-bangkok",
    slug: "bangkok",
    name: "Bangkok",
    country: "Thái Lan",
    tagline: "Di sản hoàng gia bên sông Chao Phraya & nhịp sống hiện đại",
    description:
      "Kết hợp tham quan Hoàng Cung, Wat Arun, dạo thuyền gỗ hoàng hôn và lưu trú tại các khách sạn 4–5★ trung tâm Silom – Sathorn.",
    heroImage:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005348_d02f5076-330a-4062-960b-b000a310d6e4.png&w=1400&q=85",
    bestSeason: "Tháng 11 – Tháng 3",
    featured: true,
  },
  {
    id: "dest-tokyo",
    slug: "tokyo-phu-si",
    name: "Tokyo – Phú Sĩ",
    country: "Nhật Bản",
    tagline: "Phố thị rực rỡ cùng đỉnh Phú Sĩ tuyết phủ hùng vĩ",
    description:
      "Hành trình trọn gói khám phá Asakusa, Shibuya, hồ Kawaguchiko, tắm khoáng nóng Onsen và thưởng thức ẩm thực Wagyu bản địa.",
    heroImage:
      "https://images.unsplash.com/photo-1744542318508-e936f0b90593?auto=format&fit=crop&w=1200&q=85",
    bestSeason: "Tháng 3 – 4 & Tháng 10 – 12",
    featured: true,
  },
  {
    id: "dest-kyoto",
    slug: "kyoto-osaka",
    name: "Kyoto – Osaka",
    country: "Nhật Bản",
    tagline: "Cố đô nghìn năm đền cổ & thiên đường ẩm thực Kansai",
    description:
      "Dạo bước rừng tre Arashiyama, chùa Vàng Kinkaku-ji, phố cổ Gion và trải nghiệm lâu đài Osaka cùng Universal Studios.",
    heroImage:
      "https://images.unsplash.com/photo-1545569341-9eb8b30979d9?auto=format&fit=crop&w=1200&q=85",
    bestSeason: "Quanh năm (Đẹp nhất Xuân – Thu)",
    featured: true,
  },
  {
    id: "dest-seoul",
    slug: "seoul-nami",
    name: "Seoul – Đảo Nami",
    country: "Hàn Quốc",
    tagline: "Cung điện Gyeongbokgung & hàng ngân hạnh lãng mạn",
    description:
      "Combo trọn gói đưa đón sân bay Incheon, mặc Hanbok thăm cố cung, dạo đảo Nami và thỏa sức mua sắm Myeongdong.",
    heroImage:
      "https://images.unsplash.com/photo-1506816561089-5cc37b3aa9b0?auto=format&fit=crop&w=1200&q=85",
    bestSeason: "Tháng 4 – 5 & Tháng 9 – 11",
    featured: true,
  },
  {
    id: "dest-singapore",
    slug: "singapore",
    name: "Singapore",
    country: "Singapore",
    tagline: "Thành phố vườn xanh mát & vịnh Marina Bay biểu tượng",
    description:
      "Lý tưởng cho gia đình có trẻ nhỏ với Gardens by the Bay, đảo Sentosa, Thủy cung S.E.A và khách sạn 5★ trung tâm.",
    heroImage:
      "https://images.unsplash.com/photo-1573275497579-fdcdc8a17115?auto=format&fit=crop&w=1200&q=85",
    bestSeason: "Quanh năm",
    featured: true,
  },
  {
    id: "dest-taiwan",
    slug: "dai-bac-cuu-phan",
    name: "Đài Bắc – Cửu Phần",
    country: "Đài Loan",
    tagline: "Phố cổ đèn lồng đỏ & văn hóa trà đạo trên sườn núi",
    description:
      "Thả đèn trời Thập Phần, dạo làng cổ Cửu Phần, ngắm tháp Taipei 101 và thưởng thức chợ đêm Sĩ Lâm.",
    heroImage:
      "https://images.unsplash.com/photo-1618554990350-1e9a181414bd?auto=format&fit=crop&w=1200&q=85",
    bestSeason: "Tháng 10 – Tháng 4",
    featured: false,
  },
  {
    id: "dest-bali",
    slug: "bali-ubud",
    name: "Bali – Ubud",
    country: "Indonesia",
    tagline: "Thiên đường nghỉ dưỡng villa riêng tư & ruộng bậc thang",
    description:
      "Combo trăng mật và nghỉ dưỡng cao cấp với villa hồ bơi vô cực tại Ubud, hoàng hôn đền Uluwatu và spa thảo mộc Bali.",
    heroImage:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005417_3c7632ad-341c-4e40-b370-db3c3aaf479e.png&w=1200&q=85",
    bestSeason: "Tháng 4 – Tháng 10",
    featured: false,
  },
  {
    id: "dest-phuket",
    slug: "phuket",
    name: "Phuket – Đảo Phi Phi",
    country: "Thái Lan",
    tagline: "Biển xanh ngọc bích & du thuyền vịnh Phang Nga",
    description:
      "Combo biển đảo trọn gói gồm vé bay thẳng Phuket, resort sát biển 5★ và tour ca nô riêng khám phá đảo Phi Phi.",
    heroImage:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005413_84e12590-d5b2-4676-9600-c31c6cd0b0f4.png&w=1200&q=85",
    bestSeason: "Tháng 11 – Tháng 4",
    featured: false,
  },
];

const SHARED_GALLERY = [
  "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005420_531ca3bc-da2a-48a8-9506-30b46f6725a5.png&w=1000&q=85",
  "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005422_3d48e291-6d44-46fa-a18e-ab2f7c791839.png&w=1000&q=85",
  "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005426_0b8053b2-b0af-4629-85b1-5800d8f100d0.png&w=1000&q=85",
];

export const SEED_COMBOS: ComboPackage[] = [
  {
    id: "combo-bkk-heritage",
    slug: "combo-bangkok-di-san-ven-song-4n3d",
    title: "Combo Bangkok Di Sản Ven Sông & Chao Phraya 4N3Đ",
    destinationId: "dest-bangkok",
    type: "CA_NHAN",
    days: 4,
    nights: 3,
    priceFrom: 11900000,
    originalPrice: 13800000,
    coverImage:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005347_d7535a9a-29c3-4714-9c2a-4b8934ed1df2.png&w=1200&q=85",
    gallery: [
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005347_d7535a9a-29c3-4714-9c2a-4b8934ed1df2.png&w=1200&q=85",
      ...SHARED_GALLERY,
    ],
    summary:
      "Gói trọn gói cho cá nhân & cặp đôi yêu di sản: vé bay khứ hồi, 3 đêm khách sạn 5★ ven sông Chao Phraya, du thuyền hoàng hôn Wat Arun và xe đưa đón sân bay riêng.",
    includes: [
      "Vé máy bay khứ hồi SGN/HAN ⇄ BKK (7kg xách tay + 20kg ký gửi)",
      "03 đêm khách sạn 5★ hướng sông kèm buffet sáng mỗi ngày",
      "Xe riêng đón tiễn sân bay Suvarnabhumi (BKK)",
      "Du thuyền hoàng hôn ngắm chùa Wat Arun & bữa tối trên sông",
      "Hướng dẫn viên tiếng Việt đồng hành & Bảo hiểm du lịch 1 tỷ đồng",
    ],
    excludes: [
      "Chi phí mua sắm cá nhân & đồ uống gọi thêm tại bữa ăn",
      "Phụ thu phòng đơn (nếu đi 1 mình ở riêng 1 phòng)",
    ],
    itinerary: [
      {
        day: "Ngày 1",
        title: "Bay tới Bangkok · Check-in Riverside & Du thuyền hoàng hôn",
        detail: "Xe Krung Travel đón tại sân bay BKK, nhận phòng khách sạn ven sông và thưởng thức bữa tối du thuyền dưới ánh đèn Wat Arun.",
        meals: "Tối",
      },
      {
        day: "Ngày 2",
        title: "Hoàng Cung · Chùa Wat Pho · Phố cổ Charoen Krung",
        detail: "Khám phá quần thể Hoàng Cung Thái Lan, ghé quán cà phê di sản và tự do mua sắm tại IconSiam.",
        meals: "Sáng, Trưa",
      },
      {
        day: "Ngày 3",
        title: "Chợ nổi bản địa & Ẩm thực đêm Yaowarat",
        detail: "Trải nghiệm thuyền gỗ chợ nổi buổi sáng, chiều tự do spa và tối khám phá phố ẩm thực Chinatown.",
        meals: "Sáng, Trưa",
      },
      {
        day: "Ngày 4",
        title: "Tự do Siam · Xe đưa ra sân bay về Việt Nam",
        detail: "Check-out, gửi hành lý miễn phí trước khi xe tiễn đoàn ra sân bay Suvarnabhumi.",
        meals: "Sáng",
      },
    ],
    hotels: [
      {
        name: "Riverside Teak Villa & Suite",
        stars: 5,
        area: "Khlong San, Bangkok",
        image: SHARED_GALLERY[0],
        note: "Phòng Deluxe hướng sông, có bến thuyền riêng",
      },
    ],
    flightInfo: "Vietnam Airlines / Bangkok Airways · Bay thẳng 2 tiếng · Bao gồm 20kg ký gửi",
    departureCities: ["TP. Hồ Chí Minh", "Hà Nội", "Đà Nẵng"],
    minPax: 1,
    maxPax: 10,
    rating: 4.9,
    reviewsCount: 128,
    featured: true,
    published: true,
    departures: [
      { id: "d-bkk-1", startDate: "2026-12-24", seatsLeft: 6, priceAdult: 11900000, priceChild: 9500000 },
      { id: "d-bkk-2", startDate: "2027-01-08", seatsLeft: 10, priceAdult: 11900000, priceChild: 9500000 },
      { id: "d-bkk-3", startDate: "2027-01-22", seatsLeft: 8, priceAdult: 12500000, priceChild: 9900000 },
    ],
  },
  {
    id: "combo-tokyo-fuji-family",
    slug: "combo-tokyo-nui-phu-si-gia-dinh-5n4d",
    title: "Combo Gia Đình Tokyo – Núi Phú Sĩ – Onsen 5N4Đ",
    destinationId: "dest-tokyo",
    type: "GIA_DINH",
    days: 5,
    nights: 4,
    priceFrom: 28900000,
    originalPrice: 32500000,
    coverImage:
      "https://images.unsplash.com/photo-1744542318508-e936f0b90593?auto=format&fit=crop&w=1200&q=85",
    gallery: [
      "https://images.unsplash.com/photo-1744542318508-e936f0b90593?auto=format&fit=crop&w=1200&q=85",
      "https://images.unsplash.com/photo-1795348770099-0e3394fdd414?auto=format&fit=crop&w=1200&q=85",
      ...SHARED_GALLERY,
    ],
    summary:
      "Thiết kế êm ái cho gia đình nhiều thế hệ: bay thẳng Vietnam Airlines/ANA, 1 đêm Ryokan tắm suối khoáng Onsen ngắm Phú Sĩ và 3 đêm khách sạn trung tâm Tokyo.",
    includes: [
      "Vé máy bay khứ hồi SGN/HAN ⇄ NRT/HND (2 kiện 23kg ký gửi)",
      "03 đêm khách sạn 4★ Shinjuku + 01 đêm Ryokan Onsen Phú Sĩ",
      "Trọn gói visa Nhật Bản (tỉ lệ đậu 99%) & xe du lịch riêng",
      "Vé tham quan TeamLab Planets, du thuyền hồ Ashi & ăn tối cua tuyết",
      "HDV tiếng Việt kinh nghiệm đi cùng đoàn suốt tuyến",
    ],
    excludes: [
      "Tiền tip cho tài xế & HDV địa phương theo thông lệ",
      "Chi tiêu cá nhân ngoài chương trình",
    ],
    itinerary: [
      {
        day: "Ngày 1",
        title: "Bay đêm đi Tokyo · Nghỉ ngơi trên máy bay",
        detail: "HDV đón đoàn tại sân bay Tân Sơn Nhất / Nội Bài làm thủ tục bay thẳng Tokyo.",
        meals: "Trên máy bay",
      },
      {
        day: "Ngày 2",
        title: "Chùa cổ Asakusa · Tháp Tokyo Skytree · Shibuya",
        detail: "Đón bình minh tại Tokyo, tham quan khu phố cổ Asakusa và nhận phòng trung tâm Shinjuku.",
        meals: "Sáng, Trưa, Tối",
      },
      {
        day: "Ngày 3",
        title: "Núi Phú Sĩ · Làng cổ Oshino Hakkai · Tắm Onsen",
        detail: "Chiêm ngưỡng núi Phú Sĩ tại trạm 5 hoặc hồ Kawaguchiko, tối mặc Yukata thưởng thức kaiseki & tắm khoáng nóng.",
        meals: "Sáng, Trưa, Tối",
      },
      {
        day: "Ngày 4",
        title: "Bảo tàng ánh sáng TeamLab · Mua sắm Ginza",
        detail: "Trải nghiệm nghệ thuật số ấn tượng cho trẻ nhỏ và tự do mua sắm tại Ginza / Akihabara.",
        meals: "Sáng, Trưa",
      },
      {
        day: "Ngày 5",
        title: "Chợ cá Tsukiji · Bay về Việt Nam",
        detail: "Thưởng thức sushi tươi sáng sớm trước khi ra sân bay Narita/Haneda đáp chuyến bay về.",
        meals: "Sáng",
      },
    ],
    hotels: [
      {
        name: "Shinjuku Prince Hotel",
        stars: 4,
        area: "Shinjuku, Tokyo",
        image: SHARED_GALLERY[1],
        note: "Hỗ trợ xếp phòng thông nhau cho gia đình",
      },
    ],
    flightInfo: "Vietnam Airlines / All Nippon Airways · 2 kiện 23kg hành lý",
    departureCities: ["TP. Hồ Chí Minh", "Hà Nội"],
    minPax: 2,
    maxPax: 16,
    rating: 4.9,
    reviewsCount: 94,
    featured: true,
    published: true,
    departures: [
      { id: "d-tyo-1", startDate: "2026-12-26", seatsLeft: 5, priceAdult: 28900000, priceChild: 24500000 },
      { id: "d-tyo-2", startDate: "2027-01-15", seatsLeft: 12, priceAdult: 29500000, priceChild: 25000000 },
    ],
  },
  {
    id: "combo-kyoto-osaka-luxury",
    slug: "combo-kyoto-osaka-cung-duong-di-san-5n4d",
    title: "Combo Cao Cấp Kyoto – Osaka – Nara 5N4Đ",
    destinationId: "dest-kyoto",
    type: "CAO_CAP",
    days: 5,
    nights: 4,
    priceFrom: 34900000,
    originalPrice: 38900000,
    coverImage:
      "https://images.unsplash.com/photo-1545569341-9eb8b30979d9?auto=format&fit=crop&w=1200&q=85",
    gallery: [
      "https://images.unsplash.com/photo-1545569341-9eb8b30979d9?auto=format&fit=crop&w=1200&q=85",
      ...SHARED_GALLERY,
    ],
    summary:
      "Trải nghiệm đẳng cấp vùng Kansai: khách sạn 5★ Kyoto, thưởng thức bò Kobe chính hiệu, mặc Kimono dạo phố cổ Gion và vé ưu tiên Universal Studios.",
    includes: [
      "Vé bay khứ hồi hạng Phổ thông đặc biệt / Thương gia tùy chọn",
      "04 đêm khách sạn 5★ trung tâm Kyoto & Osaka",
      "Trọn gói visa, tàu cao tốc Shinkansen & xe riêng đón tiễn",
      "Bữa tối Bò Kobe Teppanyaki & Trải nghiệm trà đạo riêng",
    ],
    excludes: ["Chi tiêu cá nhân", "Tip HDV riêng"],
    itinerary: [
      {
        day: "Ngày 1",
        title: "Bay thẳng Kansai (KIX) · Nhận phòng 5★ Kyoto",
        detail: "Xe riêng đón đoàn về Kyoto, dùng bữa tối chào mừng phong cách Kaiseki.",
        meals: "Tối",
      },
      {
        day: "Ngày 2",
        title: "Rừng tre Arashiyama · Chùa Vàng Kinkaku-ji · Gion",
        detail: "Mặc Kimono dạo bước phố cổ, tham quan các di sản UNESCO nổi tiếng nhất Kyoto.",
        meals: "Sáng, Trưa, Tối",
      },
      {
        day: "Ngày 3",
        title: "Fushimi Inari · Công viên nai Nara · Về Osaka",
        detail: "Check-in cổng trời ngàn cột đỏ, vui đùa cùng đàn nai Nara và di chuyển về Osaka.",
        meals: "Sáng, Trưa",
      },
      {
        day: "Ngày 4",
        title: "Lâu đài Osaka · Kobe Teppanyaki · Dotonbori",
        detail: "Thưởng thức thịt bò Kobe thượng hạng và khám phá ẩm thực đêm Dotonbori.",
        meals: "Sáng, Tối",
      },
      {
        day: "Ngày 5",
        title: "Mua sắm Shinsaibashi · Bay về Việt Nam",
        detail: "Xe đưa đoàn ra sân bay Kansai hoàn thuế và bay về.",
        meals: "Sáng",
      },
    ],
    hotels: [
      {
        name: "Kyoto Granbell & St. Regis Osaka",
        stars: 5,
        area: "Gion & Trung tâm Osaka",
        image: SHARED_GALLERY[2],
        note: "Vị trí đi bộ ra phố cổ và ga trung tâm",
      },
    ],
    flightInfo: "Vietnam Airlines bay thẳng Kansai (KIX)",
    departureCities: ["TP. Hồ Chí Minh", "Hà Nội"],
    minPax: 2,
    maxPax: 8,
    rating: 5.0,
    reviewsCount: 64,
    featured: true,
    published: true,
    departures: [
      { id: "d-kyo-1", startDate: "2026-12-29", seatsLeft: 4, priceAdult: 34900000, priceChild: 29900000 },
      { id: "d-kyo-2", startDate: "2027-02-04", seatsLeft: 6, priceAdult: 34900000, priceChild: 29900000 },
    ],
  },
  {
    id: "combo-seoul-nami-personal",
    slug: "combo-seoul-dao-nami-mua-le-hoi-4n3d",
    title: "Combo Seoul – Đảo Nami – Tháp Namsan 4N3Đ",
    destinationId: "dest-seoul",
    type: "CA_NHAN",
    days: 4,
    nights: 3,
    priceFrom: 15900000,
    originalPrice: 18200000,
    coverImage:
      "https://images.unsplash.com/photo-1506816561089-5cc37b3aa9b0?auto=format&fit=crop&w=1200&q=85",
    gallery: [
      "https://images.unsplash.com/photo-1506816561089-5cc37b3aa9b0?auto=format&fit=crop&w=1200&q=85",
      ...SHARED_GALLERY,
    ],
    summary:
      "Lịch trình năng động khám phá Seoul hiện đại và đảo Nami thơ mộng, đã bao gồm vé bay khứ hồi, visa đoàn Hàn Quốc, khách sạn 4★ Myeongdong và BBQ Hàn Quốc.",
    includes: [
      "Vé máy bay khứ hồi SGN/HAN ⇄ ICN (20kg ký gửi)",
      "03 đêm khách sạn 4★ ngay khu Myeongdong",
      "Visa Hàn Quốc trọn gói & xe đưa đón suốt tuyến",
      "Mặc Hanbok thăm cung Gyeongbokgung, vé phà đảo Nami & Tháp Namsan",
    ],
    excludes: ["Chi phí mua sắm mỹ phẩm, thời trang", "Bảo hiểm mở rộng"],
    itinerary: [
      {
        day: "Ngày 1",
        title: "Bay tới Incheon · Check-in Myeongdong",
        detail: "Xe đón từ sân bay Incheon về trung tâm Seoul, tự do dạo phố đêm Myeongdong.",
        meals: "Tối",
      },
      {
        day: "Ngày 2",
        title: "Đảo Nami · Tháp Namsan khóa tình yêu",
        detail: "Chụp ảnh hàng cây thủy sam đảo Nami và ngắm hoàng hôn toàn cảnh Seoul từ tháp Namsan.",
        meals: "Sáng, Trưa, Tối",
      },
      {
        day: "Ngày 3",
        title: "Cung Gyeongbokgung · Làng cổ Bukchon · Hongdae",
        detail: "Trải nghiệm Hanbok truyền thống, cà phê tại Bukchon và dạo phố trẻ Hongdae.",
        meals: "Sáng, Trưa",
      },
      {
        day: "Ngày 4",
        title: "Thư viện Starfield COEX · Bay về Việt Nam",
        detail: "Check-in thư viện khổng lồ và di chuyển ra sân bay Incheon bay về.",
        meals: "Sáng",
      },
    ],
    hotels: [
      {
        name: "L7 Myeongdong by Lotte",
        stars: 4,
        area: "Myeongdong, Seoul",
        image: SHARED_GALLERY[1],
        note: "Cách ga tàu điện Myeongdong 2 phút đi bộ",
      },
    ],
    flightInfo: "Korean Air / Vietjet Air · Bay thẳng Incheon (ICN)",
    departureCities: ["TP. Hồ Chí Minh", "Hà Nội", "Đà Nẵng"],
    minPax: 1,
    maxPax: 12,
    rating: 4.8,
    reviewsCount: 152,
    featured: true,
    published: true,
    departures: [
      { id: "d-sel-1", startDate: "2026-12-23", seatsLeft: 9, priceAdult: 15900000, priceChild: 13500000 },
      { id: "d-sel-2", startDate: "2027-01-10", seatsLeft: 14, priceAdult: 15900000, priceChild: 13500000 },
    ],
  },
  {
    id: "combo-singapore-family",
    slug: "combo-singapore-gardens-sentosa-gia-dinh-4n3d",
    title: "Combo Gia Đình Singapore – Gardens by the Bay – Sentosa 4N3Đ",
    destinationId: "dest-singapore",
    type: "GIA_DINH",
    days: 4,
    nights: 3,
    priceFrom: 14500000,
    originalPrice: 16800000,
    coverImage:
      "https://images.unsplash.com/photo-1573275497579-fdcdc8a17115?auto=format&fit=crop&w=1200&q=85",
    gallery: [
      "https://images.unsplash.com/photo-1573275497579-fdcdc8a17115?auto=format&fit=crop&w=1200&q=85",
      "https://images.unsplash.com/photo-1593152399172-9277bfd12c6e?auto=format&fit=crop&w=1200&q=85",
      ...SHARED_GALLERY,
    ],
    summary:
      "Combo không cần visa cho cả gia đình: bay thẳng Changi, 3 đêm khách sạn 4–5★, vé Gardens by the Bay, đảo Sentosa và thưởng thức cua sốt ớt.",
    includes: [
      "Vé bay khứ hồi SGN/HAN ⇄ SIN (20kg ký gửi)",
      "03 đêm khách sạn 4★ trung tâm Orchard / Marina Bay",
      "Vé Cloud Forest & Flower Dome + Nhạc nước Wings of Time",
      "Xe riêng đưa đón sân bay Changi & HDV nhiệt tình",
    ],
    excludes: ["Vé Universal Studios (tùy chọn nâng cấp)", "Chi tiêu cá nhân"],
    itinerary: [
      {
        day: "Ngày 1",
        title: "Sân bay Jewel Changi · Vịnh Marina Bay",
        detail: "Check-in thác nước Jewel, nhận phòng trung tâm và xem show ánh sáng Spectra tối.",
        meals: "Tối",
      },
      {
        day: "Ngày 2",
        title: "Gardens by the Bay · Công viên Sư tử biển",
        detail: "Khám phá nhà kính hoa nhiệt đới khổng lồ và thưởng thức cơm gà Hải Nam.",
        meals: "Sáng, Trưa",
      },
      {
        day: "Ngày 3",
        title: "Trọn ngày vui chơi đảo Sentosa",
        detail: "Thăm thủy cung S.E.A Aquarium, đi cáp treo ngắm biển và xem nhạc nước tối.",
        meals: "Sáng, Trưa, Tối",
      },
      {
        day: "Ngày 4",
        title: "Mua sắm Orchard Road · Bay về Việt Nam",
        detail: "Tự do mua sắm trước khi xe đưa đoàn ra sân bay Changi.",
        meals: "Sáng",
      },
    ],
    hotels: [
      {
        name: "Parkroyal Collection Marina Bay",
        stars: 5,
        area: "Marina Bay, Singapore",
        image: SHARED_GALLERY[0],
        note: "Có hồ bơi trẻ em & phòng gia đình",
      },
    ],
    flightInfo: "Singapore Airlines / Vietnam Airlines · Không cần Visa",
    departureCities: ["TP. Hồ Chí Minh", "Hà Nội"],
    minPax: 2,
    maxPax: 15,
    rating: 4.9,
    reviewsCount: 112,
    featured: true,
    published: true,
    departures: [
      { id: "d-sin-1", startDate: "2026-12-25", seatsLeft: 7, priceAdult: 14500000, priceChild: 11900000 },
      { id: "d-sin-2", startDate: "2027-01-12", seatsLeft: 11, priceAdult: 14500000, priceChild: 11900000 },
    ],
  },
  {
    id: "combo-taiwan-jiufen",
    slug: "combo-dai-bac-cuu-phan-tha-den-troi-4n3d",
    title: "Combo Đài Bắc – Cửu Phần – Thập Phần 4N3Đ",
    destinationId: "dest-taiwan",
    type: "CA_NHAN",
    days: 4,
    nights: 3,
    priceFrom: 13400000,
    originalPrice: 15200000,
    coverImage:
      "https://images.unsplash.com/photo-1618554990350-1e9a181414bd?auto=format&fit=crop&w=1200&q=85",
    gallery: [
      "https://images.unsplash.com/photo-1618554990350-1e9a181414bd?auto=format&fit=crop&w=1200&q=85",
      "https://images.unsplash.com/photo-1790969742960-ebcfced1baaa?auto=format&fit=crop&w=1200&q=85",
      ...SHARED_GALLERY,
    ],
    summary:
      "Đặt trọn gói bay thẳng Đào Viên, hỗ trợ e-visa Quan Hồng nhanh gọn, thả đèn trời Thập Phần, thưởng trà trên núi Cửu Phần và chợ đêm Sĩ Lâm.",
    includes: [
      "Vé bay khứ hồi SGN/HAN ⇄ TPE (20kg hành lý)",
      "03 đêm khách sạn 4★ gần ga Ximending",
      "Hỗ trợ thủ tục visa Đài Loan & xe du lịch riêng",
      "Lồng đèn trời Thập Phần, vé đài quan sát Taipei 101 & lẩu Mala",
    ],
    excludes: ["Chi phí cá nhân", "Tip HDV địa phương"],
    itinerary: [
      {
        day: "Ngày 1",
        title: "Bay đến Đài Bắc · Dạo phố đêm Tây Môn Đinh",
        detail: "Đón sân bay Đào Viên, nhận phòng và thưởng thức trà sữa trân châu nguyên bản.",
        meals: "Tối",
      },
      {
        day: "Ngày 2",
        title: "Làng cổ Thập Phần · Làng đèn lồng Cửu Phần",
        detail: "Viết điều ước thả đèn trời và ngắm hoàng hôn mây núi tại tiệm trà cổ Cửu Phần.",
        meals: "Sáng, Trưa, Tối",
      },
      {
        day: "Ngày 3",
        title: "Tháp Taipei 101 · Đài Tưởng Niệm Trung Chính · Chợ đêm Sĩ Lâm",
        detail: "Khám phá kiến trúc biểu tượng Đài Bắc và thiên đường ẩm thực chợ đêm.",
        meals: "Sáng, Trưa",
      },
      {
        day: "Ngày 4",
        title: "Làng văn hóa & Mua bánh dứa · Bay về",
        detail: "Mua đặc sản Đài Loan trước khi xe đưa ra sân bay Đào Viên.",
        meals: "Sáng",
      },
    ],
    hotels: [
      {
        name: "amba Taipei Ximending",
        stars: 4,
        area: "Ximending, Đài Bắc",
        image: SHARED_GALLERY[2],
        note: "Ngay trung tâm mua sắm & ga MRT",
      },
    ],
    flightInfo: "EVA Air / China Airlines · Bay thẳng 3g 15p",
    departureCities: ["TP. Hồ Chí Minh", "Hà Nội"],
    minPax: 1,
    maxPax: 12,
    rating: 4.8,
    reviewsCount: 83,
    featured: false,
    published: true,
    departures: [
      { id: "d-tpe-1", startDate: "2026-12-28", seatsLeft: 8, priceAdult: 13400000, priceChild: 11200000 },
      { id: "d-tpe-2", startDate: "2027-01-19", seatsLeft: 10, priceAdult: 13400000, priceChild: 11200000 },
    ],
  },
  {
    id: "combo-bali-honeymoon",
    slug: "combo-trang-mat-bali-ubud-villa-rieng-4n3d",
    title: "Combo Trăng Mật Bali – Villa Hồ Bơi Riêng Ubud 4N3Đ",
    destinationId: "dest-bali",
    type: "HONEYMOON",
    days: 4,
    nights: 3,
    priceFrom: 18500000,
    originalPrice: 21500000,
    coverImage:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005417_3c7632ad-341c-4e40-b370-db3c3aaf479e.png&w=1200&q=85",
    gallery: [
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005417_3c7632ad-341c-4e40-b370-db3c3aaf479e.png&w=1200&q=85",
      ...SHARED_GALLERY,
    ],
    summary:
      "Gói trăng mật riêng tư tuyệt đối cho cặp đôi: bay thẳng Bali, 3 đêm Pool Villa giữa rừng Ubud, bữa sáng nổi trên hồ, spa cặp đôi và tiệc tối nến bên biển Jimbaran.",
    includes: [
      "Vé máy bay khứ hồi SGN/HAN ⇄ DPS (20kg ký gửi)",
      "03 đêm Private Pool Villa 5★ tại Ubud (trang trí hoa cưới miễn phí)",
      "01 bữa sáng nổi Floating Breakfast & 01 buổi Spa Balinese 90 phút cho 2 người",
      "Xe riêng 4 chỗ & tài xế kiêm hướng dẫn viên suốt 4 ngày",
    ],
    excludes: ["Chi phí nâng cấp resort ven biển Seminyak", "Đồ uống có cồn gọi thêm"],
    itinerary: [
      {
        day: "Ngày 1",
        title: "Đáp sân bay Ngurah Rai · Nhận Private Pool Villa",
        detail: "Tài xế riêng đón với vòng hoa sứ, check-in villa giữa thung lũng xanh Ubud.",
        meals: "Tối lãng mạn",
      },
      {
        day: "Ngày 2",
        title: "Floating Breakfast · Ruộng bậc thang Tegalalang · Spa cặp đôi",
        detail: "Thưởng thức bữa sáng nổi trên hồ riêng, chụp ảnh xích đu rừng nhiệt đới và thư giãn spa.",
        meals: "Sáng, Trưa",
      },
      {
        day: "Ngày 3",
        title: "Đền Uluwatu · Vũ điệu Kecak & Bữa tối hải sản Jimbaran",
        detail: "Ngắm hoàng hôn vách đá Ấn Độ Dương và dùng tiệc tối nến trên bãi cát.",
        meals: "Sáng, Tối",
      },
      {
        day: "Ngày 4",
        title: "Nghỉ dưỡng thư giãn · Bay về Việt Nam",
        detail: "Trả phòng muộn miễn phí đến 14h00 trước khi ra sân bay.",
        meals: "Sáng",
      },
    ],
    hotels: [
      {
        name: "Palm Court Ubud Sanctuary",
        stars: 5,
        area: "Ubud, Bali",
        image: SHARED_GALLERY[0],
        note: "100% biệt thự hồ bơi riêng tư",
      },
    ],
    flightInfo: "Vietjet Air / Garuda Indonesia · Bay thẳng Denpasar (DPS)",
    departureCities: ["TP. Hồ Chí Minh", "Hà Nội"],
    minPax: 2,
    maxPax: 2,
    rating: 5.0,
    reviewsCount: 76,
    featured: true,
    published: true,
    departures: [
      { id: "d-dps-1", startDate: "2026-12-27", seatsLeft: 3, priceAdult: 18500000, priceChild: 18500000 },
      { id: "d-dps-2", startDate: "2027-01-14", seatsLeft: 5, priceAdult: 18500000, priceChild: 18500000 },
    ],
  },
  {
    id: "combo-bangkok-mice-group",
    slug: "combo-doan-doanh-nghiep-bangkok-pattaya-mice-4n3d",
    title: "Combo Theo Đoàn & Doanh Nghiệp Bangkok – Pattaya MICE 4N3Đ",
    destinationId: "dest-bangkok",
    type: "DOAN",
    days: 4,
    nights: 3,
    priceFrom: 8900000,
    originalPrice: 10500000,
    coverImage:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005414_da006178-018e-4ed8-b340-f6a70f18f1bc.png&w=1200&q=85",
    gallery: [
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005414_da006178-018e-4ed8-b340-f6a70f18f1bc.png&w=1200&q=85",
      ...SHARED_GALLERY,
    ],
    summary:
      "Giải pháp trọn gói cho đoàn công ty 15–100+ khách: vé đoàn giá ưu đãi, khách sạn 5★ phòng hội nghị, tổ chức Team Building bãi biển và Gala Dinner âm thanh ánh sáng.",
    includes: [
      "Vé máy bay khứ hồi đoàn (hỗ trợ check-in quầy riêng)",
      "03 đêm khách sạn 5★ tiêu chuẩn phòng đôi + 1 đêm Gala Dinner riêng",
      "Xe 45 chỗ đời mới suốt tuyến + MC & Ekip tổ chức Team Building",
      "Banner, backdrop công ty, bảo hiểm đoàn mức cao & xuất hóa đơn VAT",
    ],
    excludes: ["Chi phí ca sĩ / DJ khách mời riêng (báo giá theo yêu cầu)"],
    itinerary: [
      {
        day: "Ngày 1",
        title: "Bay tới Bangkok · Di chuyển Pattaya · Team Building bãi biển",
        detail: "Đoàn tập trung check-in riêng, về Pattaya nhận resort và tham gia trò chơi gắn kết đội ngũ.",
        meals: "Trưa, Tối",
      },
      {
        day: "Ngày 2",
        title: "Đảo San Hô Coral · Đêm Gala Dinner Doanh Nghiệp",
        detail: "Vui chơi biển buổi sáng, tối tổ chức Gala Dinner vinh danh nhân sự kèm âm thanh ánh sáng.",
        meals: "Sáng, Trưa, Gala",
      },
      {
        day: "Ngày 3",
        title: "Về Bangkok · Hội thảo MICE / Buffet Baiyoke 86 tầng",
        detail: "Họp tổng kết nửa ngày hoặc tham quan thành phố và thưởng thức buffet toàn cảnh Bangkok.",
        meals: "Sáng, Trưa, Tối",
      },
      {
        day: "Ngày 4",
        title: "Chùa Phật Vàng · Mua sắm Big C · Bay về Việt Nam",
        detail: "Xe đưa đoàn ra sân bay BKK hoàn tất hành trình gắn kết.",
        meals: "Sáng, Trưa",
      },
    ],
    hotels: [
      {
        name: "Grand River Residence & Pattaya Ocean Wing",
        stars: 5,
        area: "Charoen Krung & Pattaya",
        image: SHARED_GALLERY[2],
        note: "Có Ballroom 200 khách & bãi biển tổ chức Team Building",
      },
    ],
    flightInfo: "Hỗ trợ giữ vé đoàn Vietnam Airlines / Vietjet theo số lượng",
    departureCities: ["TP. Hồ Chí Minh", "Hà Nội", "Đà Nẵng", "Cần Thơ"],
    minPax: 10,
    maxPax: 120,
    rating: 4.9,
    reviewsCount: 58,
    featured: true,
    published: true,
    departures: [
      { id: "d-mice-1", startDate: "2027-01-05", seatsLeft: 45, priceAdult: 8900000, priceChild: 7400000 },
      { id: "d-mice-2", startDate: "2027-01-18", seatsLeft: 60, priceAdult: 8900000, priceChild: 7400000 },
    ],
  },
  {
    id: "combo-phuket-honeymoon",
    slug: "combo-phuket-dao-phi-phi-resort-bien-4n3d",
    title: "Combo Phuket – Đảo Phi Phi – Du Thuyền Hoàng Hôn 4N3Đ",
    destinationId: "dest-phuket",
    type: "HONEYMOON",
    days: 4,
    nights: 3,
    priceFrom: 12900000,
    originalPrice: 14900000,
    coverImage:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005413_84e12590-d5b2-4676-9600-c31c6cd0b0f4.png&w=1200&q=85",
    gallery: [
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005413_84e12590-d5b2-4676-9600-c31c6cd0b0f4.png&w=1200&q=85",
      ...SHARED_GALLERY,
    ],
    summary:
      "Kỳ nghỉ biển nhiệt đới trọn gói tại Phuket: bay thẳng, resort 5★ sát bãi biển Kata, tour đảo Phi Phi & Maya Bay bằng tàu cao tốc.",
    includes: [
      "Vé bay khứ hồi SGN/HAN ⇄ HKT (20kg ký gửi)",
      "03 đêm Resort 5★ sát biển Phuket kèm buffet sáng",
      "Tour đảo Phi Phi – Vịnh Maya lặn ngắm san hô & ăn trưa trên đảo",
      "Xe riêng đón tiễn sân bay Phuket & HDV hỗ trợ 24/7",
    ],
    excludes: ["Trò chơi mô tô nước, dù lượn tự túc"],
    itinerary: [
      {
        day: "Ngày 1",
        title: "Đáp Phuket · Nhận Resort biển & Phố cổ Phuket Town",
        detail: "Xe đón sân bay về resort, chiều dạo phố cổ kiến trúc Sino-Portuguese đầy màu sắc.",
        meals: "Tối",
      },
      {
        day: "Ngày 2",
        title: "Khám phá Đảo Phi Phi & Vịnh Maya Bay",
        detail: "Lặn ngắm san hô nước trong vắt và chiêm ngưỡng vịnh biển đẹp nhất Thái Lan.",
        meals: "Sáng, Trưa",
      },
      {
        day: "Ngày 3",
        title: "Du thuyền Catamaran ngắm hoàng hôn Promthep",
        detail: "Thư giãn trên boong tàu giữa biển Andaman và tiệc tối hải sản.",
        meals: "Sáng, Tối",
      },
      {
        day: "Ngày 4",
        title: "Tắm biển tự do · Bay về Việt Nam",
        detail: "Thư giãn hồ bơi resort trước giờ ra sân bay HKT.",
        meals: "Sáng",
      },
    ],
    hotels: [
      {
        name: "Skyline Kata Beach Resort",
        stars: 5,
        area: "Kata Beach, Phuket",
        image: SHARED_GALLERY[1],
        note: "Có hồ bơi hướng biển và bar hoàng hôn",
      },
    ],
    flightInfo: "Vietjet Air / Thai Airways · Bay thẳng Phuket (HKT)",
    departureCities: ["TP. Hồ Chí Minh", "Hà Nội"],
    minPax: 2,
    maxPax: 10,
    rating: 4.8,
    reviewsCount: 69,
    featured: false,
    published: true,
    departures: [
      { id: "d-hkt-1", startDate: "2026-12-30", seatsLeft: 6, priceAdult: 12900000, priceChild: 10400000 },
      { id: "d-hkt-2", startDate: "2027-01-20", seatsLeft: 12, priceAdult: 12900000, priceChild: 10400000 },
    ],
  },
  {
    id: "combo-singapore-mice-group",
    slug: "combo-doan-singapore-hoi-nghi-team-building-3n2d",
    title: "Combo Đoàn Doanh Nghiệp Singapore – MICE & Sentosa 3N2Đ",
    destinationId: "dest-singapore",
    type: "DOAN",
    days: 3,
    nights: 2,
    priceFrom: 15800000,
    originalPrice: 17900000,
    coverImage:
      "https://images.unsplash.com/photo-1593152399172-9277bfd12c6e?auto=format&fit=crop&w=1200&q=85",
    gallery: [
      "https://images.unsplash.com/photo-1593152399172-9277bfd12c6e?auto=format&fit=crop&w=1200&q=85",
      "https://images.unsplash.com/photo-1573275497579-fdcdc8a17115?auto=format&fit=crop&w=1200&q=85",
      ...SHARED_GALLERY,
    ],
    summary:
      "Combo ngắn ngày hiệu quả cho doanh nghiệp đi khảo sát, kết nối đối tác hoặc du lịch khen thưởng tại đảo quốc Sư Tử.",
    includes: [
      "Vé bay khứ hồi Singapore Airlines / Vietnam Airlines",
      "02 đêm khách sạn 5★ có phòng họp nửa ngày",
      "Xe 45 chỗ đón tiễn & 01 bữa tiệc tối công ty",
      "Xuất hóa đơn VAT & nhân sự điều phối đoàn đi kèm",
    ],
    excludes: ["Chi phí thuê thiết bị dịch thuật cabin"],
    itinerary: [
      {
        day: "Ngày 1",
        title: "Bay tới Changi · City Tour & Tiệc tối kết nối",
        detail: "Đón đoàn tại Changi, tham quan Marina Bay và dùng tiệc tối ấm cúng.",
        meals: "Trưa, Tối",
      },
      {
        day: "Ngày 2",
        title: "Hội thảo buổi sáng · Team Building tại Sentosa",
        detail: "Họp tổng kết buổi sáng và tham gia hoạt động ngoài trời tại bãi biển Sentosa.",
        meals: "Sáng, Trưa, Tối",
      },
      {
        day: "Ngày 3",
        title: "Gardens by the Bay · Jewel Changi & Bay về",
        detail: "Tham quan vườn siêu cây và ra sân bay đáp chuyến bay chiều.",
        meals: "Sáng",
      },
    ],
    hotels: [
      {
        name: "Suntec City Business Hotel",
        stars: 5,
        area: "Marina Centre, Singapore",
        image: SHARED_GALLERY[2],
        note: "Liền kề trung tâm hội nghị Suntec",
      },
    ],
    flightInfo: "Singapore Airlines · Giờ bay đẹp đi sáng về chiều",
    departureCities: ["TP. Hồ Chí Minh", "Hà Nội"],
    minPax: 10,
    maxPax: 80,
    rating: 4.9,
    reviewsCount: 41,
    featured: false,
    published: true,
    departures: [
      { id: "d-sinm-1", startDate: "2027-01-11", seatsLeft: 30, priceAdult: 15800000, priceChild: 13500000 },
    ],
  },
  {
    id: "combo-bangkok-luxury-5d",
    slug: "combo-cao-cap-bangkok-suothuyen-5-sao-5n4d",
    title: "Combo Cao Cấp Bangkok – Private Pier & Fine Dining 5N4Đ",
    destinationId: "dest-bangkok",
    type: "CAO_CAP",
    days: 5,
    nights: 4,
    priceFrom: 21900000,
    originalPrice: 25400000,
    coverImage:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005405_6867b7fa-e6ec-4c5c-a810-aea29a94cce4.png&w=1200&q=85",
    gallery: [
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005405_6867b7fa-e6ec-4c5c-a810-aea29a94cce4.png&w=1200&q=85",
      ...SHARED_GALLERY,
    ],
    summary:
      "Phiên bản nghỉ dưỡng thượng lưu với dịch vụ đón Fast-Track sân bay BKK, 4 đêm biệt thự gỗ tếch riêng tư, du thuyền riêng và bữa tối Michelin.",
    includes: [
      "Vé bay khứ hồi Thai Airways / Vietnam Airlines (lounge sân bay)",
      "Dịch vụ VIP Fast-Track & Limousine đón tại sân bay Suvarnabhumi",
      "04 đêm biệt thự 5★ ven sông & 01 bữa tối Michelin Tasting Menu",
      "Thuyền riêng 4 tiếng & HDV bản địa phục vụ riêng theo nhóm",
    ],
    excludes: ["Rượu vang chọn thêm ngoài thực đơn"],
    itinerary: [
      {
        day: "Ngày 1",
        title: "VIP Fast-Track BKK · Limousine về biệt thự Thonburi",
        detail: "Không phải xếp hàng nhập cảnh, xe sang đưa thẳng về biệt thự vườn nhận phòng.",
        meals: "Tối",
      },
      {
        day: "Ngày 2",
        title: "Du thuyền riêng Chao Phraya · Trà chiều cổ điển",
        detail: "Thuyền riêng đón tận bến villa thăm các ngôi chùa di sản theo nhịp độ thư thả.",
        meals: "Sáng, Trưa",
      },
      {
        day: "Ngày 3",
        title: "Spa Hoàng Gia · Fine Dining Michelin Star",
        detail: "Trải nghiệm liệu trình trị liệu 120 phút và thực đơn 7 món đặc sắc.",
        meals: "Sáng, Tối",
      },
      {
        day: "Ngày 4",
        title: "Private Shopping & Skybar Mahanakhon tầng 78",
        detail: "Thư giãn hoàn toàn theo lịch trình tùy chỉnh cùng tài xế riêng.",
        meals: "Sáng",
      },
      {
        day: "Ngày 5",
        title: "Check-out muộn · Limousine tiễn sân bay",
        detail: "Sử dụng phòng chờ thương gia trước giờ bay về.",
        meals: "Sáng",
      },
    ],
    hotels: [
      {
        name: "Baan Suan Heritage Sanctuary",
        stars: 5,
        area: "Thonburi, Bangkok",
        image: SHARED_GALLERY[0],
        note: "Biệt thự gỗ tếch riêng tư 800m²",
      },
    ],
    flightInfo: "Thai Airways / Vietnam Airlines · Hỗ trợ hạng Thương gia",
    departureCities: ["TP. Hồ Chí Minh", "Hà Nội"],
    minPax: 2,
    maxPax: 6,
    rating: 5.0,
    reviewsCount: 49,
    featured: true,
    published: true,
    departures: [
      { id: "d-bkkv-1", startDate: "2026-12-31", seatsLeft: 4, priceAdult: 21900000, priceChild: 18500000 },
      { id: "d-bkkv-2", startDate: "2027-01-16", seatsLeft: 6, priceAdult: 21900000, priceChild: 18500000 },
    ],
  },
];

export function formatVnd(amount: number): string {
  return `${Math.round(amount).toLocaleString("vi-VN")}₫`;
}
