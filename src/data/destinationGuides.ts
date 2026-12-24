export interface DestinationAttraction {
  name: string;
  district: string;
  bestTime: string;
  description: string;
}

export interface DestinationCulinaryItem {
  dish: string;
  spot: string;
  note: string;
}

export interface DestinationReviewItem {
  id: string;
  author: string;
  avatar: string;
  travelType: string;
  visitedAt: string;
  rating: number;
  title: string;
  comment: string;
  tags: string[];
}

export interface DestinationGalleryPhoto {
  url: string;
  caption: string;
}

export interface DestinationRichGuide {
  slug: string;
  highlightsSummary: string[];
  introParagraphs: string[];
  weatherNote: string;
  currencyAndPay: string;
  transportTip: string;
  etiquetteTip: string;
  attractions: DestinationAttraction[];
  culinary: DestinationCulinaryItem[];
  gallery: DestinationGalleryPhoto[];
  reviews: DestinationReviewItem[];
}

const AV1 =
  "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005635_2bc44540-0fec-4b94-9f47-722c00c851dd.png&w=120&q=85";
const AV2 =
  "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005635_fee8e948-a5dc-4e86-9ecc-dc8dbce6b660.png&w=120&q=85";
const AV3 =
  "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005635_ce259660-2765-42ee-a5b0-3afee70b11aa.png&w=120&q=85";

const IMG_BKK_SKY =
  "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005348_d02f5076-330a-4062-960b-b000a310d6e4.png&w=1400&q=85";
const IMG_BKK_TEAK =
  "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005347_2a7781a6-ffd1-48f1-bb19-051b67063047.png&w=1400&q=85";
const IMG_BKK_PRANG =
  "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005347_73725010-6ca6-46d8-a732-fc33275a02e0.png&w=1400&q=85";
const IMG_BKK_VILLA =
  "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005347_d7535a9a-29c3-4714-9c2a-4b8934ed1df2.png&w=1200&q=85";
const IMG_BKK_INT1 =
  "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005420_531ca3bc-da2a-48a8-9506-30b46f6725a5.png&w=1000&q=85";
const IMG_BKK_INT2 =
  "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005422_3d48e291-6d44-46fa-a18e-ab2f7c791839.png&w=1000&q=85";
const IMG_BKK_INT3 =
  "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005426_0b8053b2-b0af-4629-85b1-5800d8f100d0.png&w=1000&q=85";

const IMG_TOKYO =
  "https://images.unsplash.com/photo-1744542318508-e936f0b90593?auto=format&fit=crop&w=1200&q=85";
const IMG_FUJI =
  "https://images.unsplash.com/photo-1795348770099-0e3394fdd414?auto=format&fit=crop&w=1200&q=85";
const IMG_KYOTO =
  "https://images.unsplash.com/photo-1545569341-9eb8b30979d9?auto=format&fit=crop&w=1200&q=85";
const IMG_SEOUL =
  "https://images.unsplash.com/photo-1506816561089-5cc37b3aa9b0?auto=format&fit=crop&w=1200&q=85";
const IMG_SINGAPORE =
  "https://images.unsplash.com/photo-1573275497579-fdcdc8a17115?auto=format&fit=crop&w=1200&q=85";
const IMG_SINGAPORE_2 =
  "https://images.unsplash.com/photo-1593152399172-9277bfd12c6e?auto=format&fit=crop&w=1200&q=85";
const IMG_TAIWAN =
  "https://images.unsplash.com/photo-1618554990350-1e9a181414bd?auto=format&fit=crop&w=1200&q=85";
const IMG_TAIWAN_2 =
  "https://images.unsplash.com/photo-1790969742960-ebcfced1baaa?auto=format&fit=crop&w=1200&q=85";
const IMG_BALI =
  "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005417_3c7632ad-341c-4e40-b370-db3c3aaf479e.png&w=1200&q=85";
const IMG_PHUKET =
  "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005413_84e12590-d5b2-4676-9600-c31c6cd0b0f4.png&w=1200&q=85";

export const DESTINATION_GUIDES: Record<string, DestinationRichGuide> = {
  bangkok: {
    slug: "bangkok",
    highlightsSummary: [
      "Miễn visa nhập cảnh 60 ngày cho công dân Việt Nam",
      "Bay thẳng chỉ 1 giờ 50 phút từ TP.HCM / Hà Nội",
      "Thiên đường ẩm thực Michelin đường phố & khách sạn 5★ ven sông",
    ],
    introParagraphs: [
      "Bangkok (Krung Thep — Thành phố của những thiên thần) là nơi quá khứ hoàng kim của Xiêm La và nhịp sống đô thị hiện đại giao thoa mượt mà bên dòng sông Chao Phraya. Chỉ cách Việt Nam chưa đầy 2 giờ bay thẳng, thành phố chào đón du khách bằng những mái chùa dát vàng lấp lánh dưới nắng sớm, tiếng chuông gió ngân vang tại Wat Arun và mùi thơm quyến rũ từ hàng ngàn xe ẩm thực đường phố.",
      "Điểm cuốn hút nhất của Bangkok nằm ở sự tương phản đầy mê hoặc: buổi sáng bạn có thể đi thuyền gỗ len lỏi qua những ngôi nhà sàn trăm tuổi ở Thonburi, buổi trưa thưởng thức cà phê specialty tại khu phố sáng tạo Charoen Krung – Talat Noi, chiều mua sắm tại ICONSIAM hay Siam Paragon, và khi hoàng hôn buông xuống thì nâng ly trên những skybar tầng 78 ngắm toàn cảnh đường chân trời rực rỡ.",
    ],
    weatherNote: "Mát mẻ, ít mưa nhất từ tháng 11 đến tháng 3 (24–31°C). Tháng 4 rộn ràng lễ hội té nước Songkran.",
    currencyAndPay: "Baht Thái (THB). Thanh toán QR ngân hàng Việt Nam (PromptPay) dùng được ở nhiều cửa hàng và trung tâm lớn.",
    transportTip: "Kết hợp tàu điện BTS/MRT và thuyền Chao Phraya Express để tránh kẹt xe giờ cao điểm; đặt Grab/Bolt minh bạch giá.",
    etiquetteTip: "Mặc trang phục kín vai và qua gối khi vào Hoàng Cung, Wat Phra Kaew và Wat Arun; tháo giày trước khi bước vào điện thờ.",
    attractions: [
      {
        name: "Hoàng Cung (Grand Palace) & Chùa Phật Ngọc Wat Phra Kaew",
        district: "Phra Nakhon · Phố cổ",
        bestTime: "08:30 – 10:30 sáng",
        description: "Quần thể kiến trúc hoàng gia lộng lẫy bậc nhất Đông Nam Á với bảo tháp dát vàng, tranh tường Ramakien và tượng Phật Ngọc linh thiêng.",
      },
      {
        name: "Chùa Bình Minh Wat Arun & Bờ sông Thonburi",
        district: "Bangkok Yai · Bờ Tây sông Chao Phraya",
        bestTime: "16:30 – 18:30 hoàng hôn",
        description: "Ngọn tháp trung tâm cao 70m khảm hàng triệu mảnh sứ Trung Hoa nhiều màu, rực sáng phản chiếu xuống mặt sông lúc hoàng hôn.",
      },
      {
        name: "Phố ẩm thực đêm Yaowarat (Chinatown) & Talat Noi",
        district: "Samphanthawong",
        bestTime: "18:30 – 22:30",
        description: "Con đường ánh đèn neon trứ danh với hủ tiếu mì cua, chè tổ yến, xôi xoài và khu hẻm nghệ thuật graffiti cổ Talat Noi ngay cạnh.",
      },
      {
        name: "Tổ hợp ven sông ICONSIAM & Thonglor",
        district: "Khlong San & Sukhumvit",
        bestTime: "14:00 – 21:00",
        description: "Chợ nổi trong nhà SookSiam độc đáo cùng đài phun nước bên sông mỗi tối và chuỗi café phong cách tối giản tại Thonglor.",
      },
    ],
    culinary: [
      { dish: "Pad Thai lửa hồng & Tom Yum Goong", spot: "Khu Bang Rak & Thipsamai", note: "Sợi hủ tiếu xào me chua ngọt chuẩn vị cùng tôm sú tươi." },
      { dish: "Cơm gà & Thịt heo nướng xá xíu Charoen Krung", spot: "Quán gia truyền Silom – Bang Rak", note: "Nước sốt thảo mộc truyền thống hơn 60 năm." },
      { dish: "Xôi xoài nước cốt dừa (Mango Sticky Rice)", spot: "Mae Varee Thonglor / Yaowarat", note: "Xoài chín cây ngọt thanh ăn cùng nếp dẻo rưới muối mè." },
    ],
    gallery: [
      { url: IMG_BKK_SKY, caption: "Đường chân trời Bangkok & sông Chao Phraya lúc hoàng hôn" },
      { url: IMG_BKK_PRANG, caption: "Kiến trúc khảm sứ tinh xảo tại Wat Arun" },
      { url: IMG_BKK_TEAK, caption: "Không gian biệt thự gỗ tếch bên dòng sông Thonburi" },
      { url: IMG_BKK_VILLA, caption: "Nghỉ dưỡng ven sông tiêu chuẩn 5★" },
      { url: IMG_BKK_INT3, caption: "Tầm nhìn thành phố về đêm từ ban công suite" },
    ],
    reviews: [
      {
        id: "rev-bkk-1",
        author: "Minh Quân & Thảo Vy",
        avatar: AV1,
        travelType: "Cặp đôi · Combo 4N3Đ",
        visitedAt: "Tháng 11/2026",
        rating: 5.0,
        title: "Hoàng hôn trên thuyền gỗ Wat Arun đẹp ngoài sức tưởng tượng",
        comment: "Đi Bangkok 2 lần trước toàn tự đi taxi kẹt xe mệt nhoài, lần này chọn combo ven sông của Krung Travel có bến thuyền riêng nên di chuyển tới Hoàng Cung hay ICONSIAM chỉ 10 phút. Khách sạn mùi gỗ thơm dịu, nhân viên nhiệt tình.",
        tags: ["Bến thuyền riêng", "Ít kẹt xe", "Ẩm thực Yaowarat"],
      },
      {
        id: "rev-bkk-2",
        author: "Chị Lan Anh",
        avatar: AV2,
        travelType: "Gia đình 5 người",
        visitedAt: "Tháng 10/2026",
        rating: 4.8,
        title: "Bố mẹ lớn tuổi đi chùa và ăn uống rất thoải mái",
        comment: "Lịch trình cân đối không bị chạy sô quá nhiều điểm trong ngày. Sáng thăm Wat Pho vắng khách, trưa về nghỉ spa rồi chiều mới dạo sông. HDV tiếng Việt hỗ trợ gọi món không cay cho các bé rất chu đáo.",
        tags: ["Nhịp đi vừa phải", "Phù hợp gia đình", "HDV tận tâm"],
      },
    ],
  },

  "tokyo-phu-si": {
    slug: "tokyo-phu-si",
    highlightsSummary: [
      "Tỉ lệ đậu Visa Nhật cao khi nộp theo combo trọn gói Krung Travel",
      "Trải nghiệm 2 sắc thái: siêu đô thị Tokyo & làng Onsen dưới chân Phú Sĩ",
      "Hành lý rộng rãi 2 kiện x 23kg thoải mái mua sắm tại Ginza & Shinjuku",
    ],
    introParagraphs: [
      "Tokyo – Núi Phú Sĩ là hành trình biểu tượng của xứ sở Phù Tang, nơi những tòa cao ốc neon sáng rực tại Shinjuku – Shibuya tồn tại song song với ngôi chùa Senso-ji hơn 1.300 năm tuổi ở Asakusa. Độ chính xác tuyệt đối của hệ thống tàu điện, sự sạch sẽ ngăn nắp và tinh thần hiếu khách Omotenashi khiến mọi du khách lần đầu đặt chân đều choáng ngợp.",
      "Rời trung tâm náo nhiệt chưa đầy 2 giờ xe, khung cảnh mở ra hồ Kawaguchiko phẳng lặng soi bóng ngọn núi Phú Sĩ phủ tuyết trắng. Được ngâm mình trong làn suối khoáng nóng Onsen ngoài trời giữa tiết trời se lạnh, rồi thưởng thức bữa tối Kaiseki cùng cua tuyết Hokkaido là trải nghiệm khó quên bậc nhất cho cả gia đình nhiều thế hệ.",
    ],
    weatherNote: "Hoa anh đào nở rộ cuối tháng 3 – đầu tháng 4; mùa lá đỏ Momiji đẹp nhất cuối tháng 10 – tháng 11; tháng 12–2 trời trong dễ thấy đỉnh Phú Sĩ nhất.",
    currencyAndPay: "Yên Nhật (JPY). Nên đổi một ít tiền mặt cho quán ramen, máy bán hàng tự động và chuẩn bị thẻ Suica/Pasmo trên Apple Wallet.",
    transportTip: "Giữ trật tự trên tàu điện, đứng đúng làn chờ cửa tàu và đứng sát bên trái thang cuốn tại Tokyo.",
    etiquetteTip: "Không mang điện thoại/máy ảnh vào khu vực tắm Onsen công cộng; tắm tráng sạch bằng vòi sen trước khi xuống bể khoáng nóng.",
    attractions: [
      {
        name: "Chùa cổ Senso-ji & Phố Nakamise (Asakusa)",
        district: "Taito, Tokyo",
        bestTime: "07:30 – 09:30 hoặc buổi tối lên đèn",
        description: "Cổng Sấm Kaminarimon với chiếc đèn lồng đỏ khổng lồ biểu tượng và con phố bánh truyền thống dẫn vào ngôi chùa cổ nhất Tokyo.",
      },
      {
        name: "Hồ Kawaguchiko & Làng cổ Oshino Hakkai",
        district: "Tỉnh Yamanashi · Vùng Ngũ Hồ",
        bestTime: "08:00 – 11:30 trời quang mây",
        description: "Góc chụp toàn cảnh đỉnh núi Phú Sĩ phản chiếu mặt hồ cùng những ngôi nhà mái tranh truyền thống soi bóng xuống suối nước tuyết tan.",
      },
      {
        name: "Ngã tư Shibuya Crossing & Bảo tàng số TeamLab Planets",
        district: "Shibuya & Toyosu, Tokyo",
        bestTime: "16:30 – 20:00",
        description: "Giao lộ đông đúc nhất hành tinh nhìn từ đài quan sát Shibuya Sky và không gian nghệ thuật ánh sáng tương tác bằng nước & hoa cực kỳ ấn tượng với trẻ nhỏ.",
      },
    ],
    culinary: [
      { dish: "Thịt bò Wagyu A5 nướng & Cua tuyết Hokkaido", spot: "Shinjuku / Làng Onsen Yamanashi", note: "Thịt mềm tan vân mỡ cẩm thạch ăn kèm cơm gạo Nhật dẻo." },
      { dish: "Sushi tươi & Hải sản chợ ngoài trời Tsukiji", spot: "Tsukiji Outer Market (sáng sớm)", note: "Trứng cuộn Tamagoyaki, hàu nướng và cơm bát Kaisendon tươi rói." },
      { dish: "Ramen nước dùng hầm 12 tiếng & Matcha Uji", spot: "Asakusa & Ginza", note: "Kem matcha nguyên chất đậm vị không ngọt gắt." },
    ],
    gallery: [
      { url: IMG_TOKYO, caption: "Nhịp sống Tokyo lung linh ánh đèn và công viên hoa" },
      { url: IMG_FUJI, caption: "Núi Phú Sĩ phủ tuyết soi bóng dưới trời xanh Nhật Bản" },
      { url: IMG_BKK_INT2, caption: "Không gian lưu trú ấm cúng tinh giản kiểu Á Đông" },
      { url: IMG_BKK_INT1, caption: "Phòng nghỉ tiện nghi cho gia đình nhiều thế hệ" },
    ],
    reviews: [
      {
        id: "rev-tyo-1",
        author: "Anh Hoàng Nam",
        avatar: AV3,
        travelType: "Gia đình 3 thế hệ · Combo 5N4Đ",
        visitedAt: "Tháng 11/2026",
        rating: 4.9,
        title: "May mắn thấy trọn đỉnh Phú Sĩ không một gợn mây",
        comment: "Lo nhất khâu xin visa cho ông bà nhưng bên Krung Travel hỗ trợ chuẩn bị hồ sơ rất kỹ, 5 ngày là có kết quả. Đêm ở Ryokan ăn tối cua tuyết và tắm Onsen khiến cả nhà tấm tắc mãi. Khách sạn Shinjuku đi bộ ra ga cực tiện.",
        tags: ["Visa nhanh gọn", "Ryokan Onsen", "Đỉnh Phú Sĩ rõ nét"],
      },
      {
        id: "rev-tyo-2",
        author: "Ngọc Hân",
        avatar: AV2,
        travelType: "Nhóm bạn 4 người",
        visitedAt: "Tháng 10/2026",
        rating: 5.0,
        title: "TeamLab Planets và chợ Tsukiji cực kỳ xứng đáng",
        comment: "Hành lý Vietnam Airlines cho hẳn 2 kiện 23kg mỗi người nên cả nhóm mua mỹ phẩm ở Ginza và bánh kẹo Don Quijote thả ga không lo quá cân. HDV chỉ từng quán matcha ngon rẻ.",
        tags: ["Hành lý 46kg", "Mua sắm Ginza", "TeamLab Planets"],
      },
    ],
  },

  "kyoto-osaka": {
    slug: "kyoto-osaka",
    highlightsSummary: [
      "Trải nghiệm tàu cao tốc Shinkansen & phố Geisha cổ kính bậc nhất Nhật Bản",
      "Chùa Vàng Kinkaku-ji, ngàn cổng Torii Fushimi Inari & rừng tre Arashiyama",
      "Thưởng thức bò Kobe Teppanyaki tại nguồn & ẩm thực đêm Dotonbori",
    ],
    introParagraphs: [
      "Nếu Tokyo là tương lai của Nhật Bản thì Kyoto – Osaka chính là trái tim văn hóa nghìn năm của vùng Kansai. Tại Kyoto, mỗi góc phố gỗ lát đá ở Gion, tiếng guốc mộc khẽ gõ trên đường Hanamikoji hay ánh nắng xiên qua rừng tre xanh thẫm Arashiyama đều khiến thời gian như chậm lại.",
      "Chỉ cách Kyoto 30 phút tàu, Osaka lại bùng nổ năng lượng thân thiện với khẩu hiệu 'Kuidaore' — ăn đến khi sập tiệm. Từ lâu đài Osaka uy nghi, đàn nai hiền lành tại cố đô Nara cho tới biển hiệu Glico rực sáng bên dòng kênh Dotonbori, cung đường Kansai cân bằng hoàn hảo giữa tĩnh tại và sôi động.",
    ],
    weatherNote: "Xuân (tháng 3–4) hoa anh đào phủ hồng dọc Kamo River; Thu (tháng 11) lá phong đỏ rực tại Kiyomizu-dera & Arashiyama.",
    currencyAndPay: "Yên Nhật (JPY). Mua sắm miễn thuế Tax-Free trực tiếp với hộ chiếu gốc tại Shinsaibashi & Daimaru (hóa đơn từ 5.500 JPY).",
    transportTip: "Tại Osaka, người dân đứng bên PHẢI thang cuốn (ngược với Tokyo). Di chuyển Kyoto – Osaka bằng tàu nhanh rất êm và tiết kiệm thời gian.",
    etiquetteTip: "Không tự ý chạm tay hoặc quay chụp cận mặt Geiko/Maiko trong các hẻm nhỏ khu vực Gion để tôn trọng quy định bảo tồn di sản.",
    attractions: [
      {
        name: "Đền Ngàn Cổng Đỏ Fushimi Inari Taisha",
        district: "Fushimi, Kyoto",
        bestTime: "06:30 – 08:30 sáng sớm",
        description: "Con đường hơn 10.000 cổng Torii sơn đỏ son uốn lượn lên sườn núi Inari linh thiêng, điểm check-in mang tính biểu tượng của Kyoto.",
      },
      {
        name: "Chùa Vàng Kinkaku-ji & Rừng tre Arashiyama",
        district: "Kita & Ukyo, Kyoto",
        bestTime: "09:00 – 14:00",
        description: "Ngôi lầu gác ba tầng dát vàng ròng soi bóng xuống hồ Gương yên ả, kết hợp tản bộ giữa hàng tre cao vút mát rượi.",
      },
      {
        name: "Lâu đài Osaka & Phố đêm Dotonbori",
        district: "Chuo & Namba, Osaka",
        bestTime: "Chiều & Tối 17:00 – 22:00",
        description: "Biểu tượng lịch sử vùng Kansai cùng thiên đường Takoyaki, bánh xèo Okonomiyaki và hàng trăm cửa hàng miễn thuế Shinsaibashi.",
      },
    ],
    culinary: [
      { dish: "Bò Kobe A5 nướng Teppanyaki tại bàn", spot: "Kobe / Trung tâm Osaka", note: "Đầu bếp biểu diễn chế biến trực tiếp giữ trọn độ ngọt béo." },
      { dish: "Bánh bạch tuộc Takoyaki & Bánh xèo Okonomiyaki", spot: "Dotonbori, Osaka", note: "Vỏ giòn nhân bạch tuộc tươi rưới sốt đặc trưng Kansai." },
      { dish: "Trà đạo Uji Matcha & Kaiseki truyền thống", spot: "Gion, Kyoto", note: "Trình bày tinh tế theo mùa với nguyên liệu địa phương." },
    ],
    gallery: [
      { url: IMG_KYOTO, caption: "Kiến trúc đền cổ thanh tịnh giữa thiên nhiên Kyoto" },
      { url: IMG_TOKYO, caption: "Sắc màu phố thị và ẩm thực Nhật Bản rực rỡ về đêm" },
      { url: IMG_BKK_INT3, caption: "Phòng nghỉ 5★ trung tâm Gion & Osaka tiện nghi" },
      { url: IMG_FUJI, caption: "Nét đẹp truyền thống Nhật Bản qua bốn mùa" },
    ],
    reviews: [
      {
        id: "rev-kyo-1",
        author: "Chị Thu Hà",
        avatar: AV2,
        travelType: "Nghỉ dưỡng Cao cấp · 5N4Đ",
        visitedAt: "Tháng 11/2026",
        rating: 5.0,
        title: "Cung đường Kansai mùa lá đỏ đẹp như tranh vẽ",
        comment: "Khách sạn ngay gần Gion nên 6h30 sáng vợ chồng mình đi bộ ra đường cổ chụp ảnh không một bóng người. Bữa bò Kobe trong gói cao cấp thật sự chất lượng, không phải loại cắt giảm như nhiều tour giá rẻ.",
        tags: ["Khách sạn Gion", "Bò Kobe chuẩn vị", "Ít đông đúc sáng sớm"],
      },
    ],
  },

  "seoul-nami": {
    slug: "seoul-nami",
    highlightsSummary: [
      "Mặc Hanbok miễn phí vé vào Cung điện Gyeongbokgung 600 năm tuổi",
      "Check-in đảo Nami lãng mạn & khu làng cổ Bukchon Hanok",
      "Thiên đường mỹ phẩm, thời trang Myeongdong – Hongdae & thư viện Starfield COEX",
    ],
    introParagraphs: [
      "Seoul là thành phố hiếm hoi nơi những cung điện triều đại Joseon trầm mặc nằm ngay cạnh các khu phức hợp kính thép hiện đại và quán cà phê thiết kế siêu thực. Mùa xuân con đường rợp sắc anh đào Yeouido, mùa thu hàng cây ngân hạnh vàng óng tại đảo Nami, và mùa đông trắng muốt lãng mạn như bước ra từ phim truyền hình Hàn Quốc.",
      "Ngoài văn hóa cung đình và thời trang đường phố Hongdae – Seongsu, ẩm thực Seoul khiến du khách say mê suốt từ sáng đến khuya: từ thịt nướng Samgyeopsal xèo xèo trong tiết trời se lạnh, gà hầm sâm bổ dưỡng cho đến hàng chục món ăn vặt nóng hổi tại chợ Gwangjang và Myeongdong.",
    ],
    weatherNote: "Đẹp nhất tháng 4–5 (anh đào, trời nắng ấm) và tháng 9–11 (lá phong đỏ, ngân hạnh vàng, mát 12–20°C). Tháng 12–2 có tuyết.",
    currencyAndPay: "Won Hàn Quốc (KRW). Thẻ Visa/Mastercard quốc tế thanh toán hầu như mọi nơi, kể cả cửa hàng tiện lợi và taxi.",
    transportTip: "Tại Hàn Quốc nên cài Naver Map hoặc KakaoMap để tìm đường chính xác hơn Google Maps; sử dụng thẻ T-Money đi tàu điện ngầm cực nhanh.",
    etiquetteTip: "Giữ giọng vừa phải trên tàu điện ngầm, tránh ngồi vào hàng ghế ưu tiên (màu hồng/vàng ở hai đầu toa) dành cho người cao tuổi và phụ nữ mang thai.",
    attractions: [
      {
        name: "Cung Gyeongbokgung & Làng cổ Bukchon Hanok",
        district: "Jongno, Seoul",
        bestTime: "09:00 – 11:30 (xem nghi lễ đổi gác lúc 10:00)",
        description: "Hoàng cung lớn nhất triều đại Joseon kết hợp tản bộ giữa hơn 900 ngôi nhà truyền thống mái ngói âm dương hướng nhìn tháp Namsan.",
      },
      {
        name: "Đảo Nami & Vườn Ban Mai",
        district: "Chuncheon (ngoại ô Seoul)",
        bestTime: "Cả buổi sáng 09:00 – 13:30",
        description: "Hòn đảo hình bán nguyệt với hàng cây thủy sam và ngân hạnh thẳng tắp — bối cảnh huyền thoại của 'Bản tình ca mùa đông'.",
      },
      {
        name: "Thư viện Starfield COEX & Phố Myeongdong / Hongdae",
        district: "Gangnam & Jung-gu",
        bestTime: "15:00 – 22:00",
        description: "Giá sách khổng lồ cao 13m giữa lòng Gangnam và hai khu phố sôi động bậc nhất về mỹ phẩm Olive Young, K-pop và ăn đêm.",
      },
    ],
    culinary: [
      { dish: "Thịt nướng BBQ Hàn Quốc & Bò Hanwoo", spot: "Myeongdong & Mapo", note: "Thịt nướng trên than hồng ăn kèm kim chi và rau cuốn tươi." },
      { dish: "Gà hầm sâm & Canh sườn bò Galbitang", spot: "Phố cổ Insadong", note: "Bồi bổ sức khỏe giữa tiết trời mát lạnh Seoul." },
      { dish: "Bánh gạo cay Tteokbokki, Chả cá & Bánh hotteok", spot: "Chợ Gwangjang & Myeongdong", note: "Nóng hổi, đậm đà hương vị chợ đêm Hàn Quốc." },
    ],
    gallery: [
      { url: IMG_SEOUL, caption: "Sắc thu lãng mạn bên kiến trúc cổ và hàng cây Seoul" },
      { url: IMG_BKK_INT2, caption: "Khách sạn khu Myeongdong bước ra là phố mua sắm" },
      { url: IMG_BKK_INT3, caption: "Phòng nghỉ tiện nghi hiện đại sau ngày dài tham quan" },
    ],
    reviews: [
      {
        id: "rev-sel-1",
        author: "Khánh Linh",
        avatar: AV2,
        travelType: "Nhóm bạn 3 người · Combo 4N3Đ",
        visitedAt: "Tháng 11/2026",
        rating: 4.9,
        title: "Khách sạn ngay Myeongdong đi bộ 2 phút tới Olive Young",
        comment: "Chọn khách sạn trung tâm thực sự sướng, mua đồ xong mang về cất phòng rồi đi ăn khuya tiếp được ngay. Đảo Nami mùa lá vàng chụp góc nào cũng đẹp xuất sắc. Visa đoàn làm rất nhẹ giấy tờ.",
        tags: ["Trung tâm Myeongdong", "Đảo Nami lá vàng", "Visa nhanh"],
      },
    ],
  },

  singapore: {
    slug: "singapore",
    highlightsSummary: [
      "Miễn Visa hoàn toàn · Không gian xanh sạch & an toàn hàng đầu cho trẻ em",
      "Thác nước Jewel Changi, Gardens by the Bay & Đảo giải trí Sentosa",
      "Ẩm thực Hawker Center đạt chuẩn Michelin với giá bình dân",
    ],
    introParagraphs: [
      "Singapore là hình mẫu của 'thành phố trong vườn' — nơi rừng cây nhiệt đới, nhà kính sinh thái Cloud Forest mát lạnh và vịnh Marina Bay rực sáng hòa quyện trong bán kính di chuyển chỉ vài chục phút tàu điện. Đây là điểm đến lý tưởng số 1 cho gia đình có trẻ nhỏ và người lớn tuổi bởi hạ tầng xe đẩy cực kỳ thân thiện, không cần xin visa và giao tiếp tiếng Anh thuận tiện.",
      "Từ giây phút hạ cánh qua vòm kính thác nước Rain Vortex cao 40m tại Jewel Changi cho tới những buổi chiều khám phá Thủy cung S.E.A Aquarium trên đảo Sentosa hay thưởng thức món cua sốt ớt trứ danh bên vịnh Clarke Quay, Singapore luôn mang lại cảm giác gọn gàng, chỉn chu và tràn đầy trải nghiệm đẳng cấp.",
    ],
    weatherNote: "Nhiệt đới quanh năm (25–32°C), nhiều trung tâm và nhà kính đều có điều hòa mát. Tháng 2–4 ít mưa nhất.",
    currencyAndPay: "Đô la Singapore (SGD). Chạm thẻ Visa/Mastercard không tiếp xúc (PayWave) đi thẳng qua cổng tàu MRT/xe buýt không cần mua thẻ riêng.",
    transportTip: "Uống trực tiếp nước sạch từ vòi tại khách sạn và các điểm công cộng; mang áo khoác mỏng vì trong bảo tàng/Cloud Forest khá lạnh.",
    etiquetteTip: "Tuyệt đối không ăn uống trên tàu điện ngầm MRT, không mang sầu riêng lên phương tiện công cộng và bỏ rác đúng nơi quy định.",
    attractions: [
      {
        name: "Gardens by the Bay (Cloud Forest & Supertree Grove)",
        district: "Marina South",
        bestTime: "15:00 – 20:30 (xem show nhạc ánh sáng 19:45)",
        description: "Hai nhà kính sinh thái vòm kính lớn nhất thế giới với thác nước trong nhà 35m và vườn siêu cây phát sáng huyền ảo về đêm.",
      },
      {
        name: "Đảo Sentosa & Thủy cung S.E.A Aquarium",
        district: "Sentosa Island",
        bestTime: "09:30 – 19:30",
        description: "Tổ hợp giải trí biển, cáp treo ngắm toàn cảnh cảng biển, Universal Studios và đại dương thu nhỏ với hơn 100.000 sinh vật biển.",
      },
      {
        name: "Jewel Changi & Công viên Sư tử biển Merlion Park",
        district: "Changi & Marina Bay",
        bestTime: "Sáng hoặc tối muộn",
        description: "Check-in biểu tượng Merlion hướng vịnh Marina Bay Sands và chiêm ngưỡng khu vườn sinh thái trong sân bay đẹp nhất thế giới.",
      },
    ],
    culinary: [
      { dish: "Cua sốt ớt Singapore (Chili Crab) & Bánh bao chiên", spot: "Clarke Quay / East Coast", note: "Thịt cua chắc chấm sốt cay ngọt sánh mịn đặc sản quốc đảo." },
      { dish: "Cơm gà Hải Nam & Laksa nước cốt dừa", spot: "Maxwell Food Centre / Lau Pa Sat", note: "Ẩm thực Hawker bản địa được Michelin Bib Gourmand vinh danh." },
      { dish: "Bánh mì nướng Kaya & Trứng lòng đào sáng", spot: "Ya Kun Kaya Toast", note: "Bữa sáng truyền thống thơm bùi lá dứa cùng cà phê Kopi." },
    ],
    gallery: [
      { url: IMG_SINGAPORE, caption: "Vườn Siêu Cây Gardens by the Bay lung linh về đêm" },
      { url: IMG_SINGAPORE_2, caption: "Đường chân trời vịnh Marina Bay hiện đại và xanh mát" },
      { url: IMG_BKK_INT1, caption: "Phòng gia đình 5★ tiện nghi gần vịnh Marina" },
    ],
    reviews: [
      {
        id: "rev-sin-1",
        author: "Gia đình anh Tuấn Kiệt",
        avatar: AV3,
        travelType: "Gia đình có 2 bé nhỏ · Combo 4N3Đ",
        visitedAt: "Tháng 11/2026",
        rating: 5.0,
        title: "Không cần visa, đi với trẻ nhỏ cực kỳ nhàn",
        comment: "Hai bé nhà mình mê mẩn thác nước ở Jewel Changi và Thủy cung Sentosa. Khách sạn có hồ bơi rộng và phòng nối thông nhau rất tiện trông trẻ. Không phải lo đặt lẻ vé tham quan vì combo đã lo trọn gói.",
        tags: ["Thân thiện trẻ nhỏ", "Không cần visa", "Sentosa & Gardens by the Bay"],
      },
    ],
  },

  "dai-bac-cuu-phan": {
    slug: "dai-bac-cuu-phan",
    highlightsSummary: [
      "Hỗ trợ e-Visa Quan Hồng / Đài Loan nhanh gọn tỉ lệ đậu rất cao",
      "Thả đèn trời tại Thập Phần & ngắm đèn lồng đỏ trên sườn núi Cửu Phần",
      "Thiên đường trà sữa, lẩu Mala và chợ đêm Sĩ Lâm – Tây Môn Đinh",
    ],
    introParagraphs: [
      "Đài Bắc – Cửu Phần mang một vẻ quyến rũ rất riêng: vừa có sự ngăn nắp, văn minh của đô thị hiện đại với tháp Taipei 101 và mạng lưới tàu điện MRT sạch bong, vừa lưu giữ trọn vẹn nét hoài cổ thơ mộng qua những ngôi làng trên mây miền Bắc Đài Loan.",
      "Khoảnh khắc chạm tới trái tim của mọi du khách là khi đứng trên đường ray xe lửa cổ Thập Phần viết điều ước lên chiếc đèn trời giấy dó khổng lồ, rồi buổi chiều leo bậc đá lên Cửu Phần — ngôi làng gợi cảm hứng cho bộ phim 'Vùng đất linh hồn' — ngồi nhâm nhi tách trà Ô Long nóng giữa làn sương mờ và những dãy đèn lồng đỏ rực.",
    ],
    weatherNote: "Mát mẻ dễ chịu nhất từ tháng 10 đến tháng 4 năm sau (16–24°C). Nên mang áo gió nhẹ và ô gấp vì Cửu Phần vùng núi hay có mưa phùn thơ mộng.",
    currencyAndPay: "Đài tệ (TWD / NTD). Dùng thẻ EasyCard mua tại sân bay để quẹt đi tàu MRT, xe buýt và thanh toán tại 7-Eleven / FamilyMart khắp nơi.",
    transportTip: "Tàu điện ngầm Taipei MRT có chỉ dẫn song ngữ cực kỳ dễ đi; đặt xe combo riêng đi Thập Phần – Cửu Phần tiết kiệm hơn 2 tiếng chờ chuyển tàu.",
    etiquetteTip: "Không ăn uống hay nhai kẹo cao su bên trong nhà ga và toa tàu MRT (phạt khá nặng); luôn giữ hóa đơn mua hàng vì có thể trúng xổ số hóa đơn Đài Loan!",
    attractions: [
      {
        name: "Làng cổ Cửu Phần (Jiufen Old Street)",
        district: "Thụy Phương, Tân Bắc",
        bestTime: "16:00 – 19:00 lúc lên đèn",
        description: "Con dốc bậc đá uốn lượn men theo sườn núi hướng biển, rực rỡ ánh đèn lồng đỏ và những quán trà cổ A-Mei Tea House.",
      },
      {
        name: "Phố cổ Thập Phần (Shifen) & Thác nước Thập Phần",
        district: "Bình Khê, Tân Bắc",
        bestTime: "13:00 – 15:30",
        description: "Nơi du khách tự tay viết lời chúc lên đèn lồng và thả bay lên bầu trời ngay trên đường ray tàu hỏa chạy xuyên phố.",
      },
      {
        name: "Tháp Taipei 101 · Đài Tưởng niệm Trung Chính & Tây Môn Đinh",
        district: "Xinyi & Wanhua, Đài Bắc",
        bestTime: "Chiều tối 17:00 – 22:00",
        description: "Ngắm toàn cảnh Đài Bắc từ đài quan sát tầng 89 và thưởng thức tiểu long bao Din Tai Fung cùng trà sữa trân châu nguyên bản.",
      },
    ],
    culinary: [
      { dish: "Mì bò Đài Loan & Tiểu Long Bao", spot: "Yongkang Street & Taipei 101", note: "Nước dùng thảo mộc thanh đậm, thịt bò gân mềm rục." },
      { dish: "Trà sữa trân châu đường đen & Bánh dứa", spot: "Ximending (Tây Môn Đinh)", note: "Quê hương trà sữa với vị trà Ô Long rang thơm lừng." },
      { dish: "Gà chiên khổng lồ, Xúc xích nướng & Chè khoai dẻo Cửu Phần", spot: "Chợ đêm Sĩ Lâm & Cửu Phần", note: "Thức ăn đường phố nóng hổi, giá mềm và cực kỳ hiếu khách." },
    ],
    gallery: [
      { url: IMG_TAIWAN, caption: "Tháp Taipei 101 và cảnh quan Đài Bắc rực sáng lúc chiều tà" },
      { url: IMG_TAIWAN_2, caption: "Phố cổ đèn lồng Cửu Phần ẩn hiện giữa mây núi" },
      { url: IMG_BKK_INT3, caption: "Khách sạn ngay trung tâm Ximending sát ga tàu điện" },
    ],
    reviews: [
      {
        id: "rev-tpe-1",
        author: "Minh Thư",
        avatar: AV1,
        travelType: "Cặp đôi · Combo 4N3Đ",
        visitedAt: "Tháng 12/2026",
        rating: 4.9,
        title: "Người Đài Loan siêu thân thiện, đồ ăn chợ đêm ngon khó tả",
        comment: "Khách sạn amba Ximending bước xuống đường là ăn vặt no căng bụng. Thích nhất buổi chiều ngồi uống trà ở Cửu Phần đúng lúc sương xuống và đèn lồng bật sáng, cảm giác bình yên vô cùng.",
        tags: ["Đèn lồng Cửu Phần", "Ximending tiện lợi", "e-Visa Quan Hồng"],
      },
    ],
  },

  "bali-ubud": {
    slug: "bali-ubud",
    highlightsSummary: [
      "Miễn Visa du lịch · Chỉ cần hộ chiếu còn hạn từ 6 tháng trở lên",
      "Nghỉ dưỡng Private Pool Villa ẩn mình giữa rừng dừa & ruộng bậc thang Ubud",
      "Bữa sáng nổi Floating Breakfast, Spa cặp đôi & hoàng hôn vách đá Uluwatu",
    ],
    introParagraphs: [
      "Bali – Hòn đảo của những vị thần — là điểm đến trăng mật và chữa lành hàng đầu Châu Á. Khác với sự sôi động của những thành phố lớn, Ubud nằm sâu giữa cao nguyên xanh thẳm nơi tiếng nước suối chảy qua khe đá, mùi nhang trầm hoa sứ dịu nhẹ và những biệt thự hồ bơi riêng nhìn thẳng ra thung lũng nhiệt đới giúp bạn gác lại mọi bộn bề.",
      "Bên cạnh buổi sáng thưởng thức khay đồ ăn nổi giữa hồ bơi riêng (Floating Breakfast) và liệu trình massage tinh dầu Balinese 90 phút, hành trình còn đưa bạn đến những ngôi đền linh thiêng bên vách đá Ấn Độ Dương như Uluwatu hay Tanah Lot, kết thúc bằng bữa tối hải sản dưới ánh nến ngay trên bờ cát vịnh Jimbaran.",
    ],
    weatherNote: "Mùa khô lý tưởng nhất từ tháng 4 đến tháng 10: nắng rực rỡ, độ ẩm thấp, biển xanh êm đềm. Tháng 11–3 có mưa rào nhiệt đới nhanh tạnh.",
    currencyAndPay: "Rupiah Indonesia (IDR). Nên đổi tiền tại quầy uy tín hoặc dùng thẻ tại resort/nhà hàng; chuẩn bị một ít tiền mặt lẻ đi đền và ăn quán địa phương.",
    transportTip: "Đường nối các vùng Ubud – Seminyak – Uluwatu thường khá hẹp, có tài xế riêng đi kèm combo giúp bạn nghỉ ngơi thoải mái trên xe suốt chặng.",
    etiquetteTip: "Khi tham quan các đền Hindu (Pura), du khách cần quấn xà rông (sarong) và thắt lưng vải (cấp miễn phí tại cổng đền); tránh bước qua các giỏ hoa cúng nhỏ trên vỉa hè.",
    attractions: [
      {
        name: "Ruộng bậc thang Tegalalang & Xích đu rừng Ubud",
        district: "Ubud, Gianyar",
        bestTime: "07:30 – 10:00 sáng",
        description: "Thửa ruộng bậc thang uốn lượn tầng tầng lớp lớp giữa rặng dừa xanh mướt với ánh nắng sớm rọi xuyên tán cây.",
      },
      {
        name: "Đền vách đá Uluwatu & Vũ điệu lửa Kecak",
        district: "Bán đảo Bukit, Nam Bali",
        bestTime: "16:30 – 19:00",
        description: "Ngôi đền cổ đứng trên vách đá dựng đứng cao 70m nhìn xuống sóng biển Ấn Độ Dương cuộn trào dưới ánh hoàng hôn tím.",
      },
      {
        name: "Bãi biển Jimbaran & Khu nghệ thuật Ubud Palace",
        district: "Jimbaran & Trung tâm Ubud",
        bestTime: "17:30 – 21:00",
        description: "Thưởng thức hải sản nướng than gáo dừa ngay trên bờ cát khi mặt trời lặn và ngắm kiến trúc chạm khắc đá núi lửa tinh xảo.",
      },
    ],
    culinary: [
      { dish: "Hải sản nướng sốt Sambal bên bãi biển Jimbaran", spot: "Vịnh Jimbaran lúc hoàng hôn", note: "Tôm hùm, mực, cá hồng nướng cùng sốt cay thơm hương sả nghệ." },
      { dish: "Vịt quay giòn Bebek Bengil (Dirty Duck)", spot: "Trung tâm Ubud", note: "Đặc sản lâu đời của vùng cao nguyên Ubud ăn kèm cơm lá dứa." },
      { dish: "Smoothie Bowl trái cây nhiệt đới & Cà phê Bali", spot: "Các quán café view ruộng lúa Ubud", note: "Tươi mát, trình bày nghệ thuật chuẩn nghỉ dưỡng." },
    ],
    gallery: [
      { url: IMG_BALI, caption: "Biệt thự hồ bơi riêng biệt giữa khu vườn nhiệt đới Ubud" },
      { url: IMG_PHUKET, caption: "Hoàng hôn rực lửa bên bờ biển và vách đá Ấn Độ Dương" },
      { url: IMG_BKK_INT1, caption: "Phòng nghỉ lãng mạn với bồn tắm hoa cho cặp đôi trăng mật" },
    ],
    reviews: [
      {
        id: "rev-dps-1",
        author: "Đức Anh & Mai Phương",
        avatar: AV1,
        travelType: "Trăng mật · Combo Villa Ubud 4N3Đ",
        visitedAt: "Tháng 10/2026",
        rating: 5.0,
        title: "Honeymoon đáng nhớ nhất, không phải lo nghĩ gì về xe cộ",
        comment: "Kẹt xe ở Bali vốn nổi tiếng nhưng may mắn combo của Krung Travel có bác tài xế bản địa rành đường nhỏ đón tận cửa villa mỗi ngày. Bữa sáng nổi trên hồ bơi và spa cặp đôi được chuẩn bị cực kỳ chu đáo.",
        tags: ["Villa hồ bơi riêng", "Tài xế riêng nhiệt tình", "Spa & Floating Breakfast"],
      },
    ],
  },

  phuket: {
    slug: "phuket",
    highlightsSummary: [
      "Miễn Visa Thái Lan · Bay thẳng tới đảo ngọc Phuket chỉ 2 giờ",
      "Tour ca nô khám phá Đảo Phi Phi, Vịnh Maya Bay & đầm ngọc bích Pileh Lagoon",
      "Phố cổ Phuket Town đầy sắc màu & du thuyền ngắm hoàng hôn mũi Promthep",
    ],
    introParagraphs: [
      "Phuket là hòn đảo lớn và quyến rũ bậc nhất Thái Lan, được bao quanh bởi làn nước biển Andaman xanh màu ngọc bích, những vách đá vôi kỳ vĩ nhô lên từ đại dương và dải cát trắng mịn ở Kata – Karon – Kamala. Dù bạn đi cùng người thương hay nhóm bạn, Phuket luôn mang đến nhịp điệu nghỉ dưỡng vừa phóng khoáng vừa sang trọng.",
      "Ngoài một ngày trọn vẹn lướt sóng bằng tàu cao tốc ra quần đảo Phi Phi và vịnh Maya huyền thoại để lặn ngắm san hô, buổi chiều hãy ghé khu Phố cổ Phuket Town để chiêm ngưỡng những dãy nhà kiến trúc Sino-Portuguese rực rỡ sắc màu pastel, thưởng thức hải sản tươi rói và ngắm hoàng hôn ngoạn mục từ mũi Promthep.",
    ],
    weatherNote: "Mùa đẹp nhất từ tháng 11 đến tháng 4: nắng ấm rực rỡ, biển Andaman lặng sóng xanh trong nhìn thấu đáy. Tháng 5–10 hợp nghỉ resort yên tĩnh giá tốt.",
    currencyAndPay: "Baht Thái (THB). Nên chọn resort khu Kata, Karon hoặc Bang Tao để yên tĩnh, sang trọng hơn khu Patong ồn ào.",
    transportTip: "Dùng app Grab/Bolt hoặc xe riêng đi kèm combo thay vì bắt taxi vẫy ngoài đường để luôn đúng giá niêm yết.",
    etiquetteTip: "Bảo vệ hệ sinh thái san hô: ưu tiên dùng kem chống nắng thân thiện san hô (reef-safe) khi lặn biển tại quần đảo Phi Phi & vịnh Maya.",
    attractions: [
      {
        name: "Quần đảo Phi Phi · Vịnh Maya Bay & Pileh Lagoon",
        district: "Biển Andaman (45 phút tàu cao tốc)",
        bestTime: "08:00 – 15:30",
        description: "Đầm phá nước ngọc bích vây quanh bởi vách đá vôi dựng đứng — thiên đường lặn ngắm san hô đàn cá nhiệt đới.",
      },
      {
        name: "Phố cổ Phuket Town (Old Town)",
        district: "Mueang Phuket",
        bestTime: "15:30 – 20:00 (đặc biệt Chủ Nhật có Chợ Đêm)",
        description: "Những căn nhà cổ thế kỷ 19 pha trộn Á – Bồ Đào Nha với hàng loạt quán café, tiệm kem dừa và nghệ thuật đường phố.",
      },
      {
        name: "Mũi Promthep & Tượng Phật Lớn Big Buddha",
        district: "Rawai & Chalong, Nam Phuket",
        bestTime: "17:00 – 18:30 ngắm hoàng hôn",
        description: "Điểm ngắm mặt trời lặn xuống biển Andaman đẹp nhất toàn đảo Phuket.",
      },
    ],
    culinary: [
      { dish: "Hải sản Andaman nướng & Cà ri cua vùng Nam Thái", spot: "Rawai Seafood Market / Bãi biển Kata", note: "Tự chọn tôm hùm, ghẹ xanh tươi sống chế biến tại chỗ." },
      { dish: "Mì Hokkien xào hải sản & Bánh Roti chuối", spot: "Phuket Old Town", note: "Món ăn giao thoa văn hóa Hoa – Thái đặc trưng của đảo." },
      { dish: "Cà phê rang mộc & Kem dừa trái", spot: "Các quán boutique phố Thalang", note: "Giải nhiệt giữa nắng biển nhiệt đới." },
    ],
    gallery: [
      { url: IMG_PHUKET, caption: "Resort sát biển cát trắng & nước xanh ngọc bích tại Phuket" },
      { url: IMG_BALI, caption: "Hồ bơi tràn viền đón gió biển lúc bình minh" },
      { url: IMG_BKK_INT2, caption: "Phòng nghỉ hướng biển thoáng đãng tại Kata Beach" },
    ],
    reviews: [
      {
        id: "rev-hkt-1",
        author: "Bảo Trâm & Quốc Bảo",
        avatar: AV2,
        travelType: "Cặp đôi · Combo Biển Đảo 4N3Đ",
        visitedAt: "Tháng 12/2026",
        rating: 4.8,
        title: "Nước biển ở Pileh Lagoon xanh như ngọc, resort Kata siêu yên tĩnh",
        comment: "Rất thích cách Krung Travel chọn resort ở bãi Kata thay vì Patong xô bồ. Bãi biển sạch mịn, sóng êm, đi ca nô ra đảo Phi Phi có hướng dẫn viên chụp ảnh hộ nhiệt tình lắm.",
        tags: ["Bãi Kata yên tĩnh", "Đảo Phi Phi nước trong", "Du thuyền hoàng hôn"],
      },
    ],
  },
};
