export type ContentBlock =
  | { type: "paragraph"; text: string; indent?: boolean }
  | { type: "note"; text: string }
  | { type: "list"; items: string[] }
  | { type: "ordered-list"; items: string[]; startIndex?: number }
  | {
      type: "alpha-list";
      items: string[];
      startIndex?: number;
      startAlpha?: string;
    }
  | { type: "image"; url: string; caption?: string };

export interface SubSection {
  id: string; // e.g. "1.1"
  title: string;
  content: ContentBlock[];
}

export interface CourseSection {
  id: number;
  title: string;
  label?: string; // e.g. "Chương I", "A", "B"
  content?: ContentBlock[];
  subsections: SubSection[];
}

export interface CourseContent {
  courseIndex: number; // matches index in mockCourses[]
  conclusion?: string;
  sections: CourseSection[];
}
