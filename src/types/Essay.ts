export interface Essay {
  id?: string;
  category: string;
  content: string;
  createdAt: any;
  group: string;
  isVerified: boolean;
  keywords: string[];
}

export type EssayGroup = "Kiến thức cơ sở" | "Kiến thức chuyên môn";