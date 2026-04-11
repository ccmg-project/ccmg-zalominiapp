import { useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import PracticeQuizView from "@/components/common/PracticeQuizView";
import { mockCourses } from "@/mock/data";
import { t } from "@/i18n";

const PraticeCourseQuizPage = () => {
  const { courseIndex } = useParams();
  const navigate = useNavigate();
  const topicIndex = parseInt(courseIndex || "0");
  const topic = mockCourses[topicIndex];

  const questions = useMemo(
    () => [
      {
        questionId: "6985b8c7cb4375c4c7e865e0",
        content:
          "Tại sao nhà môi giới bất động sản cần có kiến thức về các yếu tố ảnh hưởng đến cung, cầu BĐS (kinh tế vĩ mô, tài chính, xã hội...)?",
        options: [
          {
            key: "A",
            text: "Để có thể phân tích, dự báo xu hướng thị trường, từ đó tư vấn chiến lược phù hợp cho khách hàng.",
            isCorrect: true,
          },
          {
            key: "B",
            text: "Để có chuyện nói với khách hàng.",
            isCorrect: false,
          },
          {
            key: "C",
            text: "Để có thể tự đầu tư Bất động sản hiệu quả hơn.",
            isCorrect: false,
          },
          {
            key: "D",
            text: "Chỉ để phục vụ việc thi lấy chứng chỉ.",
            isCorrect: false,
          },
        ],
        explanation: `Đáp án đúng: A

Căn cứ pháp lý:
📌 khoản 1, Điều 64 - Luật kinh doanh bất động sản 2023:

"Doanh nghiệp kinh doanh dịch vụ môi giới bất động sản có các quyền sau đây:
a) Thực hiện môi giới bất động sản theo quy định của Luật này;
b) Yêu cầu các tổ chức, cá nhân có liên quan cung cấp hồ sơ, thông tin bất động sản thực hiện giao dịch;
...
e) Quyền khác theo hợp đồng."

📌 khoản 2, Điều 64 - Luật kinh doanh bất động sản 2023:

"Cá nhân hành nghề môi giới bất động sản có các quyền sau đây:
a) Quyền quy định tại các điểm a, b, d và đ khoản 1 Điều này;
b) Hưởng thù lao, hoa hồng môi giới bất động sản theo quy định tại Điều 63 của Luật này."

Giải thích:
Kiến thức về các yếu tố ảnh hưởng đến cung, cầu bất động sản (kinh tế vĩ mô, tài chính, xã hội) giúp nhà môi giới hiểu rõ bức tranh toàn cảnh của thị trường. Từ đó, họ có thể phân tích xu hướng, dự báo biến động giá cả và đưa ra những lời khuyên, chiến lược đầu tư, giao dịch phù hợp nhất với mục tiêu và tình hình tài chính của khách hàng. Điều này thể hiện vai trò tư vấn chuyên nghiệp của người môi giới, giúp khách hàng đưa ra quyết định sáng suốt và tối ưu hóa lợi ích.`,
      },
      {
        questionId: "6985bee6cb4375c4c7e875dd",
        content:
          "Bảng giá đất theo Luật Đất đai 2024 được UBND cấp tỉnh xây dựng và ban hành với tần suất nào (áp dụng từ 01/01/2026)?",
        options: [
          { key: "A", text: "3 năm một lần.", isCorrect: false },
          { key: "B", text: "5 năm một lần.", isCorrect: false },
          { key: "C", text: "Hàng năm.", isCorrect: true },
          { key: "D", text: "Khi có biến động lớn về giá.", isCorrect: false },
        ],
        explanation:
          'Căn cứ Khoản 3 Điều 159 Luật Đất đai 2024) quy định về Bảng giá đất.\nĐây là một trong những thay đổi mang tính "cách mạng" nhất của Luật Đất đai 2024 so với Luật 2013 (vốn quy định 5 năm một lần). Kể từ ngày 01/01/2026, UBND cấp tỉnh có trách nhiệm xây dựng, trình Hội đồng nhân dân cùng cấp quyết định và công bố Bảng giá đất lần đầu. Sau đó, hằng năm, cơ quan chức năng phải rà soát, điều chỉnh, sửa đổi, bổ sung bảng giá đất để công bố và áp dụng từ ngày 01 tháng 01 của năm tiếp theo. Việc chuyển từ chu kỳ 5 năm sang cập nhật hằng năm giúp giá đất của Nhà nước sát với giá thị trường, khắc phục tình trạng "hai giá" gây thất thoát ngân sách và đẩy nhanh tiến độ giải phóng mặt bằng nhờ mức bồi thường thỏa đáng hơn cho người dân.',
      },
    ],
    [topic],
  );

  return (
    <PracticeQuizView
      questions={questions}
      title={topic?.title?.split(":")[0] || t("common.practice")} // Just show "Chuyên đề X" or title
      onQuit={() => navigate(`/courses/${courseIndex}`)}
      onFinish={() => navigate(`/courses/${courseIndex}`)}
      quitTitle={t("common.quitTitle")}
      quitDesc={t("common.quitDesc")}
      completeTitle={t("common.completeTitle")}
      completeAlert={t("common.completeAlert")}
      continueButtonText={t("common.continue")}
      finishButtonText={t("common.finish")}
    />
  );
};

export default PraticeCourseQuizPage;
