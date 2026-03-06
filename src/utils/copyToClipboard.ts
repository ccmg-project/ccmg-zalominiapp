export const copyToClipboard = async (text: string): Promise<boolean> => {
  if (!text) return false;

  // 1. Dùng Clipboard API (nếu có và được phép)
  if (navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (err) {
      console.warn(
        "Clipboard API failed, falling back to textarea method:",
        err,
      );
    }
  }

  // 2. Fallback: Textarea method (Dùng được trên hầu hết trình duyệt cũ/webview)
  const textArea = document.createElement("textarea");
  textArea.value = text;

  // Tránh gây scroll trang khi focus
  textArea.style.position = "fixed";
  textArea.style.left = "-9999px";
  textArea.style.top = "0";

  document.body.appendChild(textArea);
  textArea.focus();
  textArea.select();

  try {
    const successful = document.execCommand("copy");
    document.body.removeChild(textArea);
    return !!successful;
  } catch (err) {
    console.error("Fallback copy failed:", err);
    document.body.removeChild(textArea);
    return false;
  }
};
