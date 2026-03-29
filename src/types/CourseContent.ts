// Course Detail Content Types
export interface ContentBlock {
  type: "paragraph" | "list" | "note" | "image";
  text?: string;
  items?: string[];
  url?: string;     // used by type: "image"
  caption?: string; // optional image caption
}

export interface SubSection {
  id: string;   // e.g. "1.1"
  title: string;
  content: ContentBlock[];
}

export interface CourseSection {
  id: number;  
  title: string;
  subsections: SubSection[];
}

export interface CourseContent {
  courseIndex: number; // matches index in mockCourses[]
  conclusion?: string;
  sections: CourseSection[];
}
