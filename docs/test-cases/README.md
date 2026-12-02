# 📋 TÀI LIỆU QUẢN LÝ TEST CASES (DENTALFLOW AUTOMATION)

Dành cho **Tester Manual** và nhóm phát triển để theo dõi, quản lý kịch bản kiểm thử giữa Manual Test và Automation Test (Playwright).

---

## 🗂️ Danh mục tài liệu Test Cases

1. **[Màn hình Đăng nhập (Login)](login-testcases.md)**:
   - Bao gồm toàn bộ các kịch bản kiểm thử: Check Trigger, Check UI/Validate, Check Function, Mở rộng & Đề xuất bổ sung (`LILO-001` đến `LILO-144`).
2. **[Màn hình Quản lý Khách hàng (Customer Management)](customer-testcases.md)**:
   - Kịch bản thêm mới hồ sơ khách hàng, kiểm tra bắt buộc trường (Họ tên, SĐT), hủy bỏ thao tác (`TC01` đến `TC04`).

---

## 📊 Bảng tổng hợp độ phủ (Test Coverage Summary)

| Phân hệ / Màn hình | Tổng Test Cases | Đã Automation | Trạng thái | File mã nguồn Playwright |
| :--- | :---: | :---: | :---: | :--- |
| **Đăng nhập (Login)** | 67+ | 67+ | ✅ 100% Hoàn thành | `tests/login.spec.ts` |
| **Thêm mới Khách hàng** | 4 | 4 | ✅ 100% Hoàn thành | `tests/customer-creation.spec.ts` |

---

## 💡 Hướng dẫn cho Tester Manual khi thêm Test Case mới:
1. Mở file `.md` tương ứng trong thư mục `docs/test-cases/`.
2. Thêm dòng mới vào bảng với các cột:
   - **Mã TC**: Đặt ID quy chuẩn (ví dụ: `CUST-005` hoặc `LILO-145`).
   - **Tên kịch bản**: Mô tả ngắn gọn mục tiêu test.
   - **Các bước thực hiện (Steps)** & **Kết quả mong đợi (Expected Result)**.
   - **Trạng thái**: Đánh dấu `⏳ Chưa auto` nếu muốn chuyển sang automation sau này.

