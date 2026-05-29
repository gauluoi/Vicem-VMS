# 🚗 Vicem Hà Tiên VMS (Vehicle Management System)

Hệ thống Quản lý Phương tiện và Điều phối Xe toàn diện dành cho Vicem Hà Tiên.

## 🌟 Giới thiệu
VMS (Vehicle Management System) là một giải pháp phần mềm quản trị toàn diện, giúp tự động hóa và số hóa quy trình đăng ký, phê duyệt, điều phối phương tiện và quản lý chuyến đi dành cho doanh nghiệp. 

Hệ thống hỗ trợ quản lý vòng đời trọn vẹn của một chuyến xe từ lúc Nhân viên yêu cầu cho đến khi Tài xế hoàn thành chuyến đi và cập nhật chỉ số ODO (Kilometers).

## ✨ Tính năng chính (Theo Role)

- **👨‍💼 Nhân viên (Employee):** 
  - Đặt xe nhanh chóng (chọn điểm đón, điểm đến, thời gian).
  - Tự động gợi ý quản lý phê duyệt.
  - Theo dõi lịch sử và trạng thái phiếu đặt.

- **👔 Quản lý (Manager):** 
  - Xem danh sách yêu cầu đặt xe từ nhân viên trong phòng ban.
  - Phê duyệt hoặc từ chối (có kèm lý do).

- **🎧 Điều phối viên (Dispatcher):** 
  - Quản lý Lịch điều xe dưới dạng Danh sách và Lịch (Calendar).
  - Phân bổ thông minh: Hệ thống chỉ hiển thị các xe và tài xế đang rảnh (`AVAILABLE`) và phù hợp với hạng bằng lái.
  - Hủy chuyến khi có sự cố.

- **🚙 Tài xế (Driver):** 
  - Nhận lịch trình được phân công.
  - Bắt đầu chuyến & Kết thúc chuyến trực tiếp trên ứng dụng.
  - Cập nhật chỉ số ODO và khai báo chi phí phát sinh (Xăng, cầu đường,...).

- **👑 Quản trị viên (Admin):** 
  - Toàn quyền quản lý danh mục (Xe, Tài khoản, Phòng ban).
  - Báo cáo và Thống kê (Dashboard Analytics) với biểu đồ trực quan (Recharts) lọc theo tháng/năm.

## 🛠 Công nghệ sử dụng (Tech Stack)

### Frontend
- **Framework:** Next.js (App Router), React
- **Styling:** Tailwind CSS, shadcn/ui, Lucide Icons
- **Kiểm thử (E2E):** Playwright (Tự động hóa toàn diện 100% flow)

### Backend
- **Framework:** NestJS
- **Database ORM:** Prisma
- **Bảo mật & Xác thực:** JWT (JSON Web Tokens), RBAC (Role-Based Access Control)
- **Upload File:** Cấu trúc vật lý sử dụng `multer` và `ServeStaticModule`.

## 🚀 Hướng dẫn cài đặt (Local Development)

### 1. Yêu cầu hệ thống
- Node.js (Phiên bản 18.x trở lên)
- Docker & Docker Compose (để chạy Database nội bộ)

### 2. Thiết lập Backend
```bash
cd backend
npm install
# Khởi động Database (ví dụ: PostgreSQL / SQLite) và Prisma Studio
npx prisma generate
npx prisma db push
npm run start:dev
```

### 3. Thiết lập Frontend
```bash
cd frontend
npm install
npm run dev
```

### 4. Dữ liệu mẫu (Seeding)
Hệ thống cung cấp sẵn script để sinh dữ liệu mẫu giả lập cho quá trình kiểm thử tự động:
```bash
cd backend
node prisma/seed-e2e-data.js
```

## 🧪 Kiểm thử tự động (E2E Testing)
Dự án được bao phủ bằng bộ test E2E Playwright, đảm bảo tính ổn định qua các bản cập nhật.
```bash
cd frontend
npx playwright test
```

## 📄 Giấy phép
Dự án thuộc sở hữu nội bộ của Vicem Hà Tiên. Vui lòng không sao chép hoặc phân phối nếu không có sự đồng ý.
