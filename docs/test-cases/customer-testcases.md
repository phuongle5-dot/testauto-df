# 📋 DANH SÁCH TEST CASES - QUẢN LÝ KHÁCH HÀNG

> **Màn hình:** Danh sách & Thêm mới Khách hàng (Patient Records)  
> **Điều kiện tiên quyết (Pre-conditions):** Đăng nhập thành công với tài khoản Quản trị / Lễ tân và điều hướng tới mục "Quản lý khách hàng".  
> **File code Automation:** [`tests/customer-creation.spec.ts`](../../tests/customer-creation.spec.ts)

---

## 📌 Danh sách kịch bản kiểm thử (Test Cases)

| Mã TC | Tên kịch bản | Loại | Các bước thực hiện (Steps) | Dữ liệu kiểm thử (Test Data) | Kết quả mong đợi (Expected Result) | Trạng thái Auto |
| :--- | :--- | :---: | :--- | :--- | :--- | :---: |
| **TC01** | Thêm mới hồ sơ khách hàng thành công | **Happy Path** | 1. Bấm nút **"Thêm mới khách hàng"**<br>2. Nhập đầy đủ thông tin hợp lệ<br>3. Bấm **"Lưu thông tin"** | - Họ tên: Ngẫu nhiên (Tiếng Việt)<br>- Ngày sinh: `dd-mm-yyyy`<br>- SĐT: 10 số (ngẫu nhiên)<br>- Giới tính: Nam/Nữ<br>- Địa chỉ: Tùy ý | Lưu thành công. Hệ thống chuyển sang bước tiếp theo: Hiển thị nút **"Thêm kế hoạch điều trị"**. | ✅ Đã auto |
| **TC02** | Bỏ trống trường Họ tên khách hàng | **Negative** | 1. Mở form thêm mới<br>2. Nhập SĐT, ngày sinh nhưng **để trống Họ tên**<br>3. Bấm "Lưu thông tin" | - Họ tên: `(Rỗng)`<br>- SĐT: `0987654321` | Không cho lưu. Hiển thị thông báo lỗi validation đỏ tại ô Họ tên. Form vẫn giữ nguyên. | ✅ Đã auto |
| **TC03** | Bỏ trống trường Số điện thoại | **Negative** | 1. Mở form thêm mới<br>2. Nhập Họ tên, ngày sinh nhưng **để trống SĐT**<br>3. Bấm "Lưu thông tin" | - Họ tên: `Nguyễn Văn Test`<br>- SĐT: `(Rỗng)` | Không cho lưu. Hiển thị thông báo lỗi validation đỏ tại ô Số điện thoại. Form vẫn giữ nguyên. | ✅ Đã auto |
| **TC04** | Đóng form thêm mới khi nhấn Hủy | **UI/UX** | 1. Bấm nút "Thêm mới khách hàng"<br>2. Bấm nút **"Hủy"** | Không nhập hoặc nhập dở dang | Modal/Form thêm mới được đóng lại. Quay về bảng danh sách khách hàng. | ✅ Đã auto |
| **TC05** | Nhập Số điện thoại không đúng định dạng *(Đề xuất)* | **Negative** | 1. Mở form thêm mới<br>2. Nhập SĐT chứa chữ cái hoặc < 10 số<br>3. Bấm Lưu | - SĐT: `098abc` hoặc `12345` | Báo lỗi SĐT không hợp lệ | ⏳ Chưa auto |
| **TC06** | Thêm mới khách hàng trùng Số điện thoại *(Đề xuất)* | **Negative** | 1. Nhập SĐT đã tồn tại trên hệ thống<br>2. Bấm Lưu | - SĐT: Đã có trong DB | Báo lỗi hoặc hiển thị cảnh báo trùng lặp khách hàng | ⏳ Chưa auto |

