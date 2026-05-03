import { IHistoryDetailOption } from "@/api/examApi";

/**
 * Hàm tiện ích xác định style cho từng option dựa trên kết quả làm bài
 */
export const getHistoryOptionStyles = (
  option: IHistoryDetailOption,
  chosenOption?: string | null,
) => {
  const isSelected = chosenOption === option.key;
  const isCorrect = option.isCorrect;

  if (isSelected) {
    if (isCorrect) {
      return {
        container: "bg-green-50 border-green-500",
        circle: "bg-green-500 text-white",
        text: "text-green-800",
      };
    } else {
      return {
        container: "bg-red-50 border-red-500",
        circle: "bg-red-500 text-white",
        text: "text-red-800",
      };
    }
  }

  if (isCorrect) {
    return {
      container: "bg-white border-green-500 border-dashed",
      circle: "bg-green-100 text-green-600",
      text: "text-green-700",
    };
  }

  return {
    container: "bg-white border-gray-200",
    circle: "bg-gray-100 text-gray-400",
    text: "text-gray-400",
  };
};
