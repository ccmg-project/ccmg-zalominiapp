import {
  UserModel,
  Course,
  Topic,
  ExamHistory,
  DictionaryTerm,
  FlashcardSet,
  FlashcardCard,
  FlashcardProgress,
} from "../types/models";

import banner1 from "@/assets/images/banner1.jpg";
import banner6 from "@/assets/images/banner6.jpg";
import banner7 from "@/assets/images/banner7.jpg";

const ALTOPICS = [
  "https://res.cloudinary.com/djmeybzjk/image/upload/v1773368844/C%C4%90_1_hhgrgk.png",
  "https://res.cloudinary.com/djmeybzjk/image/upload/v1773368866/CD2_wfcjlq.png",
  "https://res.cloudinary.com/djmeybzjk/image/upload/v1773368868/CD3_yc0wye.png",
  "https://res.cloudinary.com/djmeybzjk/image/upload/v1773368866/CD4_glrvfz.png",
  "https://res.cloudinary.com/djmeybzjk/image/upload/v1773368858/CD5_slnd0c.png",
  "https://res.cloudinary.com/djmeybzjk/image/upload/v1773368859/CD6_zzrr9g.png",
  "https://res.cloudinary.com/djmeybzjk/image/upload/v1773368857/CD7_rxtzep.png",
  "https://res.cloudinary.com/djmeybzjk/image/upload/v1773368857/CD8_gxgnrm.png",
  "https://res.cloudinary.com/djmeybzjk/image/upload/v1773368856/CD9_kslyqt.png",
  "https://res.cloudinary.com/djmeybzjk/image/upload/v1773368850/CD10_msnble.png",
  "https://res.cloudinary.com/djmeybzjk/image/upload/v1773368848/CD11_n2vepp.png",
  "https://res.cloudinary.com/djmeybzjk/image/upload/v1773368840/CD12_rebrbv.png",
  "https://res.cloudinary.com/djmeybzjk/image/upload/v1773368848/CD13_zpim5x.png",
  "https://res.cloudinary.com/djmeybzjk/image/upload/v1773368850/CD14_mzl4q5.png",
  "https://res.cloudinary.com/djmeybzjk/image/upload/v1773368840/CD15_byjf03.png",
  "https://res.cloudinary.com/djmeybzjk/image/upload/v1773368832/CD16_lskewq.png",
];

export const BANNERIMAGES = [
  "https://res.cloudinary.com/djmeybzjk/image/upload/v1773462049/Hoithao_VARS_Photobooth_v3_fzh7pt.jpg",
  banner1,
  "https://res.cloudinary.com/djmeybzjk/image/upload/v1773386551/5f4c3f41-eb5e-42fa-9ecd-76e2301ae150_ytyo1o.png",
  "https://res.cloudinary.com/djmeybzjk/image/upload/v1773377093/banner2_g3qufr.jpg",
  "https://res.cloudinary.com/djmeybzjk/image/upload/v1773377100/banner3_csmcnm.jpg",
  banner6,
  banner7,  
];

export const mockBanners = BANNERIMAGES.map((img, index) => ({
  id: index + 1,
  imageUrl: img,
  title: `Banner ${index + 1}`,
}));

export const mockUser: UserModel = {
  uid: "user_12345",
  zaloId: "zalo_12345",
  userName: "Nguyen Van A",
  email: "nguyenvana@example.com",
  bod: new Date("1995-05-15"),
  gender: "Male",
};

export const mockCourses: Course[] = [
  // ===== AutomationLand Specialties =====
  ...([
    "Chuyên đề 1: Các quy định pháp luật về kinh doanh bất động sản",
    "Chuyên đề 2: Các quy định pháp luật về nhà ở liên quan đến kinh doanh bất động sản",
    "Chuyên đề 3: Các quy định pháp luật về đất đai liên quan đến kinh doanh bất động sản",
    "Chuyên đề 4: Các quy định pháp luật về đầu tư liên quan đến kinh doanh bất động sản",
    "Chuyên đề 5: Các quy định pháp luật về dân sự liên quan đến kinh doanh bất động sản",
    "Chuyên đề 6: Các quy định pháp luật về công chứng liên quan đến kinh doanh bất động sản",
    "Chuyên đề 7: Các quy định pháp luật về doanh nghiệp liên quan đến kinh doanh bất động sản",
    "Chuyên đề 8: Các quy định pháp luật về thuế, phí, lệ phí liên quan đến kinh doanh bất động sản",
    "Chuyên đề 10: Các quy định pháp luật về xử lý vi phạm hành chính liên quan đến kinh doanh bất động sản",
    "Chuyên đề 11: Tổng quan chung về thị trường bất động sản",
    "Chuyên đề 12: Nguyên lý hình giá bất động sản và tư vấn giá bất động sản",
    "Chuyên đề 13: Tổng quan về dịch vụ môi giới bất động sản",
    "Chuyên đề 14: Quy trình và kỹ năng môi giới bất động sản",
    "Chuyên đề 15: Tổ chức điều hành sàn giao dịch bất động sản",
    "Chuyên đề 16: Quy trình và kỹ năng điều hành sàn giao dịch bất động sản",
  ].map((title, i) => ({
    source: "AutomationLand",
    category: "Chuyên đề đào tạo",
    title: title,
    price: "FREE",
    level: "Cơ bản",
    learningMode: "Online",
    language: "Vietnamese",
    thumbnail: ALTOPICS[i] || ALTOPICS[ALTOPICS.length - 1], // Xử lý nếu dư mảng so với số ảnh
    // link: "https://ccmg.automationland.vn/",
  })) as Course[]),

  // ===== GRESA =====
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
      "https://res.cloudinary.com/djmeybzjk/image/upload/v1773367892/KHO%C3%81_H%E1%BB%8CC_CH%E1%BB%A8NG_CH%E1%BB%88_M%C3%94I_GI%E1%BB%9AI_omoeey.png",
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
      "https://res.cloudinary.com/djmeybzjk/image/upload/v1773367905/KHO%C3%81_H%E1%BB%8CC_M%C3%94I_GI%E1%BB%9AI_D%E1%BB%B0_%C3%81N_nzyjwd.png",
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
      "https://res.cloudinary.com/djmeybzjk/image/upload/v1773367899/KHO%C3%81_H%E1%BB%8CC_M%C3%94I_GI%E1%BB%9AI_KI%E1%BB%80U_B%C3%80O_1_z0egjc.png",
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
      "https://res.cloudinary.com/djmeybzjk/image/upload/v1773368049/KHO%C3%81_H%E1%BB%8CC_M%C3%94I_GI%E1%BB%9AI_KI%E1%BB%80U_B%C3%80O_2_iath40.png",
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
      "https://res.cloudinary.com/djmeybzjk/image/upload/v1773367897/KHO%C3%81_H%E1%BB%8CC_M%C3%94I_GI%E1%BB%9AI_NH%C3%80_PH%E1%BB%90_assjpe.png",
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
      "https://res.cloudinary.com/djmeybzjk/image/upload/v1773368079/KHO%C3%81_H%E1%BB%8CC_M%C3%94I_GI%E1%BB%9AI_QU%E1%BB%90C_T%E1%BA%BE_wyohpv.jpg",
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
      "https://res.cloudinary.com/djmeybzjk/image/upload/v1773368104/KHO%C3%81_H%E1%BB%8CC_QU%E1%BA%A2N_L%C3%9D_S%C3%80N_cqnvsy.png",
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
      "https://res.cloudinary.com/djmeybzjk/image/upload/v1773368108/%E1%BB%A8NG_D%E1%BB%A4NG_AI_V%C3%80O_BDS_b747yt.png",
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
      "https://res.cloudinary.com/djmeybzjk/image/upload/v1773368321/Feng_Shui_Vastu_Shastra_and_Their_Impact_on_Real_Estate_Value_roeiha.jpg",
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
      "https://res.cloudinary.com/djmeybzjk/image/upload/v1773368317/Property_Trend_Legal_Guide_in_Phuket_2026_vos71i.jpg",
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
      "https://res.cloudinary.com/djmeybzjk/image/upload/v1773368189/Property_Trend_Legal_Guide_in_Pattaya_2026_luvkid.jpg",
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
      "https://res.cloudinary.com/djmeybzjk/image/upload/v1773368186/Property_Trend_Legal_Guide_in_Chiang_Mai_2026_bptlbw.jpg",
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
      "https://res.cloudinary.com/djmeybzjk/image/upload/v1773368188/Property_Trend_Legal_Guide_in_Khon_Kaen_2026_wmoges.jpg",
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
      "https://res.cloudinary.com/djmeybzjk/image/upload/v1773368187/Property_Trend_Legal_Guide_in_Bangkok_2026_peofqg.jpg",
    // link: "https://www.trebs.ac.th/e/265",
  },
];

export const mockTopics: Topic[] = [
  {
    id: "topic_001",
    name: "Variables and Data Types",
    doc: {
      title: "Variables and Data Types",
      content: "Variables are containers for storing data values.",
    },
    createdAt: new Date("2023-01-02"),
    courseId: "course_001",
  },
  {
    id: "topic_002",
    name: "Control Structures",
    doc: {
      title: "Control Structures",
      content: "If-else statements and loops.",
    },
    createdAt: new Date("2023-01-05"),
    courseId: "course_001",
  },
];

// export const mockExams: Exam[] = [
//   {
//     id: "exam_001",
//     name: "Midterm Exam",
//     courseId: "course_001",
//     questions: {
//       q1: {
//         id: "q1",
//         text: "What is 2+2?",
//         type: "multiple-choice",
//         options: ["3", "4", "5"],
//         correctAnswer: "4",
//         points: 5,
//       },
//       q2: {
//         id: "q2",
//         text: 'Type of "Hello"?',
//         type: "multiple-choice",
//         options: ["int", "string", "bool"],
//         correctAnswer: "string",
//         points: 5,
//       },
//     },
//     durationMinutes: 60,
//   },
// ];

export const mockExamHistory: ExamHistory[] = [
  {
    id: "hist_001",
    userId: "user_12345",
    examId: "exam_001",
    submissionTime: new Date("2023-03-10T10:00:00"),
    score: 85,
    correctCount: 17,
    totalQuestions: 20,
    timeTakenSeconds: 3400,
  },
];

export const mockDictionary: DictionaryTerm[] = [
  {
    id: "term_001",
    term: "Algorithm",
    definition:
      "A process or set of rules to be followed in calculations or other problem-solving operations.",
  },
  {
    id: "term_002",
    term: "Variable",
    definition:
      "A data item that may take on more than one value during the runtime of a program.",
  },
];

export const mockFlashcardSets: FlashcardSet[] = [
  {
    id: "set_001",
    title: "English Vocabulary",
    subtitle: "Common words for beginners",
    difficulty: "Easy",
    creatorId: "",
    isPublic: true,
  },
];

export const mockFlashcardCards: FlashcardCard[] = [
  {
    id: "card_001",
    question: "Apple",
    answer: "Quả táo",
  },
  {
    id: "card_002",
    question: "Hello",
    answer: "Xin chào",
  },
];

export const mockFlashcardProgress: FlashcardProgress = {
  isCompleted: false,
  isMarked: true,
};
