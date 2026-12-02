# Kiểm thử đăng nhập và nhân sự DF Chuỗi

Nguồn nghiệp vụ là `dcm-docs/dcm-organization/testcase-df-chuoi-v1.1.md`, nhóm LOG và NV, đối chiếu môi trường do người dùng cung cấp. Các hậu tố `.a`, `.b` chỉ phần kịch bản đã tự động hóa trong một yêu cầu lớn.

## Chạy test

Sao chép `chain.env.example` ở thư mục gốc thành `.env.chain`, điền mật khẩu và cấu hình tên cơ sở theo dữ liệu môi trường. File `.env.chain` đã được Git bỏ qua. Có thể truyền các biến tương ứng từ môi trường chạy.

```powershell
npm.cmd run test:chain
npm.cmd run test:chain:login
npm.cmd run test:chain:staff
npm.cmd run test:chain -- --headed
npx.cmd playwright show-report playwright-report/chain
```

Chạy Chromium với một worker để các thao tác cơ sở và nhân sự có thứ tự. Mỗi ca Khách hàng, Lịch hẹn và Nhân sự mở browser context riêng với trạng thái đăng nhập được nạp lại theo tài khoản. Worker đăng nhập một lần cho mỗi tài khoản và giữ trạng thái trong bộ nhớ. Các ca Login tự đăng nhập qua giao diện. Bộ test chuỗi sử dụng cấu hình riêng `playwright.chain.config.ts`. Báo cáo đặt tại `playwright-report/chain`, ảnh lỗi tại `test-results/chain`. Trace và video tắt để tránh lưu thông tin đăng nhập và token trong bản ghi mạng.

## Phạm vi tự động hóa

| Nhóm | Kiểm tra |
| --- | --- |
| LOG-01 | Bốn tài khoản đăng nhập, lựa chọn cơ sở khớp phân công, giữ cơ sở sau tải lại |
| LOG-02 | Chuyển từng cơ sở được cấp, kiểm response ngữ cảnh và tenant, tải lại giữ lựa chọn |
| LOG-06 | Admin cơ sở bị từ chối yêu cầu quyền CHAIN, không thấy Tổng hoặc Cơ sở 03 trong bộ chọn |
| NV-01 | Admin chuỗi chuyển A/B và request danh sách mang đúng cơ sở, Admin cơ sở tìm bác sĩ được phân công |
| NV-02 | Trường bắt buộc, email không hợp lệ, hủy form, tạo nhân viên có hai phân công, giới hạn cơ sở trong form |
| NV-03 | Tắt/bật tùy chọn tài khoản, xác nhận mật khẩu, tạo nhân viên không tài khoản và tìm lại với vai trò khác nhau ở A/B |

Luồng tạo nhân sự dùng tên `AUTO NV AB <mã ngẫu nhiên>` và email thuộc `example.com`. Mỗi lần chạy tạo một nhân viên giả lập mới, chưa xóa sau chạy để người kiểm thử có thể tra cứu. Tên và email được đính kèm trong report ngay sau khi API tạo thành công. Các ca không sửa phân công hoặc mật khẩu của bốn tài khoản dùng chung.

## Điều kiện dữ liệu và phần chưa phủ

Đợt bổ sung khách hàng và lịch hẹn có 8 ca smoke trong `tests/chain/customer.spec.ts` và `tests/chain/appointment.spec.ts` (mỗi file 4 ca), chạy bằng Admin chuỗi và Admin cơ sở. Các ca kiểm tra mở màn hình tại A/B, giữ cơ sở sau tải lại và mở form tạo mới. Chạy riêng bằng `npm.cmd run test:chain:customer-appointment`. Các ca này chưa xác nhận lưu khách/lịch, tiếp nhận liên cơ sở, sửa/hủy lịch, trùng CCCD hoặc xung đột đồng thời. Mã KH-01/LH-01 ở tên ca chỉ liên hệ nhóm nghiệp vụ, chưa đại diện toàn bộ yêu cầu nguồn.

Môi trường khảo sát có Admin cơ sở được phân công Cơ sở 01 và 02. Hai tài khoản bác sĩ có quyền/ngữ cảnh theo dữ liệu trả về của hệ thống. Tên vai trò người dùng cung cấp được dùng làm tên nhóm test, còn bài kiểm thử lựa chọn cơ sở đối chiếu API phân công.

Giao diện hiện gửi `X-Work-Mode` và `X-Clinic-Id` khi đổi cơ sở. Test kiểm tra cơ chế này. Endpoint PUT chuyển context trong tài liệu thiết kế chưa được dùng bởi giao diện khảo sát.

Các phần còn cần fixture chuyên biệt gồm nhân viên chỉ có một cơ sở và đăng nhập lại LOG-01, thay đổi quyền theo từng cơ sở LOG-02, cảnh báo form dở LOG-04, thu hồi phân công LOG-05, bật/tắt credential trên cùng nhân viên NV-03, lịch nghỉ liên cơ sở NV-04, trùng login và tenant khác NV-05. Luồng chứng từ LOG-03 nằm ngoài đợt login và nhân sự này. Những mục trên chưa được tính là đã phủ đầy đủ bởi các ca có cùng mã gốc.
