import { domToPng } from "modern-screenshot";
import { apiRequest } from "@/api/client";
import { API_ENDPOINTS } from "@/api/endpoints";
import { renderShareCard, ShareCardCanvasData } from "./ShareCardCanvasRenderer";

export class ImageService {
  /**
   * Chụp ảnh từ một DOM element và trả về dạng base64 PNG
   * Chờ font và ảnh tải xong trước khi chụp để đảm bảo chất lượng
   */
  async generateImage(elementId: string): Promise<string> {
    const node = document.getElementById(elementId);
    if (!node) throw new Error(`Element with id ${elementId} not found`);

    try {
      // Chờ font và ảnh tải xong hoàn toàn
      await document.fonts.ready;
      // Delay đủ lâu để Zalo WebView render xong xuôi các layer
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Dùng domToPng (Lossless) để tránh nhiễu hạt và giữ độ nét chữ
      // Scale 2.5 là điểm cân bằng giữa chất lượng và hiệu năng Zalo Mini App
      const dataUrl = await domToPng(node, { scale: 2.5 });
      return dataUrl;
    } catch (error) {
      console.error("Error generating image:", error);
      throw error;
    }
  }

  // Tạo ảnh ShareCard bằng Canvas 2D API — hoạt động nhất quán trên mọi thiết bị
  // Không phụ thuộc DOM capture, không bị lỗi SVG foreignObject trên WebView
  async generateShareCardImage(data: ShareCardCanvasData): Promise<string> {
    return renderShareCard(data);
  }

  /**
   * Upload ảnh lên S3 qua Presigned PUT URL và nhận về link share ngắn hạn (1 giờ)
   * 1. Gọi API trung tâm để nhận đồng thời presigned PUT URL và presigned GET URL
   * 2. Thực hiện PUT blob trực tiếp lên S3 (Sử dụng fetch thô không kèm Auth header)
   * 3. Trả về presignedGetUrl dùng làm ảnh share
   */
  async uploadAndGetShareUrl(base64Image: string): Promise<string> {
    // Bước 1: Xin presigned PUT & GET URL thông qua apiRequest chuẩn hóa
    const response = await apiRequest<{
      success: boolean;
      data: {
        presignedPutUrl: string;
        presignedGetUrl: string;
        key: string;
      };
    }>({
      url: API_ENDPOINTS.STORAGE.PRESIGN_UPLOAD,
      method: "POST",
      data: { contentType: "image/png" },
    });

    const { presignedPutUrl, presignedGetUrl } = response.data;

    // Bước 2: Convert base64 → Blob để upload
    const blob = this.base64ToBlob(base64Image, "image/png");

    // Bước 3: PUT thẳng vào S3 qua presigned URL
    try {
      const response = await fetch(presignedPutUrl, {
        method: "PUT",
        body: blob,
        headers: {
          "Content-Type": "image/png",
        },
      });

      if (!response.ok) {
        throw new Error(`S3 AWS phản hồi lỗi status: ${response.status}`);
      }

      return presignedGetUrl;

    } catch (s3Error) {
      console.error("❌ Lỗi nghiêm trọng khi fetch PUT lên S3:", s3Error);
      throw s3Error;
    }
  }

  // Chuyển đổi chuỗi base64 thành đối tượng Blob binary để chuẩn bị upload lên S3
  private base64ToBlob(base64: string, mimeType: string): Blob {
    const base64Data = base64.replace(/^data:image\/\w+;base64,/, "");
    const binaryStr = atob(base64Data);
    const bytes = new Uint8Array(binaryStr.length);
    for (let i = 0; i < binaryStr.length; i++) {
      bytes[i] = binaryStr.charCodeAt(i);
    }
    return new Blob([bytes], { type: mimeType });
  }
}

export const imageService = new ImageService();
export default imageService;
