import { getCurrentLanguage } from "@/i18n";

/**
 * Kiểm tra xem các đáp án có chứa nội dung tham chiếu chéo hay không
 * (VD: "A và B đều đúng", "Cả 3 phương án trên", "Tất cả đều sai",...)
 */
export const checkHasCrossReference = (optionTexts: string[]): boolean => {
  return optionTexts.some((text) => {
    if (typeof text !== "string") return false;
    return /([A-F]\s*(và|,|&|\+)\s*[A-F]|đều đúng|đều sai|cả [234]|tất cả|phương án trên)/i.test(text);
  });
};

// Hàm hỗ trợ phân tích dữ liệu câu hỏi hỗ trợ đa ngôn ngữ từ backend và chuyển đổi thành cấu trúc phẳng cho client sử dụng
export const resolveQuestionData = (
  q: any,
): {
  content: string;
  options: Array<{
    key: string;
    text: string;
    isCorrect: boolean;
    audioKey?: string;
    audioPresignedUrl?: string;
  }>;
  explanation?: string;
  audioKey?: string;
  audioPresignedUrl?: string;
} => {
  if (q.translations) {
    const currentLang = getCurrentLanguage();
    const translation =
      q.translations[currentLang] ||
      q.translations.vi ||
      Object.values(q.translations)[0];

    if (translation) {
      const correctAnswerId = String(q.correctAnswerId || "")
        .trim()
        .toUpperCase();
      const options = (
        Array.isArray(translation.answers) ? translation.answers : []
      ).map((ans: any) => {
        const key = String(ans.id || ans.key || "")
          .trim()
          .toUpperCase();
        return {
          key,
          text: ans.text || "",
          isCorrect: correctAnswerId
            ? key === correctAnswerId
            : Boolean(ans.isCorrect),
          audioKey: ans.audioKey || "",
          audioPresignedUrl: ans.audioPresignedUrl || "",
        };
      });

      return {
        content: translation.content || "",
        options,
        explanation: translation.explanation || "",
        audioKey: translation.audioKey || "",
        audioPresignedUrl: translation.audioPresignedUrl || "",
      };
    }
  }

  const correctAnswerId = String(q.correctAnswerId || "")
    .trim()
    .toUpperCase();
  const options = (Array.isArray(q.options) ? q.options : []).map(
    (opt: any) => {
      const key = String(opt.key || "")
        .trim()
        .toUpperCase();
      return {
        key,
        text: opt.text || "",
        isCorrect: correctAnswerId
          ? key === correctAnswerId
          : Boolean(opt.isCorrect),
        audioKey: opt.audioKey || "",
        audioPresignedUrl: opt.audioPresignedUrl || "",
      };
    },
  );

  return {
    content: q.content || "",
    options,
    explanation: q.explanation || "",
    audioKey: q.audioKey || "",
    audioPresignedUrl: q.audioPresignedUrl || "",
  };
};
