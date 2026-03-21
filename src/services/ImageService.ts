import html2canvas from "html2canvas";

export class ImageService {
  /**
   * Generates a PNG image from a DOM element
   * @param elementId The ID of the element to capture
   * @returns Base64 string of the image
   */
  async generateImage(elementId: string): Promise<string> {
    const node = document.getElementById(elementId);
    if (!node) {
      throw new Error(`Element with id ${elementId} not found`);
    }

    try {
      // 1. QUAN TRỌNG NHẤT: Bắt buộc đợi toàn bộ Font chữ trên trang load xong
      // Nếu không có dòng này, iOS sẽ dùng font mặc định để đo khoảng cách chữ gây vỡ layout
      await document.fonts.ready;

      // 2. Đợi 1s để DOM, CSS, và các ảnh Base64 render ổn định
      await new Promise((resolve) => setTimeout(resolve, 1000));

      const canvas = await html2canvas(node, {
        scale: 2.5, 
        useCORS: true,
        allowTaint: false,
        backgroundColor: "#EEF5FA", // Nhớ đổi thành màu nền chính xác của ShareCard
        width: 500,
        height: 760, // LƯU Ý: Lần trước bạn đã đổi lên 760px để đáy không bị lẹm, hãy giữ 760 nhé

        // 3. CÁC CONFIG CHỐNG VỠ GIAO DIỆN (MỚI)
        scrollX: 0, // Reset tọa độ cuộn ngang để khung không bị lệch
        scrollY: 0, // Reset tọa độ cuộn dọc
        windowWidth: 500, // Ép trình duyệt ảo hiểu chiều rộng là 500px để tính toán % chính xác
        windowHeight: 760, // Ép chiều cao ảo
      });

      return canvas.toDataURL("image/jpeg", 0.85);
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
