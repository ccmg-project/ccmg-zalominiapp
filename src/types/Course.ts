export interface Course {
  source: "GRESA" | "TREBS" | "Gresa";
  category?: string;
  title: string;
  price: string;
  level?: string;
  lessons?: number | null;
  learningMode?: "Online" | "Offline" | "Hybrid";
  language?: "Vietnamese" | "English" | "Thai";
  thumbnail: string;
  link?: string;
  startDate?: string;
  instructor?: string;
}
