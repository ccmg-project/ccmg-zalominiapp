# Tài liệu phân tích Hệ thống Xếp hạng & Phần thưởng (Ranking & Reward System)

Tài liệu này tóm tắt và phân tích các yêu cầu nghiệp vụ được trích xuất từ file [level-requirements.docx](file:///c:/Users/Admin/Desktop/worksapce/job/app-ccmg/client/docs/level-requirements.docx) về tính năng **Ranking & Reward System** dành cho ứng dụng học tập CCMG.

---

## 1. Tổng quan tính năng (Overview)
Hệ thống Xếp Hạng (Ranking) được xây dựng nhằm ghi nhận quá trình học tập của người dùng thông qua việc tích lũy **Điểm Thành Tích (Point)**. 

### Mục tiêu thiết kế
*   Khuyến khích học tập thường xuyên và tăng tỷ lệ giữ chân người dùng (Retention Rate).
*   Ghi nhận thành tích và tạo động lực hoàn thành các bài luyện tập.
*   Cung cấp cơ chế thăng cấp bậc (Tier) tự động và mở khóa phần thưởng tương ứng.

---

## 2. Hệ thống phân cấp Bậc (Ranking Tiers)
Người dùng được xếp hạng dựa trên tổng số Point đã tích lũy. Hệ thống bao gồm **20 cấp bậc** được chia thành 7 nhóm chính:

| Nhóm Bậc | Bậc (Tier) | Tổng Point Yêu Cầu |
| :--- | :--- | :--- |
| **Đồng** | Đồng I <br> Đồng II <br> Đồng III | 0 <br> 500 <br> 1.000 |
| **Bạc** | Bạc I <br> Bạc II <br> Bạc III | 3.000 <br> 6.000 <br> 10.000 |
| **Vàng** | Vàng I <br> Vàng II <br> Vàng III | 18.000 <br> 24.000 <br> 30.000 |
| **Bạch Kim** | Bạch Kim I <br> Bạch Kim II <br> Bạch Kim III | 60.000 <br> 80.000 <br> 100.000 |
| **Kim Cương** | Kim Cương I <br> Kim Cương II <br> Kim Cương III | 200.000 <br> 250.000 <br> 350.000 |
| **Cao Thủ** | Cao Thủ I <br> Cao Thủ II <br> Cao Thủ III | 500.000 <br> 600.000 <br> 750.000 |
| **Huyền Thoại** | Huyền Thoại | 1.000.000 |

*Lưu ý: Giá trị Point yêu cầu cho mỗi bậc có thể được cấu hình linh động từ hệ thống quản trị (Admin Dashboard).*

---

## 3. Cơ chế tích lũy Điểm Thành Tích (Point)
Người dùng nhận được Point khi thực hiện các hoạt động học tập trên hệ thống:

| Hoạt động | Điều kiện ghi nhận | Số Point nhận được |
| :--- | :--- | :---: |
| **Đăng nhập hằng ngày** | Lần đầu tiên trong ngày | **+20** |
| **Hoàn thành bài học** | Không giới hạn số lượng bài mỗi ngày | **+50** |
| **Trả lời đúng câu hỏi** | Tính trên mỗi câu hỏi đơn lẻ | **+5** |
| **Hoàn thành bài luyện** | Điểm bài luyện đạt từ **60%** trở lên | **+100** |
| **Hoàn thành đề thi thử** | Nộp đề thi hợp lệ | **+150** |
| **Đạt điểm tuyệt đối** | Kết quả bài luyện đạt **100%** | **+50** |
| **Daily Mission** | Hoàn thành mỗi nhiệm vụ ngày | **+100** |
| **Weekly Mission** | Hoàn thành mỗi nhiệm vụ tuần | **+500** |
| **Duy trì học tập** | Học liên tục trong vòng **7 ngày** | **+300** |

---

## 4. Luật Nghiệp Vụ chính (Business Rules)
*   **BR-01**: Mỗi người dùng chỉ thuộc về **duy nhất một bậc (Tier)** tại một thời điểm.
*   **BR-02**: Bậc được cập nhật tự động ngay khi tổng Point tích lũy chạm hoặc vượt ngưỡng của bậc kế tiếp.
*   **BR-03**: **Không trừ điểm** tích lũy sau khi thăng bậc (điểm được cộng dồn lũy kế).
*   **BR-04**: Mỗi phần thưởng thăng bậc (Reward) chỉ được nhận **duy nhất một lần**.
*   **BR-05**: Toàn bộ lịch sử biến động Point và nhận quà phải được ghi nhận đầy đủ vào database để phục vụ đối soát.

---

## 5. Bảng xếp hạng (Leaderboard)
Leaderboard hiển thị **Top 100** học viên xuất sắc nhất hệ thống để thúc đẩy cạnh tranh lành mạnh.

### 5.1. Nguyên tắc ưu tiên xếp hạng
Khi so sánh thứ hạng giữa các học viên, hệ thống áp dụng các tiêu chí lần lượt từ trên xuống dưới:
1.  **Tier** cao hơn được xếp trên.
2.  Nếu trùng Tier, ai có **tổng Point** cao hơn được xếp trên.
3.  Nếu trùng Point, ai **đạt mức Point đó sớm hơn** được xếp trên.
4.  Nếu vẫn trùng, xếp theo **thời gian khởi tạo tài khoản** (ai tạo trước xếp trên).

### 5.2. Hiển thị thông tin cá nhân ngoài Top 100
Nếu người dùng nằm ngoài Top 100, giao diện vẫn hiển thị thông tin thứ hạng hiện tại của họ kèm theo chỉ số:
*   *Thứ hạng hiện tại* (Ví dụ: `#356`).
*   *Bậc hiện tại & tổng Point*.
*   *Số Point cần tích lũy thêm* để vượt hạng của người đứng ngay phía trên (Ví dụ: *"Cần thêm 180 Point để vượt hạng #355"*).

### 5.3. Các API đề xuất
*   `GET /leaderboard`: Trả về danh sách Top 100 người dẫn đầu.
*   `GET /leaderboard/me`: Trả về thông tin thứ hạng chi tiết của chính user hiện tại.

---

## 6. Cơ chế phòng chống gian lận (Anti-Spam & Anti-Abuse)
Để tránh hành vi spam hoạt động nhằm "cày" điểm không lành mạnh:
*   Người dùng có thể học không giới hạn bài học trong ngày.
*   Tuy nhiên, **tổng Point tích lũy tối đa trong một ngày giới hạn ở mức 3.000 Point**.
*   Khi đạt giới hạn 3.000 Point/ngày:
    *   Học viên vẫn có thể làm bài và học tập bình thường.
    *   Hệ thống sẽ ghi nhận lịch sử học tập nhưng **không cộng thêm Point** (Point cộng nhận = `+0`).
    *   Hiển thị thông báo: *"Bạn đã đạt giới hạn 3.000 Point trong hôm nay. Bạn vẫn có thể tiếp tục học tập, tuy nhiên Point sẽ được cộng trở lại từ 00:00 ngày mai."*
    *   Giới hạn tự động reset về 0 vào lúc **00:00** mỗi ngày theo múi giờ hệ thống.
