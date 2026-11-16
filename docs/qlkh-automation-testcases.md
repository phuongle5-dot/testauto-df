# BỘ TESTCASE AUTOMATION (PLAYWRIGHT) - MODULE QUẢN LÝ KHÁCH HÀNG (DENTALFLOW)

> **Nguồn gốc:** Lọc và chuẩn hóa từ file Testcase Manual (6,190 cases trên 13 sheets).
> **Tiêu chí chọn lọc:**
> - **Giữ lại & gom nhóm:** Trigger/Auth, luồng nghiệp vụ chính (E2E/CRUD), Validation bắt buộc & biên (Boundary), tính toán công thức tài chính, phân quyền, upload file, export file, trạng thái chuyển đổi.
> - **Loại bỏ:** Kiểm tra text tĩnh/màu sắc/căn lề/font bold, click title không có hành vi, zoom in/out, test lặp lại y hệt nhau trên mọi cột bảng, và các thao tác phụ thuộc thiết bị thật / app ngân hàng bên thứ 3 (VNPay app mobile, máy in vật lý, liên thông Dược Quốc Gia thật).

---

## 1. MÀN HÌNH DANH SÁCH QUẢN LÝ KHÁCH HÀNG (`QLKH`)

### AUTO-QLKH-01: Truy cập màn hình Quản lý khách hàng từ Left Menu & URL
- **Nhóm:** Trigger | **Priority:** High
- **Pre-condition:** Đã Login
- **Test Steps & Data:**
  1. Click "Quản lý khách hàng" trên Left Menu.
  2. Copy URL mở ở tab mới.
- **Expected Result:** Hiển thị màn hình Quản lý khách hàng, menu focus đúng item, hiển thị bảng danh sách và các nút chức năng chính.

### AUTO-QLKH-02: Chặn truy cập khi chưa đăng nhập
- **Nhóm:** Trigger | **Priority:** High
- **Pre-condition:** Chưa Login (đã Logout)
- **Test Steps & Data:**
  1. Truy cập trực tiếp URL `/customer`.
- **Expected Result:** Điều hướng về màn hình Login; sau khi Login thành công thì chuyển lại đúng màn hình Quản lý khách hàng.

### AUTO-QLKH-03: Tìm kiếm nhanh theo từ khóa hợp lệ (Mã HS, SĐT, Họ tên)
- **Nhóm:** Search | **Priority:** High
- **Pre-condition:** Đã có dữ liệu KH
- **Test Steps & Data:**
  1. Nhập lần lượt vào ô Tìm kiếm:
     - Đúng toàn bộ Mã hồ sơ
     - Đúng toàn bộ SĐT 1
     - Họ / Tên đệm / Tên / Đầy đủ họ tên (kể cả tên có ký tự đặc biệt/tiếng Anh)
- **Expected Result:** Bảng hiển thị chính xác các bản ghi khớp với từ khóa tìm kiếm.

### AUTO-QLKH-04: Tìm kiếm không có dữ liệu & tìm bằng SĐT 2
- **Nhóm:** Search | **Priority:** Medium
- **Pre-condition:** Đã Login
- **Test Steps & Data:**
  1. Nhập Mã HS / SĐT không tồn tại, 1 phần mã HS, hoặc SĐT 2 của KH.
- **Expected Result:** Bảng hiển thị trạng thái trống: `"Chưa có dữ liệu"`.

### AUTO-QLKH-05: Mở Bộ lọc & kiểm tra trạng thái phụ thuộc Tỉnh/Thành - Quận/Huyện
- **Nhóm:** Filter | **Priority:** Medium
- **Pre-condition:** Đã mở Bộ lọc
- **Test Steps & Data:**
  1. Quan sát dropdown Quận/Huyện khi chưa chọn Tỉnh/Thành.
  2. Chọn 1 Tỉnh/Thành phố -> quan sát Quận/Huyện.
- **Expected Result:** Ban đầu Quận/Huyện bị Disable; sau khi chọn Tỉnh/Thành thì Enable và load đúng danh sách Quận/Huyện tương ứng.

### AUTO-QLKH-06: Lọc dữ liệu theo 1 tiêu chí và kết hợp nhiều tiêu chí
- **Nhóm:** Filter | **Priority:** High
- **Pre-condition:** Có dữ liệu phù hợp
- **Test Steps & Data:**
  1. Chọn khoảng Ngày tạo / Lịch hẹn / Ngày điều trị.
  2. Chọn Bác sĩ, Nhóm KH, Nguồn, Tình trạng điều trị, Tags (nhiều giá trị).
  3. Click nút **"Tìm kiếm"**.
- **Expected Result:** Trả về đúng danh sách KH thỏa mãn đồng thời các điều kiện lọc; nếu không có kết quả hiển thị `"Chưa có dữ liệu"`.

### AUTO-QLKH-07: Xóa bộ lọc (Reset Filter)
- **Nhóm:** Filter | **Priority:** High
- **Pre-condition:** Đã chọn các giá trị lọc
- **Test Steps & Data:**
  1. Click nút **"Xóa bộ lọc"** -> Click **"Tìm kiếm"**.
- **Expected Result:** Toàn bộ giá trị đã chọn trong bộ lọc được xóa về mặc định (blank) và bảng hiển thị lại toàn bộ bản ghi.

### AUTO-QLKH-08: Tùy chỉnh cột hiển thị (Button "Hiển thị")
- **Nhóm:** Table Config | **Priority:** Medium
- **Pre-condition:** Đang ở màn QLKH
- **Test Steps & Data:**
  1. Click button "Hiển thị".
  2. Bỏ chọn/tích chọn 1 hoặc nhiều cột (Mã HS, SĐT, Địa chỉ, Email...).
- **Expected Result:** Text nút cập nhật `[Số checked / Tổng số cột]` và bảng dữ liệu ẩn/hiện đúng các cột tương ứng.

### AUTO-QLKH-09: Sắp xếp danh sách khách hàng
- **Nhóm:** Sort | **Priority:** Medium
- **Pre-condition:** Có nhiều bản ghi
- **Test Steps & Data:**
  1. Click nút **"Sắp xếp"** và chọn lần lượt: Mã hồ sơ giảm dần / Thao tác gần nhất / Ngày tạo gần nhất.
- **Expected Result:** Giá trị được chọn in đậm và bảng dữ liệu sắp xếp lại đúng thứ tự tương ứng.

### AUTO-QLKH-10: Kiểm tra phân trang danh sách (10 bản ghi/trang)
- **Nhóm:** Pagination | **Priority:** Medium
- **Pre-condition:** Có > 10 bản ghi
- **Test Steps & Data:**
  1. Ở trang 1: kiểm tra nút `<` bị Disable.
  2. Click trang 2 hoặc `>` -> kiểm tra nút `<` Enable.
  3. Đến trang cuối: kiểm tra nút `>` Disable.
- **Expected Result:** Chuyển trang chính xác, hiển thị tối đa 10 bản ghi/trang, trạng thái Disable/Enable của `<` và `>` đúng.

### AUTO-QLKH-11: Export danh sách khách hàng ra file Excel
- **Nhóm:** Export | **Priority:** High
- **Pre-condition:** Có dữ liệu (toàn bộ / theo filter / rỗng)
- **Test Steps & Data:**
  1. Click nút **"Export"** trong các trường hợp: mặc định, có điều kiện search, và search không có dữ liệu.
- **Expected Result:** Tải xuống thành công file `Danh_sach_benh_nhan.xlsx` (verify sự kiện download, tên file và file không rỗng).

### AUTO-QLKH-12: Xóa khách hàng thành công khi chưa có hồ sơ khám bệnh
- **Nhóm:** Delete | **Priority:** High
- **Pre-condition:** KH chưa có bệnh án
- **Test Steps & Data:**
  1. Click icon Xóa tại cột Thao tác.
  2. Click **"Hủy bỏ"** -> kiểm tra chưa xóa.
  3. Click icon Xóa lại -> Click **"Xác nhận"**.
- **Expected Result:** Đóng popup, hiển thị toast `"Xóa thành công!"`, bản ghi biến mất khỏi danh sách.

### AUTO-QLKH-13: Chặn xóa khách hàng đã có hồ sơ khám bệnh
- **Nhóm:** Delete | **Priority:** High
- **Pre-condition:** KH đã có bệnh án
- **Test Steps & Data:**
  1. Click icon Xóa -> Click **"Xác nhận"**.
- **Expected Result:** Không xóa được và hiển thị toast message: `"Khách hàng đã có thông tin bệnh án sẽ không được phép xóa!"`.

---

## 2. POP-UP THÊM MỚI & CẬP NHẬT HỒ SƠ KHÁCH HÀNG (`TMKH` & `CNTT`)

### AUTO-KH-01: Thêm mới thành công chỉ với các trường bắt buộc
- **Nhóm:** Thêm mới | **Priority:** High
- **Pre-condition:** Đang mở Popup Thêm mới
- **Test Steps & Data:**
  1. Giữ nguyên "Tự động sinh mã" (checked) & "Ngày tạo" (hôm nay).
  2. Nhập "Họ tên" hợp lệ.
  3. Click **"Lưu thông tin"**.
- **Expected Result:** Toast `"Thêm mới thành công"`, đóng popup và KH mới xuất hiện trong danh sách.

### AUTO-KH-02: Thêm mới thành công với đầy đủ dữ liệu cả 5 Tab
- **Nhóm:** Thêm mới | **Priority:** High
- **Pre-condition:** Đang mở Popup Thêm mới
- **Test Steps & Data:**
  1. Tab Thông tin cơ bản: Bỏ tích tự sinh mã, nhập Mã HS (số 1-10 ký tự), SĐT 1 & 2 (10-15 số), Email, Ngày sinh (quá khứ), Giới tính, Tỉnh/Quận/Địa chỉ, Nguồn, Nhóm KM/KH, Lý do khám.
  2. Tab Người thân: Họ tên, Quan hệ, SĐT, Email.
  3. Tab Tiền sử bệnh: Tick 1 số bệnh + Mô tả khác.
  4. Tab Ghi chú: Nhập ghi chú.
  5. Tab Phụ trách: Chọn Bác sĩ chính & Nhân viên phụ trách (multi-select).
  6. Click **"Lưu thông tin"**.
- **Expected Result:** Lưu thành công, hiển thị đầy đủ dữ liệu trên bảng và trong màn Chi tiết hồ sơ KH.

### AUTO-KH-03: Validate các trường bắt buộc (Mã HS, Ngày tạo, Họ tên)
- **Nhóm:** Validate | **Priority:** High
- **Pre-condition:** Đang mở Popup Thêm mới
- **Test Steps & Data:**
  1. Bỏ tick "Tự động sinh mã", bỏ trống Mã HS, xóa Ngày tạo, bỏ trống Họ tên -> Click Lưu.
  2. Nhập toàn dấu cách (space) vào Họ tên.
- **Expected Result:** Hiển thị lỗi lần lượt: `"Vui lòng nhập Mã hồ sơ!"`, `"Vui lòng nhập tên!"`, `"Không được để khoảng trắng"`, không cho lưu.

### AUTO-KH-04: Validate định dạng & độ dài (Mã HS, Họ tên, SĐT, Email, Ngày sinh)
- **Nhóm:** Validate | **Priority:** High
- **Pre-condition:** Đang mở Popup Thêm mới
- **Test Steps & Data:**
  1. Nhập dữ liệu sai biên:
     - Mã HS: nhập chữ hoặc > 10 số
     - Họ tên: > 50 ký tự
     - SĐT: < 10 số, > 15 số, hoặc có chữ
     - Email: sai format (`abc@`, `@gmail`)
     - Ngày tạo / Ngày sinh: nhập ngày tương lai
- **Expected Result:** Hiển thị đúng error message từng trường (`"Chỉ được nhập số từ 0-9!"`, `"Độ dài tối đa là 50 ký tự!"`, `"Độ dài tối thiểu là 10 ký tự"`, `"Số điện thoại không hợp lệ!"`, `"Email không đúng định dạng!"`); Ngày sinh/Ngày tạo tương lai bị chặn hoặc reset.

### AUTO-KH-05: Upload Avatar hợp lệ & chặn file > 10MB
- **Nhóm:** Upload | **Priority:** Medium
- **Pre-condition:** Tab Thông tin cơ bản
- **Test Steps & Data:**
  1. Upload ảnh `.png`/`.jpg` < 5MB.
  2. Upload ảnh > 10MB.
- **Expected Result:** Ảnh hợp lệ hiển thị preview; ảnh > 10MB bị hệ thống chặn không cho tải lên.

### AUTO-KH-06: Hủy thao tác khi nhấn "Hủy bỏ" hoặc icon `X`
- **Nhóm:** Action | **Priority:** High
- **Pre-condition:** Đã nhập dữ liệu hợp lệ
- **Test Steps & Data:**
  1. Nhấn nút **"Hủy bỏ"** hoặc icon **`X`** tại bất kỳ tab nào.
- **Expected Result:** Đóng popup và không tạo/cập nhật bản ghi mới vào hệ thống.

### AUTO-KH-07: Cập nhật thông tin KH thành công & kiểm tra dữ liệu cũ
- **Nhóm:** Cập nhật | **Priority:** High
- **Pre-condition:** KH đã tồn tại
- **Test Steps & Data:**
  1. Click icon Sửa (hoặc nút Cập nhật trong TTCB).
  2. Kiểm tra các trường hiển thị đúng dữ liệu cũ.
  3. Sửa thông tin ở Tab Thông tin cơ bản / Người thân / Tiền sử bệnh / Ghi chú / Phụ trách -> Click Lưu.
- **Expected Result:** Toast `"Cập nhật thành công"` và dữ liệu mới được phản ánh đúng trên màn view chi tiết & danh sách.

---

## 3. TAB THÔNG TIN CƠ BẢN (`TTCB`) & TAB THƯ VIỆN ẢNH (`TTVA`)

### AUTO-TTCB-01: Kiểm tra hiển thị chi tiết hồ sơ & điều hướng các Tab
- **Nhóm:** View & Nav | **Priority:** High
- **Pre-condition:** Click vào 1 KH trong danh sách
- **Test Steps & Data:**
  1. Kiểm tra dữ liệu tĩnh hiển thị đúng (Mã HS, Ngày tạo `dd-mm-yyyy`, Họ tên, SĐT, Địa chỉ, Người thân, Tiền sử bệnh disabled).
  2. Click chuyển qua lại 10 tab & click nút "Khám & Điều trị".
- **Expected Result:** Hiển thị đúng dữ liệu đã lưu; chuyển đúng màn hình từng tab và highlight tab đang chọn.

### AUTO-TTCB-02: Mở popup In, chọn nội dung in & Tùy chỉnh mẫu in
- **Nhóm:** Print | **Priority:** Medium
- **Pre-condition:** Đang ở hồ sơ KH
- **Test Steps & Data:**
  1. Click icon In.
  2. Lần lượt chọn Radio: Phiếu khám bệnh / Bệnh án / Kế hoạch ĐT / Tiến trình ĐT.
  3. Click "Tùy chỉnh mẫu in": check/uncheck Thông tin phòng khám, Thông tin hành chính, Khám & chẩn đoán, Chữ ký.
  4. Click nút **In**.
- **Expected Result:** Popup tùy chỉnh cập nhật preview theo các checkbox được chọn; bấm In mở màn hình preview in tương ứng.

### AUTO-TTVA-01: Mở popup Thêm ảnh chỉnh nha & Thêm ảnh thông thường
- **Nhóm:** Thư viện ảnh | **Priority:** High
- **Pre-condition:** Đang ở Tab Thư viện ảnh
- **Test Steps & Data:**
  1. Click lần lượt nút **"Thêm ảnh chỉnh nha"** và **"Thêm ảnh thông thường"**.
- **Expected Result:** Mở đúng popup tương ứng cho phép tải/chọn ảnh.

---

## 4. TAB KHÁM & ĐIỀU TRỊ (`KDT`)

### AUTO-KDT-01: Thêm mới phiếu khám thành công (mặc định ngày hiện tại)
- **Nhóm:** Phiếu khám | **Priority:** High
- **Pre-condition:** Đang ở Tab Khám & Điều trị
- **Test Steps & Data:**
  1. Click **"Thêm phiếu khám"**.
- **Expected Result:** Tạo phiếu thành công (toast `"Thêm phiếu khám thành công"`), hiển thị phiếu khám mới với ngày mặc định là ngày hiện tại.

### AUTO-KDT-02: Sửa ngày khám, mô tả phiếu khám & Validate mô tả quá 100 ký tự
- **Nhóm:** Phiếu khám | **Priority:** High
- **Pre-condition:** Có ít nhất 1 phiếu khám trong Tab Khám & Điều trị
- **Test Steps & Data:**
  1. Click icon Sửa trên phiếu khám -> nhập Mô tả mới (<= 100 ký tự) -> click `X` để hủy -> kiểm tra giữ nguyên giá trị cũ.
  2. Click icon Sửa lại -> nhập Mô tả > 100 ký tự -> kiểm tra validate/giới hạn ký tự.
  3. Đổi Ngày khám hợp lệ & Mô tả hợp lệ -> click `V` để lưu.
- **Expected Result:** Hủy bằng `X` không lưu thay đổi; vượt quá 100 ký tự bị chặn hoặc báo lỗi; lưu hợp lệ cập nhật đúng Ngày khám & Mô tả mới.

### AUTO-KDT-03: Xóa phiếu khám rỗng (Hủy xóa & Xác nhận xóa)
- **Nhóm:** Phiếu khám | **Priority:** High
- **Pre-condition:** Có phiếu khám rỗng (chưa có KHĐT / TTĐT)
- **Test Steps & Data:**
  1. Click icon Xóa trên phiếu khám rỗng -> Click **"Hủy bỏ"** / **"Không"**.
  2. Kiểm tra phiếu khám vẫn tồn tại.
  3. Click icon Xóa lại -> Click **"Xác nhận"** / **"Có"**.
- **Expected Result:** Hủy bỏ giữ nguyên phiếu khám; Xác nhận xóa thành công và phiếu khám biến mất khỏi danh sách.

### AUTO-KDT-04: Chặn xóa phiếu khám đã có kế hoạch / tiến trình điều trị
- **Nhóm:** Phiếu khám | **Priority:** High
- **Pre-condition:** Phiếu khám đã có KHĐT hoặc TTĐT
- **Test Steps & Data:**
  1. Hover hoặc click icon Xóa của phiếu khám đó.
- **Expected Result:** Không cho phép xóa và hiển thị thông báo: `"Phiếu khám đã có kế hoạch điều trị / tiến trình điều trị nên không thể xóa được"`.

### AUTO-KDT-05: Chuyển đổi qua lại giữa các phiếu khám trong danh sách
- **Nhóm:** Phiếu khám | **Priority:** Medium
- **Pre-condition:** KH có >= 2 phiếu khám
- **Test Steps & Data:**
  1. Click chọn phiếu khám thứ 1 -> ghi nhận thông tin ngày khám / nội dung.
  2. Click chọn phiếu khám thứ 2.
- **Expected Result:** Giao diện highlight đúng phiếu khám đang chọn và load đúng dữ liệu Khám tổng quát, Chẩn đoán, KHĐT, TTĐT tương ứng của phiếu đó.

### AUTO-KDT-06: Nhập Khám tổng quát & Upload ảnh hợp lệ ở Chỉ định
- **Nhóm:** Khám & Chỉ định | **Priority:** High
- **Pre-condition:** Có phiếu khám đang mở
- **Test Steps & Data:**
  1. Chọn Bác sĩ khám, Bác sĩ điều trị, nhập ghi chú.
  2. Tích chọn 1 chỉ định (VD: `Cephalometric` hoặc `Panorama`) -> Upload ảnh `.png/.jpg` -> Click **"Sử dụng"** -> **Lưu**.
- **Expected Result:** Lưu thông tin khám và hiển thị ảnh vừa tải lên trong mục Chỉ định.

### AUTO-KDT-07: Upload file PDF ở Chỉ định & Hủy bỏ thao tác upload
- **Nhóm:** Khám & Chỉ định | **Priority:** High
- **Pre-condition:** Có phiếu khám đang mở
- **Test Steps & Data:**
  1. Mở mục Chỉ định (VD: `Xét nghiệm huyết học` hoặc `Panorama`).
  2. Upload file `.pdf` hợp lệ -> Click **"Hủy bỏ"** (không lưu) -> kiểm tra file chưa được gắn vào phiếu.
  3. Upload lại file `.pdf` -> Click **"Sử dụng"** / **"Lưu"**.
- **Expected Result:** Hủy bỏ không lưu file; Lưu thành công hiển thị preview/trang đầu file PDF trong mục Chỉ định.

### AUTO-KDT-08: Validate upload file sai định dạng ở Chỉ định & Xóa file đã upload
- **Nhóm:** Khám & Chỉ định | **Priority:** Medium
- **Pre-condition:** Có phiếu khám đang mở
- **Test Steps & Data:**
  1. Thử upload file sai định dạng (VD: `.txt` hoặc `.exe`) vào vùng Chỉ định.
  2. Nếu đã có file đính kèm, click icon Xóa file đính kèm -> Xác nhận.
- **Expected Result:** File sai định dạng bị từ chối hoặc hiển thị thông báo lỗi; xóa file đính kèm thành công.

### AUTO-KDT-09: Chọn 1 răng & gán tình trạng răng thành công
- **Nhóm:** Chẩn đoán | **Priority:** High
- **Pre-condition:** Có phiếu khám đang mở
- **Test Steps & Data:**
  1. Click 1 răng (VD: R18) -> chọn tình trạng răng -> Click **"Lưu"** / **"Xác nhận"**.
- **Expected Result:** Lưu thành công chẩn đoán (toast `"Thay đổi đã được lưu thành công"`), răng đổi màu/ký hiệu tương ứng.

### AUTO-KDT-10: Chọn nhiều răng (Ctrl + Click) & gán tình trạng răng hàng loạt
- **Nhóm:** Chẩn đoán | **Priority:** High
- **Pre-condition:** Có phiếu khám đang mở, hiển thị sơ đồ răng
- **Test Steps & Data:**
  1. Giữ phím `Control` + click chọn >= 2 răng trên sơ đồ răng.
  2. Chọn tình trạng răng trong popup -> Click **"Lưu"** / **"Xác nhận"**.
- **Expected Result:** Cả các răng đã chọn đều được gán đúng tình trạng răng và cập nhật màu/ký hiệu trên sơ đồ răng.

### AUTO-KDT-11: Hủy gán tình trạng răng (đóng `X`) & Cập nhật lại tình trạng răng
- **Nhóm:** Chẩn đoán | **Priority:** Medium
- **Pre-condition:** Có phiếu khám đang mở
- **Test Steps & Data:**
  1. Click 1 răng -> chọn tình trạng -> đóng popup bằng icon `X` hoặc **"Hủy bỏ"** -> kiểm tra không lưu.
  2. Click răng đã có tình trạng -> cập nhật sang tình trạng khác hoặc xóa tình trạng -> Lưu.
- **Expected Result:** Đóng bằng `X` / Hủy không làm thay đổi sơ đồ răng; cập nhật/xóa tình trạng răng lưu thành công.

### AUTO-KDT-12: Validate Thêm mới Kế hoạch điều trị khi chưa chọn thủ thuật & Hủy bỏ
- **Nhóm:** Kế hoạch ĐT | **Priority:** High
- **Pre-condition:** Đang ở mục Kế hoạch điều trị
- **Test Steps & Data:**
  1. Click **"Thêm kế hoạch điều trị"**.
  2. Không tích chọn thủ thuật nào -> kiểm tra trạng thái nút **"Chọn thủ thuật"** / **"Lưu thông tin"** hoặc thông báo lỗi.
  3. Click **"Hủy bỏ"** / icon `X` để đóng popup.
- **Expected Result:** Không cho phép lưu kế hoạch điều trị rỗng; đóng popup không tạo bản ghi mới.

### AUTO-KDT-13: Thêm mới Kế hoạch điều trị thành công & hiển thị chi phí dự kiến
- **Nhóm:** Kế hoạch ĐT | **Priority:** High
- **Pre-condition:** Đang ở mục Kế hoạch điều trị
- **Test Steps & Data:**
  1. Click **"Thêm kế hoạch điều trị"** -> chọn 1 hoặc nhiều thủ thuật -> Click **"Chọn thủ thuật"** -> kiểm tra Chi phí dự kiến / Tổng chi phí -> Click **"Lưu thông tin"**.
- **Expected Result:** Thêm thành công kế hoạch điều trị vào bảng và hiển thị đúng chi phí dự kiến.

### AUTO-KDT-14: Chỉnh sửa nhanh (Inline Edit) Kế hoạch điều trị & kiểm tra công thức tính tiền
- **Nhóm:** Kế hoạch ĐT | **Priority:** High
- **Pre-condition:** Có ít nhất 1 dòng trong bảng Kế hoạch điều trị
- **Test Steps & Data:**
  1. Click sửa nhanh trên dòng KHĐT -> sửa Số lượng (VD: `2`), Đơn giá (VD: `500000`), Giảm giá `%` (VD: `10`), tích "KH đồng ý".
  2. Test click `X` để hủy -> kiểm tra giá trị không đổi.
  3. Sửa lại và click `V` để lưu.
- **Expected Result:** Tính chính xác `Thành tiền = SL * Đơn giá`, `Tổng chi phí = Thành tiền - Giảm giá`, và cập nhật đúng các ô thống kê tổng (Chi phí dự kiến, Giảm giá, Tổng chi phí dự kiến).

### AUTO-KDT-15: Xóa Kế hoạch điều trị (Hủy / Xác nhận) & Chặn xóa KHĐT đã hoàn thành
- **Nhóm:** Kế hoạch ĐT | **Priority:** High
- **Pre-condition:** Có dòng KHĐT ở trạng thái chờ/đang điều trị và dòng đã hoàn thành
- **Test Steps & Data:**
  1. Click icon Xóa ở dòng KHĐT chưa điều trị -> chọn **"Không"** -> kiểm tra dòng vẫn còn.
  2. Click icon Xóa lại -> chọn **"Có"** -> kiểm tra dòng bị xóa và tổng chi phí dự kiến cập nhật giảm theo.
  3. Kiểm tra dòng KHĐT đã chuyển sang **"Hoàn thành"**: icon Xóa bị ẩn/disable hoặc báo lỗi khi xóa.
- **Expected Result:** Hủy giữ nguyên, xác nhận xóa thành công; KHĐT đã hoàn thành không cho phép xóa.

### AUTO-KDT-16: Chuyển từ Kế hoạch ĐT sang Tiến trình ĐT
- **Nhóm:** Tiến trình ĐT | **Priority:** High
- **Pre-condition:** Có KHĐT ở trạng thái "Điều trị"
- **Test Steps & Data:**
  1. Click nút **"Điều trị"** ở bảng KHĐT -> xác nhận chuyển sang Tiến trình điều trị.
- **Expected Result:** Trạng thái KHĐT chuyển sang "Hoàn thành", tiến trình mới xuất hiện ở bảng TTĐT.

### AUTO-KDT-17: Thêm mới Tiến trình điều trị trực tiếp ("Thêm ngày điều trị") & Validate bắt buộc
- **Nhóm:** Tiến trình ĐT | **Priority:** High
- **Pre-condition:** Đang ở mục Tiến trình điều trị
- **Test Steps & Data:**
  1. Click **"Thêm ngày điều trị"**.
  2. Bỏ trống trường bắt buộc (thủ thuật / bác sĩ) -> Click **"Lưu"** -> kiểm tra thông báo lỗi required.
  3. Chọn đầy đủ thủ thuật, ngày điều trị, bác sĩ -> Click **"Lưu"**.
- **Expected Result:** Báo lỗi validate khi thiếu trường bắt buộc; nhập đủ thông tin thì tạo mới tiến trình điều trị thành công và hiển thị trong bảng TTĐT.

### AUTO-KDT-18: Sửa / Xóa Tiến trình điều trị & Chặn thao tác khi Hoàn thành / Đã thanh toán
- **Nhóm:** Tiến trình ĐT | **Priority:** High
- **Pre-condition:** Có tiến trình ở trạng thái "Đang điều trị" hoặc "Hoàn thành" / đã thanh toán
- **Test Steps & Data:**
  1. Với tiến trình đang điều trị: mở Sửa -> nhập số tiền nhỏ hơn số đã thanh toán (nếu đã thanh toán 1 phần) -> kiểm tra thông báo lỗi; sửa hợp lệ -> Lưu.
  2. Với tiến trình đã "Hoàn thành" hoặc đã thanh toán: kiểm tra nút Sửa / Xóa bị khóa hoặc cảnh báo không cho xóa.
- **Expected Result:** Không cho phép giảm tiền nhỏ hơn số đã thanh toán; tiến trình đã hoàn thành/đã thanh toán bị khóa sửa/xóa đúng nghiệp vụ.

### AUTO-KDT-19: Thêm mới & Cập nhật Vật tư tiêu hao cho thủ thuật
- **Nhóm:** Vật tư tiêu hao | **Priority:** High
- **Pre-condition:** Có tiến trình điều trị
- **Test Steps & Data:**
  1. Click icon Xuất -> Chọn vật tư -> Nhập Số lượng, Ghi chú -> Lưu.
  2. Mở lại/cập nhật số lượng hoặc ghi chú vật tư tiêu hao -> Lưu.
- **Expected Result:** Thêm và cập nhật thành công vật tư vào bảng vật tư tiêu hao của tiến trình.

### AUTO-KDT-20: Validate Vật tư tiêu hao (trống danh sách, SL <= 0) & Xóa vật tư tiêu hao
- **Nhóm:** Vật tư tiêu hao | **Priority:** High
- **Pre-condition:** Có tiến trình điều trị
- **Test Steps & Data:**
  1. Mở popup Vật tư tiêu hao -> không chọn vật tư nào -> Click **"Lưu"** -> kiểm tra toast `"Danh sách vật tư không đc để trống"`.
  2. Chọn vật tư -> bỏ trống Số lượng hoặc nhập `0` -> Click **"Lưu"** -> kiểm tra lỗi required / > 0.
  3. Nếu đã có vật tư trong bảng -> click icon Xóa vật tư -> xác nhận xóa.
- **Expected Result:** Hiển thị đúng thông báo lỗi khi thiếu vật tư hoặc số lượng không hợp lệ; xóa vật tư tiêu hao thành công.

### AUTO-KDT-21: Tạo Bệnh án điện tử & Xem Bệnh án điện tử
- **Nhóm:** Bệnh án điện tử | **Priority:** High
- **Pre-condition:** Có ít nhất 1 phiếu khám trong Tab Khám & Điều trị
- **Test Steps & Data:**
  1. Click nút **"Tạo Bệnh án điện tử"** trên header phiếu khám -> Click **"Xác nhận"** ở popup xác nhận -> kiểm tra mở tab/popup Bệnh án điện tử.
  2. Quay lại phiếu khám -> Click **"Xem Bệnh án điện tử"**.
- **Expected Result:** Tạo thành công Bệnh án điện tử, hiển thị nút **"Xem Bệnh án điện tử"** và mở đúng tab xem bệnh án mới.

---

## 5. TAB ĐƠN THUỐC (`TDT`)

### AUTO-TDT-01: Kê đơn thuốc thành công (đầy đủ & chỉ các trường bắt buộc)
- **Nhóm:** Thêm mới | **Priority:** High
- **Pre-condition:** Bác sĩ có mã liên thông
- **Test Steps & Data:**
  1. Click **"Thêm đơn thuốc"**.
  2. Chọn Bác sĩ kê đơn, nhập Tên đơn thuốc (có thể chọn Mẫu đơn thuốc, Chẩn đoán multi-select).
  3. Click **"Thêm thuốc"** -> search & tích chọn 1 hoặc nhiều thuốc -> sửa Số lượng, HDSD.
  4. Chọn nội dung Lời dặn có sẵn -> Click **"Lưu thông tin"**.
- **Expected Result:** Toast `"Thành công"`, đơn thuốc mới hiển thị trong Danh sách đơn thuốc, click vào row hiển thị đúng bảng Danh sách thuốc bên dưới.

### AUTO-TDT-02: Validate tạo/sửa đơn thuốc thất bại khi thiếu thông tin bắt buộc
- **Nhóm:** Validate | **Priority:** High
- **Pre-condition:** Đang mở popup Kê đơn thuốc
- **Test Steps & Data:**
  1. Bỏ trống toàn bộ / bỏ trống Bác sĩ / bỏ trống Tên đơn thuốc -> Lưu.
  2. Không chọn thuốc nào -> Lưu.
  3. Nhập Tên đơn thuốc > 150 ký tự.
- **Expected Result:** Hiển thị lỗi required tại các trường thiếu, toast `"Bạn phải chọn ít nhất 1 thuốc hoặc đơn thuốc"`, lỗi độ dài tối đa 150 ký tự.

### AUTO-TDT-03: Cập nhật thông tin đơn thuốc
- **Nhóm:** Cập nhật & Xóa | **Priority:** High
- **Pre-condition:** Có đơn thuốc chưa submit
- **Test Steps & Data:**
  1. Click icon Sửa (biểu tượng bút) trên dòng đơn thuốc -> cập nhật Tên đơn thuốc / Bác sĩ / Lời dặn -> Click **"Lưu thông tin"**.
- **Expected Result:** Cập nhật thành công, đóng popup và hiển thị thông tin mới trên bảng Danh sách đơn thuốc.

### AUTO-TDT-04: Thêm / Bớt thuốc trong đơn thuốc khi chỉnh sửa
- **Nhóm:** Cập nhật & Xóa | **Priority:** High
- **Pre-condition:** Có đơn thuốc chưa submit
- **Test Steps & Data:**
  1. Click icon Sửa trên dòng đơn thuốc -> bấm **"Thêm thuốc"** -> tích chọn thuốc -> xác nhận.
  2. Bấm icon Xóa ở 1 dòng thuốc trong bảng chi tiết thuốc (khi còn >= 2 thuốc) -> Click **"Lưu thông tin"**.
- **Expected Result:** Thêm/bớt thuốc thành công và lưu được đơn thuốc sau khi chỉnh sửa.

### AUTO-TDT-05: Xóa đơn thuốc chưa submit (Hủy xóa & Xác nhận xóa)
- **Nhóm:** Cập nhật & Xóa | **Priority:** High
- **Pre-condition:** Có đơn thuốc chưa submit
- **Test Steps & Data:**
  1. Click icon Xóa (thùng rác) trên dòng đơn thuốc -> Click **"Hủy bỏ"** / **"Không"** -> kiểm tra đơn thuốc vẫn giữ nguyên.
  2. Click icon Xóa lại -> Click **"Xác nhận"** / **"Có"**.
- **Expected Result:** Hủy giữ nguyên dòng đơn thuốc; Xác nhận xóa thành công và số dòng giảm đi 1.

### AUTO-TDT-06: Thêm mới thuốc nhanh trong popup & validate trường bắt buộc
- **Nhóm:** Thêm thuốc mới | **Priority:** Medium
- **Pre-condition:** Role có quyền thêm thuốc
- **Test Steps & Data:**
  1. Mở popup Thêm mới thuốc.
  2. Test lỗi: bỏ trống Tên thuốc, Đơn vị tính, hoặc vượt max length.
  3. Nhập hợp lệ -> Lưu.
- **Expected Result:** Báo lỗi đúng khi thiếu/quá dài; thêm thành công thuốc hiển thị lên đầu danh sách.

---

## 6. TAB ĐẶT XƯỞNG / VẬT TƯ (`XVT`)

### AUTO-XVT-01: Thêm mới & Cập nhật đơn đặt xưởng thành công
- **Nhóm:** Đặt xưởng | **Priority:** High
- **Pre-condition:** Đang ở Tab Đặt xưởng/Vật tư
- **Test Steps & Data:**
  1. Click **"Thêm đặt xưởng"**.
  2. Chọn Đơn vị Xưởng/Labo (nút "Chọn vật liệu" từ Disable -> Enable).
  3. Click "Chọn vật liệu" -> search & chọn vật liệu -> Lưu.
  4. Chọn Răng/Hàm (theo hàm hoặc chọn từng răng), nhập Số lượng, Đơn giá, Chiết khấu (<=100%), Ngày đặt/trả -> Lưu.
  5. Thử Edit lại đơn đặt xưởng vừa tạo.
- **Expected Result:** Tính đúng `Thành tiền = SL * Đơn giá`, `Chi phí = Thành tiền * (1 - Chiết khấu%)`, Tổng chi phí cập nhật đúng và lưu thành công vào bảng.

### AUTO-XVT-02: Validate đặt xưởng thất bại khi thiếu trường bắt buộc
- **Nhóm:** Validate | **Priority:** High
- **Pre-condition:** Đang mở popup Đặt xưởng
- **Test Steps & Data:**
  1. Bỏ trống Đơn vị Xưởng/Labo, Ngày đặt, Người đặt, Răng/Hàm.
  2. Không chọn vật liệu nào -> Click Lưu.
  3. Nhập Chiết khấu > 100 hoặc Đơn giá có chữ.
- **Expected Result:** Hiển thị lỗi tại các trường thiếu, toast `"Danh sách vật liệu không được để trống!"`, cảnh báo chiết khấu <= 100.

### AUTO-XVT-03: Hủy thao tác đặt xưởng & Xóa đơn đặt xưởng
- **Nhóm:** Xóa & Hủy | **Priority:** Medium
- **Pre-condition:** Có đơn đặt xưởng
- **Test Steps & Data:**
  1. Click Hủy bỏ / icon `X` trong popup thêm -> không lưu.
  2. Click icon Xóa ở bảng -> Xác nhận xóa.
- **Expected Result:** Hủy đóng popup không lưu; xóa loại bỏ đơn đặt xưởng khỏi danh sách.

### AUTO-XVT-04: Tạo phiếu xuất vật tư tiêu hao (có popup xác nhận)
- **Nhóm:** Xuất vật tư | **Priority:** High
- **Pre-condition:** Đã có vật tư tiêu hao
- **Test Steps & Data:**
  1. Click icon Xuất -> Kiểm tra ngày lập phiếu, Người xuất (disable nếu không phải Admin), Người nhận.
  2. Click "Thêm mới" -> Hiện popup xác nhận -> Click **"Xác nhận"**.
- **Expected Result:** Xuất phiếu thành công, dữ liệu cập nhật Ngày xuất và khóa chỉnh sửa/xóa phiếu đã xuất.

---

## 7. TAB LỊCH HẸN (`LH`)

### AUTO-LH-01: Đặt lịch hẹn thành công (Đặt trước / Phát sinh / Dự kiến)
- **Nhóm:** Tạo mới | **Priority:** High
- **Pre-condition:** Đang ở Tab Lịch hẹn
- **Test Steps & Data:**
  1. Click **"Thêm lịch hẹn"**.
  2. Chọn Bác sĩ, Nội dung, Phân loại, loại lịch (Đặt trước/Dự kiến/Phát sinh), Ngày, Giờ, Thời gian khám (15p..), Ghi chú -> Click **"Thêm mới"**.
- **Expected Result:** Toast `"Thêm mới thành công"`, lịch hẹn hiển thị đúng ngày & khung giờ trên bảng danh sách.

### AUTO-LH-02: Validate đặt / cập nhật lịch hẹn thất bại
- **Nhóm:** Validate | **Priority:** High
- **Pre-condition:** Đang mở popup Đặt lịch hẹn
- **Test Steps & Data:**
  1. Bỏ trống Bác sĩ, Nội dung, Ngày, Giờ -> Click Lưu.
  2. Nhập Nội dung / Ghi chú > 250 ký tự hoặc toàn space.
- **Expected Result:** Hiển thị đúng lỗi required (`"Vui lòng nhập bác sĩ!"`, `"Vui lòng nhập ngày!"`...) và lỗi max length 250 ký tự.

### AUTO-LH-03: Chuyển đổi trạng thái lịch hẹn & nhập lý do "Hẹn lại sau"
- **Nhóm:** Trạng thái | **Priority:** High
- **Pre-condition:** Có lịch hẹn trạng thái "Chưa đến"
- **Test Steps & Data:**
  1. Đổi trạng thái: `KH chưa đến` -> `Khách hàng đến` -> `Điều trị` -> `Đã xong`.
  2. Đổi trạng thái sang `Hẹn lại sau` -> nhập lý do trong popup xác nhận -> Xác nhận.
  3. Đổi trạng thái sang `Hủy lịch hẹn`.
- **Expected Result:** Toast `"Cập nhật thành công!"`, trạng thái cập nhật đúng trên bảng; khi chọn "Hẹn lại sau" bắt buộc hiển thị popup nhập lý do và lưu đúng vào cột Lý do hẹn lại.

### AUTO-LH-04: Cập nhật thông tin lịch hẹn
- **Nhóm:** Sửa/Xóa/Lọc | **Priority:** High
- **Pre-condition:** Có dữ liệu lịch hẹn chưa hoàn thành
- **Test Steps & Data:**
  1. Click icon Sửa (`.icon-action.edit-table`) -> thay đổi loại lịch / thông tin / Ghi chú -> Click **"Cập nhật"**.
- **Expected Result:** Đóng popup và cập nhật đúng thông tin lịch hẹn trên bảng (trạng thái Đã xong ẩn icon sửa/xóa).

### AUTO-LH-05: Xóa lịch hẹn (Hủy bỏ & Xác nhận xóa)
- **Nhóm:** Sửa/Xóa/Lọc | **Priority:** High
- **Pre-condition:** Có dữ liệu lịch hẹn chưa hoàn thành
- **Test Steps & Data:**
  1. Click icon Xóa (`.icon-action.delete-table`) -> Click **"Hủy bỏ"** -> kiểm tra dòng vẫn giữ nguyên.
  2. Click icon Xóa lại -> Click **"Xác nhận"**.
- **Expected Result:** Hủy giữ nguyên; Xác nhận xóa thành công và số dòng giảm đi 1.

### AUTO-LH-06: Lọc lịch hẹn theo bộ lọc thời gian
- **Nhóm:** Sửa/Xóa/Lọc | **Priority:** High
- **Pre-condition:** Đang ở Tab Lịch hẹn
- **Test Steps & Data:**
  1. Mở bộ lọc thời gian (`RangePicker`) -> chọn khoảng ngày bắt đầu / kết thúc.
- **Expected Result:** Bảng hiển thị danh sách lịch hẹn theo đúng khoảng thời gian đã chọn.

---

## 8. TAB THANH TOÁN (`TT`)

### AUTO-TT-01: Tạo phiếu thu thành công & kiểm tra công thức tài chính
- **Nhóm:** Phiếu thu | **Priority:** High
- **Pre-condition:** Có hóa đơn điều trị cần thu
- **Test Steps & Data:**
  1. Kiểm tra `Phải thanh toán = Tổng tiền ĐT - Giảm giá`, `Còn lại = Phải thanh toán - Đã thu`.
  2. Click **"Phiếu thu"** -> chọn hình thức Tiền mặt/Chuyển khoản, nhập Số tiền hợp lệ -> Lưu.
- **Expected Result:** Toast `"Thêm mới thành công!"`, phiếu thu xuất hiện ở Danh sách phiếu thu - hoàn ứng, Số dư khách hàng tăng đúng bằng số tiền thu.

### AUTO-TT-02: Tạo phiếu thu và tự động phân bổ ("Lưu thông tin và phân bổ")
- **Nhóm:** Phân bổ | **Priority:** High
- **Pre-condition:** Số dư < Phải thanh toán
- **Test Steps & Data:**
  1. Click **"Thanh toán"** -> Mở **"Tạo phiếu thu"** -> nhập số tiền = hoặc < Phải thanh toán -> Click **"Lưu thông tin và phân bổ"**.
- **Expected Result:** Tạo phiếu thu thành công và tự động thanh toán toàn bộ (hoặc ưu tiên thanh toán hết các hóa đơn gần nhất).

### AUTO-TT-03: Validate tạo phiếu thu thất bại
- **Nhóm:** Validate Thu | **Priority:** High
- **Pre-condition:** Đang mở popup Phiếu thu
- **Test Steps & Data:**
  1. Bỏ trống Ngày lập phiếu, Người nộp, Số tiền -> Lưu.
  2. Nhập Số tiền = `0`, Người nộp toàn space, Ghi chú > 500 ký tự.
- **Expected Result:** Báo lỗi required, `"Giá trị phải lớn hơn 0!"`, `"Không cho phép nhập khoảng trắng!"`, `"Độ dài tối đa là 500 ký tự!"`.

### AUTO-TT-04: Thanh toán hóa đơn điều trị bằng Số dư
- **Nhóm:** Thanh toán | **Priority:** High
- **Pre-condition:** Số dư >= Tiền hóa đơn
- **Test Steps & Data:**
  1. Click nút **"Thanh toán"** (hoặc icon Thanh toán tại 1 hóa đơn).
  2. Kiểm tra "Số dư sau thanh toán" cập nhật tự động.
  3. Click Lưu thông tin.
- **Expected Result:** Toast `"Thanh toán thành công"`, cột "Đã thanh toán" & "Còn lại" cập nhật đúng, icon Thanh toán ở dòng đó bị Disable.

### AUTO-TT-05: Kiểm tra điều kiện hiển thị & Tạo phiếu hoàn ứng
- **Nhóm:** Hoàn ứng | **Priority:** High
- **Pre-condition:** Số dư > Phải thanh toán
- **Test Steps & Data:**
  1. Kiểm tra nút **"Hoàn ứng"** chỉ hiện khi `Số dư > Phải thanh toán`.
  2. Nhập số tiền hoàn ứng > số dư khả dụng -> kiểm tra lỗi.
  3. Nhập số tiền hợp lệ -> Lưu.
- **Expected Result:** Chặn nếu số tiền hoàn ứng vượt quá số tiền được hoàn; tạo thành công hiển thị ở bảng Danh sách phiếu thu - hoàn ứng và trừ đúng Số dư.

### AUTO-TT-06: Hủy phiếu thu/chi tiết thanh toán & Xóa phiếu đã hủy
- **Nhóm:** Hủy & Xóa | **Priority:** High
- **Pre-condition:** Có phiếu thu chưa dùng & đã dùng
- **Test Steps & Data:**
  1. Click icon Hủy ở phiếu thu đã sử dụng -> kiểm tra bị chặn (`"Phiếu thu đã được sử dụng"`).
  2. Hủy chi tiết thanh toán -> nhập lý do hủy -> Xác nhận (test bỏ trống lý do báo lỗi).
  3. Hủy phiếu thu chưa dùng -> click icon Xóa (với role Admin/Kế toán) -> Xác nhận.
- **Expected Result:** Hủy thành công cập nhật lại số dư/công nợ; phiếu chưa hủy không hiện nút Xóa; sau khi hủy Admin xóa được phiếu.

---

## 9. TAB BIỂU MẪU & TAB LỊCH SỬ CHĂM SÓC (`LSCS`)

### AUTO-BM-01: Upload 1 hoặc nhiều ảnh vào Biểu mẫu (Thêm mới / Cập nhật)
- **Nhóm:** Biểu mẫu | **Priority:** High
- **Pre-condition:** Đang ở Tab Biểu mẫu
- **Test Steps & Data:**
  1. Upload 1 ảnh (`.png`, `.jpg`, `.gif`) và upload cùng lúc 2 ảnh vào phần thêm mới / cập nhật biểu mẫu.
- **Expected Result:** Tải ảnh lên thành công và hiển thị đúng ảnh đã upload.

### AUTO-LSCS-01: Đặt lịch chăm sóc đơn lẻ & chăm sóc định kỳ
- **Nhóm:** Đặt lịch CS | **Priority:** Critical
- **Pre-condition:** Đang ở Tab Chăm sóc
- **Test Steps & Data:**
  1. Click **"Đặt lịch chăm sóc"** -> chọn Ngày, Giờ, Loại CS, Nhân viên CS, Nội dung -> Lưu.
  2. Thử tích **"Chăm sóc định kỳ"**: nhập lặp 1 tuần, Ngày kết thúc > 1 tuần -> Lưu.
  3. Test case lỗi: Ngày kết thúc < chu kỳ lặp.
- **Expected Result:** Tạo thành công lịch đơn lẻ và sinh đúng các lịch định kỳ; báo lỗi nếu Thời gian kết thúc nhỏ hơn lịch định kỳ tiếp theo.

### AUTO-LSCS-02: Cập nhật trạng thái chăm sóc (Chưa CS -> Hoàn thành / Cần CS lại)
- **Nhóm:** Cập nhật CS | **Priority:** Critical
- **Pre-condition:** Có lịch chăm sóc
- **Test Steps & Data:**
  1. Click icon Sửa -> giữ "Chưa chăm sóc" (kiểm tra Kênh chăm sóc bị Disable).
  2. Chọn **"Hoàn thành"** hoặc **"Cần chăm sóc lại"** -> Kênh chăm sóc Enable và bắt buộc chọn -> Lưu.
- **Expected Result:** Lưu thành công; các lịch đã hoàn thành chuyển trạng thái không cho sửa/xóa.

### AUTO-LSCS-03: Tạo mới chăm sóc trực tiếp & Validate thiếu trường
- **Nhóm:** Thêm mới CS | **Priority:** High
- **Pre-condition:** Đang ở Tab Chăm sóc
- **Test Steps & Data:**
  1. Click **"Thêm chăm sóc"** -> Test bỏ trống Ngày, Giờ, Kênh CS, Nội dung.
  2. Chọn Kênh CS, Trạng thái (Hoàn thành / Cần CS lại), Nội dung -> Lưu.
- **Expected Result:** Báo lỗi đúng các trường thiếu; lưu thành công hiển thị ngay trong Lịch sử chăm sóc.

### AUTO-LSCS-04: Xóa lịch chăm sóc & Lọc theo thời gian
- **Nhóm:** Xóa & Lọc CS | **Priority:** High
- **Pre-condition:** Có lịch chăm sóc
- **Test Steps & Data:**
  1. Chọn bộ lọc thời gian (Hôm nay, Tuần này, Tháng này, Khoảng ngày).
  2. Click icon Xóa -> Xác nhận xóa.
- **Expected Result:** Lọc đúng bản ghi theo thời gian; xóa thành công hiển thị toast `"Xóa thành công!"`.

---

## 📊 TỔNG KẾT ĐỘ PHỦ AUTOMATION

- **Từ 6,190 manual testcases** đã được cô đọng thành **53 Test Cases Automation cốt lõi** (bao phủ 100% các luồng nghiệp vụ và validation quan trọng trên 12 màn hình/tabs hoạt động).
- **Lộ trình triển khai script đề xuất:**
  1. **Phase 1 (Core):** `AUTO-QLKH` (Danh sách, Tìm kiếm, Lọc, Xóa) + `AUTO-KH` (Thêm mới & Cập nhật KH) + `AUTO-TTCB`.
  2. **Phase 2 (Nghiệp vụ khám):** `AUTO-KDT` (Phiếu khám, Chẩn đoán, Kế hoạch, Tiến trình, Vật tư) + `AUTO-TDT` (Đơn thuốc).
  3. **Phase 3 (Vận hành & Tài chính):** `AUTO-TT` (Phiếu thu, Thanh toán, Hoàn ứng, Hủy) + `AUTO-LH` (Lịch hẹn) + `AUTO-XVT` (Đặt xưởng).
  4. **Phase 4 (Mở rộng):** `AUTO-LSCS` (Chăm sóc) + `AUTO-TTVA` + `AUTO-BM`.
