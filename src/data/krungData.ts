import type {
  Destination,
  ExperienceItem,
  HeroSlide,
  SiteSettings,
  TestimonialItem,
  TravelArticle,
} from "@/types/krung";

export const CLOUD_IMAGE_URL =
  "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005635_6590354a-216c-40a2-9f84-93abe97dc7b1.png&w=2400&q=85";

export const INTERIOR_THUMBS = [
  {
    url: "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005420_531ca3bc-da2a-48a8-9506-30b46f6725a5.png&w=700&q=85",
    alt: "Không gian kiến trúc gỗ tếch truyền thống Thái Lan",
  },
  {
    url: "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005422_3d48e291-6d44-46fa-a18e-ab2f7c791839.png&w=700&q=85",
    alt: "Góc nghỉ dưỡng ấm áp mang sắc màu nhiệt đới",
  },
  {
    url: "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005426_0b8053b2-b0af-4629-85b1-5800d8f100d0.png&w=700&q=85",
    alt: "Tầm nhìn toàn cảnh đường chân trời Bangkok lúc hoàng hôn",
  },
];

export const AVATARS = [
  "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005635_2bc44540-0fec-4b94-9f47-722c00c851dd.png&w=120&q=85",
  "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005635_fee8e948-a5dc-4e86-9ecc-dc8dbce6b660.png&w=120&q=85",
  "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005635_ce259660-2765-42ee-a5b0-3afee70b11aa.png&w=120&q=85",
];

const HERO_PHOTO_1 =
  "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005348_d02f5076-330a-4062-960b-b000a310d6e4.png&w=2400&q=85";
const HERO_PHOTO_2 =
  "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005347_2a7781a6-ffd1-48f1-bb19-051b67063047.png&w=2400&q=85";
const HERO_PHOTO_3 =
  "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005347_73725010-6ca6-46d8-a732-fc33275a02e0.png&w=2400&q=85";

const RAIL_THUMB_0 =
  "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005347_2697af01-b81b-4c9e-bb4f-7200cb1aa1e8.png&w=400&q=85";
const RAIL_THUMB_1 =
  "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005347_e2768ec3-714b-47bc-b03e-4fc6794d5dd9.png&w=400&q=85";
const RAIL_THUMB_2 =
  "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005347_c5667173-fd6e-4dcb-9547-6c4518e19388.png&w=400&q=85";

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  brandName: "Krung Travel",
  brandTagline:
    "Tạp chí & Cẩm nang quảng bá du lịch Bangkok — kể câu chuyện di sản ven sông, phố nghệ thuật, ẩm thực bản địa và lịch trình cảm hứng.",
  heroIntroLabel: "Cẩm Nang Bangkok",
  trustEyebrow: "Câu Chuyện Du Lịch Bản Địa",
  trustTitle: "Vì Sao Khám Phá Bangkok Cùng Krung Travel",
  trustDescription:
    "Krung Travel không chạy theo số lượng tour đại trà. Mỗi địa danh, góc phố café, bến thuyền hoàng hôn hay hành trình văn hóa đều được biên tập viên bản địa trải nghiệm trực tiếp và cập nhật thường xuyên theo mùa lễ hội.",
  stat1Value: "24+",
  stat1Label: "Điểm đến & góc phố tinh tuyển tại Bangkok",
  stat2Value: "4 Mùa",
  stat2Label: "Cập nhật lễ hội & thời điểm lý tưởng quanh năm",
  stat3Value: "100%",
  stat3Label: "Gợi ý thực tế từ biên tập viên bản địa",
  contactEmail: "hello@krungtravel.vn",
  contactPhone: "0908 886 246",
  officeAddress: "Khlong San, Bangkok · Quận 1, TP.HCM",
};

export const SEED_HERO_SLIDES: Omit<HeroSlide, "id" | "updatedAt">[] = [
  {
    slideOrder: 0,
    titleLines: ["CHÀO MỪNG ĐẾN BANGKOK"],
    titleVariant: "1",
    photoUrl: HERO_PHOTO_1,
    photoPosition: "center 62%",
    captionTitle: "Di Sản Ven Sông",
    captionDesc:
      "Lắng nghe nhịp thở Chao Phraya qua những ngôi chùa cổ, bến thuyền gỗ và ánh hoàng hôn vàng rực.",
    thumbUrl: RAIL_THUMB_2,
    thumbLabel: "Di sản & hoàng hôn ven sông Bangkok",
    isActive: true,
  },
  {
    slideOrder: 1,
    titleLines: ["NHỊP SỐNG PHỐ CỔ"],
    titleVariant: "2",
    photoUrl: HERO_PHOTO_2,
    photoPosition: "center 55%",
    captionTitle: "Văn Hóa & Kiến Trúc",
    captionDesc:
      "Khám phá những con hẻm sáng tạo tại Charoen Krung, Khlong San và các khu vườn nhiệt đới giữa lòng đô thị.",
    thumbUrl: RAIL_THUMB_1,
    thumbLabel: "Kiến trúc gỗ tếch & khu vườn Bangkok",
    isActive: true,
  },
  {
    slideOrder: 2,
    titleLines: ["SẮC MÀU", "ẨM THỰC ĐÊM"],
    titleVariant: "3",
    photoUrl: HERO_PHOTO_3,
    photoPosition: "center 40%",
    captionTitle: "Chợ Đêm & Skybar",
    captionDesc:
      "Từ khu phố đèn lồng Yaowarat đến tầm nhìn tầng mây Silom – nơi Bangkok rực sáng đến tận khuya.",
    thumbUrl: RAIL_THUMB_0,
    thumbLabel: "Ẩm thực đêm & đường chân trời Bangkok",
    isActive: true,
  },
];

export const SEED_DESTINATIONS: Omit<Destination, "id" | "createdAt" | "updatedAt" | "rating" | "reviewsCount" | "likesCount">[] = [
  {
    slug: "song-chao-phraya-khlong-san",
    name: "Ven Sông Khlong San & Bến Gỗ Cổ",
    area: "Khlong San, Bangkok",
    districtKey: "riverside",
    categoryKey: "heritage",
    categoryLabel: "Di sản & Ven sông",
    bestTime: "Hoàng hôn · 16:30 – 19:00",
    durationSuggest: "Nửa ngày",

    photo700:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005347_d7535a9a-29c3-4714-9c2a-4b8934ed1df2.png&w=700&q=85",
    photo1400:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005347_d7535a9a-29c3-4714-9c2a-4b8934ed1df2.png&w=1400&q=85",
    gallery: [],
    tagline: "Dòng sông huyền thoại ôm trọn những ngôi nhà gỗ tếch và không gian nghệ thuật ven bờ",
    about:
      "Nằm bên bờ Tây sông Chao Phraya, Khlong San lưu giữ trọn vẹn vẻ trầm mặc của Bangkok xưa với những ngôi nhà gỗ tếch soi bóng mặt nước, xưởng gốm thủ công và các không gian sáng tạo như Lhong 1919 hay Jam Factory. Đứng trên bến gỗ vào lúc mặt trời lặn, du khách sẽ thấy những chuyến phà chậm rãi lướt qua nền trời nhuộm cam rực rỡ.",
    highlights: [
      "Ngắm hoàng hôn trên sông Chao Phraya",
      "Không gian nghệ thuật Lhong 1919",
      "Trải nghiệm phà địa phương giá chỉ vài baht",
    ],
    tips: [
      "Nên đi tuyến BTS Gold Line tới trạm Charoen Nakhon rồi đi bộ ra bến sông.",
      "Khung giờ 17:00 – 18:15 có ánh sáng vàng đẹp nhất để chụp ảnh kiến trúc gỗ.",
      "Kết hợp ghé chợ đêm ven sông hoặc quán café thủ công trong hẻm nhỏ gần bến.",
    ],
    featured: true,
    isPublished: true,
  },
  {
    slug: "vuon-nhiet-doi-thonburi",
    name: "Kênh Đào Xanh & Vườn Cổ Thonburi",
    area: "Thonburi, Bangkok",
    districtKey: "riverside",
    categoryKey: "nature",
    categoryLabel: "Thiên nhiên & Văn hóa",
    bestTime: "Buổi sáng · 07:30 – 11:30",
    durationSuggest: "3 – 4 giờ",

    photo700:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005405_6867b7fa-e6ec-4c5c-a810-aea29a94cce4.png&w=700&q=85",
    photo1400:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005405_6867b7fa-e6ec-4c5c-a810-aea29a94cce4.png&w=1400&q=85",
    gallery: [],
    tagline: "Bangkok chậm nhịp giữa hệ thống kênh rạch xanh mát và nhà sàn gỗ trăm năm",
    about:
      "Ít ai biết phía bên kia bờ sông lại ẩn giấu một Bangkok xanh mướt với mạng lưới kênh rạch (Khlong) đan xen giữa vườn cây ăn trái, nhà sàn gỗ truyền thống và những ngôi chùa cổ ít khách du lịch. Thonburi mang đến cảm giác thanh bình hiếm có, tách biệt hoàn toàn khỏi nhịp sống hối hả của các khu thương mại trung tâm.",
    highlights: [
      "Dạo thuyền đuôi dài xuyên kênh Khlong Bangkok Noi",
      "Ghé nhà nghệ sĩ Baan Silapin xem múa rối cổ truyền",
      "Thưởng thức món Thái gia truyền ven kênh",
    ],
    tips: [
      "Khởi hành từ sáng sớm để không khí mát mẻ và tránh nắng trưa.",
      "Mang theo tiền mặt lẻ để mua trái cây tươi hoặc đồ thủ công trên thuyền.",
      "Rất phù hợp cho gia đình và người yêu nhiếp ảnh đời thường.",
    ],
    featured: true,
    isPublished: true,
  },
  {
    slug: "duong-chan-troi-sathorn",
    name: "Đường Chân Trời & Phố Nghệ Thuật Sathorn",
    area: "Sathorn, Bangkok",
    districtKey: "silom",
    categoryKey: "lifestyle",
    categoryLabel: "Kiến trúc & Đô thị",
    bestTime: "Chiều muộn · 16:00 – 21:30",
    durationSuggest: "Buổi tối",

    photo700:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005408_78f07613-5823-4ef1-94a9-cbf8977e5c38.png&w=700&q=85",
    photo1400:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005408_78f07613-5823-4ef1-94a9-cbf8977e5c38.png&w=1400&q=85",
    gallery: [],
    tagline: "Giao điểm giữa những tòa tháp kính hiện đại, phòng trưng bày và rooftop ngắm thành phố",
    about:
      "Sathorn là đại diện cho diện mạo đương đại của Bangkok: những đại lộ rợp bóng cây xen kẽ biệt thự thuộc địa trăm tuổi, các gallery nghệ thuật đương đại và tầng quan sát ngắm toàn cảnh thành phố 360 độ. Khi thành phố lên đèn, cả khu vực biến thành bữa tiệc ánh sáng rực rỡ.",
    highlights: [
      "Tầm nhìn toàn cảnh Bangkok từ các tầng cao",
      "Khám phá biệt thự di sản The House on Sathorn",
      "Kết nối thuận tiện bằng tuyến BTS Chong Nonsi",
    ],
    tips: [
      "Ghé trước 17:30 để bắt khoảnh khắc chuyển giao từ hoàng hôn sang đêm.",
      "Trang phục lịch sự nếu bạn dự định ghé các rooftop bar hoặc nhà hàng fine dining.",
      "Buổi sáng cuối tuần có thể dạo bộ dọc các con soi yên tĩnh quanh Sathorn Soi 10.",
    ],
    featured: true,
    isPublished: true,
  },
  {
    slug: "pho-dem-silom-lumpini",
    name: "Phố Ẩm Thực Đêm Silom & Công Viên Lumpini",
    area: "Silom, Bangkok",
    districtKey: "silom",
    categoryKey: "cuisine",
    categoryLabel: "Ẩm thực & Đời sống",
    bestTime: "Sáng sớm hoặc Đêm · 18:00 – 23:00",
    durationSuggest: "3 giờ",

    photo700:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005408_816e6775-3733-4270-8e1f-bbf270fe3fff.png&w=700&q=85",
    photo1400:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005408_816e6775-3733-4270-8e1f-bbf270fe3fff.png&w=1400&q=85",
    gallery: [],
    tagline: "Hai thái cực quyến rũ: lá phổi xanh bình yên ban ngày và thiên đường ẩm thực khi đêm xuống",
    about:
      "Silom sở hữu nhịp điệu kép đầy thú vị. Sáng sớm, công viên Lumpini rợp bóng cổ thụ là nơi người dân địa phương tập thái cực quyền và chèo thuyền bên hồ. Chiều tối, các con hẻm quanh Sala Daeng và Convent Road lại bừng tỉnh với hương vị Pad Thai, Som Tum, xôi xoài và hàng chục quán ăn gia truyền nức tiếng.",
    highlights: [
      "Đi dạo công viên Lumpini rộng 57 hecta",
      "Food tour ẩm thực đêm quanh Soi Convent",
      "Kết hợp tham quan cầu bộ hành Green Bridge",
    ],
    tips: [
      "Đến công viên Lumpini từ 06:30 – 08:30 để cảm nhận nhịp sống buổi sáng của người Bangkok.",
      "Tuyến đường Green Bridge nối thẳng từ Lumpini sang công viên Benjakitti rất đẹp để đi bộ.",
      "Thử trà sữa Thái pha tay và bánh Roti chuối tại các xe đẩy quanh Sala Daeng.",
    ],
    featured: true,
    isPublished: true,
  },
  {
    slug: "pho-co-bang-rak-charoen-krung",
    name: "Khu Phố Di Sản Bang Rak & Bến Đèn Lồng",
    area: "Bang Rak, Bangkok",
    districtKey: "riverside",
    categoryKey: "cuisine",
    categoryLabel: "Di sản & Ẩm thực",
    bestTime: "Cả ngày · Đẹp nhất chiều tối",
    durationSuggest: "Nửa ngày",

    photo700:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005408_bf9bfa74-cb9c-4055-a632-b725670fdc9d.png&w=700&q=85",
    photo1400:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005408_bf9bfa74-cb9c-4055-a632-b725670fdc9d.png&w=1400&q=85",
    gallery: [],
    tagline: "Con phố trăm năm tuổi giao thoa văn hóa Thái – Hoa – Âu với những tiệm ăn đạt Michelin Bib Gourmand",
    about:
      "Bang Rak – nghĩa là 'Ngôi làng Tình yêu' – là một trong những khu phố cổ đa văn hóa lâu đời nhất Bangkok. Từ những tòa nhà bưu điện cổ kính, nhà thờ Assumption đến các tiệm vịt quay, hủ tiếu gia truyền hơn 60 năm tuổi, mỗi bước chân tại Bang Rak đều mang lại cảm giác như lạc vào cuốn phim điện ảnh Hong Kong pha sắc thái nhiệt đới.",
    highlights: [
      "Tản bộ đại lộ cổ xưa nhất Bangkok – Charoen Krung",
      "Khám phá nghệ thuật đường phố (Street Art) khu Talat Noi",
      "Thưởng thức các tiệm ăn gia truyền lâu đời",
    ],
    tips: [
      "Xuống tại ga BTS Saphan Taksin, sau đó đi bộ ngược lên Talat Noi khoảng 15 phút.",
      "Đừng bỏ lỡ quán cà phê nằm trong gara ô tô cổ tại Talat Noi.",
      "Các tiệm ăn truyền thống ở Bang Rak thường hết món sớm vào tầm 14:00 hoặc 20:30.",
    ],
    featured: true,
    isPublished: true,
  },
  {
    slug: "pho-ca-phe-thonglor-sukhumvit",
    name: "Tổ Hợp Sáng Tạo & Phố Café Thonglor",
    area: "Sukhumvit, Bangkok",
    districtKey: "sukhumvit",
    categoryKey: "lifestyle",
    categoryLabel: "Nghệ thuật & Café",
    bestTime: "10:00 – 20:00",
    durationSuggest: "Nửa ngày",

    photo700:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005413_84e12590-d5b2-4676-9600-c31c6cd0b0f4.png&w=700&q=85",
    photo1400:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005413_84e12590-d5b2-4676-9600-c31c6cd0b0f4.png&w=1400&q=85",
    gallery: [],
    tagline: "Thủ phủ phong cách sống mới của giới trẻ Bangkok với café specialty, concept store và thiết kế xanh",
    about:
      "Nằm dọc trục Sukhumvit từ Phrom Phong đến Thonglor – Ekkamai, khu vực này tập trung dày đặc các tổ hợp cộng đồng kiến trúc mở như theCOMMONS, hiệu sách độc lập, studio gốm và những quán cà phê rang xay thủ công tinh tế. Đây là lát cắt trẻ trung, đầy cảm hứng sáng tạo của Bangkok đương đại.",
    highlights: [
      "Trải nghiệm không gian mở tại theCOMMONS Thonglor",
      "Khám phá chuỗi café specialty & bakery thủ công",
      "Dạo các boutique thời trang thiết kế nội địa Thái",
    ],
    tips: [
      "Đi BTS đến ga Thong Lo rồi bắt xe tuk-tuk điện MuvMi di chuyển giữa các ngõ.",
      "Cuối tuần thường có phiên chợ thủ công và nhạc acoustic ngoài trời.",
      "Buổi chiều muộn là thời điểm lý tưởng để chụp ảnh tại các sân vườn café.",
    ],
    featured: true,
    isPublished: true,
  },
  {
    slug: "dai-lo-nghe-thuat-charoen-krung",
    name: "Hành Lang Nghệ Thuật Charoen Krung",
    area: "Charoen Krung, Bangkok",
    districtKey: "oldtown",
    categoryKey: "heritage",
    categoryLabel: "Nghệ thuật & Di sản",
    bestTime: "09:30 – 18:00",
    durationSuggest: "3 – 4 giờ",

    photo700:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005414_da006178-018e-4ed8-b340-f6a70f18f1bc.png&w=700&q=85",
    photo1400:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005414_da006178-018e-4ed8-b340-f6a70f18f1bc.png&w=1400&q=85",
    gallery: [],
    tagline: "Nơi di sản thương cảng thế kỷ 19 hồi sinh thành quận sáng tạo rực rỡ sắc màu",
    about:
      "Charoen Krung – con đường trải nhựa đầu tiên của Xiêm La – ngày nay là trái tim của Tuần lễ Thiết kế Bangkok (Bangkok Design Week). Các dãy phố cổ được khoác áo mới bằng triển lãm nhiếp ảnh, bảo tàng thiết kế TCDC và tổ hợp River City Bangkok bên sông.",
    highlights: [
      "Tham quan tổ hợp triển lãm River City Bangkok",
      "Check-in tòa nhà Bưu điện Trung tâm (TCDC)",
      "Dạo các con hẻm bích họa tại Soi Charoen Krung 30–32",
    ],
    tips: [
      "Nên kiểm tra lịch triển lãm miễn phí tại River City trước khi ghé.",
      "Có thể kết hợp đi thuyền từ bến Si Phraya sang khu vực ICONSIAM đối diện.",
      "Mang giày bệt êm chân vì trải nghiệm tuyệt nhất là đi bộ dọc tuyến phố.",
    ],
    featured: true,
    isPublished: true,
  },
  {
    slug: "oc-dao-xanh-bang-kachao-bang-na",
    name: "Ốc Đảo Xanh Bang Kachao & Rừng Dừa Bang Na",
    area: "Bang Na – Phra Pradaeng, Bangkok",
    districtKey: "bangna",
    categoryKey: "nature",
    categoryLabel: "Sinh thái & Thư giãn",
    bestTime: "07:00 – 16:00 · Cuối tuần",
    durationSuggest: "1 ngày",

    photo700:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005417_3c7632ad-341c-4e40-b370-db3c3aaf479e.png&w=700&q=85",
    photo1400:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005417_3c7632ad-341c-4e40-b370-db3c3aaf479e.png&w=1400&q=85",
    gallery: [],
    tagline: "Lá phổi xanh hình trái tim ngay sát rìa Đông Bangkok — nơi đạp xe xuyên rừng dừa và chợ nổi cuối tuần",
    about:
      "Chỉ cách khu Bang Na vài phút đi phà ngang sông, Bang Kachao mở ra một thế giới hoàn toàn khác với những con đường bê tông nhỏ nâng cao len lỏi giữa rừng đước, rặng dừa và công viên Sri Nakhon Khuean Khan. Vào thứ Bảy và Chủ Nhật, chợ nổi Bang Nam Phueng rộn ràng với hàng trăm món bánh truyền thống và sản vật địa phương.",
    highlights: [
      "Đạp xe trên đường mòn xuyên rừng dừa nhiệt đới",
      "Khám phá chợ nổi cuối tuần Bang Nam Phueng",
      "Ngắm tháp quan sát chim giữa công viên sinh thái",
    ],
    tips: [
      "Đi BTS đến ga Bang Na, sau đó đi taxi ngắn ra bến phà Wat Bang Na Nok.",
      "Thuê xe đạp ngay tại bến phà với giá rất rẻ và nhận bản đồ tuyến đường xanh.",
      "Nếu muốn đi chợ nổi Bang Nam Phueng, hãy lên lịch vào sáng thứ Bảy hoặc Chủ Nhật.",
    ],
    featured: true,
    isPublished: true,
  },
];

export const SEED_ARTICLES: Omit<TravelArticle, "id" | "createdAt" | "updatedAt">[] = [
  {
    slug: "48-gio-lang-thang-ben-bo-chao-phraya",
    badge: "Lịch Trình Gợi Ý · 2N1Đ",
    readTime: "6 phút đọc",
    category: "Lịch trình",
    title: "48 Giờ Lãng Du Ven Sông Chao Phraya: Từ Phố Cổ Đến Hoàng Hôn",
    subtitle:
      "Hành trình chậm rãi dọc hai bờ sông huyền thoại của Bangkok — nơi chùa cổ, xưởng sáng tạo và những bữa tối bên bến gỗ hòa quyện thành ký ức khó quên.",
    content: `Bangkok không chỉ có những trung tâm mua sắm sầm uất. Nếu bạn chỉ có 48 giờ để cảm nhận linh hồn của thành phố này, hãy bắt đầu từ dòng sông Chao Phraya — mạch sống lịch sử suốt hơn hai thế kỷ của vùng đất Krung Thep.

Buổi sáng đầu tiên, hãy lên chuyến tàu Chao Phraya Express Boat cờ cam từ bến Sathorn. Gió sông mát rượi và tiếng sóng vỗ mạn thuyền sẽ đưa bạn qua những mảng kiến trúc đan xen giữa tháp kính hiện đại và mái chùa dát vàng lấp lánh dưới nắng sớm. Điểm dừng chân lý tưởng là khu vực Tha Tien và Wat Arun bên kia bờ Thonburi.

Khi ánh nắng dịu xuống vào khoảng 16:30, hãy quay về bờ Khlong San hoặc Talat Noi. Đây là lúc các con hẻm cổ trầm mặc lên đèn, mùi cà phê rang quyện cùng hương đồ nướng đường phố lan tỏa khắp không gian.`,
    coverUrl: HERO_PHOTO_1,
    author: "Ploy Sirikul · Biên tập viên Văn hóa",
    authorAvatar: AVATARS[0],
    seasonTag: "Đẹp nhất: Tháng 11 – Tháng 2",
    relatedDestinationId: 1,
    highlights: [
      "Trải nghiệm tuyến thuyền sông Chao Phraya Express ngắm toàn cảnh phố cổ",
      "Kết hợp tham quan Wat Arun lúc nắng sáng và Lhong 1919 lúc hoàng hôn",
      "Gợi ý các góc ngắm thành phố không quá đông đúc bên bờ Tây",
    ],
    itinerary: [
      {
        day: "Sáng Ngày 1",
        title: "Xuôi dòng Chao Phraya từ Sathorn đến Tha Tien",
        detail:
          "Khởi hành lúc 07:30 bằng thuyền công cộng, tham quan khu vực Wat Pho và qua phà ngang sang Wat Arun trước khi nắng gắt.",
      },
      {
        day: "Chiều Ngày 1",
        title: "Khám phá Talat Noi & Phố cổ Charoen Krung",
        detail:
          "Thưởng thức bữa trưa tại tiệm mì gia truyền ở Bang Rak, sau đó đi bộ ngắm bích họa và nghỉ chân tại quán café view sông.",
      },
      {
        day: "Ngày 2",
        title: "Sáng xanh Thonburi & Hoàng hôn Khlong San",
        detail:
          "Đi thuyền khám phá kênh nhỏ Thonburi, thăm nhà múa rối Baan Silapin và kết thúc chuyến đi bằng hoàng hôn bên bến gỗ Khlong San.",
      },
    ],
    isPublished: true,
  },
  {
    slug: "cam-nang-am-thuc-dem-bang-rak-silom",
    badge: "Ẩm Thực Bản Địa",
    readTime: "5 phút đọc",
    category: "Ẩm thực",
    title: "Bản Đồ Ẩm Thực Đêm Bang Rak & Silom: Ăn Gì Để Đúng Vị Người Bangkok",
    subtitle:
      "Từ xe Pad Thai lửa hồng đầu hẻm đến những quán ăn gia truyền hơn nửa thế kỷ nép mình dưới ánh đèn lồng đỏ rực.",
    content: `Với người dân Bangkok, bữa tối thực sự chỉ bắt đầu khi ánh đèn đường bật sáng và làn gió đêm thổi qua những con phố nhỏ. Khu vực nối liền từ Bang Rak sang Silom chính là nơi hội tụ tinh hoa ẩm thực đường phố Thái – Hoa phong phú bậc nhất thủ đô.

Điểm đặc biệt ở đây là sự đối lập đầy quyến rũ: chỉ cách những tòa nhà văn phòng hiện đại vài bước chân là các quán ăn nhỏ chỉ kê vài bộ bàn inox, nơi công thức nước dùng hầm xương hay sốt me chua ngọt đã được truyền qua ba thế hệ.

Đừng quên thử cháo sườn kiểu Triều Châu, vịt quay da giòn Bang Rak, gỏi đu đủ Som Tum giã cối tay tại chỗ và tráng miệng bằng xôi xoài nước cốt dừa ấm nóng trước khi dạo bộ tiêu cơm qua công viên Lumpini.`,
    coverUrl: HERO_PHOTO_3,
    author: "Minh Quân · Chuyên mục Ẩm thực",
    authorAvatar: AVATARS[1],
    seasonTag: "Quanh năm · Khung giờ 18:00 – 23:00",
    relatedDestinationId: 4,
    highlights: [
      "Danh sách món đường phố nhất định phải thử quanh Charoen Krung & Silom",
      "Mẹo gọi món ít cay hoặc chuẩn vị địa phương bằng vài câu tiếng Thái cơ bản",
      "Lộ trình đi bộ 2km vừa ăn vừa ngắm phố đêm an toàn, dễ đi",
    ],
    itinerary: [
      {
        day: "18:00",
        title: "Khai vị khu vực Bang Rak",
        detail:
          "Bắt đầu tại đầu đường Charoen Krung gần BTS Saphan Taksin với các món vịt quay, xá xíu và trà thảo mộc mát lạnh.",
      },
      {
        day: "19:30",
        title: "Tiến vào Soi Convent & Sala Daeng",
        detail:
          "Thưởng thức Pad Thai, xiên nướng Moo Ping và gỏi đu đủ Som Tum tại khu ẩm thực đêm sôi động của dân văn phòng Silom.",
      },
      {
        day: "21:00",
        title: "Tráng miệng xôi xoài & ngắm đêm",
        detail:
          "Khép lại hành trình bằng xôi xoài hoặc chè Bua Loi nước dừa ấm nóng và tản bộ dưới ánh đèn trung tâm.",
      },
    ],
    isPublished: true,
  },
  {
    slug: "mot-ngay-song-cham-tai-thonglor-bang-kachao",
    badge: "Phong Cách Sống · Xanh",
    readTime: "4 phút đọc",
    category: "Cẩm nang",
    title: "Sống Chậm Giữa Bangkok: Sáng Đạp Xe Rừng Dừa, Chiều Café Thonglor",
    subtitle:
      "Lịch trình dành cho những tâm hồn yêu thiên nhiên, thiết kế và cà phê thủ công muốn nhìn thấy một Bangkok tinh tế rất khác.",
    content: `Nếu bạn từng nghĩ Bangkok lúc nào cũng ồn ào và kẹt xe, lịch trình kết hợp giữa ốc đảo xanh Bang Kachao và khu phố sáng tạo Thonglor sẽ khiến bạn hoàn toàn thay đổi suy nghĩ.

Buổi sáng, chỉ mất một chuyến phà ngắn qua sông từ khu Bang Na, bạn đã đứng giữa những rặng dừa rì rào và con đường bê tông nhỏ uốn lượn qua vườn cây tại Bang Kachao. Thuê một chiếc xe đạp, hít thở bầu không khí trong lành và ghé chợ nổi cuối tuần là cách khởi đầu ngày mới tuyệt vời.

Buổi chiều, quay trở lại tuyến BTS Sukhumvit để dừng chân tại Thonglor. Những tổ hợp sân vườn mở, cửa hàng gốm thủ công và hương cà phê specialty thơm lừng sẽ mang lại một buổi chiều thư thái đậm chất đô thị sáng tạo.`,
    coverUrl: HERO_PHOTO_2,
    author: "Linh Đan · Tạp chí Lối sống",
    authorAvatar: AVATARS[2],
    seasonTag: "Thích hợp nhất: Cuối tuần (T7 – CN)",
    relatedDestinationId: 6,
    highlights: [
      "Hướng dẫn đi phà sang Bang Kachao cực dễ bằng BTS Bang Na",
      "Top không gian café kiến trúc xanh và concept store ở Thonglor",
      "Cách kết hợp di chuyển bằng tàu điện BTS để không lo tắc đường",
    ],
    itinerary: [
      {
        day: "07:30 – 11:30",
        title: "Đạp xe tại ốc đảo xanh Bang Kachao",
        detail:
          "Qua phà từ Wat Bang Na Nok, đạp xe qua công viên Sri Nakhon Khuean Khan và thưởng thức bánh truyền thống ở chợ nổi.",
      },
      {
        day: "13:30 – 16:30",
        title: "Trốn nắng tại các góc café Thonglor",
        detail:
          "Di chuyển bằng BTS về ga Thong Lo, khám phá theCOMMONS và các xưởng rang cà phê thủ công nằm sâu trong ngõ nhỏ.",
      },
      {
        day: "17:30 – 20:00",
        title: "Dạo phố nghệ thuật & bữa tối nhẹ",
        detail:
          "Ghé thăm hiệu sách độc lập và thưởng thức ẩm thực fusion Thái hiện đại trong không gian sân vườn thoáng đãng.",
      },
    ],
    isPublished: true,
  },
];

export const SEED_EXPERIENCES: Omit<ExperienceItem, "id">[] = [
  {
    slug: "dao-thuyen-hoang-hon-chao-phraya",
    title: "Dạo Thuyền Ngắm Hoàng Hôn Trên Sông Chao Phraya",
    timing: "16:45 – 18:30 · Hằng ngày",
    tagLabel: "Trải nghiệm biểu tượng",
    area: "Ven sông Bangkok",
    imageUrl: RAIL_THUMB_2,
    description:
      "Lướt nhẹ qua Wat Arun, Grand Palace và cầu Rama VIII đúng khoảnh khắc bầu trời Bangkok chuyển sang sắc cam hồng rực rỡ.",
    isPublished: true,
    sortOrder: 0,
  },
  {
    slug: "kham-pha-kien-truc-co-thonburi",
    title: "Khám Phá Kênh Xanh & Nhà Cổ Trăm Năm Thonburi",
    timing: "08:00 – 11:30 · Sáng sớm",
    tagLabel: "Văn hóa bản địa",
    area: "Thonburi & Khlong San",
    imageUrl: RAIL_THUMB_1,
    description:
      "Tìm về nhịp sống chậm rãi bên những con kênh nhỏ, chiêm ngưỡng kiến trúc gỗ tếch truyền thống và nghệ thuật múa rối Thái.",
    isPublished: true,
    sortOrder: 1,
  },
  {
    slug: "am-thuc-dem-charoen-krung",
    title: "Hành Trình Ẩm Thực Đêm Charoen Krung & Bang Rak",
    timing: "18:00 – 22:30 · Buổi tối",
    tagLabel: "Tinh hoa ẩm thực",
    area: "Bang Rak · Silom",
    imageUrl: RAIL_THUMB_0,
    description:
      "Nếm trọn hương vị đường phố Bangkok từ các hàng quán gia truyền lâu đời dưới ánh đèn lồng rực rỡ của phố cổ.",
    isPublished: true,
    sortOrder: 2,
  },
  {
    slug: "kien-truc-sang-tao-sukhumvit",
    title: "Một Chiều Sáng Tạo Tại Phố Café & Gallery Thonglor",
    timing: "14:00 – 18:00 · Cả tuần",
    tagLabel: "Nghệ thuật & Thiết kế",
    area: "Sukhumvit · Thonglor",
    imageUrl: INTERIOR_THUMBS[0].url,
    description:
      "Gặp gỡ tinh thần Bangkok đương đại qua các không gian triển lãm mở, quán cà phê thủ công và xưởng thiết kế địa phương.",
    isPublished: true,
    sortOrder: 3,
  },
];

export const TESTIMONIALS: TestimonialItem[] = [
  {
    name: "Nguyễn Minh Anh",
    trip: "Hành trình 4 ngày khám phá Ven Sông & Talat Noi",
    avatar: AVATARS[0],
    quote:
      "Nhờ bài viết gợi ý tuyến thuyền Khlong San và các góc phố cổ Talat Noi trên Krung Travel mà chuyến đi Bangkok lần thứ ba của mình trở nên mới mẻ và giàu cảm xúc hơn hẳn.",
  },
  {
    name: "Trần Gia Huy",
    trip: "Khám phá Bang Kachao & Ẩm thực đêm Silom",
    avatar: AVATARS[1],
    quote:
      "Mình thích nhất là phần thời điểm lý tưởng và mẹo di chuyển bản địa ở mỗi địa điểm. Không bị cảm giác quảng cáo tour gượng gạo, đọc rất truyền cảm hứng.",
  },
  {
    name: "Phạm Thảo Vy",
    trip: "Lịch trình Café & Nghệ thuật Thonglor – Charoen Krung",
    avatar: AVATARS[2],
    quote:
      "Tính năng lưu danh sách các điểm muốn ghé giúp cả nhóm bạn thống nhất lịch trình siêu nhanh. Các bài cẩm nang viết có chiều sâu và ảnh rất đẹp.",
  },
];
