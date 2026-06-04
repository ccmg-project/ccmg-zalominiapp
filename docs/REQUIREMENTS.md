# TÀI LIỆU YÊU CẦU CHỨC NĂNG (SYSTEM REQUIREMENTS DOCUMENT)
## Dự án: CCMG Zalo Mini App (Học & Thi Thử Môi Giới Bất Động Sản)

---

## I. TỔNG QUAN HỆ THỐNG
CCMG Zalo Mini App là ứng dụng học tập, thi thử và đăng ký sát hạch chứng chỉ hành nghề Môi giới Bất động sản trực tiếp trên nền tảng Zalo. Dự án được phát triển bằng **React v18**, **TypeScript**, **ZMP SDK / ZMP UI**, **TailwindCSS** và **Jotai** cho quản lý state toàn cục.

Hệ thống kết nối trực tiếp với Backend API trung tâm để quản lý người dùng, nội dung học tập, đề thi và lưu trữ hình ảnh/PDF trên **AWS S3 & CloudFront CDN**. Tích hợp **Zalo Ads SDK** cho các cơ chế mở khóa quảng cáo (Ad-Gate).

---

## II. DANH SÁCH CÁC CHỨC NĂNG CHÍNH

- **Trang Chủ & Điều Hướng Toàn Cục:** Banner slider, announcement marquee, quick actions, user tour guide, và bottom/drawer navigation.
- **Xác Thực Người Dùng & Zalo Gatekeeper:** Đăng nhập Zalo, đồng bộ số điện thoại qua backend, và kiểm soát quyền truy cập dựa trên liên kết tài khoản (tên thật và SĐT).
- **Phân Hệ Thi Thử (Mock Exams):** Đề thi trắc nghiệm theo phân loại, đếm ngược thời gian, lưới câu hỏi bottom sheet, tự động lưu phiên thi dở dang (auto-save session), và tạo ảnh ShareCard bằng Canvas API để đăng Zalo Feed.
- **Học Tập & Chuyên Đề (Syllabus):** Đọc lý thuyết theo cấu trúc accordion và hình ảnh zoomable cho 16 chuyên đề môi giới BĐS.
- **Luyện Tập Trắc Nghiệm Chuyên Đề:** Thi thử rút gọn theo từng chuyên đề riêng biệt.
- **Ngân Hàng Câu Sai (Mistake Bank):** Tự động thu thập câu trả lời sai từ lịch sử thi, cho phép luyện tập lại với cơ chế đồng bộ hàng loạt (batch sync) thông minh khi hoàn thành/thoát.
- **Câu Hỏi Đã Lưu (Bookmarks):** Quản lý và luyện tập các câu hỏi yêu thích.
- **Bộ Đề Tự Luận (Essay Questions):** Đề lý thuyết tự luận có gợi ý từ khóa/giải chi tiết, tích hợp Gatekeeper giới hạn số câu xem miễn phí đối với tài khoản chưa liên kết.
- **Trình Tạo Phiếu Đăng Ký Dự Thi:** Điền tờ đơn đăng ký dự thi mẫu (Phụ lục XXI - Nghị định 96/2024/NĐ-CP) hỗ trợ zoom/pan đơn, tự động đồng bộ chữ ký và xuất/tải PDF xem trực tiếp qua Zalo SDK.
- **AI Chatbot & Tiện Ích Tích Hợp:** Chatbot hỗ trợ học tập, tra cứu từ điển chuyên ngành tại chỗ và điều phối quảng cáo AdService với Rate Limiting.

---

## III. MÔ TẢ CHI TIẾT CHỨC NĂNG

### 1. Trang Chủ & Điều Hướng Toàn Cục
*   **Thanh điều hướng dưới (Bottom Navigation Bar):**
    *   Hỗ trợ chuyển đổi nhanh giữa các phân hệ: Trang chủ (`home`), Học tập (`courses`), Đề thi (`exam`), Tự luận (`essay`), Cá nhân (`account`).
    *   Tự động ẩn/hiện dựa trên cấu hình route (ví dụ: ẩn khi đang làm bài thi).
*   **Header Trang chủ (HomeHeader):** Hiển thị thông tin định danh Zalo của người dùng (Ảnh đại diện, Họ tên) và Menu rút gọn bên hông (Navigation Drawer).
*   **Thanh thông báo chạy chữ (AnnouncementBar):**
    *   Hiển thị các thông báo/tin tức chạy ngang tự động (Marquee).
    *   Hỗ trợ cử chỉ vuốt tay (swipe), dừng chạy chữ khi chạm vào (touch/hover) và tự động chạy tiếp khi thả tay.
*   **Banner Quảng Cáo & Tin Tức (BannerSection):** Hiển thị slider các hình ảnh banner quảng cáo động được tải trực tiếp từ cơ sở dữ liệu (MongoDB) thông qua API, hỗ trợ hiệu ứng skeleton loading mượt mà.
*   **Lối tắt nhanh (Quick Actions Grid):** Cung cấp các nút truy cập nhanh vào các tính năng:
    1.  *Câu hỏi hay sai* (Wrong Questions).
    2.  *Câu hỏi đã lưu* (Bookmarks).
    3.  *Bài học & Chuyên đề* (Lessons).
    4.  *Phiếu đăng ký* (Registration).
    5.  *VIP Crown* (Đang phát triển).
    6.  *Lịch sử thi* (History).
*   **Tour hướng dẫn (User Tour Guide):** Sử dụng thư viện hướng dẫn (`driver.js`) để tự động kích hoạt tour chỉ dẫn các khu vực tính năng chính cho người dùng trong lần đầu truy cập.

---

### 2. Xác Thực Người Dùng & Cơ Chế Zalo Gatekeeper
*   **Luồng xác thực (Authentication Flow):**
    1.  Frontend gọi Zalo SDK lấy `accessToken` và `phoneToken` từ nền tảng Zalo.
    2.  Gửi thông tin kèm theo profile Zalo (avatar, tên) lên API `/v1/auth/zalo-login`.
    3.  Backend verify token với Zalo Graph API, giải mã số điện thoại, lưu vào database và trả về JWT token (`backendToken`).
    4.  Frontend lưu trữ token, duy trì phiên đăng nhập và tự động gửi JWT trong tiêu đề HTTP (`Authorization`) của các yêu cầu API tiếp theo. Tích hợp cơ chế tự động làm mới token (Refresh Token) khi hết hạn.
*   **Cơ chế cổng bảo mật Zalo Gatekeeper (ZaloLinkModal):**
    *   **Điều kiện liên kết tài khoản:** Người dùng được coi là liên kết đầy đủ (`isFullyLinked`) khi có:
        *   Tên tài khoản Zalo hợp lệ (được kiểm định là tên thật thông qua tiện ích lọc `isRealName`).
        *   Số điện thoại đã được xác thực gửi về từ backend.
    *   **Chặn tính năng nâng cao:** Đối với các chức năng yêu cầu định danh (làm bài thi mới, xem đáp án tự luận nâng cao), nếu chưa thỏa mãn điều kiện liên kết, hệ thống sẽ chặn hành động, hiển thị `ZaloLinkModal` yêu cầu người dùng xác nhận cấp quyền lấy thông tin Zalo để tiếp tục.

---

### 3. Phân Hệ Thi Thử (Mock Exams Flow)
*   **Danh sách đề thi (`/exam`):** Hiển thị danh sách đề thi theo phân loại (Cơ sở, Chuyên môn) kèm bộ lọc tìm kiếm.
*   **Trang thông tin đề thi (`/exams/:examId/info`):**
    *   Hiển thị ảnh minh họa, tên đề thi, tổng số câu hỏi, thời gian làm bài, cấu trúc đề.
    *   Hiển thị danh sách lịch sử các lần thi trước đó của riêng người dùng đối với đề thi này.
    *   *Tiếp tục bài thi dở dang:* Nếu có trạng thái làm bài dở (Saved Session) trong local storage, hiển thị banner thông báo cho phép người dùng chọn "Làm tiếp" (Resume) từ câu đang dở hoặc "Thi mới" (Start Fresh - sẽ xóa session cũ).
*   **Giao diện làm bài thi (`/exams/:examId/quiz`):**
    *   **Swiper trượt ngang:** Mỗi câu hỏi là một slide, người dùng vuốt trái/phải để chuyển câu hoặc bấm nút điều hướng Prev/Next.
    *   **Đồng hồ đếm ngược:** Đếm ngược thời gian làm bài thi, tự động tính toán số câu đã trả lời trên tổng số câu.
    *   **Bảng xem lại câu hỏi (QuestionReviewSheet):** Bảng vuốt dưới đáy (Bottom Sheet) hiển thị danh sách toàn bộ các câu hỏi dưới dạng lưới. Đánh dấu màu sắc trực quan (câu đã trả lời, câu chưa trả lời, câu đã bookmark, câu đã xem qua). Cho phép bấm vào số thứ tự để nhảy nhanh tới câu đó.
    *   **Đánh dấu câu hỏi (Bookmark):** Cho phép đánh dấu lưu lại các câu hỏi khó/cần lưu ý ngay khi đang làm bài.
    *   **Tự động lưu trạng thái (Auto-Save):** Lưu lại danh sách đáp án đã chọn, thời gian còn lại và chỉ số câu hỏi hiện tại vào localStorage mỗi khi người dùng thay đổi câu trả lời hoặc chuyển slide, hoặc chu kỳ mỗi 5 giây.
    *   **Quy tắc nộp bài thi (Quiz Submission Rules):**
        *   *Nộp bài thiếu:* Cảnh báo nếu người dùng chưa hoàn thành hết tất cả câu hỏi.
        *   *Nộp bài sớm:* Cảnh báo nếu nộp bài khi thời gian trôi qua chưa tới 50% thời lượng đề thi.
        *   *Hết giờ tự động nộp (Time-up):* Khi thời gian về 0, hiển thị thông báo hết giờ và tự động nộp bài sau 3 giây.
*   **Trang kết quả thi (`/exams/:examId/result`):**
    *   Hiển thị điểm số, số câu đúng/sai/chưa trả lời, thời gian hoàn thành, trạng thái Đạt/Không đạt (Điểm đạt tối thiểu là 70%).
    *   **Lịch sử & giải thích:** Nút bấm dẫn tới trang xem lại chi tiết bài làm, giải thích đáp án của từng câu.
    *   **Tạo và chia sẻ ảnh thành tích (Share Card):**
        *   Tự động vẽ ảnh thành tích thi (chứa thông tin cá nhân, avatar, điểm số, thời gian làm bài, mã QR Code của Mini App, logo tổ chức và chữ ký số) bằng **Canvas 2D API** để đảm bảo hiển thị đồng nhất trên cả iOS và Android WebViews.
        *   Gọi API `/v1/storage/presign-upload` để nhận pre-signed URL.
        *   Tải trực tiếp ảnh binary (Blob) lên AWS S3 và nhận về link CloudFront CDN.
        *   Gọi Zalo OA API `handleShareToFeed` để đăng bài viết kèm hình ảnh thành tích lên nhật ký Zalo (Zalo Post Feed).

---

### 4. Học Tập, Chuyên Đề & Bài Học (Syllabus & Courses)
*   **Trang Danh sách chuyên đề (`/courses`):** Hiển thị danh sách 16 chuyên đề đào tạo môi giới bất động sản (theo khung chương trình chuẩn).
*   **Trang Trung tâm chuyên đề (`/courses/:courseIndex`):** Dashboard của chuyên đề được chọn gồm:
    1.  *Lý thuyết bài học (Syllabus Theory):* Đọc tài liệu bài học.
    2.  *Trắc nghiệm luyện tập (Practice Quiz):* Luyện đề trắc nghiệm riêng của chuyên đề đó.
    3.  *Video bài giảng / Tương tác trực quan:* Đang phát triển (hiện thông báo).
*   **Trang Lý thuyết bài học (`/courses/:courseIndex/lessons`):**
    *   Hiển thị tài liệu học tập được chia thành các phần (Sections) và phần nhỏ (Subsections).
    *   Hỗ trợ cấu trúc tài liệu đa dạng: đoạn văn thường, danh sách chấm đầu dòng (bullet lists), danh sách số thứ tự (ordered lists), danh sách chữ cái (alphabetical lists), và hình ảnh minh họa có thể chạm để phóng to (Zoomable Image).
    *   Thiết kế dạng thẻ Accordion mở rộng/thu gọn cho các Subsection giúp tối ưu diện tích cuộn trên màn hình điện thoại di động.

---

### 5. Phân Hệ Lịch Sử Thi Cử (Exam History Flow)
*   **Trang Danh sách lịch sử (`/history`):**
    *   **Thống kê tổng quan:** Hiển thị thẻ báo cáo thành tích của người dùng bao gồm: Tổng số đề đã thi, Điểm trung bình quy đổi, Tỷ lệ Đạt (Pass Rate - tính dựa trên các bài đạt trên 70%).
    *   **Tìm kiếm & Bộ lọc nâng cao:**
        *   Tìm kiếm đề thi theo từ khóa tên đề.
        *   Bộ lọc tab trạng thái: Xem tất cả (All), Chỉ bài Đạt (Pass), Chỉ bài Chưa đạt (Fail).
    *   **Danh sách lịch sử:** Liệt kê các lượt thi trước đó dưới dạng các thẻ `HistoryItem` hiển thị tên đề, thời gian làm bài, điểm số thực tế, tỷ lệ phần trăm đúng và ngày hoàn thành.
*   **Trang Chi tiết lịch sử (`/history/:id`):**
    *   Hiển thị toàn bộ câu hỏi trong đề thi đó dưới dạng giao diện xem lại (`HistoryDetailUI`).
    *   Đánh dấu trực quan đáp án mà người dùng đã chọn (màu xanh dương/đỏ tương ứng đúng/sai) và đáp án chính xác của đề thi.
    *   Hiển thị phần **Giải thích chi tiết (Explanation)** của câu hỏi để người dùng tự ôn tập và rút kinh nghiệm.

---

### 6. Ngân Hàng Câu Sai & Câu Hỏi Đã Lưu (Mistake Bank & Bookmarks)
*   **Ngân hàng câu sai (Wrong Questions):**
    *   Tổng hợp tất cả các câu hỏi người dùng đã trả lời sai trong các đề thi thử từ trước đến nay.
    *   *Tính năng luyện tập lại:* Người dùng làm lại các câu hỏi trong ngân hàng câu sai.
    *   *Cơ chế đồng bộ hóa thông minh (Batch Sync):* Để tránh nghẽn mạng và giảm tần suất gọi API, khi người dùng trả lời đúng các câu hỏi sai, hệ thống chỉ lưu tạm vào bộ nhớ đệm. API đánh dấu câu hỏi đã xử lý xong (`SOLVED`) sẽ chỉ được gọi đồng loạt (batch) khi người dùng hoàn thành hoặc thoát khỏi màn hình luyện tập.
*   **Ngân hàng câu hỏi đã lưu (Bookmarks):**
    *   Hiển thị danh sách các câu hỏi người dùng đã đánh dấu yêu thích hoặc cần xem lại trong quá trình làm đề.
    *   Hỗ trợ luyện tập riêng cho danh sách bookmark.
    *   Cho phép người dùng gỡ bỏ bookmark của từng câu hoặc xóa sạch toàn bộ danh sách bookmark thông qua nút "Xóa tất cả" (Clear All).

---

### 7. Bộ Đề Tự Luận (Essay Questions)
*   **Trang Danh sách đề tự luận (`/essay`):** Danh sách các câu hỏi lý thuyết tự luận chia theo chủ đề.
*   **Áp dụng cổng Zalo Gatekeeper:** 
    *   Người dùng miễn phí (chưa liên kết tài khoản) chỉ được xem tối đa 5 câu hỏi đầu tiên.
    *   Các câu hỏi từ thứ 6 trở đi sẽ bị làm mờ nội dung (blur), khóa tươn*   **Quản lý Quảng Cáo (AdService & Ad Rate Limiter):**
    *   Tích hợp quảng cáo nhận thưởng (Rewarded Video Ads - mã vùng quảng cáo quy định bởi Zalo Ads SDK). Xem quảng cáo để mở khóa làm đề thi hoặc học tập chuyên đề.
    *   *Giới hạn tần suất hiển thị quảng cáo (Rate Limiting):* Nhằm bảo vệ trải nghiệm người dùng, `AdRateLimitService` quy định khoảng thời gian tối thiểu giữa 2 lần hiển thị quảng cáo liên tiếp. Nếu người dùng yêu cầu tính năng mở khóa trong thời gian này, hệ thống sẽ bỏ qua quảng cáo (bỏ qua bước xem video) và cho phép người dùng truy cập trực tiếp tính năng ngay lập tức.
*   **Tích Hợp Âm Thanh Đọc Câu Hỏi & Đáp Án (Audio Voice-over):**
    *   *Hỗ trợ âm thanh trực quan:* Tích hợp trình phát âm thanh tại cả nội dung câu hỏi (`QuestionCard`) và từng lựa chọn đáp án (`AnswerOptions`) để học viên nghe đọc nội dung bằng giọng nói.
    *   *Tải trước tối ưu (Prefetch & Debounce):* Khi câu hỏi hiển thị, hệ thống trì hoãn 400ms (Debouncing) trước khi tải ngầm (preload) URL âm thanh S3 presigned của câu hỏi đó để tránh gọi API dồn dập khi người dùng vuốt slide nhanh. Khi người dùng bấm phát, file phát tức thì từ cache bộ nhớ đệm mà không có độ trễ.
    *   *Phát chuỗi âm thanh liên tục (Audio Chaining cho đáp án):* Khi phát âm thanh của lựa chọn đáp án, hệ thống sẽ phát file âm thanh nhãn tiền tố (`label_A.mp3`, `label_B.mp3`,...) từ CDN trước. Trước khi âm thanh tiền tố kết thúc 0.2 giây (Overlap), hệ thống tự động phát tiếp file âm thanh nội dung đáp án từ S3 để triệt tiêu khoảng lặng, tạo trải nghiệm đọc trơn tru và liền mạch.
    *   *Đồng bộ hóa phát âm thanh toàn cục:* Lắng nghe sự kiện `app-audio-play` toàn cục. Khi một nguồn âm thanh mới bắt đầu phát, tất cả các nguồn âm thanh khác đang phát sẽ lập tức tạm dừng để tránh xung đột.

---

## IV. BẢN ĐỒ ROUTING VÀ PHÂN QUYỀN TRUY CẬP

| Route | Tên Màn Hình | Yêu Cầu Liên Kết Zalo (Gatekeeper) | Ghi Chú |
| :--- | :--- | :---: | :--- |
| `/` | Trang chủ | Không | Chứa Banner, Quick Actions, Tour guide |
| `/exam` | Danh sách đề thi | Không | Xem danh sách đề thi trắc nghiệm |
| `/exams/:examId/info` | Chi tiết thông tin đề thi | Có (khi bắt đầu thi) | Hiển thị lịch sử thi, cho phép làm tiếp đề đang dở |
| `/exams/:examId/quiz` | Màn hình làm bài thi | Có | Chế độ làm bài, đếm ngược, Swiper, Auto-save |
| `/exams/:examId/result`| Kết quả bài thi | Có | Điểm số, vẽ ảnh ShareCard bằng Canvas, Share Zalo Feed |
| `/history` | Lịch sử thi cử | Có | Danh sách lịch sử làm bài |
| `/history/:id` | Chi tiết lịch sử làm bài | Có | Xem giải thích chi tiết đáp án |
| `/courses` | Danh sách chuyên đề | Không | 16 chuyên đề đào tạo |
| `/courses/:courseIndex`| Trung tâm chuyên đề | Không | Chọn Lý thuyết / Trắc nghiệm / Video |
| `/courses/:idx/lessons`| Lý thuyết chuyên đề | Không | Xem bài học dạng accordion, Zoomable image |
| `/courses/:idx/practice`| Luyện tập chuyên đề | Không | Trả lời nhanh trắc nghiệm chuyên đề |
| `/essay` | Danh sách đề tự luận | Giới hạn (chỉ xem 5 câu đầu) | Cần liên kết tài khoản để mở khóa toàn bộ |
| `/essay/:id` | Chi tiết đề tự luận | Có | Vuốt Swiper xem câu hỏi & gợi ý từ khóa |
| `/registration` | Điền phiếu đăng ký dự thi | Không | Zoom & Pan form, Xuất file PDF, tải về thiết bị |
| `/wrong-questions` | Danh sách câu hỏi hay sai | Có | Xem thống kê số câu làm sai |
| `/wrong-questions/practice` | Luyện tập lại câu sai | Có | Cơ chế Batch Sync gửi API SOLVED khi quit/finish |
| `/bookmarks` | Danh sách câu đã lưu | Có | Quản lý câu hỏi yêu thích |
| `/bookmarks/practice`| Luyện tập lại câu đã lưu | Có | Luyện tập các câu hỏi đã đánh dấu bookmark |
| `/account` | Trang cá nhân | Có (để xem full profile) | Chứa các trang Hướng dẫn, Hỗ trợ, Feedback, Ngôn ngữ |

---

## V. CÁC TÍNH NĂNG PHÁT TRIỂN TRONG TƯƠNG LAI (FUTURE FEATURES)

Hệ thống định hướng mở rộng thêm các tính năng nhằm nâng cao trải nghiệm học tập tương tác, cá nhân hóa lộ trình và gia tăng giá trị kinh doanh cho cộng đồng môi giới:

1. **Đề thi tùy chỉnh (Custom Exam):**
   * Cho phép người dùng tự tạo đề thi theo nhu cầu cá nhân: Tùy chỉnh số lượng câu hỏi, lựa chọn phạm vi chuyên đề cần ôn tập, giới hạn thời gian làm bài, hoặc chọn chế độ thi tập trung vào các câu hỏi thường trả lời sai.
2. **Ôn thi theo chuyên đề nâng cao (Ôn thi theo chuyên đề):**
   * Phát triển sâu hơn hệ thống học tập chuyên đề: Cung cấp sơ đồ tư duy lý thuyết, lộ trình học tập tối ưu hóa theo kết quả làm bài của từng cá nhân, và gợi ý chuyên đề còn yếu để người dùng tập trung cải thiện.
3. **Thanh toán VIP (Thanh toán VIP):**
   * Tích hợp cổng thanh toán trực tuyến (ZaloPay) trên Zalo Mini App để người dùng nâng cấp lên tài khoản VIP. Mở khóa toàn bộ tài nguyên học tập cao cấp, các đề thi độc quyền nâng cao và loại bỏ hoàn toàn quảng cáo trong ứng dụng.
4. **Hệ thống cấp độ người dùng (Level):**
   * Hệ thống tính điểm kinh nghiệm (XP) dựa trên thời gian học tập, số câu hỏi đã trả lời và điểm số các bài thi thử. Phân chia người dùng theo các cấp độ (Level) học tập để tạo động lực rèn luyện hàng ngày.
5. **Yêu cầu mua/Nhu cầu bất động sản (Cần mua):**
   * Tính năng kết nối dành riêng cho học viên đã có chứng chỉ hành nghề: Đăng tin tìm mua hoặc tìm thuê các bất động sản theo tiêu chí cụ thể của khách hàng, tạo cơ hội giao thương trực tiếp trong cộng đồng học viên CCMG.
6. **Chia sẻ giỏ hàng/Giỏ sản phẩm (Chia sẻ rỏ hàng):**
   * Cho phép các môi giới viên tạo danh sách/giỏ hàng các dự án bất động sản tiềm năng và dễ dàng chia sẻ thông tin sản phẩm đó cho khách hàng hoặc đồng nghiệp trực tiếp qua tin nhắn Zalo.
7. **Học tương tác trực quan (Học tương tác):**
   * Phát triển nội dung học tập tương tác cao (như minigame câu hỏi nhanh, thẻ ghi nhớ Flashcard kỹ thuật số, video bài giảng tương tác chọn đáp án) để biến lý thuyết khô khan thành trải nghiệm học tập sinh động.
8. **Bảng xếp hạng học viên (Bảng xếp hạng):**
   * Bảng vinh danh thành tích học tập trong tuần/tháng của toàn bộ học viên sử dụng app. Xếp hạng dựa trên điểm thi thử trung bình và số lượng XP tích lũy được, thúc đẩy tinh thần cạnh tranh lành mạnh.
9. **Đổi quà tặng (Đổi quà):**
   * Hệ thống quy đổi điểm thưởng tích lũy (từ việc làm đề thi, duy trì chuỗi học tập hàng ngày) thành các phần quà thiết thực như tài liệu chuyên môn độc quyền, mã giảm giá khóa học chuyên sâu, hoặc các đặc quyền thành viên VIP.

---
