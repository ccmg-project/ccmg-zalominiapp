export interface Course {
  source: "GRESA" | "TREBS" | "CTS" | "RETSAT" | "Eagle Academy";
  category?: string;
  title: string;
  price: string;
  level?: string;
  lessons?: number | null;
  learningMode?: "Online" | "Offline" | "Hybrid";
  language?: "Vietnamese" | "English" | "Thai";
  thumbnail: string;
  link?: string;
  instructor?: string;
  startDate?: string;
}
