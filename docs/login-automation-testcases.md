# BỘ TESTCASE AUTOMATION (PLAYWRIGHT) - MÀN HÌNH ĐĂNG NHẬP (LOGIN - DENTALFLOW)


---

## 1. TRIGGER & ĐIỀU HƯỚNG (`LILO-01` .. `LILO-03`)

### LILO-01: Truy cập màn hình Đăng nhập qua URL trực tiếp & tab mới
- **Nhóm:** Trigger | **Priority:** High
- **Pre-condition:** Chưa đăng nhập
- **Test Steps & Data:**
  1. Truy cập URL `/auth/login`.
  2. Mở URL `/auth/login` ở một tab mới.
- **Expected Result:** Hiển thị đúng trang Đăng nhập với đầy đủ 3 ô nhập (`Mã phòng khám`, `Tài khoản`, `Mật khẩu`) và nút `Đăng nhập`.

### LILO-02: Điều hướng sang trang Quên mật khẩu
- **Nhóm:** Navigation | **Priority:** Medium
- **Pre-condition:** Đang ở màn hình Đăng nhập
- **Test Steps & Data:**
  1. Click link/button **"Quên mật khẩu?"**.
- **Expected Result:** Hệ thống điều hướng rời khỏi `/auth/login` sang màn hình Quên mật khẩu.

### LILO-03: Điều hướng sang trang Đăng ký tài khoản
- **Nhóm:** Navigation | **Priority:** Medium
- **Pre-condition:** Đang ở màn hình Đăng nhập
- **Test Steps & Data:**
  1. Click link/button **"Đăng ký tài khoản"**.
- **Expected Result:** Hệ thống điều hướng rời khỏi `/auth/login` sang màn hình Đăng ký tài khoản.

---

## 2. VALIDATION & TƯƠNG TÁC FORM (`LILO-04` .. `LILO-08`)

### LILO-04: Validate bỏ trống & lost focus tại ô Mã phòng khám
- **Nhóm:** Validate | **Priority:** High
- **Pre-condition:** Đang ở màn hình Đăng nhập
- **Test Steps & Data:**
  1. Click vào ô Mã phòng khám, nhập rồi xóa rỗng và click ra ngoài (lost focus).
- **Expected Result:** Hiển thị thông báo lỗi validation bắt buộc nhập dưới ô Mã phòng khám.

### LILO-05: Validate bỏ trống & lost focus tại ô Tài khoản
- **Nhóm:** Validate | **Priority:** High
- **Pre-condition:** Đang ở màn hình Đăng nhập
- **Test Steps & Data:**
  1. Click vào ô Tài khoản, nhập rồi xóa rỗng và click ra ngoài (lost focus).
- **Expected Result:** Hiển thị thông báo lỗi validation bắt buộc nhập dưới ô Tài khoản.

### LILO-06: Validate bỏ trống & lost focus tại ô Mật khẩu
- **Nhóm:** Validate | **Priority:** High
- **Pre-condition:** Đang ở màn hình Đăng nhập
- **Test Steps & Data:**
  1. Click vào ô Mật khẩu, nhập rồi xóa rỗng và click ra ngoài (lost focus).
- **Expected Result:** Hiển thị thông báo lỗi validation bắt buộc nhập dưới ô Mật khẩu.

### LILO-07: Ẩn/Hiện mật khẩu khi click icon con mắt
- **Nhóm:** Form Interaction | **Priority:** Medium
- **Pre-condition:** Đang ở màn hình Đăng nhập
- **Test Steps & Data:**
  1. Nhập mật khẩu `abc123` -> kiểm tra `type="password"`.
  2. Click icon con mắt (Show/Hide).
- **Expected Result:** Mật khẩu mặc định bị che; sau khi click icon con mắt, `type` chuyển thành `text` và hiển thị đúng giá trị `abc123`.

### LILO-08: Tích và bỏ tích checkbox "Ghi nhớ tài khoản"
- **Nhóm:** Form Interaction | **Priority:** Medium
- **Pre-condition:** Đang ở màn hình Đăng nhập
- **Test Steps & Data:**
  1. Tích chọn checkbox "Ghi nhớ tài khoản".
  2. Bỏ tích chọn checkbox "Ghi nhớ tài khoản".
- **Expected Result:** Trạng thái checkbox cập nhật chính xác (`checked` / `unchecked`).

---

## 3. NGHIỆP VỤ ĐĂNG NHẬP (`LILO-09` .. `LILO-23`)

### LILO-09: Đăng nhập thành công với thông tin hợp lệ
- **Nhóm:** Login Success | **Priority:** Critical
- **Pre-condition:** Đang ở màn hình Đăng nhập
- **Test Steps & Data:**
  1. Nhập Mã phòng khám, Tài khoản, Mật khẩu hợp lệ.
  2. Click nút **"Đăng nhập"**.
- **Expected Result:** Đăng nhập thành công và chuyển hướng vào trang **Quản lý lịch hẹn** (`/calendar`).

### LILO-10: Đăng nhập thành công bằng phím Enter tại ô Mật khẩu
- **Nhóm:** Login Success | **Priority:** High
- **Pre-condition:** Đang ở màn hình Đăng nhập
- **Test Steps & Data:**
  1. Nhập đầy đủ Mã phòng khám, Tài khoản, Mật khẩu hợp lệ.
  2. Nhấn phím `Enter` tại ô Mật khẩu.
- **Expected Result:** Đăng nhập thành công và chuyển hướng vào trang **Quản lý lịch hẹn** (`/calendar`).

### LILO-11: Đăng nhập thất bại khi bỏ trống cả 3 trường
- **Nhóm:** Login Validation | **Priority:** High
- **Pre-condition:** Đang ở màn hình Đăng nhập
- **Test Steps & Data:**
  1. Không nhập dữ liệu nào -> Click **"Đăng nhập"**.
- **Expected Result:** Giữ nguyên tại `/auth/login` và hiển thị lỗi bắt buộc ở cả 3 trường.

### LILO-12 .. LILO-17: Đăng nhập thất bại khi thiếu 1 hoặc 2 trường bắt buộc
- **Nhóm:** Login Validation | **Priority:** High
- **Pre-condition:** Đang ở màn hình Đăng nhập
- **Test Steps & Data:**
  1. Kiểm tra lần lượt 6 tổ hợp thiếu trường:
     - `LILO-12`: Chỉ nhập Mã phòng khám
     - `LILO-13`: Chỉ nhập Tài khoản
     - `LILO-14`: Chỉ nhập Mật khẩu
     - `LILO-15`: Bỏ trống Mật khẩu
     - `LILO-16`: Bỏ trống Tài khoản
     - `LILO-17`: Bỏ trống Mã phòng khám
  2. Click **"Đăng nhập"**.
- **Expected Result:** Giữ nguyên tại `/auth/login` và hiển thị lỗi validation đúng tại các trường bị bỏ trống.

### LILO-18 .. LILO-22: Đăng nhập thất bại khi sai thông tin xác thực (HTTP 401)
- **Nhóm:** Login Auth Fail | **Priority:** High
- **Pre-condition:** Đang ở màn hình Đăng nhập
- **Test Steps & Data:**
  1. Kiểm tra lần lượt 5 trường hợp:
     - `LILO-18`: Tài khoản chưa đăng ký
     - `LILO-19`: Đúng phòng khám, sai Tài khoản và Mật khẩu
     - `LILO-20`: Đúng phòng khám, đúng Tài khoản, sai Mật khẩu
     - `LILO-21`: Sai phòng khám, đúng Tài khoản và Mật khẩu
     - `LILO-22`: Đúng phòng khám, sai Tài khoản, đúng Mật khẩu
  2. Click **"Đăng nhập"**.
- **Expected Result:** API `/api/v2/auth` trả về `401` và hệ thống giữ nguyên tại màn hình `/auth/login`.

### LILO-23: Phân biệt chữ hoa / chữ thường ở Mật khẩu
- **Nhóm:** Security | **Priority:** High
- **Pre-condition:** Đang ở màn hình Đăng nhập
- **Test Steps & Data:**
  1. Nhập đúng Mã phòng khám, Tài khoản, nhưng đảo hoa/thường của Mật khẩu hợp lệ.
  2. Click **"Đăng nhập"**.
- **Expected Result:** Đăng nhập thất bại (HTTP 401), giữ nguyên tại `/auth/login`.

---

## 4. MỞ RỘNG (`LILO-24` .. `LILO-27`)

### LILO-24: Mất kết nối Internet khi đăng nhập và khôi phục mạng
- **Nhóm:** Network | **Priority:** Medium
- **Pre-condition:** Đã điền thông tin đăng nhập hợp lệ
- **Test Steps & Data:**
  1. Ngắt mạng (`offline = true`) -> Click **"Đăng nhập"**.
  2. Khôi phục mạng (`offline = false`) -> Tải lại trang `/auth/login`.
- **Expected Result:** Không bị crash trang khi mất mạng; sau khi có mạng lại, màn hình Login hiển thị bình thường.

### LILO-25: Đăng xuất thành công sau khi đăng nhập
- **Nhóm:** Logout | **Priority:** Critical
- **Pre-condition:** Đã đăng nhập thành công
- **Test Steps & Data:**
  1. Đóng popup thông báo sau đăng nhập (nếu có).
  2. Mở menu tài khoản -> Click **"Đăng xuất"**.
- **Expected Result:** Đăng xuất thành công, điều hướng về `/auth/login` và hiển thị nút `Đăng nhập`.

### LILO-26: Hiển thị màn hình Đăng nhập trên Mobile (iOS & Android)
- **Nhóm:** Responsive | **Priority:** Low
- **Pre-condition:** Giả lập viewport mobile iOS (`390x844`) và Android (`412x915`)
- **Test Steps & Data:**
  1. Truy cập `/auth/login` trên từng thiết bị giả lập.
- **Expected Result:** Giao diện và nút `Đăng nhập` hiển thị đầy đủ, không bị che khuất.

### LILO-27: Đa phiên đăng nhập trên 2 trình duyệt độc lập
- **Nhóm:** Multi-session | **Priority:** Medium
- **Pre-condition:** Khởi tạo 2 `BrowserContext` độc lập
- **Test Steps & Data:**
  1. Đăng nhập cùng tài khoản trên cả 2 context độc lập.
- **Expected Result:** Cả 2 phiên đăng nhập hoạt động bình thường, không xung đột lỗi.
