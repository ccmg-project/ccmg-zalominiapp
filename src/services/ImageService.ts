import { domToPng } from "modern-screenshot";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";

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
   * Uploads an image to AWS S3
   * @param base64Image Base64 encoded image (with prefix like data:image/png;base64,...)
   * @returns The public URL of the uploaded image
   */
  async uploadToS3(base64Image: string): Promise<string> {
    const accessKeyId = import.meta.env.VITE_AWS_ACCESS_KEY_ID;
    const secretAccessKey = import.meta.env.VITE_AWS_SECRET_ACCESS_KEY;
    const region = import.meta.env.VITE_AWS_REGION;
    const bucketName = import.meta.env.VITE_AWS_S3_BUCKET;

    if (!accessKeyId || !secretAccessKey || !region || !bucketName) {
      throw new Error("AWS S3 configuration is missing in .env");
    }

    // Initialize S3 Client
    const s3Client = new S3Client({
      region,
      credentials: {
        accessKeyId,
        secretAccessKey,
      },
    });

    try {
      // Prepare content (Convert base64 to Uint8Array)
      const base64Data = base64Image.replace(/^data:image\/\w+;base64,/, "");
      const binaryData = Uint8Array.from(atob(base64Data), (c) =>
        c.charCodeAt(0),
      );

      const fileName = `share_${Date.now()}_${Math.random().toString(36).substring(7)}.png`;

      const command = new PutObjectCommand({
        Bucket: bucketName,
        Key: `achivement-images/${fileName}`,
        Body: binaryData,
        ContentType: "image/png",
      });

      await s3Client.send(command);

      // Return CDN URL if configured, otherwise fallback to S3 URL
      const cdnUrl = import.meta.env.VITE_AWS_S3_CDN_URL;
      if (cdnUrl) {
        return `${cdnUrl}/achivement-images/${fileName}`;
      }
      return `https://${bucketName}.s3.${region}.amazonaws.com/achivement-images/${fileName}`;
    } catch (error) {
      console.error("S3 Upload error:", error);
      throw error;
    }
  }
}

export const imageService = new ImageService();
