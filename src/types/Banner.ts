/**
 * Interface cho Banner data từ Backend (MongoDB Schema)
 */
export interface Banner {
  _id: string;
  title?: string;
  imageUrl: string; // Đường dẫn URL đến file trên S3/CloudFront
  status: "active" | "inactive";
  order: number; // Trọng số sắp xếp
  position: "HOME" | "COURSE_HUB" | "EXAM_HUB" | "POPUP"; // Vị trí hiển thị banner
  startDate?: string;
  endDate?: string;
}
