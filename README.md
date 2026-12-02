# DentalFlow - Playwright Test Automation Framework

Dự án kiểm thử tự động (Automation Testing) cho hệ thống **DentalFlow** sử dụng **Playwright** + **TypeScript** theo mô hình thiết kế **Page Object Model (POM)**.

---

## 📑 TÀI LIỆU QUẢN LÝ TEST CASES (Dành cho Tester Manual)

Hệ thống tài liệu kịch bản kiểm thử viết bằng Tiếng Việt được lưu tại thư mục [`docs/test-cases/`](docs/test-cases/README.md):
- 📘 [Tài liệu Test Cases Đăng nhập (Login)](docs/test-cases/login-testcases.md): Toàn bộ ca kiểm thử từ LILO-001 đến LILO-144.
- 📗 [Tài liệu Test Cases Khách hàng (Customer)](docs/test-cases/customer-testcases.md): Kịch bản thêm mới hồ sơ bệnh nhân, validate trường dữ liệu (TC01 - TC06).

---

## 📖 BẢNG TỔNG HỢP CÂU LỆNH (CHEATSHEET)

### 1. CÁC CÂU LỆNH CHẠY PLAYWRIGHT

#### 🔹 1.1. Chạy cơ bản
| Mục đích | Câu lệnh |
| :--- | :--- |
| **Chạy toàn bộ test** (chạy ngầm - headless) | `npx playwright test` *(hoặc `npm test`)* |
| **Chạy có mở trình duyệt** (headed mode) | `npx playwright test --headed` *(hoặc `npm run test:headed`)* |
| **Mở giao diện UI tương tác** *(khuyên dùng khi viết test)* | `npx playwright test --ui` *(hoặc `npm run test:ui`)* |
| **Xem báo cáo HTML** sau khi test xong | `npx playwright show-report` *(hoặc `npx playwright show-report --port 9324` nếu cổng 9323 bị bận)* |
| **Quay thao tác (Codegen)** đã nạp sẵn đăng nhập | `npx playwright codegen --load-storage=playwright/.auth/user.json https://dentalflow20-test.ntq.solutions/patient-records-management` |

#### 🔹 1.2. Chạy theo trình duyệt chỉ định
```bash
# Chỉ chạy trên Chromium (Chrome)
npx playwright test --project=chromium

# Chỉ chạy trên Firefox
npx playwright test --project=firefox

# Chỉ chạy trên WebKit (Safari)
npx playwright test --project=webkit

# Làm mới session đăng nhập (lưu lại playwright/.auth/user.json)
npx playwright test --project=setup
```

#### 🔹 1.3. Câu lệnh chạy theo từng màn hình (Screens)

> **Lưu ý:** Thêm `--headed` để xem trình duyệt chạy trực tiếp, hoặc thay `--headed` bằng `--ui` để bật giao diện step-by-step. Riêng màn hình Đăng nhập dùng `--project=login-chromium`.

| Màn hình / Module | File Test | Câu lệnh chạy (Chromium - có mở trình duyệt) |
| :--- | :--- | :--- |
| **Setup Session** *(lấy lại cookie/token đăng nhập)* | `tests/auth.setup.ts` | `npx playwright test --project=setup` |
| **00. Đăng nhập (`LILO`)** | `tests/login.spec.ts` | `npx playwright test tests/login.spec.ts --project=login-chromium --headed` |
| **Toàn bộ Module Quản lý khách hàng** *(11 màn hình)* | `tests/customer-management/` | `npx playwright test tests/customer-management --project=chromium --headed` |
| **01. Danh sách khách hàng (`QLKH`)** | `01-customer-list.spec.ts` | `npx playwright test tests/customer-management/01-customer-list.spec.ts --project=chromium --headed` |
| **02. Pop-up Thêm mới & Cập nhật KH (`KH`)** | `02-customer-modal.spec.ts` | `npx playwright test tests/customer-management/02-customer-modal.spec.ts --project=chromium --headed` |
| **03. Tab Thông tin cơ bản (`TTCB`)** | `03-basic-info.spec.ts` | `npx playwright test tests/customer-management/03-basic-info.spec.ts --project=chromium --headed` |
| **04. Tab Khám & Điều trị (`KDT`)** | `04-examination-treatment.spec.ts` | `npx playwright test tests/customer-management/04-examination-treatment.spec.ts --project=chromium --headed` |
| **05. Tab Đơn thuốc (`TDT`)** | `05-prescription.spec.ts` | `npx playwright test tests/customer-management/05-prescription.spec.ts --project=chromium --headed` |
| **06. Tab Thư viện ảnh (`TTVA`)** | `06-image-gallery.spec.ts` | `npx playwright test tests/customer-management/06-image-gallery.spec.ts --project=chromium --headed` |
| **07. Tab Xưởng / Vật tư (`XVT`)** | `07-lab-materials.spec.ts` | `npx playwright test tests/customer-management/07-lab-materials.spec.ts --project=chromium --headed` |
| **08. Tab Lịch hẹn (`LH`)** | `08-appointment.spec.ts` | `npx playwright test tests/customer-management/08-appointment.spec.ts --project=chromium --headed` |
| **09. Tab Thanh toán (`TT`)** | `09-payment.spec.ts` | `npx playwright test tests/customer-management/09-payment.spec.ts --project=chromium --headed` |
| **10. Tab Biểu mẫu (`BM`)** | `10-forms.spec.ts` | `npx playwright test tests/customer-management/10-forms.spec.ts --project=chromium --headed` |
| **11. Tab Chăm sóc (`LSCS`)** | `11-care-history.spec.ts` | `npx playwright test tests/customer-management/11-care-history.spec.ts --project=chromium --headed` |

#### 🔹 1.4. Chạy một hoặc một nhóm Test Case cụ thể (bằng cờ `-g`)
```bash
# Chạy duy nhất 1 case bất kỳ theo mã TC (ví dụ AUTO-KDT-14 hoặc AUTO-TDT-03)
npx playwright test tests/customer-management/04-examination-treatment.spec.ts -g "AUTO-KDT-14" --project=chromium --headed
npx playwright test tests/customer-management/05-prescription.spec.ts -g "AUTO-TDT-03" --project=chromium --headed

# Chạy duy nhất ca test LILO-105 ở màn hình Login
npx playwright test tests/login.spec.ts -g "LILO-105" --project=login-chromium --headed

# Chạy một nhóm các test case (dùng dấu gạch đứng | để nối)
npx playwright test tests/login.spec.ts -g "LILO-016|LILO-032|LILO-100|LILO-105" --project=login-chromium --headed
```

#### 🔹 1.5. Chế độ Debug & Codegen
```bash
# Bật Playwright UI Mode cho 1 màn hình cụ thể để quan sát từng bước
npx playwright test tests/customer-management/04-examination-treatment.spec.ts --project=chromium --ui

# Bật Playwright Inspector (dừng lại từng bước, cho phép step over / inspect locator)
npx playwright test tests/login.spec.ts -g "LILO-105" --project=login-chromium --debug

# Mở Codegen lấy selector thật cho màn hình Quản lý khách hàng
npx playwright codegen --load-storage=playwright/.auth/user.json https://dentalflow20-test.ntq.solutions/patient-records-management
```

---

### 2. CÁC CÂU LỆNH GIT (PULL & PUSH)

#### 🔹 2.1. Kiểm tra trạng thái làm việc
```bash
# Xem danh sách các file đã sửa đổi, thêm mới hoặc chưa commit
git status
```

#### 🔹 2.2. Lấy code mới nhất về máy (Git Pull)
```bash
# Kéo code mới nhất từ nhánh trên server (ví dụ: main hoặc master)
git pull origin main

# Lệnh rút gọn (nếu nhánh hiện tại đã liên kết với remote upstream)
git pull
```

#### 🔹 2.3. Đẩy code lên Git (Git Push) - Quy trình 3 bước chuẩn
```bash
# Bước 1: Thêm toàn bộ các file đã thay đổi vào Staging Area
git add .

# (Tùy chọn: Nếu chỉ muốn thêm từng file cụ thể)
# git add src/pages/login.page.ts tests/login.spec.ts

# Bước 2: Tạo commit lưu lại lịch sử kèm thông điệp rõ ràng
git commit -m "feat: hoàn thiện kịch bản test tự động màn hình login DentalFlow"

# Bước 3: Đẩy commit lên nhánh trên server
git push origin main

# (Nếu là lần đầu tiên push một nhánh mới tạo lên remote)
# git push -u origin <ten-nhanh>
```

#### 🔹 2.4. Các lệnh Git tiện ích khác
```bash
# Tạo nhánh mới và chuyển sang nhánh đó
git checkout -b feature/login-tests

# Chuyển đổi qua lại giữa các nhánh
git checkout main

# Xem danh sách các commit gần nhất (ngắn gọn trên 1 dòng)
git log --oneline -5

# Hủy bỏ toàn bộ thay đổi chưa commit (quay về trạng thái ban đầu)
git restore .
```

---

### 3. THAY ĐỔI LINK WEB (MÔI TRƯỜNG TEST) & TÀI KHOẢN

#### 🔹 3.1. Chỉnh sửa trong file `.env` *(khuyên dùng)*
Mở file `.env` ở thư mục gốc của dự án (nếu chưa có thì copy từ `.env.example`) và sửa `BASE_URL` sang link mới (không có dấu `/` ở cuối):

```env
BASE_URL=https://link-moi-cua-ban.com

# Nếu môi trường mới dùng tài khoản khác thì cập nhật thêm 3 dòng dưới:
CLINIC_CODE=h123
ADMIN_USERNAME=ha123
ADMIN_PASSWORD=<mật_khẩu>
```

> File `playwright.config.ts` tự động đọc `.env` vào `process.env`, còn `src/constants/routes.constant.ts` chỉ lưu đường dẫn tương đối (`/auth/login`, `/patient-records-management`...) nên toàn bộ test sẽ tự chạy theo link mới.

#### 🔹 3.2. Nơi cấu hình giá trị mặc định (nếu không dùng `.env`)
Nếu muốn đổi URL dự phòng khi máy chưa tạo file `.env`, sửa fallback ở 2 file sau:
- `playwright.config.ts` (`baseURL`)
- `src/constants/env.constant.ts` (`ENV.BASE_URL`)

#### 🔹 3.3. Làm mới session sau khi đổi link web
Session đăng nhập hiện tại được `tests/auth.setup.ts` lưu theo domain cũ trong `playwright/.auth/user.json`. Sau khi sửa `BASE_URL`, chạy lại lệnh dưới đây để cập nhật cookie/token cho môi trường mới trước khi chạy test hoặc quay `codegen`:

```bash
# Đăng nhập lại theo BASE_URL mới và lưu session vào playwright/.auth/user.json
npx playwright test --project=setup
```

*(Nếu dùng `npx playwright codegen --load-storage=playwright/.auth/user.json <URL>`, nhớ thay `<URL>` sang domain mới tương ứng.)*

---

## 📁 CẤU TRÚC THƯ MỤC DỰ ÁN

```
testauto-df/
├── .github/
│   └── workflows/playwright.yml    # Luồng CI/CD GitHub Actions chạy test tự động
├── docs/                           # Bộ tài liệu đặc tả testcase Automation
│   ├── login-automation-testcases.md
│   └── qlkh-automation-testcases.md
├── src/
│   ├── components/                 # Các Component dùng chung (Sidebar, Header...)
│   ├── constants/                  # Hằng số hệ thống (URL routes, Test data, Env)
│   ├── data/                       # Models và Mock data phục vụ nhập liệu
│   ├── fixtures/                   # Custom Fixtures tự động inject Page Objects
│   ├── pages/                      # Page Object Model (BasePage, LoginPage, CustomerPage, CustomerDetailPage...)
│   └── utils/                      # Hàm tiện ích (Data generator, Date formatter...)
├── tests/
│   ├── auth.setup.ts               # Setup lưu session đăng nhập tái sử dụng
│   ├── login.spec.ts               # Bộ kịch bản kiểm thử màn hình Đăng nhập
│   └── customer-management/        # Bộ kịch bản 11 màn hình/tab Quản lý khách hàng (01..11)
├── .env.example                    # File mẫu biến môi trường
├── playwright.config.ts            # Cấu hình trung tâm Playwright
├── tsconfig.json                   # Cấu hình TypeScript
└── README.md                       # Tài liệu hướng dẫn & cheatsheet câu lệnh
```

