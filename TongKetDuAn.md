# Tổng kết Phiên làm việc - Dự án Vicem Hà Tiên VMS

*Thời gian cập nhật: Hiện tại*

## 1. Mục tiêu đã hoàn thành
Trong chuỗi phiên làm việc này, chúng ta đã hoàn thiện toàn diện các tính năng cốt lõi thuộc 3 phân hệ chính của phần mềm **Quản lý Phương tiện Vicem Hà Tiên (VMS)**. Toàn bộ tính năng đã được chuyển đổi từ giao diện tĩnh (Hardcoded) sang kết nối API thực tế với cơ sở dữ liệu.

### A. Phân hệ Quản lý Tài xế (Driver Management)
- **Tích hợp Mã NV:** Bổ sung trường quản lý "Số danh bộ (Mã NV)" để có thể đồng bộ với hệ thống nhân sự (HR) hiện tại của công ty.
- **Upload Hình ảnh:** Loại bỏ việc nhập link URL thủ công. Xây dựng thành công kiến trúc Upload File vật lý (Physical File Upload) sử dụng `multer` và `ServeStaticModule` trên NestJS. Hình ảnh (GPLX, Chân dung) được tải trực tiếp lên server và phục vụ qua API tĩnh, kèm theo tính năng xem trước (Preview) ngay trên giao diện.

### B. Phân hệ Quản lý Xe (Vehicle Management)
- **Full CRUD:** Xây dựng toàn bộ các endpoint Backend (Sửa lỗi tiền tố định tuyến `api/vehicles`) và Frontend tương ứng.
- **Modal Chuyên Sâu:** Thiết kế Modal Thêm/Sửa phương tiện với đầy đủ thông số kỹ thuật: Biển số, Hãng xe, Model, Loại xe, Số chỗ ngồi, Định mức tiêu hao nhiên liệu.
- **Tái sử dụng Upload:** Ứng dụng thành công module Upload ảnh vật lý cho phép cập nhật hình ảnh thực tế của từng chiếc xe.
- **UX/UI:** Đổi tên menu từ "Quản lý danh mục" thành "Quản lý Phương tiện" theo đúng ngôn ngữ nghiệp vụ.

### C. Phân hệ Lịch Điều Xe (Dispatcher)
- **Luồng dữ liệu thực tế:** Truy xuất các chuyến xe đã được duyệt (`APPROVED`) để chờ điều phối.
- **Modal Phân bổ Thông minh:** Khi Điều phối viên nhấn "Phân bổ ngay", hệ thống tự động tải và chỉ hiển thị các **Xe đang rảnh** (Status: `AVAILABLE`) và danh sách Tài xế hợp lệ.
- **Cơ chế Assignment:** Ứng dụng Prisma Transaction để tạo bản ghi `Assignment` liên kết chặt chẽ 1 Chuyến xe - 1 Phương tiện - 1 Tài xế.
- **Chế độ xem đa dạng:** Bổ sung chế độ Toggle cho phép Điều phối viên xem dưới dạng **Danh sách (List)** hoặc **Lịch (Calendar)** (Gom nhóm các chuyến xe theo ngày) để dễ dàng kiểm soát, tránh trùng lặp.
- **Hủy chuyến có kiểm soát:** Cho phép Điều phối viên hủy chuyến đi với yêu cầu bắt buộc nhập lý do.

## 2. Nâng cấp Hạ tầng Kỹ thuật (Tech Stack)
- Cấu hình Global Prefix `/api` cho toàn bộ Backend, giúp định tuyến gọn gàng và tách biệt với Frontend tĩnh.
- Xử lý triệt để lỗi biên dịch Type (`TS1272`) đối với thư viện Multer.
- Xử lý triệt để lỗi cắt giao diện (Overflow) của `react-datepicker` thông qua `React.forwardRef`.
- Cập nhật Prisma Schema (`schema.prisma`): Bổ sung `staffCode` vào bảng `User`, đảm bảo tính liên kết chặt chẽ giữa bảng `Booking` và `Assignment`.

## 3. Quản lý Người dùng & Hệ thống Đăng nhập (Mới cập nhật)
- **Seed Admin:** Tạo script tự động khởi tạo tài khoản Quản trị viên cao nhất (`admin@vicemhatien.com.vn`).
- **Giao diện Login Hiện đại:** Thiết kế lại trang đăng nhập sử dụng Split Layout, Glassmorphism, hiệu ứng Background Animated chuyên nghiệp mang đậm branding Vicem Hà Tiên.
- **Role-based (RBAC) & Cập nhật Email:** Chỉnh sửa Backend và Frontend cho phép Admin cập nhật địa chỉ Email của nhân viên một cách linh hoạt, đồng bộ với Prisma Schema.

## 4. Tối ưu Quy tắc Đặt xe (Booking Rules)
- **Hiển thị Người phê duyệt thông minh:** Trên form Đặt xe, hệ thống tự động tìm và hiển thị thông tin Quản lý của phòng ban tương ứng. Nếu người đặt là Admin, hệ thống tự động gán Admin làm người phê duyệt.
- **Ràng buộc Thời gian:** 
  - Bắt buộc Thời gian về phải lớn hơn Thời gian đi.
  - Bắt buộc Thời gian đi phải lớn hơn Thời gian hiện tại.
  - **Ngoại lệ (Bypass):** Chỉ tài khoản Admin mới có quyền đặt xe với thời gian trong quá khứ. Cảnh báo hiển thị ngay lập tức (Real-time Validation) khi người dùng chọn sai giờ trên DatePicker.
- **Phòng ban Đặt xe (Delegation):**
  - Cập nhật Schema DB: Bổ sung trường `department` vào bảng `Booking` để tính toán chi phí chính xác.
  - Phân quyền giao diện: Nhân viên chỉ xem (read-only) phòng ban của mình, Admin có thể chọn phòng ban bất kỳ từ danh sách Dropdown để đặt xe hộ.

## 5. Dashboard Báo Cáo & Phân Tích (Analytics)
- **Thiết kế Trực quan:** Xây dựng trang `/admin/reports` sử dụng `recharts` với giao diện Dashboard hiện đại (Pie Chart, Bar Chart, KPI Cards).
- **Phân loại dữ liệu:** Thống kê chuyến xe theo phòng ban, trạng thái chuyến đi, hiệu suất tài xế, và phân bổ chi phí.
- **Bộ lọc thời gian (Month/Year Filter):** Cho phép Quản trị viên lọc toàn bộ dữ liệu báo cáo theo từng tháng/năm một cách động (real-time query), tự động cập nhật số liệu không cần tải lại trang.

## 6. Tìm kiếm Toàn cầu (Global Search)
- **Live Search Booking:** Tích hợp thanh tìm kiếm trên Header cho phép tìm kiếm tức thời các phiếu đặt xe theo mã phiếu, tên người đặt, tên tài xế và điểm đến.
- **Tối ưu Hiệu năng:** Ứng dụng Debounce (chờ 400ms) để chống spam API, hiển thị kết quả bằng Dropdown Menu thông minh.

## 7. Kế hoạch tiếp theo (Next Steps)
- Tích hợp Zalo OA cho tính năng Thông báo (Notification).

## 8. Tự động hóa Kiểm thử (E2E Testing với Playwright)
- **Thiết lập Môi trường:** Cài đặt thành công `@playwright/test` và cấu trúc hóa thư mục E2E cho Frontend.
- **Kịch bản Toàn diện (100% Coverage cho 4 Role):**
  - **Employee:** Tự động hóa việc đăng nhập, đặt xe và hủy phiếu.
  - **Manager:** Tự động đăng nhập và phê duyệt / từ chối phiếu yêu cầu của nhân viên.
  - **Dispatcher:** Tự động nhận diện phiếu đã duyệt, chọn tài xế, chọn phương tiện phù hợp bằng cấp và tiến hành phân bổ.
  - **Driver:** Tự động bắt đầu chuyến, thao tác trên modal ODO và hoàn thành chuyến xe.
- **Phát hiện & Sửa Lỗi (Bug Fix):** Phát hiện thành công lỗi vượt quyền (Truy cập trang `/admin` từ tài khoản Nhân viên) bằng Test Script `AUTH_03`, sau đó tiến hành vá lỗi bảo mật này bằng cách chèn hook `usePathname` trực tiếp vào `layout.tsx`.
- **Thiết lập Dữ liệu Tự động (Seeding):** Viết script `seed-e2e-data.js` để tự động làm sạch DB và khởi tạo Mock Data (Phương tiện, Tài khoản, Booking, Assignment) đảm bảo môi trường Test chạy độc lập và ổn định.
