export interface Course {
  source: "GRESA" | "TREBS";
  category: string;
  title: string;
  price: string;
  level: string;
  lessons: number | null;
  learningMode: "Online" | "Offline" | "Hybrid";
  language?: "Vietnamese" | "English" | "Thai";
  thumbnail: string;
}
