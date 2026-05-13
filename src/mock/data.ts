import { UserModel, Course } from "../types/models";

const ALTOPICSIMAGES = [
  "https://d1ag5lbwvw0u26.cloudfront.net/common-images/cd1.png",
  "https://d1ag5lbwvw0u26.cloudfront.net/common-images/cd2.png",
  "https://d1ag5lbwvw0u26.cloudfront.net/common-images/cd3.png",
  "https://d1ag5lbwvw0u26.cloudfront.net/common-images/cd4.png",
  "https://d1ag5lbwvw0u26.cloudfront.net/common-images/cd5.png",
  "https://d1ag5lbwvw0u26.cloudfront.net/common-images/cd6.png",
  "https://d1ag5lbwvw0u26.cloudfront.net/common-images/cd7_v1.png",
  "https://d1ag5lbwvw0u26.cloudfront.net/common-images/cd8.png",
  "https://d1ag5lbwvw0u26.cloudfront.net/common-images/cd9.png",
  "https://d1ag5lbwvw0u26.cloudfront.net/common-images/cd10.png",
  "https://d1ag5lbwvw0u26.cloudfront.net/common-images/cd11.png",
  "https://d1ag5lbwvw0u26.cloudfront.net/common-images/cd12.png",
  "https://d1ag5lbwvw0u26.cloudfront.net/common-images/cd13.png",
  "https://d1ag5lbwvw0u26.cloudfront.net/common-images/cd14.png",
  "https://d1ag5lbwvw0u26.cloudfront.net/common-images/cd15.png",
  "https://d1ag5lbwvw0u26.cloudfront.net/common-images/cd16.png",
];

// export const BANNERIMAGES = [
//   "https://d1ag5lbwvw0u26.cloudfront.net/common-images/banner2_g3qufr_oikrng.jpg",
//   "https://d1ag5lbwvw0u26.cloudfront.net/common-images/Posterapp.png",
//   "https://d1ag5lbwvw0u26.cloudfront.net/common-images/z7770977888893_87576bea9f975b4497ee064e7d7429a1.jpg",
//   "https://d1ag5lbwvw0u26.cloudfront.net/common-images/Hoithao_VARS_Photobooth_v3_fzh7pt_m8k78e.jpg",
//   "https://d1ag5lbwvw0u26.cloudfront.net/common-images/5f4c3f41-eb5e-42fa-9ecd-76e2301ae150_ytyo1o_vy3jad.png",
//   "https://d1ag5lbwvw0u26.cloudfront.net/common-images/banner3_csmcnm_qku8cb.jpg",
//   "https://d1ag5lbwvw0u26.cloudfront.net/common-images/banner1_nx8afi_z01sf0.jpg",
//   "https://d1ag5lbwvw0u26.cloudfront.net/common-images/banner7.jpg",
//   "https://d1ag5lbwvw0u26.cloudfront.net/common-images/z7770977893914_6dd04a798e1464f8e4cf22e7f2212c46.jpg",
// ];

// export const mockBanners = BANNERIMAGES.map((img, index) => ({
//   id: index + 1,
//   imageUrl: img,
//   title: `Banner ${index + 1}`,
// }));

export const mockUser: UserModel = {
  uid: "user_12345",
  zaloId: "zalo_12345",
  userName: "Nguyen Van A",
  email: "nguyenvana@example.com",
  bod: new Date("1995-05-15"),
  gender: "Male",
};

export const mockCourses: Course[] = [
  // ===== RETSAT Specialists (Chuyên đề đào tạo) =====
  ...([
    "Chuyên đề 1: Các quy định pháp luật về kinh doanh bất động sản",
    "Chuyên đề 2: Các quy định pháp luật về nhà ở liên quan đến kinh doanh bất động sản",
    "Chuyên đề 3: Các quy định pháp luật về đất đai liên quan đến kinh doanh bất động sản",
    "Chuyên đề 4: Các quy định pháp luật về đầu tư liên quan đến kinh doanh bất động sản",
    "Chuyên đề 5: Các quy định pháp luật về dân sự liên quan đến kinh doanh bất động sản",
    "Chuyên đề 6: Pháp luật về công chứng liên quan đến kinh doanh bất động sản",
    "Chuyên đề 7: Pháp luật về doanh nghiệp liên quan đến kinh doanh bất động sản",
    "Chuyên đề 8: Pháp luật về thuế, phí, lệ phí liên quan đến kinh doanh bất động sản",
    "Chuyên đề 9: Pháp luật về phòng chống rửa tiền liên quan đến kinh doanh bất động sản",
    "Chuyên đề 10: Pháp luật về xử lý vi phạm hành chính liên quan đến kinh doanh bất động sản",
    "Chuyên đề 11: Tổng quan chung về thị trường bất động sản",
    "Chuyên đề 12: Nguyên lý hình thành giá bất động sản và tư vấn giá bất động sản",
    "Chuyên đề 13: Tổng quan về dịch vụ môi giới bất động sản",
    "Chuyên đề 14: Quy trình và kỹ năng môi giới bất động sản",
    "Chuyên đề 15: Tổ chức điều hành sàn giao dịch bất động sản",
    "Chuyên đề 16: Quy trình và kỹ năng điều hành sàn giao dịch bất động sản",
  ].map((title, i) => ({
    source: "Gresa",
    category: "Chuyên đề đào tạo",
    title: title,
    price: "FREE",
    level: "Cơ bản",
    learningMode: "Online",
    language: "Vietnamese",
    thumbnail: ALTOPICSIMAGES[i] || ALTOPICSIMAGES[ALTOPICSIMAGES.length - 1],
  })) as Course[]),

  // ===== GRESA Academy =====
  {
    source: "GRESA",
    // category: "Tổng Quan Bất Động Sản",
    title: "KHOÁ HỌC CHỨNG CHỈ MÔI GIỚI",
    price: "Liên Hệ",
    level: "Nâng cao",
    // lessons: 4,
    learningMode: "Online",
    language: "Vietnamese",
    thumbnail:
      "https://d1ag5lbwvw0u26.cloudfront.net/common-images/G1.1.png",
  },
  {
    source: "GRESA",
    // category: "Tổng Quan Bất Động Sản",
    title: "KHOÁ HỌC MÔI GIỚI DỰ ÁN",
    price: "Liên Hệ",
    level: "Nâng cao",
    // lessons: 3,
    learningMode: "Online",
    language: "Vietnamese",
    thumbnail:
      "https://d1ag5lbwvw0u26.cloudfront.net/common-images/G2.1.png",
  },
  {
    source: "GRESA",
    // category: "Sale & Marketing BĐS",
    title: "KHOÁ HỌC MÔI GIỚI KIỀU BÀO",
    price: "Liên Hệ",
    level: "Cơ bản",
    // lessons: 1,
    learningMode: "Online",
    language: "Vietnamese",
    thumbnail:
      "https://d1ag5lbwvw0u26.cloudfront.net/common-images/G3.1.png",
  },
  {
    source: "GRESA",
    // category: "Kiến Thức Cơ Bản",
    title: "KHOÁ HỌC MARKETING BĐS",
    price: "Liên Hệ",
    level: "Cơ bản",
    // lessons: 45,
    learningMode: "Online",
    language: "Vietnamese",
    thumbnail:
      "https://d1ag5lbwvw0u26.cloudfront.net/common-images/G4.1.png",
  },
  {
    source: "GRESA",
    // category: "Kiến Thức Cơ Bản",
    title: "KHOÁ HỌC MÔI GIỚI NHÀ PHỐ",
    price: "Liên Hệ",
    level: "Cơ bản",
    // lessons: 45,
    learningMode: "Online",
    language: "Vietnamese",
    thumbnail:
      "https://d1ag5lbwvw0u26.cloudfront.net/common-images/G5.1.png",
  },
  {
    source: "GRESA",
    // category: "Kiến Thức Cơ Bản",
    title: "KHOÁ HỌC MÔI GIỚI QUỐC TẾ",
    price: "Liên Hệ",
    level: "Cơ bản",
    // lessons: 45,
    learningMode: "Online",
    language: "Vietnamese",
    thumbnail:
      "https://d1ag5lbwvw0u26.cloudfront.net/common-images/G6.png",
  },
  {
    source: "GRESA",
    // category: "Kiến Thức Cơ Bản",
    title: "KHOÁ HỌC QUẢN LÝ SÀN",
    price: "Liên Hệ",
    level: "Cơ bản",
    // lessons: 45,
    learningMode: "Online",
    language: "Vietnamese",
    thumbnail:
      "https://d1ag5lbwvw0u26.cloudfront.net/common-images/G7.png",
  },
  {
    source: "GRESA",
    // category: "Kiến Thức Cơ Bản",
    title: "ỨNG DỤNG AI VÀO BDS",
    price: "Liên Hệ",
    level: "Cơ bản",
    // lessons: 45,
    learningMode: "Online",
    language: "Vietnamese",
    thumbnail:
      "https://d1ag5lbwvw0u26.cloudfront.net/common-images/G8.png",
  },


   // ===== TREBS =====
  {
    source: "TREBS",
    // category: "Valuation & Investment",
    title:
      "FREE Online Seminar: Feng Shui & Vastu Shastra and Their Impact on Real Estate Value",
    price: "FREE",
    level: "Professional",
    lessons: null,
    // learningMode: "Hybrid",
    language: "English",
    thumbnail:
      "https://d1ag5lbwvw0u26.cloudfront.net/common-images/Feng_Shui_Vastu_Shastra_and_Their_Impact_on_Real_Estate_Value_roeiha_pgrb2s.jpg"
    // link: "https://www.trebs.ac.th/e/271",
  },
  {
    source: "TREBS",
    // category: "Sales & Brokerage",
    title: "Property Trend & Legal Guide in Phuket 2026",
    price: "1,290 Baht/Per",
    level: "Professional",
    lessons: null,
    // learningMode: "Offline",
    language: "Thai",
    thumbnail:
      "https://d1ag5lbwvw0u26.cloudfront.net/common-images/Property_Trend_Legal_Guide_in_Phuket_2026_vos71i_bnujcl.jpg",
    // link: "https://www.trebs.ac.th/e/259",
  },
  {
    source: "TREBS",
    // category: "Seminar",
    title: "Property Trend & Legal Guide in Pattaya 2026",
    price: "990 Baht/Per",
    level: "Seminar",
    lessons: null,
    // learningMode: "Offline",
    language: "Thai",
    thumbnail:
      "https://d1ag5lbwvw0u26.cloudfront.net/common-images/Property_Trend_Legal_Guide_in_Pattaya_2026_luvkid_xl5kky.jpg",
    // link: "https://www.trebs.ac.th/e/262",
  },
  {
    source: "TREBS",
    // category: "Developer Training",
    title: "Property Trend & Legal Guide in Chiang Mai 2026",
    price: "990 Baht/Per",
    level: "Professional",
    lessons: null,
    // learningMode: "Offline",
    language: "Thai",
    thumbnail:
      "https://d1ag5lbwvw0u26.cloudfront.net/common-images/Property_Trend_Legal_Guide_in_Chiang_Mai_2026_bptlbw_xhd8zc.jpg",
    // link: "https://www.trebs.ac.th/e/263",
  },
  {
    source: "TREBS",
    // category: "Developer Training",
    title: "Property Trend & Legal Guide in Khon Kaen 2026",
    price: "990 Baht/Per",
    level: "Professional",
    lessons: null,
    // learningMode: "Offline",
    language: "Thai",
    thumbnail:
      "https://d1ag5lbwvw0u26.cloudfront.net/common-images/Property_Trend_Legal_Guide_in_Khon_Kaen_2026_wmoges_tphjno.jpg",
    // link: "https://www.trebs.ac.th/e/264",
  },
  {
    source: "TREBS",
    // category: "Developer Training",
    title: "Property Trend & Legal Guide in Bangkok 2026",
    price: "990 Baht/Per",
    level: "Professional",
    lessons: null,
    // learningMode: "Offline",
    language: "Thai",
    thumbnail:
     "https://d1ag5lbwvw0u26.cloudfront.net/common-images/Property_Trend_Legal_Guide_in_Bangkok_2026_peofqg_i4u3cy.jpg"
    // link: "https://www.trebs.ac.th/e/265",
  },

  // ===== Eagle Academy =====
  // {
  //   source: "Eagle Academy",
  //   title: "Eagle Master Path (Boost Camp)",
  //   price: "Liên hệ",
  //   level: "Nâng cao",
  //   lessons: 32,
  //   learningMode: "Hybrid",
  //   language: "Vietnamese",
  //   thumbnail: "https://d1ag5lbwvw0u26.cloudfront.net/common-images/cd11.png",
  //   instructor: "Nguyễn Hoàng, Tuấn Anh, Trung Kiên",
  //   startDate: "Liên hệ để nhận lịch mới nhất",
  // },
  // {
  //   source: "Eagle Academy",
  //   title: "Eagle Power Class",
  //   price: "Liên hệ",
  //   level: "Nâng cao",
  //   lessons: 1,
  //   learningMode: "Offline",
  //   language: "Vietnamese",
  //   thumbnail: "https://d1ag5lbwvw0u26.cloudfront.net/common-images/cd11.png",
  //   instructor: "Eagle Academy Specialists",
  // },
  // {
  //   source: "Eagle Academy",
  //   title: "EA cho doanh nghiệp (6Ds Model)",
  //   price: "Liên hệ",
  //   level: "Chuyên sâu",
  //   learningMode: "Hybrid",
  //   language: "Vietnamese",
  //   thumbnail: "https://d1ag5lbwvw0u26.cloudfront.net/common-images/cd11.png",
  //   instructor: "Eagle Academy Corporate Team",
  // },
];
