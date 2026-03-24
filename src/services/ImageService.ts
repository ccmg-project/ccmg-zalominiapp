import { domToPng } from "modern-screenshot";

export class ImageService {
  /**
   * Generates a PNG image from a DOM element
   * @param elementId The ID of the element to capture
   * @returns Base64 string of the image
   */
  async generateImage(elementId: string): Promise<string> {
    const node = document.getElementById(elementId);
    if (!node) throw new Error(`Element with id ${elementId} not found`);

    try {
      // 1. Chờ font và ảnh tải xong hoàn toàn
      await document.fonts.ready;
      
      // 2. Delay đủ lâu để Zalo WebView render xong xuôi các layer
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // 3. Sử dụng domToPng (Lossless) để tránh nhiễu hạt và giữ độ nét chữ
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
   * Uploads an image to ImgBB
   * @param base64Image Base64 encoded image (with prefix like data:image/png;base64,...)
   * @param expirationSeconds Optional seconds until the image is auto-deleted (60-15552000)
   * @returns The public URL of the uploaded image
   */
  async uploadToImgBB(
    base64Image: string,
    expirationSeconds?: number,
  ): Promise<string> {
    const apiKey = import.meta.env.VITE_API_UPLOAD_KEY;
    if (!apiKey) {
      throw new Error("ImgBB API Key is not configured (VITE_API_UPLOAD_KEY)");
    }

    // Prepare content (ImgBB expects only the base64 data, not the prefix)
    const base64Data = base64Image.replace(/^data:image\/\w+;base64,/, "");

    const formData = new FormData();
    formData.append("image", base64Data);

    try {
      // Build URL with expiration if provided
      let url = `https://api.imgbb.com/1/upload?key=${apiKey}`;
      if (expirationSeconds) {
        url += `&expiration=${expirationSeconds}`;
      }

      const response = await fetch(url, {
        method: "POST",
        body: formData,
      });

      const result = await response.json();

      if (result.success) {
        return result.data.url;
      } else {
        throw new Error(result.error?.message || "Upload to ImgBB failed");
      }
    } catch (error) {
      console.error("ImgBB Upload error:", error);
      throw error;
    }
  }
}

export const imageService = new ImageService();
