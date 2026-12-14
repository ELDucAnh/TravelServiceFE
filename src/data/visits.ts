type Visit = {
  stop: string;
  hours: string;
  window: [number, number];
  closed?: number;
  ends?: Partial<Record<number, number>>;
  fare: string;
  source: string;
  transit: string;
  food: string;
  sight: string;
  budget: [string, number, number][];
  experience?: string;
  note: string;
};
export const visits: Record<string, Visit> = {
  "song-chao-phraya-khlong-san": {
    stop: "ICONSIAM",
    hours: "10:00 – 22:00",
    window: [600, 1320],
    fare: "Miễn phí vào trung tâm",
    source: "https://iconsiam.com/en/getting-here",
    transit: "Đi BTS đến Krung Thon Buri, chuyển sang Gold Line và xuống tại Charoen Nakhon.",
    food: "SOOKSIAM",
    sight: "River Park ICONSIAM",
    budget: [
      ["Dạo ven sông", 0, 0],
      ["Ăn tại chợ trong nhà", 100, 250],
    ],
    experience: "dao-thuyen-hoang-hon-chao-phraya",
    note: "Nếu muốn ngắm hoàng hôn, hãy ra bờ sông trước khi trời tối.",
  },
  "vuon-nhiet-doi-thonburi": {
    stop: "Baan Silapin · Artist’s House",
    hours: "10:00 – 18:00",
    window: [600, 1080],
    fare: "Miễn phí vào nhà nghệ sĩ",
    source: "https://bangkoktme.com/review/artist-s-house-baan-silapin/",
    transit: "Đi MRT tuyến Xanh dương đến Bang Phai, ra cửa 4 rồi đi xe ôm đến Artist’s House.",
    food: "Artist House Café Khlong Bang Luang",
    sight: "Wat Kamphaeng Bang Chak",
    budget: [
      ["Cà phê bên kênh", 60, 120],
      ["Làm đồ thủ công", 100, 300],
    ],
    experience: "kham-pha-kien-truc-co-thonburi",
    note: "Hỏi trước về lịch múa rối và phí lớp thủ công.",
  },
  "duong-chan-troi-sathorn": {
    stop: "Đền Sri Maha Mariamman",
    hours: "T2–T5 06:00–20:00 · T6 đến 21:00 · T7–CN đến 20:30",
    window: [360, 1200],
    ends: { 5: 1260, 6: 1230, 0: 1230 },
    fare: "Miễn phí",
    source: "https://bangkokauthority.com/en/attractions/temple-sri-maha-mariamman-bangkok",
    transit:
      "Từ BTS Surasak đi bộ về đường Silom. Nếu đi MRT, xuống Si Lom rồi tiếp tục dọc đường Silom.",
    food: "Prachak Roasted Duck Bang Rak",
    sight: "Mahanakhon SkyWalk",
    budget: [
      ["Ghé đền", 0, 0],
      ["Ăn trưa", 80, 200],
    ],
    note: "Mặc đồ kín đáo và hỏi trước khi chụp ảnh. Giờ lễ có thể thay đổi.",
  },
  "pho-dem-silom-lumpini": {
    stop: "Công viên Lumphini",
    hours: "04:30 – 22:00",
    window: [270, 1320],
    fare: "Miễn phí",
    source: "https://lumphini.org/visiting.html",
    transit: "Xuống BTS Sala Daeng hoặc MRT Si Lom, đi bộ về phía công viên.",
    food: "Silom Soi 20 Market",
    sight: "Benjakitti Forest Park",
    budget: [
      ["Đi bộ quanh hồ", 0, 0],
      ["Ăn tối ở Silom", 100, 250],
    ],
    experience: "am-thuc-dem-charoen-krung",
    note: "Ghé công viên trước khi ăn tối. Khung giờ phố đêm không áp dụng cho cổng công viên.",
  },
  "pho-co-bang-rak-charoen-krung": {
    stop: "Wat Yannawa",
    hours: "Khoảng 06:00 – 18:00",
    window: [360, 1080],
    fare: "Miễn phí",
    source: "https://bangkokauthority.com/en/attractions/wat-yannawa-temple-bateau-bangkok",
    transit: "Xuống BTS Saphan Taksin, đi theo đường Charoen Krung về phía Wat Yannawa.",
    food: "Jok Prince Bang Rak",
    sight: "Sathorn Pier",
    budget: [
      ["Thăm chùa", 0, 0],
      ["Thử món địa phương", 60, 150],
    ],
    experience: "am-thuc-dem-charoen-krung",
    note: "Kiểm tra giờ tại cổng chùa và bỏ giày khi vào điện.",
  },
  "pho-ca-phe-thonglor-sukhumvit": {
    stop: "theCOMMONS Thonglor",
    hours: "08:00 – 01:00 hôm sau",
    window: [480, 1500],
    fare: "Trả theo món hoặc sự kiện",
    source: "https://thecommonsbkk.com/thonglor/contact",
    transit: "Xuống BTS Thong Lo rồi đi xe đến Thong Lo Soi 17.",
    food: "Roast theCOMMONS Thonglor",
    sight: "J Avenue Thonglor",
    budget: [
      ["Cà phê", 100, 180],
      ["Bữa trưa", 200, 450],
    ],
    experience: "kien-truc-sang-tao-sukhumvit",
    note: "Các quán trong khu có giờ phục vụ riêng.",
  },
  "dai-lo-nghe-thuat-charoen-krung": {
    stop: "TCDC Bangkok · Gallery tầng 1",
    hours: "T3–CN 10:30 – 19:00",
    window: [630, 1140],
    closed: 1,
    fare: "Miễn phí khu triển lãm",
    source: "https://library.tcdc.or.th/visit/bkk_location",
    transit: "Từ BTS Saphan Taksin đi dọc Charoen Krung đến tòa nhà Bưu điện lớn Bang Rak.",
    food: "Warehouse 30 Bangkok cafe",
    sight: "River City Bangkok",
    budget: [
      ["Xem triển lãm tầng 1", 0, 0],
      ["Đồ uống", 80, 180],
    ],
    experience: "am-thuc-dem-charoen-krung",
    note: "TCDC nghỉ thứ Hai. Kiểm tra lịch triển lãm trước khi đến.",
  },
  "oc-dao-xanh-bang-kachao-bang-na": {
    stop: "Công viên Sri Nakhon Khuean Khan",
    hours: "05:00 – 19:00",
    window: [300, 1140],
    fare: "Miễn phí vào công viên",
    source: "https://bangkokauthority.com/en/attractions/bang-krachao",
    transit:
      "Đi MRT đến Khlong Toei, bắt xe tới bến Wat Khlong Toei Nok rồi qua sông bằng thuyền. Thuê xe đạp ở bờ bên kia.",
    food: "Bang Nam Phueng Floating Market",
    sight: "Sri Nakhon Khuean Khan Bird Watching Tower",
    budget: [
      ["Thuê xe đạp", 50, 150],
      ["Ăn trưa", 80, 180],
    ],
    note: "Hỏi giờ thuyền về ngay khi đến bến. Chợ nổi chủ yếu họp cuối tuần.",
  },
};
