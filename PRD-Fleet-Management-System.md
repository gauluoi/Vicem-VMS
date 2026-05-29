# Product Requirements Document (PRD)

# Hệ Thống Quản Lý Tài Xế và Phương Tiện - Vicem Hà Tiên

---

## Document Information

| Field | Value |
|-------|-------|
| **Product Name** | Vicem Hà Tiên Fleet Management System |
| **Version** | 1.0 |
| **Status** | Draft |
| **Created Date** | May 2026 |
| **Target Launch** | Q3 2026 |

---

## 1. Executive Summary

### 1.1 Product Vision

Xây dựng một hệ thống quản lý đội xe và tài xế toàn diện cho Vicem Hà Tiên, giúp tối ưu hóa việc sử dụng phương tiện, quản lý lịch trình công tác của nhân viên nội bộ, và nâng cao hiệu quả vận hành đội xe công ty.

### 1.2 Business Objectives

- **Tối ưu hóa utilization**: Tăng tỷ lệ sử dụng phương tiện từ 60% lên 85%
- **Giảm chi phí**: Giảm 20% chi phí nhiên liệu và bảo trì thông qua quản lý hiệu quả
- **Minh bạch hóa**: Loại bỏ hoàn toàn việc đặt xe bằng giấy/zalo, tự động hóa quy trình phê duyệt
- **Nâng cao trải nghiệm**: Giảm thời gian chờ đợi nhân viên đặt xe từ 24h xuống 2h
- **Tuân thủ**: Đảm bảo 100% phương tiện được bảo dưỡng đúng lịch

### 1.3 Target Users

| User Group | Size (Ước tính) | Primary Needs |
|------------|-----------------|---------------|
| Nhân viên nội bộ | ~200-500 | Đặt xe nhanh chóng, minh bạch trạng thái |
| Quản lý phòng ban | ~30-50 | Phê duyệt yêu cầu, báo cáo chi phí |
| Tài xế | ~20-40 | Nhận lịch trình, báo cáo chuyến đi |
| Quản lý đội xe | ~5-10 | Phân công tài xế, theo dõi phương tiện |
| Admin/HQ | ~2-5 | Quản lý hệ thống, báo cáo tổng thể |

---

## 2. Problem Statement

### 2.1 Current Pain Points

#### Đối với nhân viên:
- Không biết phương tiện nào còn trống để đặt
- Phải liên hệ qua điện thoại/Zalo, mất thời gian
- Không thể theo dõi trạng thái yêu cầu
- Không có lịch sử đặt xe để đối chiếu

#### Đối với quản lý:
- Khó phê duyệt yêu cầu đặt xe kịp thời
- Không có báo cáo chi phí theo phòng ban
- Khó kiểm soát việc sử dụng phương tiện
- Không có dữ liệu để tối ưu hóa đội xe

#### Đối với tài xế:
- Nhận lịch trình không minh bạch
- Khó báo cáo tình trạng chuyến đi
- Không có lịch sử chi tiết các chuyến đã chạy
- Khó theo dõi giờ làm việc và doanh thu phụ cấp

#### Đối với quản lý đội xe:
- Không theo dõi được vị trí thực tế của phương tiện
- Khó lên lịch bảo dưỡng kịp thời
- Không có cảnh báo khi phương tiện quá hạn kiểm định
- Khó đánh giá hiệu suất tài xế

### 2.2 Market Analysis

#### Xu hướng industry (2025-2026):

1. **Cloud-first architecture**: 85% doanh nghiệp chuyển sang SaaS
2. **Mobile-first design**: 70% booking được thực hiện qua mobile
3. **Real-time tracking**: GPS tracking là tiêu chuẩn bắt buộc
4. **AI-powered optimization**: Tối ưu hóa tuyến đường bằng AI
5. **Integration ecosystem**: Kết nối với ERP, HR systems

#### Giải pháp cạnh tranh:

| Solution | Strength | Weakness | Relevance |
|----------|----------|----------|-----------|
| Samsara | GPS tracking mạnh | Chi phí cao, không custom cho VN | Low |
| Fleetio | Quản lý bảo dưỡng tốt | Không có booking workflow | Medium |
| GoAbd | Booking xe tốt | Không có driver app | Medium |
| Tự phát triển | Custom 100% | Chi phí development cao | **Target** |

---

## 3. Product Overview

### 3.1 Product Description

Hệ thống quản lý đội xe là một nền tảng web và di động giúp Vicem Hà Tiên:
- **Quản lý phương tiện**: Theo dõi thông tin, tình trạng, lịch sử bảo trì của từng xe
- **Quản lý tài xế**: Thông tin tài xế, bằng lái, ca làm việc, đánh giá hiệu suất
- **Đặt xe và lịch trình**: Nhân viên đặt xe đi công tác, hệ thống tự động phân tích và xếp lịch
- **Phê duyệt workflow**: Quy trình phê duyệt đa cấp tùy cấu hình
- **Theo dõi real-time**: GPS tracking vị trí phương tiện
- **Báo cáo analytics**: Dashboard và báo cáo chi tiết

### 3.2 Core Features

#### Feature 1: Quản lý Phương Tiện (Vehicle Management)

**Mô tả**: Quản lý toàn bộ thông tin, tình trạng và lịch sử của từng phương tiện

**Requirements**:
-FR-VM-001**: Đăng ký xe với thông tin đầy đủ (biển số, loại xe, số ghế, năm sản xuất, nhà sản xuất)
- **FR-VM-002**: Quản lý trạng thái (Available, In Use, Maintenance, Out of Service)
- **FR-VM-003**: Upload và lưu trữ hình ảnh phương tiện
- **FR-VM-004**: Theo dõi thông số kỹ thuật (dung tích bình xăng, mức tiêu thụ nhiên liệu)
- **FR-VM-005**: Quản lý giấy tờ (Đăng ký, Đăng kiểm, Bảo hiểm, giấy phép kinh doanh)
- **FR-VM-006**: Cảnh báo tự động khi giấy tờ sắp hết hạn (30 ngày, 15 ngày, 7 ngày)
- **FR-VM-007**: Lịch sử bảo trì, sửa chữa của từng xe
- **FR-VM-008**: Tính năng checklist trước và sau chuyến đi

**Acceptance Criteria**:
- [ ] Admin có thể thêm/sửa/xóa phương tiện
- [ ] Hệ thống hiển thị dashboard tổng quan số lượng xe theo trạng thái
- [ ] Cảnh báo hết hạn giấy tờ được gửi qua email/push notification
- [ ] Export danh sách xe ra Excel/CSV

---

#### Feature 2: Quản lý Tài Xế (Driver Management)

**Mô tả**: Quản lý thông tin, bằng cấp, ca làm việc và hiệu suất của tài xế

**Requirements**:
- **FR-DM-001**: Đăng ký thông tin tài xế (Họ tên, CCCD, bằng lái, ngày cấp, ngày hết hạn)
- **FR-DM-002**: Quản lý hạng bằng lái và ràng buộc với loại xe (A1, A2, B1, B2, C, D, E)
- **FR-DM-003**: Lịch sử làm việc của từng tài xế
- **FR-DM-004**: Thiết lập ca làm việc (ca sáng, ca chiều, ca đêm, theo ca linh hoạt)
- **FR-DM-005**: Nghỉ phép, nghỉ ốm, theo dõi công
- **FR-DM-006**: Đánh giá hiệu suất (rating từ người đặt xe, số chuyến hoàn thành)
- **FR-DM-007**: Theo dõi số km đã lái, số giờ làm việc để tính phụ cấp
- **FR-DM-008**: Upload và quản lý hình ảnh bằng lái, CCCD

**Acceptance Criteria**:
- [ ] Admin có thể thêm/sửa/xóa thông tin tài xế
- [ ] Hệ thống cảnh báo khi bằng lái sắp hết hạn
- [ ] Báo cáo hiệu suất tài xế theo tháng/quý/năm
- [ ] Ràng buộc: Tài xế chỉ được phân công xe phù hợp với hạng bằng

---

#### Feature 3: Đặt Xe và Lịch Trình (Booking System)

**Mô tả**: Nhân viên đặt xe đi công tác, hệ thống xử lý yêu cầu và phânXe phù hợp

**Requirements**:
- **FR-BK-001**: Tạo yêu cầu đặt xe với thông tin (điểm đi, điểm đến, ngày giờ đi, ngày giờ về, số người, lý do công tác)
- **FR-BK-002**: Upload tài liệu liên quan (QĐ công tác, invitation letter)
- **FR-BK-003**: Chọn mức ưu tiên (thường, gấp, khẩn)
- **FR-BK-004**: Quy trình phê duyệt tự động dựa trên cấu hình
- **FR-BK-005**: Hệ thống gợi ý phương tiện và tài xế phù hợp
- **FR-BK-006**: Nhân viên có thể xem trạng thái yêu cầu (Pending, Approved, Rejected, Scheduled, In Progress, Completed, Cancelled)
- **FR-BK-007**: Nhân viên có thể hủy yêu cầu (chưa vượt quá threshold thời gian)
- **FR-BK-008**: Lịch sử đặt xe của từng nhân viên
- **FR-BK-009**: Tính năng đặt xe lặp (recurring booking) cho lịch trình cố định

**Acceptance Criteria**:
- [ ] Nhân viên có thể tạo yêu cầu trong vòng 3 phút
- [ ] Hệ thống gửi notification khi trạng thái thay đổi
- [ ] Quản lý nhận yêu cầu phê duyệt qua email/app
- [ ] Sau khi phê duyệt, hệ thống tự động phân xe và thông báo cho tài xế

---

#### Feature 4: Quy Trình Phê Duyệt (Approval Workflow)

**Mô tả**: Hệ thống phê duyệt đa cấp tùy cấu hình theo phòng ban, mức độ ưu tiên, tuyến đường

**Requirements**:
- **FR-AW-001**: Cấu hình quy trình phê duyệt theo phòng ban (single-level, multi-level)
- **FR-AW-002**: Cấu hình theo khoảng cách (dưới 50km: 1 cấp, 50-200km: 2 cấp, trên 200km: 3 cấp)
- **FR-AW-003**: Cấu hình theo mức độ ưu tiên (khẩn: bỏ qua 1 cấp phê duyệt)
- **FR-AW-004**: Quản lý người phê duyệt theo organizational hierarchy
- **FR-AW-005**: Auto-escalation khi không phê duyệt trong timeframe (4h, 8h, 24h)
- **FR-AW-006**: Delegate approval (ủy quyền phê duyệt) khi đi công tác/nghỉ phép
- **FR-AW-007**: Xem lịch sử phê duyệt với timestamp và comments
- **FR-AW-008**: Phê duyệt qua email với link secure (approve/reject directly)

**Acceptance Criteria**:
- [ ] Admin có thể cấu hình workflow cho từng phòng ban
- [ ] Hệ thống tự động gửi yêu cầu đến đúng người phê duyệt
- [ ] Quản lý có thể phê duyệt trong vòng 30 giây
- [ ] Auto-escalation hoạt động đúng thời gian config

---

#### Feature 5: Theo Dõi GPS Real-Time

**Mô tả**: Theo dõi vị trí thực tế của phương tiện thông qua GPS tracker

**Requirements**:
- **FR-GPS-001**: Tích hợp với GPS tracker thiết bị (IoT integration)
- **FR-GPS-002**: Hiển thị vị trí xe trên bản đồ (Google Maps/VNMap)
- **FR-GPS-003**: Cập nhật vị trí mỗi 30 giây
- **FR-GPS-004**: Lịch sử di chuyển (route replay)
- **FR-GPS-005**: Cảnh báo vượt tốc độ
- **FR-GPS-006**: Cảnh báo keluar khỏi tuyến đường đã định
- **FR-GPS-007**: Cảnh báo dừng quá thời gian tại một điểm
- **FR-GPS-008**: Tích hợp với Google Maps API để tính toán tuyến đường tối ưu

**Acceptance Criteria**:
- [ ] Vị trí xe hiển thị chính xác trong bán kính 10m
- [ ] Route replay chính xác 95%+
- [ ] Tốc độ cập nhật không quá 1 phút trễ

---

#### Feature 6: Quản Lý Bảo Trì (Maintenance Management)

**Mô tả**: Theo dõi và lên lịch bảo trì phương tiện

**Requirements**:
- **FR-MT-001**: Thiết lập lịch bảo trì theo km hoặc thời gian (ví dụ: thay dầu mỗi 5000km hoặc 3 tháng)
- **FR-MT-002**: Quản lý nhà cung cấp dịch vụ bảo trì
- **FR-MT-003**: Ghi nhận chi phí bảo trì, sửa chữa
- **FR-MT-004**: Upload hóa đơn, chứng từ
- **FR-MT-005**: Cảnh báo bảo trì định kỳ (7 ngày, 3 ngày, 1 ngày)
- **FR-MT-006**: Lịch sử bảo trì đầy đủ
- **FR-MT-007**: Quản lý kiểm định định kỳ
- **FR-MT-008**: Checklist trước chuyến đi (mức dầu, lốp, đèn, phanh)

**Acceptance Criteria**:
- [ ] Hệ thống tự động tạo yêu cầu bảo trì khi đến lịch
- [ ] Có báo cáo chi phí bảo trì theo xe theo tháng
- [ ] 100% xe được bảo trì đúng lịch

---

#### Feature 7: Báo Cáo và Analytics

**Mô tả**: Dashboard và báo cáo chi tiết cho các cấp quản lý

**Requirements**:
- **FR-RP-001**: Dashboard tổng quan (số xe đang hoạt động, số chuyến hôm nay, chi phí tháng)
- **FR-RP-002**: Báo cáo sử dụng phương tiện theo phòng ban
- **FR-RP-003**: Báo cáo chi phí nhiên liệu theo xe theo tháng
- **FR-RP-004**: Báo cáo hiệu suất tài xế (số chuyến, rating, giờ准时)
- **FR-RP-005**: Báo cáo phân tích tuyến đường phổ biến
- **FR-RP-006**: Báo cáo chi phí công tác theo nhân viên
- **FR-RP-007**: Báo cáo utilization rate (tỷ lệ sử dụng xe)
- **FR-RP-008**: Export báo cáo ra Excel, PDF
- **FR-RP-009**: Báo cáo tự động gửi theo lịch (tuần, tháng, quý)

**Acceptance Criteria**:
- [ ] Dashboard tải trong vòng 3 giây
- [ ] Báo cáo chính xác 99%+ so với dữ liệu thực
- [ ] Export báo cáo hoàn thành trong 30 giây

---

#### Feature 8: Thông Báo (Notifications)

**Mô tả**: Hệ thống thông báo đa kênh

**Requirements**:
- **FR-NT-001**: Thông báo trong app (push notification)
- **FR-NT-002**: Thông báo qua email
- **FR-NT-003**: Thông báo qua SMS (cho tình huống khẩn)
- **FR-NT-004**: Template thông báo tùy chỉnh
- **FR-NT-005**: Cấu hình loại thông báo cho từng user role
- **FR-NT-006**: Lịch sử thông báo

**Thông báo cần thiết**:
| Event | Recipient | Channel | Priority |
|-------|-----------|---------|----------|
| Yêu cầu đặt xe mới | Quản lý | Email, Push | Medium |
| Yêu cầu được phê duyệt | Nhân viên | Push, SMS | Low |
| Yêu cầu bị từ chối | Nhân viên | Push, Email | Low |
| Yêu cầu được phân xe | Tài xế | Push | High |
| Chúc bảo trì | Quản lý đội xe | Email | Medium |
| Chúc hết hạn giấy tờ | Quản lý đội xe | Email, SMS | High |
| Vượt tốc độ | Quản lý | Push | High |
| Auto-escalation | Quản lý cấp cao | SMS | Critical |

---

## 4. User Roles and Permissions

### 4.1 Role Definitions

| Role | Description | Count |
|------|-------------|-------|
| Super Admin | Quản lý hệ thống toàn bộ | 1-2 |
| Fleet Manager | Quản lý đội xe | 2-3 |
| Department Manager | Phê duyệt yêu cầu phòng ban | 30-50 |
| Driver | Tài xế | 20-40 |
| Employee | Nhân viên đặt xe | 200-500 |
| Finance | Bộ phận kế toán | 2-5 |

### 4.2 Permission Matrix

| Action | Super Admin | Fleet Manager | Dept Manager | Driver | Employee | Finance |
|--------|-------------|---------------|--------------|--------|----------|---------|
| Quản lý người dùng | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Quản lý phương tiện | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| Quản lý tài xế | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| Tạo yêu cầu đặt xe | ✅ | ✅ | ✅ | ❌ | ✅ | ❌ |
| Phê duyệt yêu cầu | ✅ | ✅ | ✅ (department) | ❌ | ❌ | ❌ |
| Xem báo cáo tất cả | ✅ | ✅ | ❌ | ❌ | ❌ | ✅ |
| Xem báo cáo department | ❌ | ❌ | ✅ (own) | ❌ | ❌ | ✅ |
| Cập nhật trạng thái chuyến | ❌ | ✅ | ❌ | ✅ | ❌ | ❌ |
| Quản lý bảo trì | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| Cấu hình hệ thống | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |

---

## 5. Non-Functional Requirements

### 5.1 Performance

| Metric | Target |
|--------|--------|
| Response time (API) | < 200ms cho 95% requests |
| Page load time | < 3 giây |
| Concurrent users | Hỗ trợ 500+ users đồng thời |
| GPS update latency | < 60 giây |
| Database queries | < 500ms cho báo cáo |

### 5.2 Availability

| Metric | Target |
|--------|--------|
| Uptime | 99.5% (không bao gồm bảo trì) |
| RTO (Recovery Time Objective) | < 4 giờ |
| RPO (Recovery Point Objective) | < 1 giờ |

### 5.3 Security

| Requirement | Description |
|-------------|-------------|
| Authentication | LDAP/AD integration, 2FA cho admin |
| Authorization | Role-based access control (RBAC) |
| Data encryption | TLS 1.3 cho data in transit, AES-256 cho data at rest |
| Session management | JWT với expiry 24h, refresh token 7 ngày |
| Audit log | Ghi lại tất cả hành động quan trọng |
| Data privacy | Cheque thông tin cá nhân trong báo cáo |

### 5.4 Scalability

| Aspect | Target |
|--------|--------|
| Data growth | Hỗ trợ 5 năm dữ liệu |
| Vehicle count | Mở rộng lên 200+ phương tiện |
| User count | Mở rộng lên 1000+ users |
| API rate | 10,000 requests/giờ |

### 5.5 Compatibility

| Platform | Version |
|----------|---------|
| Web browsers | Chrome 90+, Firefox 88+, Edge 90+, Safari 14+ |
| Mobile (Driver App) | Android 8+, iOS 14+ |
| Mobile (Employee App) | Android 8+, iOS 14+ |
| Screen resolution | Min 1280x720 cho web |

---

## 6. Technical Architecture

### 6.1 High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         Clients                                  │
├──────────────┬──────────────┬──────────────┬────────────────────┤
│   Web App    │ Mobile App   │ Admin Panel  │  Driver App        │
│  (React)     │  (React)     │  (React)     │  (React Native)    │
└──────┬───────┴──────┬───────┴──────┬───────┴──────────┬─────────┘
       │              │              │                  │
       └──────────────┴──────────────┴──────────────────┘
                              │
                       ┌──────▼──────┐
                       │  Load       │
                       │  Balancer   │
                       └──────┬──────┘
                              │
       ┌──────────────────────┴──────────────────────┐
       │              Backend API                     │
       │  (ASP.NET Core 8 / Node.js + NestJS)        │
       └──────┬──────────────────────────────────────┘
              │
    ┌─────────┼─────────┬──────────────┬─────────────┐
    │         │         │              │             │
┌───▼───┐ ┌───▼───┐ ┌───▼──────┐ ┌───▼─────┐ ┌─────▼────┐
│Postgres│ │ Redis │ │  Blob    │ │  GPS    │ │  Email/  │
│        │ │       │ │ Storage  │ │ Tracker │ │  SMS     │
└────────┘ └───────┘ └──────────┘ └─────────┘ └──────────┘
```

### 6.2 Technology Stack Recommendations

#### Option A: Microsoft Stack (Recommended cho doanh nghiệp VN)
| Component | Technology | Reason |
|-----------|------------|--------|
| Frontend | React + TypeScript | Popular, large ecosystem |
| Backend | ASP.NET Core 8 | Enterprise-grade, strong typing |
| Database | PostgreSQL | Free, robust, good performance |
| Cache | Redis | High performance caching |
| File Storage | Azure Blob / Local NAS | Scalable storage |
| Authentication | Azure AD / IdentityServer | Enterprise SSO |
| Hosting | Azure VM / On-premise | Flexibility |

#### Option B: JavaScript Stack
| Component | Technology | Reason |
|-----------|------------|--------|
| Frontend | React + TypeScript | Popular, large ecosystem |
| Backend | Node.js + NestJS | Fast development, TypeScript |
| Database | PostgreSQL | Free, robust |
| Cache | Redis | High performance |
| File Storage | MinIO / Local NAS | Self-hosted |
| Authentication | Keycloak | Open source SSO |
| Hosting | Docker + Kubernetes | Portable |

### 6.3 Integration Points

| System | Integration Type | Purpose |
|--------|------------------|---------|
| HR System (SAP/Oracle) | API / LDAP | Đồng bộ nhân viên, phòng ban |
| GPS Tracker | MQTT / HTTP API | Nhận vị trí real-time |
| Email Server (SMTP) | SMTP | Gửi email thông báo |
| SMS Gateway | HTTP API | Gửi SMS thông báo |
| Google Maps | REST API | Bản đồ, tính toán tuyến đường |

---

## 7. Implementation Phases

### Phase 1: MVP (Weeks 1-12)

**Objective**: Core functionality cho sử dụng cơ bản

**Scope**:
- Quản lý phương tiện (CRUD, trạng thái)
- Quản lý tài xế (CRUD, thông tin cơ bản)
- Đặt xe cơ bản (tạo yêu cầu, xem trạng thái)
- Phê duyệt single-level
- Dashboard cơ bản
- Web app cho admin và nhân viên

**Deliverables**:
- Web application
- Basic reporting
- Manual GPS integration (data import)

**Success Criteria**:
- Nhân viên có thể đặt xe
- Quản lý có thể phê duyệt
- Admin có thể quản lý xe và tài xế

---

### Phase 2: Mobile & Real-Time (Weeks 13-20)

**Objective**: Mobile experience và real-time tracking

**Scope**:
- Driver app (React Native)
- Employee mobile app
- Real-time GPS tracking
- Notification system (push, SMS)
- Multi-level approval workflow
- Maintenance management

**Deliverables**:
- iOS app cho tài xế
- Android app cho tài xế
- Mobile web responsive cho nhân viên
- GPS real-time dashboard

**Success Criteria**:
- Tài xế nhận yêu cầu trên app
- GPS hiển thị real-time
- 90%+ notification delivered

---

### Phase 3: Analytics & Optimization (Weeks 21-26)

**Objective**: Advanced analytics và optimization

**Scope**:
- Advanced reporting và analytics
- AI-powered route optimization
- Cost analysis
- Performance dashboard
- Integration với HR/Finance systems
- Auto-escalation workflow

**Deliverables**:
- Executive dashboard
- Automated report scheduling
- API integration với systems khác

**Success Criteria**:
- 20% reduction trong chi phí nhiên liệu
- 30% improvement trong approval time
- 95% data accuracy trong báo cáo

---

### Phase 4: Enhancement (Weeks 27+)

**Objective**: Continuous improvement

**Scope**:
- User feedback incorporation
- Performance optimization
- Security hardening
- Additional features (car pooling, cost sharing)
- AI predictions (maintenance predictions)

---

## 8. Success Metrics

### 8.1 Key Performance Indicators (KPIs)

| KPI | Baseline | Target (6 months) | Target (12 months) |
|-----|----------|-------------------|--------------------|
| Vehicle utilization rate | ~60% | 75% | 85% |
| Average booking-to-approval time | 4 giờ | 2 giờ | 1 giờ |
| Fuel cost reduction | - | 10% | 20% |
| Maintenance on-time rate | ~70% | 90% | 95% |
| Employee satisfaction score | N/A | 4.0/5 | 4.5/5 |
| Driver task completion rate | N/A | 90% | 95% |
| System uptime | N/A | 99% | 99.5% |

### 8.2 Adoption Metrics

| Metric | Target |
|--------|--------|
| Employee adoption rate | 80%+ trong 3 tháng |
| Monthly active users | 60%+ total users |
| Mobile app adoption | 50%+ bookings qua mobile |

---

## 9. Risks and Mitigations

| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|------------|
| Users resist adoption | Medium | High | Training, change management, phased rollout |
| GPS integration issues | Medium | Medium | Pilot with 2-3 vehicles first, fallback to manual |
| Performance issues with large data | Low | Medium | Proper indexing, caching strategy, load testing |
| Security breach | Low | Critical | Regular security audit, penetration testing |
| Budget overrun | Medium | High | Agile development, regular review, MVP first |
| Timeline delay | High | Medium | Buffer time, prioritize features, phase delivery |

---

## 10. Budget Estimate

### 10.1 Development Costs (VND)

| Item | Phase 1 | Phase 2 | Phase 3 | Total |
|------|---------|---------|---------|-------|
| Development team (6 người x 12 tháng) | 1.8 tỷ | 900 triệu | 600 triệu | 3.3 tỷ |
| UI/UX Design | 150 triệu | 100 triệu | 50 triệu | 300 triệu |
| Project Management | 300 triệu | 200 triệu | 150 triệu | 650 triệu |
| QA/Testing | 200 triệu | 150 triệu | 100 triệu | 450 triệu |
| **Subtotal** | **2.45 tỷ** | **1.35 tỷ** | **900 triệu** | **4.7 tỷ** |

### 10.2 Infrastructure Costs (Annual)

| Item | Annual Cost (VNĐ) |
|------|-------------------|
| Cloud hosting (Azure/VN Cloud) | 200-500 triệu |
| GPS devices (30 xe x 5 triệu) | 150 triệu |
| SMS gateway | 50 triệu/năm |
| Email service | 20 triệu/năm |
| Domain, SSL, licenses | 30 triệu/năm |
| **Total** | **450-750 triệu/năm** |

### 10.3 Training and Support (Annual)

| Item | Cost (VNĐ) |
|------|------------|
| User training | 100 triệu |
| Documentation | 50 triệu |
| Support team (2 người) | 600 triệu/năm |
| **Total** | **750 triệu/năm** |

### 10.4 Total Budget

| Period | Cost (VNĐ) |
|--------|------------|
| Year 1 (Development + Infra + Training) | 5.9 - 6.2 tỷ |
| Year 2 (Infra + Support) | 1.2 - 1.5 tỷ |
| Year 3 (Infra + Support) | 1.2 - 1.5 tỷ |

---

## 11. Assumptions and Constraints

### 11.1 Assumptions

1. Vicem Hà Tiên có ít hơn 200 phương tiện trong giai đoạn đầu
2. Số lượng nhân viên cần đặt xe khoảng 200-500 người
3. Hệ thống HR hiện tại có thể cung cấp API hoặc LDAP integration
4. Tài xế có smartphone với Android 8+ hoặc iOS 14+
5. Có sẵn GPS tracker hoặc có ngân sách để mua mới

### 11.2 Constraints

1. Ngân sách cho năm đầu tiên không quá 7 tỷ VNĐ
2. Phải launch MVP trong vòng 3 tháng
3. Phải tích hợp với hệ thống hiện tại (HR, Finance)
4. Tuân thủ quy định về lưu trữ dữ liệu tại VN (nếu có)
5. User acceptance testing với ít nhất 50 users trước khi go-live

---

## 12. Appendix

### 12.1 Glossary

| Term | Definition |
|------|------------|
| Fleet | Đội xe, tập hợp các phương tiện |
| Utilization Rate | Tỷ lệ sử dụng = (thời gian xe đang chạy / tổng thời gian có thể) x 100% |
| Approval Workflow | Quy trình phê duyệt nhiều cấp |
| GPS Tracker | Thiết bị định vị GPS |
| SOP | Standard Operating Procedure |

### 12.2 References

1. [Samsara Fleet Management Guide](https://www.samsara.com/guides/fleet-management)
2. [Fleetio Best Practices](https://www.fleetio.com/blog)
3. [Fleet Management Requirements](https://www.verisk.com/vehicle/fleet-management-solutions/)
4. [Gartner: Top Trends in Fleet Management 2025](https://www.gartner.com)

### 12.3 Document History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | May 2026 | Product Team | Initial draft |

---

## Approval

| Role | Name | Signature | Date |
|------|------|-----------|------|
| Product Owner | _____________ | _____________ | ________ |
| CTO | _____________ | _____________ | ________ |
| Operations Director | _____________ | _____________ | ________ |
| Finance Director | _____________ | _____________ | ________ |

---

*This document is a living document and will be updated as requirements evolve.*