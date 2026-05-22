import { domToPng } from "modern-screenshot";

// Base URL của backend API — dùng để xin presigned URL upload S3
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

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
      const dataUrl = await domToPng(node, {
        scale: 2.5,
      });

      return dataUrl;
    } catch (error) {
      console.error("Error generating image:", error);
      throw error;
    }
  }

  /**
   * Upload ảnh lên S3 thông qua cơ chế Presigned URL an toàn:
   * 1. Gọi backend để xin presigned URL (AWS key chỉ nằm ở server)
   * 2. Client dùng presigned URL để upload thẳng vào S3 (không qua server)
   * 3. Trả về publicUrl để dùng khi share Zalo Feed
   */
  async uploadToS3(base64Image: string): Promise<string> {
    // Bước 1: Xin presigned upload URL từ backend
    const backendToken = this.getBackendToken();
    const presignResponse = await fetch(`${API_BASE_URL}/v1/storage/presign-upload`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(backendToken ? { Authorization: `Bearer ${backendToken}` } : {}),
      },
      body: JSON.stringify({ contentType: "image/png" }),
    });

    if (!presignResponse.ok) {
      throw new Error(`Failed to get presigned URL: ${presignResponse.status}`);
    }

    const { presignedPutUrl, publicUrl } = await presignResponse.json();

    // Bước 2: Convert base64 → Blob để upload
    const base64Data = base64Image.replace(/^data:image\/\w+;base64,/, "");
    const binaryStr = atob(base64Data);
    const bytes = new Uint8Array(binaryStr.length);
    for (let i = 0; i < binaryStr.length; i++) {
      bytes[i] = binaryStr.charCodeAt(i);
    }
    const blob = new Blob([bytes], { type: "image/png" });

    // Bước 3: Upload thẳng vào S3 qua presigned URL — không cần AWS key ở Client
    const uploadResponse = await fetch(presignedPutUrl, {
      method: "PUT",
      body: blob,
      headers: {
        // Content-Type phải khớp với giá trị đã ký lúc tạo presigned URL
        "Content-Type": "image/png",
      },
    });

    if (!uploadResponse.ok) {
      throw new Error(`S3 upload failed: ${uploadResponse.status}`);
    }

    return publicUrl;
  }

  /**
   * Lấy backend JWT token từ localStorage để đính vào header Authorization
   * Token được authService lưu với key "backendToken"
   */
  private getBackendToken(): string | null {
    try {
      return localStorage.getItem("backendToken");
    } catch {
      return null;
    }
  }
}

export const imageService = new ImageService();
