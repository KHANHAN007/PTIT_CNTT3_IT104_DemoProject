# Quản Lý Dự Án - Project Management Application

Ứng dụng quản lý dự án được xây dựng bằng React, TypeScript, Ant Design, Redux Toolkit và các công nghệ hiện đại khác.

## 🚀 Tính năng chính

### 🔐 Xác thực & Phân quyền

- **Đăng ký**: Form đăng ký với validation đầy đủ

  - Họ và tên không được để trống
  - Email không được để trống, không được trùng và phải đúng định dạng
  - Mật khẩu không được để trống và có tối thiểu 8 ký tự
  - Mật khẩu xác nhận không được để trống và phải trùng với mật khẩu
  - Hiển thị lỗi khi thông tin đăng ký không hợp lệ
  - Điều hướng sang trang quản lý dự án khi đăng ký thành công

- **Đăng nhập**: Form đăng nhập với validation

  - Thông tin đăng nhập phải đúng
  - Hiển thị lỗi khi thông tin đăng nhập không hợp lệ
  - Điều hướng sang trang quản lý dự án khi đăng nhập thành công

- **Bảo mật**:
  - Nếu chưa đăng nhập thì khi vào bất kỳ trang nào tự động điều hướng về trang đăng nhập
  - Ở thanh điều hướng ấn nút đăng xuất thì điều hướng về trang đăng nhập

### 📋 Quản lý Dự án

- **Giao diện**: Layout với navbar, footer và bảng hiển thị dự án
- **Phân trang**: Hỗ trợ phân trang dữ liệu
- **Modal**: Popup thêm mới/sửa dự án và xác nhận xoá
- **Chức năng**:
  - Hiển thị các dự án theo dữ liệu (chỉ hiển thị dự án nếu người đăng nhập là project owner)
  - Tên và mô tả dự án không được trống, tên dự án không được trùng nhau
  - Tên và mô tả dự án phải có độ dài xác định (3-100 ký tự cho tên, 10-500 ký tự cho mô tả)
  - Thêm mới, sửa, xoá dự án
  - Tìm kiếm dự án
  - Điều hướng sang trang chi tiết dự án

### 📊 Chi tiết Dự án

- **Giao diện**: Layout chi tiết với thông tin dự án, danh sách nhiệm vụ và thành viên
- **Modal**: Popup thêm/sửa nhiệm vụ, danh sách thành viên, thêm thành viên
- **Chức năng nhiệm vụ**:

  - Tên nhiệm vụ không được trống và không được trùng nhau trong cùng dự án
  - Tên nhiệm vụ phải có độ dài từ 3-100 ký tự
  - Ngày bắt đầu phải lớn hơn ngày hiện tại
  - Hạn chót phải lớn hơn ngày bắt đầu
  - Hiển thị lỗi khi thông tin nhiệm vụ không hợp lệ
  - Thêm mới, sửa, xoá nhiệm vụ
  - Sắp xếp nhiệm vụ theo hạn chót/độ ưu tiên
  - Tìm kiếm nhiệm vụ theo tên
  - Có thể đóng/mở danh sách nhiệm vụ khi ấn vào trạng thái dự án

- **Chức năng thành viên**:
  - Email và vai trò của thành viên không được trống
  - Người dùng phải chưa có trong danh sách thành viên
  - Email phải đúng định dạng
  - Thêm mới thành viên
  - Chỉnh sửa vai trò thành viên
  - Xoá thành viên

### 👤 Nhiệm vụ Cá nhân

- **Giao diện**: Layout với danh sách nhiệm vụ cá nhân theo dự án
- **Modal**: Popup xác nhận cập nhật trạng thái nhiệm vụ
- **Chức năng**:
  - Hiển thị nhiệm vụ cá nhân theo dữ liệu (theo từng dự án)
  - Sắp xếp nhiệm vụ theo hạn chót/độ ưu tiên
  - Tìm kiếm nhiệm vụ theo tên
  - Sửa trạng thái nhiệm vụ (chỉ có thể chuyển đổi giữa In progress và Pending)
  - Có thể đóng/mở danh sách nhiệm vụ khi ấn vào tên dự án

## 🛠️ Công nghệ sử dụng

- **Frontend Framework**: React 19+ với TypeScript
- **Build Tool**: Vite
- **UI Library**: Ant Design (antd)
- **State Management**: Redux Toolkit + React Redux
- **Routing**: React Router DOM
- **HTTP Client**: Axios
- **Date Handling**: Day.js
- **Cloud Storage**: Cloudinary (sẵn sàng tích hợp)

## 🚀 Cài đặt và chạy dự án

### Prerequisites

- Node.js (phiên bản 16 trở lên)
- npm hoặc yarn

### Cài đặt dependencies

```bash
npm install
```

### Chạy development server

```bash
npm run dev
```

Ứng dụng sẽ chạy tại http://localhost:3000

### Build production

```bash
npm run build
```

### Preview production build

```bash
npm run preview
```

## 👥 Tài khoản demo

Để test ứng dụng, bạn có thể sử dụng các tài khoản sau:

```
Email: an@example.com
Password: 12345678

Email: bach@example.com
Password: 12345678

Email: duong@example.com
Password: 12345678
```

## 🎯 Các tính năng đã implement

### ✅ Hoàn thành

- [x] Hệ thống đăng ký/đăng nhập với validation đầy đủ
- [x] Quản lý dự án (CRUD operations)
- [x] Chi tiết dự án với quản lý nhiệm vụ
- [x] Quản lý thành viên dự án
- [x] Nhiệm vụ cá nhân với cập nhật trạng thái
- [x] Tìm kiếm và sắp xếp
- [x] Responsive design
- [x] Error handling và validation
- [x] State management với Redux Toolkit
- [x] TypeScript typing

### 🚧 Có thể mở rộng

- [ ] Tích hợp Cloudinary cho upload ảnh
- [ ] Real-time notifications
- [ ] Email notifications
- [ ] Export dữ liệu
- [ ] Dark mode
- [ ] Multi-language support

## 📁 Cấu trúc thư mục

```
src/
├── components/          # Shared components
│   └── Layout.tsx      # Main layout component
├── pages/              # Page components
│   ├── Login.tsx       # Login page
│   ├── Register.tsx    # Register page
│   ├── Projects.tsx    # Projects management page
│   ├── ProjectDetail.tsx # Project detail page
│   └── PersonalTasks.tsx # Personal tasks page
├── store/              # Redux store
│   ├── index.ts        # Store configuration
│   ├── authSlice.ts    # Authentication slice
│   ├── projectsSlice.ts # Projects slice
│   ├── tasksSlice.ts   # Tasks slice
│   └── membersSlice.ts # Members slice
├── types/              # TypeScript type definitions
│   └── index.ts        # All type definitions
├── hooks/              # Custom hooks
│   └── redux.ts        # Typed Redux hooks
├── utils/              # Utility functions
├── App.tsx             # Main app component
├── main.tsx            # Entry point
└── App.css             # Styles
```
