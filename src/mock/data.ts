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

import courseImage from "@/assets/images/course-image.webp";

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
  ...Array.from({ length: 14 }, (_, i) => ({
    source: "AutomationLand",
    category: "Chuyên đề đào tạo",
    title: `Chuyên đề ${i + 1}`,
    price: "0đ",
    level: "Cơ bản",
    lessons: 1,
    learningMode: "Online",
    language: "Vietnamese",
    thumbnail: courseImage,
  })) as Course[],

  // ===== GRESA =====
  {
    source: "GRESA",
    category: "Tổng Quan Bất Động Sản",
    title: "Khóa học ứng dụng kỹ thuật AI vào môi giới bất động sản",
    price: "29,000,000 ₫",
    level: "Nâng cao",
    lessons: 4,
    learningMode: "Online",
    language: "Vietnamese",
    thumbnail: courseImage,
  },
  {
    source: "GRESA",
    category: "Tổng Quan Bất Động Sản",
    title: "ĐÀO TẠO QUỐC TẾ GRESA 4.0",
    price: "10,000,000 ₫",
    level: "Nâng cao",
    lessons: 3,
    learningMode: "Online",
    language: "Vietnamese",
    thumbnail: courseImage,
  },
  {
    source: "GRESA",
    category: "Sale & Marketing BĐS",
    title: "Khóa đào tạo Sales và Marketing BĐS Mr. Hải Ly 4.0",
    price: "Miễn phí",
    level: "Cơ bản",
    lessons: 1,
    learningMode: "Online",
    language: "Vietnamese",
    thumbnail: courseImage,
  },
  {
    source: "GRESA",
    category: "Kiến Thức Cơ Bản",
    title: "Kiến thức cơ sở môi giới bất động sản GRESA 4.0",
    price: "Miễn phí",
    level: "Cơ bản",
    lessons: 45,
    learningMode: "Online",
    language: "Vietnamese",
    thumbnail: courseImage,
  },

  // ===== TREBS =====
  {
    source: "TREBS",
    category: "Valuation & Investment",
    title: "Property Valuation Training Courses",
    price: "Contact School",
    level: "Professional",
    lessons: null,
    learningMode: "Hybrid",
    language: "English",
    thumbnail: courseImage,
  },
  {
    source: "TREBS",
    category: "Sales & Brokerage",
    title: "RE131: Professional Sales of Real Estate",
    price: "Contact School",
    level: "Professional",
    lessons: null,
    learningMode: "Offline",
    language: "Thai",
    thumbnail: courseImage,
  },
  {
    source: "TREBS",
    category: "Seminar",
    title: "Mortgages & Property Sales Seminar",
    price: "4,900 ฿",
    level: "Seminar",
    lessons: null,
    learningMode: "Offline",
    language: "Thai",
    thumbnail: courseImage,
  },
  {
    source: "TREBS",
    category: "Developer Training",
    title: "Professional Real Estate Developer (RE162)",
    price: "12,000 ฿",
    level: "Professional",
    lessons: null,
    learningMode: "Offline",
    language: "English",
    thumbnail: courseImage,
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
