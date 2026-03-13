export interface Essay {
  id?: string;
  category: string;
  content: string;
  tag?: string;
  isLawUpdating?: boolean;
  createdAt?: string;
  updatedAt?: string;
  group?: string;
  isVerified: boolean;
  keywords: string[];
}

export type EssayGroup = "Kiến thức cơ sở" | "Kiến thức chuyên môn";