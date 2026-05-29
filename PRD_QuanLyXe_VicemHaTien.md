# PRD – Phần mềm Quản lý Phương tiện & Tài xế

## Vicem Hà Tiên Vehicle Management System

> **Version:** 1.3 | **Ngày:** Hiện tại | **Trạng thái:** Triển khai (In-progress)

---

## 1. PROJECT OVERVIEW

| Thuộc tính | Nội dung |
|---|---|
| **Tên dự án** | Vicem Hà Tiên Vehicle Management System (VMS) |
| **Mục tiêu** | Số hóa toàn bộ quy trình quản lý, đặt xe và điều phối phương tiện nội bộ |
| **Phạm vi** | Quản lý xe, tài xế, đặt xe, phê duyệt, bảo trì, chi phí, báo cáo |

**Mục tiêu chi tiết:**

- Loại bỏ hoàn toàn quy trình đặt xe thủ công (giấy tờ, điện thoại, Zalo)
- Tối ưu hóa tỷ lệ khai thác xe, tránh xe nhàn rỗi hoặc trùng lịch
- Quản trị minh bạch toàn bộ chi phí vận hành đội xe
- Cảnh báo chủ động về hạn đăng kiểm, bảo hiểm, bảo dưỡng

**Phạm vi (Scope):**

- ✅ **In-scope (Giai đoạn 1):** Hồ sơ xe/tài xế, đặt xe – phê duyệt – điều phối, ghi nhận chi phí, báo cáo
- ❌ **Out-scope (Giai đoạn sau):** GPS/Telematics thời gian thực, tích hợp ERP kế toán, App Native iOS/Android

---

## 2. BUSINESS CONTEXT

### 2.1 Vicem Hà Tiên Background

Vicem Hà Tiên là doanh nghiệp sản xuất xi măng quy mô lớn thuộc Tổng công ty Xi măng Việt Nam (VICEM), với nhiều nhà máy và văn phòng trải rộng tại TP.HCM, Bình Phước, Kiên Lương... Đội xe công vụ phục vụ hàng trăm lượt di chuyển mỗi tháng cho cán bộ công nhân viên đi công tác, tiếp khách, vận chuyển tài liệu.

### 2.2 Pain Points Hiện Tại

- **Quy trình thủ công:** Đặt xe qua điện thoại, Zalo, giấy tờ – dễ thất lạc, không có lịch sử
- **Trùng lịch xe:** Không có hệ thống kiểm tra xung đột, dẫn đến double-booking
- **Mù thông tin trạng thái:** Không biết xe nào đang rảnh, xe nào đang chạy, xe nào đang sửa
- **Hạn giấy tờ bị bỏ sót:** Đăng kiểm, bảo hiểm, GPLX hết hạn mà không được cảnh báo kịp thời
- **Đối soát chi phí tốn thời gian:** Xăng dầu, cầu đường cuối tháng phải tổng hợp thủ công từ hóa đơn giấy
- **Không có báo cáo:** Thiếu số liệu để đánh giá hiệu suất xe, tài xế, phòng ban

### 2.3 Expected Benefits

- Giảm 80% thời gian xử lý yêu cầu đặt xe
- 100% chuyến đi được ghi nhận và có báo cáo tự động
- 0% xe/tài xế bị trễ hạn giấy tờ pháp lý
- Tiết kiệm chi phí vận hành thông qua báo cáo phân tích tiêu hao nhiên liệu

---

## 3. USER PERSONAS & ROLES

### 3.1 Admin / Manager (Quản trị viên)

- **Ai:** Trưởng ban Quản trị xe, IT Admin
- **Nhu cầu:** Toàn quyền quản lý hệ thống; cấu hình người dùng, phân quyền, xem tất cả báo cáo
- **Màn hình chính:** Dashboard tổng quan, Lịch điều xe, Hồ sơ xe/tài xế, Báo cáo

### 3.2 Dispatcher / Nhân viên Phân bổ

- **Ai:** Nhân viên điều hành phương tiện
- **Nhu cầu:** Xem phiếu yêu cầu đã duyệt, gán xe & tài xế phù hợp, theo dõi lịch chạy
- **Màn hình chính:** Lịch xe (Calendar), Danh sách phiếu chờ phân bổ

### 3.3 Driver / Tài xế

- **Ai:** Tài xế lái xe công vụ
- **Nhu cầu:** Xem lịch chạy, check-in/check-out, ghi nhận ODO và chi phí phát sinh
- **Màn hình chính:** Danh sách chuyến hôm nay, nút Bắt đầu / Kết thúc, form khai báo chi phí

### 3.4 Employee / Nhân viên Công ty

- **Ai:** Cán bộ công nhân viên đi công tác
- **Nhu cầu:** Đặt xe nhanh, theo dõi trạng thái phiếu, nhận thông báo xác nhận xe
- **Màn hình chính:** Form đặt xe, Lịch sử đặt xe của bản thân

---

## 4. FUNCTIONAL REQUIREMENTS

### A. QUẢN LÝ PHƯƠNG TIỆN (Vehicle Management)

**Thêm / Sửa / Xóa xe:**

- Thêm mới phương tiện vào hệ thống
- Chỉnh sửa thông tin xe hiện có
- Xóa/vô hiệu hóa xe không còn sử dụng (soft delete)

**Thông tin chi tiết xe:**

- Biển số kiểm soát, Hãng sản xuất, Dòng xe, Năm sản xuất
- Loại xe (Sedan, SUV, Van, Xe tải...)
- Sức chứa (số chỗ ngồi / tải trọng)
- Định mức tiêu hao nhiên liệu (lít/100km)
- Hình ảnh xe
- Số km hiện tại (odometer)

**Trạng thái xe:**

- `Sẵn sàng` (Available) – Có thể đặt
- `Đang sử dụng` (Assigned/On trip) – Đang trong chuyến đi
- `Bảo dưỡng` (Maintenance) – Đang sửa chữa
- `Ngừng hoạt động` (Out of Service) – Không sử dụng

**Quản lý tài liệu pháp lý:**

- Hạn bảo hiểm xe
- Hạn đăng kiểm
- Hạn bảo dưỡng định kỳ
- Cảnh báo tự động trước 15 / 30 ngày khi đến hạn

---

### B. QUẢN LÝ TÀI XẾ (Driver Management)

**Thông tin cơ bản:**

- Mã nhân viên / Mã tài xế
- Họ tên, ngày sinh, số điện thoại
- Hình ảnh chân dung
- Số năm kinh nghiệm lái xe

**Quản lý bằng lái (GPLX):**

- Số GPLX, hạng GPLX (A1, A2, B1, B2, C, D, E, F...)
- Ngày cấp, ngày hết hạn
- Hình ảnh 2 mặt GPLX
- Cảnh báo tự động khi GPLX sắp hết hạn

**Lịch sử & Đánh giá:**

- Lịch sử tất cả chuyến đi đã thực hiện
- Tổng số km đã lái
- Đánh giá từ người đặt xe (nếu có)
- Ghi chú vi phạm hoặc sự cố

**Quản lý Lịch nghỉ & Bảo dưỡng (Driver Schedule):**

- Tài xế có thể tự chủ động đặt lịch Nghỉ phép (Leave) hoặc Bảo dưỡng xe (Maintenance, kèm biển số xe).
- Yêu cầu được tạo ở trạng thái `Chờ duyệt` (PENDING).
- **Luồng phê duyệt:** Điều phối viên (Dispatcher) hoặc Admin xem xét và Duyệt (APPROVED) hoặc Từ chối (REJECTED).
- **Khi từ chối:** Bắt buộc nhập lý do từ chối.
- **Khi đã duyệt:** Tài xế không thể xóa hoặc sửa lịch đã được phê duyệt.
- **Chỉ lịch đã duyệt (APPROVED) mới có hiệu lực** chặn phân bổ xe/tài xế (lịch PENDING không ảnh hưởng đến điều phối).
- **Cảnh báo trùng lịch:** Khi tài xế xin nghỉ (PENDING), nếu khoảng thời gian nghỉ bị trùng với bất kỳ lịch trình (Assignment) nào đã được phân bổ cho tài xế đó, hệ thống sẽ hiển thị cảnh báo đỏ và liệt kê các chuyến xe bị trùng cho cả Tài xế và Điều phối viên / Admin.
- Hệ thống tự động loại trừ tài xế (và xe, nếu bảo dưỡng) khỏi danh sách phân bổ trong thời gian nghỉ/bảo dưỡng (chỉ áp dụng với lịch APPROVED).
- **Bộ lọc:** Tất cả các trang lịch nghỉ/bảo dưỡng hỗ trợ lọc theo tháng và năm.
- **Phân quyền xem:**
  - Tài xế: Chỉ xem lịch của bản thân
  - Điều phối viên / Admin: Xem tất cả lịch nghỉ/bảo dưỡng của mọi tài xế, có quyền phê duyệt/từ chối
- Quản lý lịch sử nghỉ phép và bảo dưỡng của từng tài xế.

---

### C. HỆ THỐNG ĐẶT XE (Vehicle Booking System)

**Tạo phiếu đặt xe:**

- Ngày và giờ khởi hành dự kiến
- Điểm đón, điểm đến (địa chỉ hoặc địa điểm được lưu sẵn)
- Số lượng người đi
- Ước tính hành lý (nếu cần)
- Mục đích chuyến đi / Phòng ban phụ trách

**Lựa chọn loại xe:**

- Hiển thị danh sách loại xe phù hợp theo số người và nhu cầu
- Người đặt có thể gợi ý loại xe (không bắt buộc, Dispatcher quyết định cuối)

**Xem tình trạng xe khả dụng:**

- Lịch xe theo dạng Calendar / Timeline
- Màu trạng thái: Xanh (Trống), Cam (Đang chạy), Đỏ (Bảo dưỡng)

**Yêu cầu đặc biệt:**

- Ghi chú thêm yêu cầu đặc biệt (xe có điều hòa, xe 7 chỗ, xe tải...)
- Đón thêm khách hàng/đối tác

**Chỉnh sửa phiếu đặt xe:**

- Nhân viên được phép chỉnh sửa phiếu khi phiếu đang ở trạng thái `Chờ duyệt` hoặc `Bị từ chối`
- Các trường được phép sửa: ngày giờ, điểm đến, số người, yêu cầu đặc biệt
- Bắt buộc nhập **lý do thay đổi** trước khi lưu (VD: "Dời lịch họp sang chiều", "Thêm thành viên tham dự")
- Sau khi sửa, phiếu quay về trạng thái `Chờ duyệt` và hệ thống thông báo lại cho người phê duyệt
- Nếu phiếu đã ở trạng thái `Đã phân bổ` (xe và tài xế đã được gán): nhân viên **không tự sửa** được, phải liên hệ Dispatcher để điều chỉnh

**Hủy phiếu đặt xe:**

- Nhân viên được phép hủy phiếu ở các trạng thái: `Chờ duyệt`, `Đã duyệt`, `Đã phân bổ`
- Bắt buộc nhập **lý do hủy** (VD: "Chuyến công tác bị hủy", "Đã có phương tiện khác")
- Quy tắc hủy theo thời gian:
  - Hủy trước giờ khởi hành **> 2 tiếng**: Hệ thống tự động hủy, giải phóng xe và tài xế
  - Hủy trước giờ khởi hành **≤ 2 tiếng**: Cần thông báo bổ sung cho Dispatcher để xử lý thủ công
- Khi hủy phiếu đã phân bổ: hệ thống tự động thông báo cho tài xế được gán
- Phiếu đã hủy chuyển sang trạng thái `Đã hủy`, lưu lại lý do và thời điểm hủy trong lịch sử

**Tái sử dụng phiếu đã hủy (Re-book):**

- Nhân viên có thể nhấn **"Đặt lại"** trên bất kỳ phiếu đã hủy nào trong lịch sử của mình
- Hệ thống tự động tạo một **phiếu mới** (bản sao), điền sẵn toàn bộ thông tin từ phiếu gốc:
  - Điểm đón, điểm đến
  - Số lượng người đi
  - Loại xe gợi ý
  - Mục đích chuyến đi
  - Yêu cầu đặc biệt
- Nhân viên **bắt buộc phải điều chỉnh** ngày giờ khởi hành (không được giữ nguyên thời gian đã qua)
- Các trường khác có thể chỉnh sửa tự do trước khi gửi
- Phiếu mới được tạo hoàn toàn độc lập, có mã phiếu riêng, đi qua toàn bộ luồng phê duyệt bình thường
- Phiếu gốc (đã hủy) vẫn được lưu giữ nguyên trong lịch sử, **không bị xóa hoặc thay thế**

**Recurring Booking (Đặt xe định kỳ):**

- Tạo yêu cầu đặt xe lặp lại theo chu kỳ (hàng ngày, hàng tuần, hàng tháng)
- Áp dụng cho các lịch trình cố định như: xe đưa đón nhân viên, xe chạy tuyến thường xuyên
- Cấu hình ngày bắt đầu, ngày kết thúc, ngày trong tuần (VD: thứ 2-6 hàng tuần)
- Mỗi occurrence được tạo tự động trước 24h
- Có thể skip ngoại lệ (ngày lễ, nghỉ phép)

---

### D. WORKFLOW PHÊ DUYỆT (Approval Workflow)

**Luồng phê duyệt:**

1. Nhân viên tạo phiếu → Trạng thái: `Chờ duyệt`
2. Hệ thống thông báo cho Trưởng bộ phận
3. Trưởng bộ phận Duyệt → Trạng thái: `Đã duyệt` / Từ chối → `Bị từ chối`
4. Phiếu đã duyệt chuyển sang Dispatcher để phân bổ

**Vòng đời trạng thái phiếu đặt xe:**

```
[Chờ duyệt] ──duyệt──► [Đã duyệt] ──phân bổ──► [Đã phân bổ] ──bắt đầu──► [Đang thực hiện] ──kết thúc──► [Hoàn thành]
     │                      │                        │
     │ từ chối              │ hủy (nhân viên)        │ hủy (nhân viên + lý do)
     ▼                      ▼                        ▼
[Bị từ chối]            [Đã hủy]                 [Đã hủy]
     │
     │ sửa + lý do
     ▼
[Chờ duyệt] (lần 2)
```

**Notification System:**

- Email tự động gửi cho người phê duyệt khi có phiếu mới
- Thông báo trong ứng dụng (in-app notification)
- SMS (tùy chọn) cho các trường hợp khẩn cấp
- **Zalo OA (Official Account)** - Tích hợp Zalo để thông báo và tương tác:
  - Gửi thông báo qua Zalo OA khi có phiếu mới cần phê duyệt
  - Tài xế nhận thông báo chuyến được phân qua Zalo
  - Nhân viên nhận thông báo trạng thái phiếu qua Zalo
  - **Quick Reply:** Người nhận có thể approve/reject trực tiếp từ Zalo chat
  - **Zalo Mini App:** Hiển thị form đặt xe, lịch trình trong Zalo
  - **Zalo Profile:** Show xe đang chạy, tài xế lái (ảnh, số điện thoại liên hệ)
  - Ưu điểm: 99% người dùng Việt có Zalo, tỷ lệ mở thông báo cao hơn email

**Tracking trạng thái:**

- Nhân viên xem được trạng thái phiếu theo thời gian thực
- Lịch sử phê duyệt có ghi log (ai duyệt, lúc mấy giờ)

**Auto-approval:**

- Các phiếu đặt trước >48h, nội thành, số người ≤2: có thể cấu hình tự động duyệt
- Quy tắc auto-approval do Admin cấu hình

---

### E. PHÂN BỔ XE VÀ TÀI XẾ (Dispatch / Assignment)

**Gán xe phù hợp:**

- Dispatcher xem Lịch xe trống trong khung giờ yêu cầu
- Chọn xe phù hợp (loại xe, sức chứa, khu vực)
- Tính năng kéo-thả (Drag & Drop) trên Calendar View

**Gán tài xế:**

- Xem lịch trống của từng tài xế
- Gán tài xế phù hợp theo lịch trình

**Kiểm tra xung đột (Double-booking Prevention):**

- Thuật toán kiểm tra xung đột thời gian (overlapping time) tự động chạy khi mở bảng phân bổ.
- Cảnh báo ngay lập tức và tự động ẨN/LOẠI BỎ những xe hoặc tài xế đã có lịch (In Progress, Assigned) bị trùng lấp với khung giờ của chuyến đi hiện tại.
- Tự động loại bỏ các xe/tài xế đang có lịch Nghỉ phép hoặc Bảo dưỡng trùng với thời gian chuyến đi.
- Tự động loại trừ chính xe/tài xế đã được phân bổ cho chuyến đi này để tránh trường hợp Dispatcher chọn đúp 2 lần cùng 1 nguồn lực.

**Thông báo tự động:**

- Tài xế nhận thông báo (App + SMS) khi được gán chuyến
- Người đặt xe nhận thông báo xác nhận xe & tài xế sẽ phục vụ

---

### F. QUẢN LÝ BẢO TRÌ (Maintenance Management)

**Lập lịch bảo dưỡng:**

- Tạo lịch bảo dưỡng định kỳ theo 2 tiêu chí: theo km (VD: mỗi 5.000 km) và theo thời gian (VD: mỗi 3 tháng)
- Gán xe vào trạng thái `Bảo dưỡng` trong khoảng thời gian tương ứng → xe không xuất hiện trong danh sách xe khả dụng
- Admin có thể tạo lịch bảo dưỡng đột xuất (ngoài lịch định kỳ) khi phát sinh sự cố

**Lịch sử bảo dưỡng xe (Maintenance History):**

Đây là tính năng cốt lõi giúp theo dõi toàn bộ vòng đời kỹ thuật của từng phương tiện.

*Thông tin ghi nhận cho mỗi lần bảo dưỡng:*

- **Ngày thực hiện** và ngày hoàn thành
- **Loại bảo dưỡng:** Định kỳ / Sửa chữa đột xuất / Thay phụ tùng / Đăng kiểm / Bảo hiểm
- **Hạng mục công việc** (VD: thay dầu máy, thay lốp, sửa phanh, thay bộ lọc...)
- **Số km tại thời điểm bảo dưỡng** (odometer reading)
- **Đơn vị thực hiện** (garage, xưởng, hãng xe)
- **Chi phí thực tế** (có đính kèm hóa đơn/chứng từ)
- **Người phụ trách** (nhân viên Admin ghi nhận)
- **Ghi chú / Khuyến cáo** từ kỹ thuật viên (VD: cần kiểm tra lại sau 1.000 km)
- **Ảnh đính kèm:** hóa đơn, ảnh phụ tùng thay thế, biên bản nghiệm thu

*Xem lịch sử bảo dưỡng:*

- Mỗi xe có một tab **"Lịch sử bảo dưỡng"** hiển thị toàn bộ các lần bảo dưỡng theo dòng thời gian (timeline)
- Lọc lịch sử theo: loại bảo dưỡng, khoảng thời gian, khoảng km
- Tính toán tự động: **tổng chi phí bảo trì** của xe theo tháng / năm
- Hiển thị **km đến lần bảo dưỡng tiếp theo** và **ngày dự kiến bảo dưỡng tiếp theo**

*Bảng tóm tắt lịch sử (ví dụ):*

| STT | Ngày | Loại | Hạng mục | Km tại TĐ | Chi phí | Đơn vị |
|-----|------|------|----------|-----------|---------|--------|
| 1 | 01/01/2026 | Định kỳ | Thay dầu + lọc | 45.200 km | 850.000 ₫ | Garage ABC |
| 2 | 15/02/2026 | Đột xuất | Sửa phanh sau | 47.500 km | 1.200.000 ₫ | Xưởng XYZ |
| 3 | 10/03/2026 | Đăng kiểm | Đăng kiểm định kỳ | 49.100 km | 350.000 ₫ | Trung tâm ĐK |

**Reminder & Cảnh báo:**

- Nhắc nhở tự động khi xe **còn X km** đến hạn bảo dưỡng (ngưỡng cảnh báo do Admin tự cấu hình, VD: 500 km)
- Nhắc nhở tự động trước **15 / 30 ngày** khi đến hạn bảo dưỡng theo lịch
- Cảnh báo hiển thị nổi bật trên Dashboard Admin với màu sắc phân loại (Vàng: sắp đến hạn, Đỏ: đã quá hạn)
- Gửi email / thông báo in-app cho người phụ trách quản lý đội xe

**Quản lý chi phí bảo trì:**

- Ghi nhận chi phí từng lần sửa chữa / bảo dưỡng có chứng từ đính kèm
- Phân loại chi phí: bảo dưỡng định kỳ, sửa chữa đột xuất, thay phụ tùng, đăng kiểm, bảo hiểm
- Báo cáo chi phí bảo trì theo xe, theo tháng/năm, so sánh giữa các xe trong đội
- Export danh sách chi phí bảo trì ra Excel để Kế toán đối soát

---

### G. TRACKING & MONITORING (Giai đoạn 2 – Nếu có GPS)

- **Real-time location:** Xem vị trí xe trực tiếp trên bản đồ
- **Journey history:** Xem lại hành trình đã đi của từng chuyến
- **Geofencing:** Cảnh báo khi xe ra khỏi khu vực được phép
- **Speed monitoring:** Cảnh báo khi xe vượt tốc độ cho phép

> 💡 **Giai đoạn 1:** Tài xế tự báo cáo ODO đầu/cuối chuyến và chụp ảnh đồng hồ làm bằng chứng thay thế GPS.

---

### G1. TRIP CHECKLIST (Mới)

**Checklist trước chuyến đi:**

- Tài xế bắt buộc kiểm tra và ghi nhận trước khi bắt đầu chuyến:
  - Mức dầu/nhiên liệu (chụp ảnh đồng hồ)
  - Áp suất lốp (kiểm tra thị giác)
  - Đèn chiếu sáng (đèn pha, đèn xi-nhan, đèn phanh)
  - Phanh hoạt động bình thường
  - Nước làm mát, nước rửa kính
  - Tình trạng ngoại thất (vết trầy xước, móp méo)
  - Nội thất sạch sẽ, đủ dụng cụ cứu hộ
- Chụp ảnh checklist làm bằng chứng
- Nếu phát hiện sự cố → báo cáo ngay, xe không được phép xuất phát

**Checklist sau chuyến đi:**

- Tài xế ghi nhận sau khi kết thúc chuyến:
  - ODO cuối chuyến (bắt buộc, chụp ảnh)
  - Mức nhiên liệu còn lại
  - Tình trạng xe sau chuyến
  - Ghi chú sự cố (nếu có)
  - Đánh giá tuyến đường (optional)

**Sự cố & Báo cáo:**

- Tài xế có thể báo cáo sự cố bất thời điểm
- Phân loại sự cố: An toàn / Kỹ thuật / Vệ sinh / Khác
- Upload ảnh minh họa
- Admin nhận notification ngay lập tức cho sự cố mức độ cao

---

### H. QUẢN LÝ CHI PHÍ (Cost & Fuel Management)

**Tracking nhiên liệu:**

- Tài xế khai báo lượng xăng đổ (lít), số tiền, chụp ảnh hóa đơn
- Tính toán mức tiêu thụ thực tế (lít/100km) so với định mức

**Chi phí phát sinh trong chuyến:**

- Cầu đường / Phí BOT
- Phí phà
- Phí đỗ xe
- Chi phí khác (ghi chú tự do + ảnh hóa đơn)

**Phân tích chi phí:**

- Chi phí theo chuyến
- Chi phí theo xe (tháng/quý/năm)
- Chi phí theo phòng ban
- So sánh định mức vs thực tế

---

### I. BÁO CÁO & ANALYTICS

| Báo cáo | Mô tả |
|---|---|
| **Tỷ lệ khai thác xe** | % thời gian xe được sử dụng / tổng thời gian làm việc |
| **Hiệu suất tài xế** | Số chuyến, số km, chi phí phát sinh của từng tài xế |
| **Phân tích chi phí** | Xăng dầu, BOT, bảo dưỡng theo xe / phòng ban / tháng |
| **Thống kê đặt xe** | Số phiếu, tỷ lệ duyệt, tỷ lệ hủy, phòng ban đặt nhiều nhất |
| **Lịch bảo dưỡng** | Danh sách xe sắp đến hạn bảo dưỡng / đăng kiểm |
| **Chi phí theo nhân viên** | Tổng chi phí công tác của từng nhân viên theo tháng/năm |
| **Tuyến đường phổ biến** | Top tuyến đường được đi nhiều nhất, khoảng cách trung bình |
| **Nhiên liệu thực tế vs định mức** | So sánh mức tiêu hao thực tế với thông số nhà sản xuất |

**Export:**

- Xuất tất cả báo cáo ra file Excel (.xlsx)
- Xuất PDF để trình ký duyệt
- **Scheduled Report:** Tự động gửi báo cáo theo lịch (tuần, tháng, quý) qua email

---

### I1. ADVANCED ANALYTICS (Mới - Giai đoạn 3)

**Predictive Maintenance:**

- Dự đoán thời điểm bảo trì dựa trên pattern sử dụng và km tích lũy
- Cảnh báo sớm về các vấn đề tiềm ẩn

**Cost Optimization Insights:**

- Gợi ý tuyến đường tối ưu chi phí
- Phân tích xu hướng chi phí nhiên liệu
- So sánh hiệu quả giữa các loại xe

---

### J. TÍCH HỢP ZALO (Mới - Giai đoạn 2)

**Zalo Official Account (OA):**

Đăng ký Zalo OA cho Vicem Hà Tiên Fleet Management để tương tác với nhân viên và tài xế.

**Tính năng tích hợp:**

| Tính năng | Mô tả | Lợi ích |
|---|---|---|
| **Zalo Message Spotlight** | Gửi thông báo đã được phê duyệt (approved message) | Đảm bảo thông báo đến 100% người nhận |
| **Quick Reply Buttons** | Nút bấm approve/reject ngay trong Zalo chat | Phê duyệt trong 5 giây, không cần login app |
| **Zalo Mini App** | Form đặt xe, xem lịch trình trong Zalo | Không cần download app riêng |
| **Zalo Profile Card** | Show thông tin tài xế, xe đang chạy | Nhân viên biết ai sẽ đón, có số điện thoại liên hệ |
| **Auto-response** | Chatbot trả lời tự động: "Xe của tôi ở đâu?", "Lịch xe hôm nay" | Giảm tải cho tổng đài |

**Use Cases:**

1. **Phê duyệt nhanh:** Quản lý nhận thông báo Zalo → bấm "Duyệt" → xong
2. **Thông báo cho tài xế:** Xe được phân chuyến → Tài xế nhận Zalo → Xem chi tiết
3. **Cập nhật trạng thái:** Phiếu đã duyệt → Nhân viên nhận Zalo
4. **Cảnh báo khẩn:** Xe hỏng, trễ lịch → Gửi Zalo + SMS

**Chi phí ước tính:**

- Zalo OA Professional: ~5-10 triệu/tháng
- Message cost: ~500-1000 VNĐ/message
- Tổng chi phí tháng: ~2-5 triệu (cho 500 nhân viên)

**Technical Implementation:**

- Zalo OA API: <https://developers.zalo.me/docs/phat-trien-ung-dung-zalo-official-account-24>
- Webhook để nhận quick reply từ người dùng
- Token authentication cho each OA

---

### K. QUẢN LÝ NGƯỜI DÙNG & PHÂN QUYỀN

**User Management:**

- Admin tạo/sửa/xóa tài khoản người dùng
- Tích hợp Active Directory / SSO nội bộ (nếu Vicem Hà Tiên đã có)
- Hoặc đăng nhập User/Password mã hóa Bcrypt
- **Zalo Login:** Cho phép đăng nhập bằng tài khoản Zalo (optional)

**Role-Based Access Control (RBAC):**

| Quyền | Employee | Manager | Dispatcher | Admin |
|---|---|---|---|---|
| Tạo phiếu đặt xe | ✅ | ✅ | ✅ | ✅ |
| Sửa phiếu của mình (Chờ duyệt / Bị từ chối) | ✅ | ✅ | ✅ | ✅ |
| Hủy phiếu của mình (kèm lý do) | ✅ | ✅ | ✅ | ✅ |
| Sửa / Hủy phiếu của người khác | ❌ | Phòng ban | ✅ | ✅ |
| Phê duyệt phiếu | ❌ | ✅ | ❌ | ✅ |
| Phân bổ xe/tài xế | ❌ | ❌ | ✅ | ✅ |
| Quản lý xe/tài xế | ❌ | ❌ | ❌ | ✅ |
| Xem báo cáo chi phí | ❌ | Phòng ban | Tất cả | Tất cả |
| Quản lý người dùng | ❌ | ❌ | ❌ | ✅ |
| Bind Zalo account | ✅ | ✅ | ✅ | ✅ |

**Audit Log:**

- Ghi lại tất cả hành động quan trọng: ai làm gì, lúc nào
- Admin có thể xem log audit để truy vết khi cần

---

## 5. NON-FUNCTIONAL REQUIREMENTS

| Tiêu chí | Yêu cầu |
|---|---|
| **Performance** | Thời gian phản hồi < 2 giây cho 95% request; chịu tải toàn bộ nhân viên truy cập giờ hành chính |
| **Security** | HTTPS (TLS 1.2+), mã hóa mật khẩu Bcrypt, JWT token có expiry, phân quyền RBAC chặt chẽ |
| **Reliability** | Uptime 99.9%, backup tự động hằng ngày, có server dự phòng cho database |
| **Usability** | Responsive Web (Desktop + Mobile Browser); nút bấm trên Mobile tối thiểu 48px để dễ chạm |
| **Scalability** | Kiến trúc cho phép mở rộng module mới (GPS, ERP) mà không cần viết lại nền tảng |

---

## 6. DATABASE DESIGN

### Các Entity chính

```
Users            → id, name, email, role, department, phone, password_hash
Vehicles         → id, plate_number, brand, model, type, capacity, fuel_rate, status, odometer
Drivers          → id, user_id, license_number, license_class, license_expiry, license_image
Bookings         → id, requester_id, pickup_location, destination, departure_time, passengers, status
Approvals        → id, booking_id, approver_id, action (approved/rejected), note, created_at
Assignments      → id, booking_id, vehicle_id, driver_id, assigned_by, assigned_at
Trips            → id, assignment_id, odometer_start, odometer_end, start_time, end_time, status
Expenses         → id, trip_id, type (fuel/toll/parking/other), amount, receipt_image, note
Maintenances     → id, vehicle_id, type, scheduled_date, completed_date, cost, description
Documents        → id, entity_type, entity_id, doc_type (insurance/registration/license), expiry_date
Notifications    → id, user_id, title, body, is_read, created_at
AuditLogs        → id, user_id, action, entity_type, entity_id, detail, created_at
```

### Quan hệ chính

- `Users` 1–N `Bookings` (một nhân viên có nhiều phiếu đặt)
- `Bookings` 1–1 `Approvals` → 1–1 `Assignments` → 1–1 `Trips`
- `Trips` 1–N `Expenses` (một chuyến có nhiều khoản chi phí)
- `Vehicles` 1–N `Maintenances`

---

## 7. TECHNOLOGY STACK GỢI Ý

| Tầng | Lựa chọn đề xuất | Lý do |
|---|---|---|
| **Frontend** | Next.js (React) | SSR tốt cho SEO, hỗ trợ Mobile-first, cộng đồng lớn |
| **Mobile Web** | Responsive CSS (PWA) | Không cần build App riêng giai đoạn 1 |
| **Backend** | Node.js (NestJS) hoặc Python (FastAPI) | RESTful API, dễ mở rộng microservice |
| **Database** | PostgreSQL | Quan hệ phức tạp, hỗ trợ JSON, hiệu năng tốt |
| **Authentication** | JWT + Refresh Token | Stateless, bảo mật, dễ tích hợp SSO |
| **File Storage** | MinIO (on-premise) hoặc AWS S3 | Lưu ảnh hóa đơn, GPLX, hồ sơ xe |
| **Notification** | Nodemailer (Email) + Twilio/ESMS (SMS) + Zalo OA API | Phổ biến tại Việt Nam, Zalo có tỷ lệ mở cao |
| **Caching** | Redis | Cache session, API response |
| **Optional (G2)** | GPS: MQTT Broker + Leaflet.js | Nếu tích hợp thiết bị GPS phần cứng |

---

## 8. INTEGRATION & API

### Third-party Services

- **Google Maps / OpenStreetMap:** Hiển thị bản đồ, gợi ý địa điểm, tính khoảng cách
- **Email Gateway:** SMTP nội bộ hoặc SendGrid cho thông báo
- **SMS Gateway:** ESMS.vn hoặc Twilio cho tin nhắn tài xế
- **Zalo OA (Official Account):**
  - Đăng ký Zalo OA cho Vicem Hà Tiên Fleet Management
  - Gửi thông báo qua Zalo Message Spotlight (approved message)
  - Quick Reply buttons cho approve/reject trực tiếp từ Zalo
  - Zalo Mini App để đặt xe, xem lịch trình trong Zalo
  - API: <https://developers.zalo.me/docs/phat-trien-ung-dung-zalo-official-account-24>
- **Active Directory:** Tích hợp SSO nếu công ty đã dùng

### Hệ thống nội bộ cần tích hợp

- **HR System (SAP/Oracle):** Đồng bộ danh sách nhân viên, phòng ban, cấp bậc
- **Finance/ERP System:** Đối soát chi phí, báo cáo kế toán (giai đoạn 2)
- **Single Sign-On (SSO):** Tích hợp với hệ thống login nội bộ

### API Endpoints chính (RESTful)

```
POST   /api/auth/login
GET    /api/vehicles
POST   /api/bookings
PATCH  /api/bookings/:id/approve
POST   /api/assignments
POST   /api/trips/:id/start
POST   /api/trips/:id/end
POST   /api/expenses
GET    /api/reports/cost-summary
GET    /api/reports/utilization
```

### Webhooks

- Gửi webhook khi phiếu được duyệt / phân bổ xe xong
- Tích hợp với hệ thống nội bộ khác của Vicem Hà Tiên (nếu cần)

---

## 9. DEPLOYMENT & HOSTING

**Môi trường:**

- **On-premise:** Triển khai trên máy chủ nội bộ Vicem Hà Tiên (phù hợp chính sách bảo mật IT)
- **Cloud option:** AWS / Google Cloud / VNPT Cloud nếu công ty cho phép

**Containerization:**

- Docker + Docker Compose cho tất cả services
- Dễ dàng di chuyển giữa môi trường Dev / Staging / Production

**CI/CD Pipeline:**

- GitHub Actions hoặc GitLab CI
- Tự động test và deploy khi có code mới
- Zero-downtime deployment với Blue-Green hoặc Rolling update

**Domain:**

- Đề xuất: `quanlyxe.vicemhatien.com.vn`
- SSL/TLS Certificate bắt buộc (Let's Encrypt hoặc CA của công ty)

---

## 10. TIMELINE & MILESTONES

| Giai đoạn | Thời gian | Nội dung |
|---|---|---|
| **Phase 1** | Tháng 1–3 | Phân tích nghiệp vụ, thiết kế UI/UX, lập trình MVP: Quản lý xe/tài xế, đặt xe, phê duyệt, phân bổ |
| **Phase 2** | Tháng 4–5 | Quản lý bảo trì, tracking chi phí & nhiên liệu, báo cáo cơ bản, export Excel, **tích hợp Zalo OA** |
| **Phase 3** | Tháng 6–8 | Tính năng nâng cao: GPS tracking (nếu có), analytics dashboard, notification đầy đủ (Email/SMS/Zalo) |
| **Phase 4** | Tháng 9 | UAT (User Acceptance Testing) với 1–2 phòng ban, fix bug, training người dùng, go-live toàn công ty |

---

## 11. SUCCESS METRICS

| KPI | Mục tiêu |
|---|---|
| **Tỷ lệ khai thác xe** | Tăng ≥ 20% so với trước khi có hệ thống |
| **Thời gian xử lý đặt xe** | Giảm 80% (từ vài giờ xuống < 30 phút) |
| **Trễ hạn giấy tờ pháp lý** | 0% xe/tài xế bị trễ hạn đăng kiểm, bảo hiểm, GPLX |
| **Tỷ lệ sử dụng hệ thống** | ≥ 90% nhân viên dùng App đặt xe thay vì điện thoại sau 3 tháng |
| **Chi phí vận hành** | Giảm ≥ 10% chi phí nhiên liệu nhờ phân tích định mức vs thực tế |
| **User satisfaction** | Điểm hài lòng ≥ 4/5 sau 3 tháng vận hành |

---

## 12. RISKS & MITIGATION

| Rủi ro | Khả năng xảy ra | Giải pháp |
|---|---|---|
| **User adoption thấp (đặc biệt tài xế lớn tuổi)** | Cao | Thiết kế UI tài xế cực đơn giản (nút to, màu rõ); tổ chức buổi training thực hành trực tiếp |
| **Tài xế quên khai báo chi phí / ODO** | Trung bình | Chặn nút "Kết thúc" nếu chưa nhập ODO; gửi nhắc nhở SMS sau 30 phút kết thúc chuyến |
| **Dữ liệu đầu vào kém chất lượng** | Trung bình | Validate form nghiêm ngặt, mandatory fields; import dữ liệu ban đầu từ Excel có kiểm duyệt |
| **Gián đoạn dịch vụ** | Thấp | SLA hỗ trợ kỹ thuật nhanh; backup database hàng ngày; server dự phòng cho DB |
| **Bảo mật dữ liệu** | Thấp | HTTPS bắt buộc; không lưu mật khẩu plaintext; phân quyền RBAC chặt chẽ; audit log |
| **Phạm vi mở rộng ngoài kế hoạch (Scope Creep)** | Trung bình | Kiểm soát chặt Change Request; mọi yêu cầu mới phải qua quy trình đánh giá impact |

---

## 13. DATA MIGRATION PLAN

**Dữ liệu cần migrate:**

- Danh sách phương tiện hiện có (biển số, loại, tình trạng)
- Danh sách tài xế (thông tin, bằng lái)
- Danh sách nhân viên và phòng ban (từ HR system)
- Lịch sử đặt xe (nếu có dữ liệu cũ cần lưu trữ)

**Quy trình migrate:**

1. Export dữ liệu từ Excel/hệ thống cũ
2. Clean và chuẩn hóa dữ liệu
3. Import vào database mới qua script
4. Validate dữ liệu (đếm, so sánh mẫu)
5. User verify trước khi go-live

---

## 14. TRAINING & DOCUMENTATION

**Training plan:**

- **Admin training:** 1 buổi (2h) - Quản trị hệ thống, cấu hình, báo cáo
- **Dispatcher training:** 1 buổi (2h) - Phân bổ xe, quản lý lịch trình
- **Driver training:** 1 buổi (1h) - Sử dụng app, checklist, khai báo chi phí
- **Employee training:** Self-learning qua hướng dẫn + video (15 phút)

**Documentation deliverables:**

- User manual cho từng role (PDF)
- Video tutorial cho tài xế
- FAQ cho các tình huống phổ biến
- Quick reference card (1 trang)

---

## 15. SECURITY & COMPLIANCE

**Security requirements:**

- **Authentication:** JWT token với expiry 24h, refresh token 7 ngày
- **Password policy:** Tối thiểu 8 ký tự, có chữ hoa/thường/số
- **Session management:** Auto logout sau 30 phút không hoạt động
- **Audit log:** Ghi lại tất cả hành động quan trọng (tạo, sửa, xóa, duyệt)

**Data retention policy:**

- Dữ liệu giao dịch: Lưu 5 năm
- Audit log: Lưu 2 năm
- Backup: Hàng ngày, lưu offsite 30 ngày

**Backup schedule:**

- Database: Full backup hàng đêm, incremental mỗi 6h
- Files: Backup hàng ngày
- Test restore: Hàng tháng

---

## 16. APPENDIX

### 16.1 Glossary

| Thuật ngữ | Định nghĩa |
|---|---|
| Dispatcher | Nhân viên phân bổ xe và tài xế |
| ODO | Odometer - đồng hồ đo kilomet xe |
| GPLX | Giấy phép lái xe |
| SOP | Standard Operating Procedure |

### 16.2 Document History

| Version | Ngày | Tác giả | Thay đổi |
|---|---|---|---|
| 1.0 | 2026-05-15 | Product Team | Bản draft đầu tiên |

---

*Tài liệu này được cập nhật liên tục trong quá trình phát triển. Mọi thay đổi yêu cầu phê duyệt từ Product Owner.*
