# 📋 DANH SÁCH TEST CASES - MÀN HÌNH ĐĂNG NHẬP (LOGIN)

> **Màn hình:** Đăng nhập hệ thống DentalFlow  
> **URL:** `/auth/login`  
> **File code Automation:** [`tests/login.spec.ts`](../../tests/login.spec.ts)  
> **Tài khoản test hợp lệ:** `h123 / ha123 / Dfc@2026`

---

## 📌 I. CHECK TRIGGER (Cách thức truy cập trang)

| Mã TC | Tiêu đề kịch bản | Các bước thực hiện (Steps) | Kết quả mong đợi (Expected Result) | Trạng thái Auto |
| :--- | :--- | :--- | :--- | :---: |
| **LILO-001** | Truy cập website qua URL trực tiếp | 1. Nhập URL đăng nhập vào thanh địa chỉ<br>2. Nhấn Enter | Trang hiển thị đúng URL login, đầy đủ các ô nhập và nút Đăng nhập | ✅ Đã auto |
| **LILO-002** | Copy/Paste link đăng nhập vào tab mới | 1. Mở một tab trình duyệt mới<br>2. Paste URL đăng nhập vào | Trang đăng nhập tải bình thường, nút Đăng nhập hiển thị sẵn sàng | ✅ Đã auto |

---

## 📌 II. CHECK GIAO DIỆN & VALIDATION (UI & Validate)

### 1. Tổng quan giao diện

| Mã TC | Tiêu đề kịch bản | Kết quả mong đợi (Expected Result) | Trạng thái Auto |
| :--- | :--- | :--- | :---: |
| **LILO-003** | Kiểm tra hiển thị tổng quan màn hình | Form đăng nhập hiển thị đầy đủ, không bị vỡ layout | ✅ Đã auto |
| **LILO-005** | Hiển thị khu vực bản đồ & logo phòng khám | Khối hình ảnh/bản đồ hiển thị đúng vị trí bên cạnh form | ✅ Đã auto |
| **LILO-007** | Hiển thị đầy đủ các thành phần đăng nhập | Gồm: Mã PK, Tài khoản, Mật khẩu, Ghi nhớ TK, Quên MK, Đăng ký, Đăng nhập | ✅ Đã auto |
| **LILO-010** | Click logo DentalFlow | Logo là nội dung tĩnh, click vào không bị reload hay vỡ trang | ✅ Đã auto |

---

### 2. Ô nhập "Mã phòng khám"

| Mã TC | Tiêu đề kịch bản | Dữ liệu thử nghiệm (Test Data) | Kết quả mong đợi | Trạng thái Auto |
| :--- | :--- | :--- | :--- | :---: |
| **LILO-011** | Kiểm tra loại trường | - | Là textbox cho phép nhập chữ/số | ✅ Đã auto |
| **LILO-012** | Kiểm tra Placeholder | - | Hiển thị chữ mờ gợi ý: `Mã phòng khám` | ✅ Đã auto |
| **LILO-014** | Kiểm tra bắt buộc nhập (*) | - | Có dấu sao đỏ `*` đánh dấu trường bắt buộc | ✅ Đã auto |
| **LILO-015** | Giá trị mặc định khi vào trang | - | Ô trống (rỗng) | ✅ Đã auto |
| **LILO-016** | Bỏ trống ô và click ra ngoài (Lost focus) | Nhập rồi xóa trắng | Báo lỗi validation bắt buộc nhập màu đỏ | ✅ Đã auto |
| **LILO-017** | Nhập 1 ký tự chữ | `a` | Ô nhận đúng giá trị `a` | ✅ Đã auto |
| **LILO-018** | Nhập 20 ký tự chữ + số | `Abc123Abc123Abc123Ab` | Ô nhận đủ 20 ký tự | ✅ Đã auto |
| **LILO-019** | Nhập khoảng trắng đầu & cuối | ` Abc123Abc123... ` | Ô nhận chuỗi bao gồm khoảng trắng | ✅ Đã auto |
| **LILO-020** | Nhập 50 ký tự kèm ký tự đặc biệt | `Abc123!@#...` | Nhận đúng chuỗi ký tự đặc biệt | ✅ Đã auto |
| **LILO-021** | Nhập chuỗi dài > 50 ký tự (60 ký tự) | 60 ký tự | Kiểm tra khả năng nhận chuỗi dài | ✅ Đã auto |
| **LILO-022** | Nhập chữ Fullsize (Unicode Nhật/Hàn) | `ＡＢＣＤｅｆｇｈ` | Nhận bình thường không lỗi font | ✅ Đã auto |
| **LILO-023** | Nhập chữ Halfsize bình thường | `ABCDefgh` | Nhận bình thường | ✅ Đã auto |
| **LILO-024** | Nhập toàn dấu cách (space) | `     ` | Nhận chuỗi space | ✅ Đã auto |
| **LILO-025** | Nhập toàn chữ số | `1234567890` | Nhận bình thường | ✅ Đã auto |
| **LILO-026** | Nhập toàn ký tự đặc biệt | `!@#$%^&*()` | Nhận bình thường | ✅ Đã auto |
| **LILO-027** | Nhập mã Script XSS | `<script>alert(1)</script>` | Không bị kích hoạt script, hiển thị an toàn | ✅ Đã auto |
| **LILO-028** | Nhập thẻ HTML | `<b>test</b>` | Hiển thị dạng text thuần | ✅ Đã auto |

---

### 3. Ô nhập "Tài khoản"

| Mã TC | Tiêu đề kịch bản | Dữ liệu thử nghiệm (Test Data) | Kết quả mong đợi | Trạng thái Auto |
| :--- | :--- | :--- | :--- | :---: |
| **LILO-029** | Kiểm tra loại trường | - | Là textbox cho phép nhập | ✅ Đã auto |
| **LILO-030** | Kiểm tra Placeholder | - | Hiển thị chữ mờ: `Tài khoản` | ✅ Đã auto |
| **LILO-032** | Kiểm tra bắt buộc nhập (*) | - | Có dấu sao đỏ `*` bắt buộc | ✅ Đã auto |
| **LILO-033** | Giá trị mặc định khi vào trang | - | Ô trống (rỗng) | ✅ Đã auto |
| **LILO-034** | Bỏ trống ô và click ra ngoài (Lost focus) | Nhập rồi xóa trắng | Báo lỗi validation bắt buộc nhập | ✅ Đã auto |
| **LILO-035 → 046** | Nhập các định dạng chuỗi tương tự ô Mã PK | Chữ, số, ký tự đặc biệt, XSS, HTML, Space... | Nhận dữ liệu chính xác theo từng định dạng | ✅ Đã auto |

---

### 4. Ô nhập "Mật khẩu" & Nút chức năng

| Mã TC | Tiêu đề kịch bản | Kết quả mong đợi | Trạng thái Auto |
| :--- | :--- | :--- | :---: |
| **LILO-047** | Kiểm tra loại trường | Dạng `password` (ẩn ký tự thành dấu chấm tròn) | ✅ Đã auto |
| **LILO-048** | Kiểm tra icon Ẩn/Hiện mật khẩu | Có icon con mắt để toggle ẩn/hiện | ✅ Đã auto |
| **LILO-050** | Kiểm tra bắt buộc nhập (*) | Có dấu sao đỏ `*` bắt buộc | ✅ Đã auto |
| **LILO-052** | Bỏ trống ô và lost focus | Báo lỗi validation màu đỏ | ✅ Đã auto |
| **LILO-053 → 064** | Nhập các định dạng ký tự | Nhận đúng chuỗi mật khẩu | ✅ Đã auto |
| **LILO-065** | Trạng thái ẩn mặc định | Ký tự nhập vào bị che khuất | ✅ Đã auto |
| **LILO-066** | Bấm icon con mắt hiển thị mật khẩu | Ký tự chuyển sang dạng text nhìn thấy được | ✅ Đã auto |
| **LILO-067 → 070** | Thao tác Checkbox "Ghi nhớ tài khoản" | Cho phép tick chọn và bỏ tick bình thường | ✅ Đã auto |
| **LILO-072 → 076** | Nút/Link "Quên mật khẩu" | Link đang bật (enable), bấm vào chuyển sang trang Quên MK | ✅ Đã auto |
| **LILO-077 → 078** | Nút "Đăng nhập" | Nút bấm hiển thị rõ, bấm được | ✅ Đã auto |
| **LILO-085 → 089** | Nút "Đăng ký tài khoản" | Nút hiển thị, bấm vào chuyển sang màn hình Đăng ký | ✅ Đã auto |

---

## 📌 III. CHECK FUNCTION (Kiểm thử chức năng Đăng nhập)

| Mã TC | Kịch bản kiểm thử | Mã PK | Tài khoản | Mật khẩu | Kết quả mong đợi | Trạng thái Auto |
| :--- | :--- | :---: | :---: | :---: | :--- | :---: |
| **LILO-090** | **Đăng nhập thành công (Happy Path)** | **Đúng** | **Đúng** | **Đúng** | Chuyển vào trang quản trị chính (Dashboard) | ✅ Đã auto |
| **LILO-091** | Đăng nhập khi bỏ trống cả 3 trường | Trống | Trống | Trống | Báo lỗi validation đỏ cả 3 ô, ở lại trang login | ✅ Đã auto |
| **LILO-092** | Chỉ nhập Mã phòng khám | Đúng | Trống | Trống | Báo lỗi validation ô Tài khoản và Mật khẩu | ✅ Đã auto |
| **LILO-093** | Chỉ nhập Tài khoản | Trống | Đúng | Trống | Báo lỗi validation ô Mã PK và Mật khẩu | ✅ Đã auto |
| **LILO-094** | Chỉ nhập Mật khẩu | Trống | Trống | Đúng | Báo lỗi validation ô Mã PK và Tài khoản | ✅ Đã auto |
| **LILO-095** | Bỏ trống Mật khẩu | Đúng | Đúng | Trống | Báo lỗi validation bắt buộc nhập Mật khẩu | ✅ Đã auto |
| **LILO-096** | Bỏ trống Tài khoản | Đúng | Trống | Đúng | Báo lỗi validation bắt buộc nhập Tài khoản | ✅ Đã auto |
| **LILO-097** | Bỏ trống Mã phòng khám | Trống | Đúng | Đúng | Báo lỗi validation bắt buộc nhập Mã PK | ✅ Đã auto |
| **LILO-098** | Tài khoản hoàn toàn chưa đăng ký | Sai | Sai | Sai | Trả về lỗi 401 Unauthorized, không đăng nhập | ✅ Đã auto |
| **LILO-099** | Đúng Mã PK, Sai TK, Sai MK | Đúng | Sai | Sai | Báo lỗi thông tin đăng nhập không chính xác | ✅ Đã auto |
| **LILO-100** | Đúng Mã PK, Đúng TK, **Sai MK** | Đúng | Đúng | **Sai** | Báo lỗi sai mật khẩu, chặn đăng nhập | ✅ Đã auto |
| **LILO-101** | **Sai Mã PK**, Đúng TK, Đúng MK | **Sai** | Đúng | Đúng | Báo lỗi phòng khám không tồn tại/sai | ✅ Đã auto |
| **LILO-102** | Đúng Mã PK, **Sai TK**, Đúng MK | Đúng | **Sai** | Đúng | Báo lỗi tài khoản không chính xác | ✅ Đã auto |

---

## 📌 IV. CHECK MỞ RỘNG & NGOẠI LỆ (Security & Responsive)

| Mã TC | Tiêu đề kịch bản | Mô tả chi tiết | Kết quả mong đợi | Trạng thái Auto |
| :--- | :--- | :--- | :--- | :---: |
| **LILO-103/104** | Mất mạng Internet và khôi phục mạng | Điền form -> Ngắt mạng -> Bấm Đăng nhập -> Kết nối lại mạng | Hệ thống xử lý mượt mà, kết nối lại không treo trang | ✅ Đã auto |
| **LILO-105** | Đăng xuất sau khi đăng nhập | Đăng nhập thành công -> Bấm menu Đăng xuất | Quay trở lại trang đăng nhập, phiên làm việc kết thúc | ✅ Đã auto |
| **LILO-110** | Hiển thị trên thiết bị iOS (iPhone) | Giả lập màn hình iPhone (390x844) | Giao diện tự co giãn (Responsive) chuẩn, nút đăng nhập rõ ràng | ✅ Đã auto |
| **LILO-111** | Hiển thị trên thiết bị Android (Pixel) | Giả lập màn hình Pixel 7 (412x915) | Giao diện hiển thị tốt trên Android | ✅ Đã auto |
| **LILO-116** | Đa phiên đăng nhập độc lập | Mở 2 phiên browser context riêng biệt cùng đăng nhập | Cả 2 phiên hoạt động độc lập không xung đột session | ✅ Đã auto |
| **LILO-143** | Đăng nhập bằng phím **Enter** | Điền thông tin -> Đứng ở ô Mật khẩu nhấn phím Enter | Đăng nhập thành công như khi click chuột vào nút | ✅ Đã auto |
| **LILO-144** | Phân biệt chữ HOA / chữ thường mật khẩu | Nhập mật khẩu bị đảo ngược chữ hoa/thường | Bị chặn đăng nhập (Mật khẩu có phân biệt Case-sensitive) | ✅ Đã auto |

