import { CourseContent } from "@/types/CourseContent";

/**
 * Mock content for Chuyên đề courses (AutomationLand).
 */
export const mockCourseContents: CourseContent[] = [
  // Chuyên đề 2:
  {
    courseIndex: 1,
    conclusion:
      "Hệ thống pháp luật đất đai 2024 là xương sống của hoạt động kinh doanh bất động sản. Việc nắm vững chế độ sở hữu, phân loại đất và nghĩa vụ tài chính giúp nhà môi giới đảm bảo tính pháp lý cho giao dịch và tư vấn lộ trình chi phí chính xác cho khách hàng.",
    sections: [
      {
        id: 1,
        title: "KHÁI QUÁT VỀ ĐẤT ĐAI VÀ QUYỀN ĐỊNH ĐOẠT CỦA NHÀ NƯỚC",
        subsections: [
          {
            id: "1.1",
            title: "Chế độ sở hữu đất đai",
            content: [
              {
                type: "paragraph",
                text: "Theo Điều 12 Luật Đất đai 2024, đất đai thuộc sở hữu toàn dân do Nhà nước đại diện chủ sở hữu và thống nhất quản lý. Nhà nước không giao quyền sở hữu mà chỉ trao quyền sử dụng đất thông qua các hình thức: giao đất, cho thuê đất hoặc công nhận quyền sử dụng đất hợp pháp.",
              },
            ],
          },
          {
            id: "1.2",
            title: "Quyền định đoạt của Nhà nước",
            content: [
              {
                type: "paragraph",
                text: "Nhà nước thực hiện quyền định đoạt thông qua việc: Quyết định quy hoạch, kế hoạch sử dụng đất; xác định mục đích sử dụng; quy định hạn mức và thời hạn sử dụng; quyết định chính sách tài chính và thu hồi đất vì lợi ích quốc gia, công cộng.",
              },
            ],
          },
        ],
      },
      {
        id: 2,
        title: "PHÂN LOẠI ĐẤT THEO LUẬT ĐẤT ĐAI 2024",
        subsections: [
          {
            id: "2.1",
            title: "Ba nhóm đất chính",
            content: [
              {
                type: "paragraph",
                text: "Căn cứ Điều 9 Luật Đất đai 2024, quỹ đất được phân thành 03 nhóm để quản lý:",
              },
              {
                type: "list",
                items: [
                  "Nhóm đất nông nghiệp: Đất trồng cây hàng năm, lâu năm, đất rừng, nuôi trồng thủy sản...",
                  "Nhóm đất phi nông nghiệp: Đất ở (nông thôn & đô thị), đất sản xuất kinh doanh, đất thương mại dịch vụ, đất xây dựng công trình công cộng.",
                  "Nhóm đất chưa sử dụng: Các loại đất chưa xác định mục đích cụ thể hoặc chưa đưa vào khai thác.",
                ],
              },
              {
                type: "image",
                url: "https://res.cloudinary.com/dy8znt0yy/image/upload/v1774754052/CD2_wfcjlq_ixguou.png",
                caption: "Sơ đồ phân loại 3 nhóm đất theo Điều 9 Luật Đất đai 2024",
              },
              
            ],
          },
        ],
      },
      {
        id: 3,
        title: "NGHĨA VỤ TÀI CHÍNH VÀ GIẤY CHỨNG NHẬN",
        subsections: [
          {
            id: "3.1",
            title: "Các nghĩa vụ tài chính về đất đai",
            content: [
              {
                type: "paragraph",
                text: "Người sử dụng đất phải thực hiện các nghĩa vụ tài chính theo Điều 153 Luật Đất đai 2024 bao gồm: Tiền sử dụng đất, tiền thuê đất, thuế thu nhập từ chuyển quyền sử dụng đất, cùng các loại phí và lệ phí quản lý liên quan.",
              },
            ],
          },
          {
            id: "3.2",
            title: "Giá trị của Giấy chứng nhận (Sổ đỏ/Sổ hồng)",
            content: [
              {
                type: "paragraph",
                text: "Theo khoản 21 Điều 3 Luật Đất đai 2024, Giấy chứng nhận là chứng thư pháp lý để Nhà nước xác nhận quyền sử dụng đất, quyền sở hữu tài sản gắn liền với đất hợp pháp. Đây là căn cứ bắt buộc để thực hiện các quyền chuyển nhượng, thế chấp, góp vốn trong kinh doanh bất động sản.",
              },
              {
                type: "image",
                url: "https://res.cloudinary.com/djmeybzjk/image/upload/v1773368866/CD2_wfcjlq.png",
                caption: "Mẫu Giấy chứng nhận quyền sử dụng đất (Sổ đỏ/Sổ hồng)",
              },
            ],
          },
        ],
      },
    ],
  },
];
