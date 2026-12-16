# Agile Scrum Project Management System (WordPress Plugin)

Hệ thống quản lý dự án theo mô hình **Agile / Scrum** được xây dựng dưới dạng **WordPress Plugin** (hỗ trợ cả giao diện WP Admin và Frontend Shortcode `[agile_scrum_pms]`).

## Tính năng chính

1. **Tạo và quản lý dự án (Project Management)**:
   - Tạo, chỉnh sửa, xóa dự án với mã định danh (`ECOM`, `MOB`, ...).
   - Theo dõi tiến độ tổng thể của từng dự án.
2. **Product Backlog**:
   - Quản lý danh sách User Story, Task, Bug, Epic.
   - Tìm kiếm, lọc theo loại và độ ưu tiên, gán Story Points (Fibonacci).
3. **Sprint Planning**:
   - Tạo Sprint với Sprint Goal, ngày bắt đầu và ngày kết thúc.
   - Kéo thả (Drag & Drop) hoặc chuyển nhanh công việc từ Product Backlog vào Sprint.
   - Bắt đầu Sprint (Start Sprint) và Hoàn thành Sprint (Complete Sprint — tự động trả task chưa xong về Backlog).
4. **Kanban Board**:
   - Bảng Kanban 4 cột: **Cần làm (To Do)**, **Đang làm (In Progress)**, **Đang Review (In Review)**, **Hoàn thành (Done)**.
   - Kéo thả mượt mà giữa các cột để cập nhật trạng thái tức thì qua WordPress REST API.
   - Lọc theo thành viên thực hiện và độ ưu tiên.
5. **Task Assignment**:
   - Phân công công việc cho thành viên WordPress (hiển thị avatar, lọc theo người được giao).
6. **Theo dõi tiến độ (Progress Tracking & Analytics)**:
   - Biểu đồ **Burndown Chart** (Ideal vs Actual) cho Sprint đang chạy.
   - Biểu đồ **Velocity** qua các Sprint.
   - Phân bổ khối lượng công việc theo thành viên và nhật ký hoạt động (Activity Logs).

## Cài đặt & Chạy thử

### Cách 1: Chạy ngay với WordPress Playground (Không cần cài PHP/MySQL)
```bash
npx @wp-playground/cli server --auto-mount --login
```
Sau đó mở trình duyệt tại `http://127.0.0.1:9400/wp-admin/admin.php?page=agile-scrum-pms`.

### Cách 2: Cài đặt vào WordPress có sẵn
1. Nén thư mục dự án thành file `.zip` (hoặc copy vào `wp-content/plugins/agile-scrum-pms`).
2. Vào **WP Admin → Plugins → Activate** plugin **Agile Scrum Project Management System**.
3. Truy cập menu **Agile Scrum PMS** trong WP Admin, hoặc dùng shortcode `[agile_scrum_pms]` trên bất kỳ trang WordPress nào.

## Cấu trúc thư mục
- `agile-scrum-pms.php`: File khởi tạo plugin.
- `includes/class-aspms-db.php`: Khởi tạo 4 bảng dữ liệu (`aspms_projects`, `aspms_sprints`, `aspms_tasks`, `aspms_activity_logs`).
- `includes/class-aspms-seeder.php`: Tạo dữ liệu mẫu Agile/Scrum tiếng Việt khi kích hoạt.
- `includes/class-aspms-rest.php`: WordPress REST API (`aspms/v1`).
- `includes/class-aspms-app.php`: Giao diện WP Admin & Shortcode `[agile_scrum_pms]`.
- `assets/css/aspms.css` & `assets/js/aspms.js`: Giao diện SPA hiện đại, hỗ trợ kéo thả Kanban & Sprint Planning.

### Cách 3: Deploy lên VPS / Cloud (Docker + Nginx + MariaDB + Auto-Deploy GitHub)

1. **Trên VPS (Ubuntu 22.04 / 24.04 - Oracle Cloud, AWS EC2, DigitalOcean, Vultr)**:
   ```bash
   git clone https://github.com/DYBInh2k5/Project-Management-System.git
   cd Project-Management-System
   cp .env.example .env
   nano .env # Đổi mật khẩu DB_PASSWORD và DB_ROOT_PASSWORD
   bash deploy/setup-vps.sh
   ```
2. Mở trình duyệt tới `http://<IP-VPS>` để hoàn tất cài đặt WordPress, sau đó vào **WP Admin → Plugins** kích hoạt **Agile Scrum Project Management System**.
3. **Bật Auto-Deploy mỗi khi `git push` lên `main`**:
   - Vào GitHub Repo → **Settings → Secrets and variables → Actions**:
     - **Secrets**: thêm `VPS_HOST` (IP VPS), `VPS_USER` (vd `ubuntu` hoặc `root`), `VPS_SSH_KEY` (private SSH key).
     - **Variables**: thêm `ENABLE_VPS_DEPLOY` = `true` (và tùy chọn `VPS_APP_DIR` nếu không đặt ở `~/Project-Management-System`).
   - Ngoài ra, mỗi lần push code, GitHub Actions luôn tự động đóng gói sẵn file `agile-scrum-pms.zip` trong mục **Actions → Artifacts**.
