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
