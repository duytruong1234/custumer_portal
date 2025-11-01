# HƯỚNG DẪN CÀI ĐẶT VÀ SỬ DỤNG

## Các chức năng đã bổ sung

### 1. Đăng ký tài khoản
- Route: `/auth/register`
- Validate: email, mật khẩu (>=6 ký tự), xác nhận mật khẩu
- Kiểm tra email trùng lặp

###  2. CRUD Khách hàng (Admin)
- **Thêm khách hàng**: Modal form với đầy đủ thông tin
- **Sửa khách hàng**: Cập nhật full_name, email, phone, address, city
- **Xóa khách hàng**: Với xác nhận
- **Tìm kiếm**: Theo email, tên, số điện thoại
- **Phân quyền**: CUSTOMER/ADMIN

###  3. CRUD Đơn hàng (Admin)
- **Thêm đơn hàng**: Chọn khách hàng, nhập tổng tiền, trạng thái
- **Sửa đơn hàng**: Cập nhật tất cả thông tin
- **Xóa đơn hàng**: Cascade delete order_items
- **Cập nhật trạng thái**: PENDING → PROCESSING → SHIPPED → DELIVERED / CANCELLED
- **Lọc đơn hàng**: Theo khách hàng, trạng thái, khoảng thời gian
- **Chi tiết đơn hàng**: Xem danh sách sản phẩm (order_items)
- **Thêm sản phẩm vào đơn**: Tên, số lượng, đơn giá

### 4. Customer Portal
- **Dashboard**: Xem thông tin cá nhân, đơn hàng gần đây
- **My Orders**: Xem tất cả đơn hàng của mình
- **Order Detail**: Chi tiết đơn hàng + timeline trạng thái
- **Profile**: Cập nhật thông tin cá nhân (email, phone, address, city)
- **Change Password**: Đổi mật khẩu

###  5. Dashboard Admin với thống kê
- Tổng số khách hàng
- Tổng số đơn hàng
- Tổng doanh thu
- Số đơn hàng theo trạng thái

### 6. Database Schema Updates
- Thêm bảng `order_items` (product_name, quantity, unit_price, subtotal)
- Cập nhật ENUM status: PENDING, PROCESSING, SHIPPED, DELIVERED, CANCELLED
- Thêm fields: address, city cho customers
- Index cho phone, role, customer_id+order_date

## Cài đặt

### 1. Chạy migration database

```bash
mysql -u root -p customer_portal_db < sql/migration_update.sql
```

Hoặc chạy từng câu lệnh trong file `sql/migration_update.sql` qua MySQL Workbench/phpMyAdmin.

### 2. Cài đặt dependencies (nếu cần)

```bash
npm install
```

### 3. Chạy server

```bash
npm run dev
# hoặc
npm start
```

### 4. Truy cập

- URL: http://localhost:3000

## Tài khoản demo

### Admin
- Email: admin@portal.com
- Password: admin123

### Customer
- Email: test@demo.com
- Password: 123456

## Cấu trúc API

### Authentication
- `GET /auth/register` - Hiển thị form đăng ký
- `POST /auth/register` - Xử lý đăng ký
- `GET /auth/login` - Hiển thị form đăng nhập
- `POST /auth/login` - Xử lý đăng nhập
- `GET /auth/logout` - Đăng xuất

### Customer Portal (requires login)
- `GET /portal/dashboard` - Dashboard khách hàng
- `GET /portal/profile` - Trang profile
- `POST /portal/profile` - Cập nhật profile
- `POST /portal/change-password` - Đổi mật khẩu
- `GET /portal/orders` - Danh sách đơn hàng
- `GET /portal/orders/:id` - Chi tiết đơn hàng

### Admin Panel (requires admin role)
- `GET /admin/dashboard` - Dashboard admin
- `POST /admin/customers` - Thêm khách hàng
- `PUT /admin/customers/:id` - Sửa khách hàng
- `POST /admin/customers/:id/role` - Đổi quyền
- `DELETE /admin/customers/:id` - Xóa khách hàng
- `GET /admin/orders` - Quản lý đơn hàng
- `POST /admin/orders` - Thêm đơn hàng
- `PUT /admin/orders/:id` - Sửa đơn hàng
- `PATCH /admin/orders/:id/status` - Cập nhật trạng thái
- `DELETE /admin/orders/:id` - Xóa đơn hàng
- `GET /admin/orders/:id` - Chi tiết đơn hàng
- `POST /admin/orders/:order_id/items` - Thêm sản phẩm vào đơn

## Luồng sử dụng

### Use Case 1: Admin quản lý hệ thống

1. **Đăng nhập**: `/auth/login` với tài khoản admin
2. **Dashboard**: Xem thống kê tổng quan
3. **Quản lý khách hàng**: 
   - Tìm kiếm khách hàng
   - Thêm/sửa/xóa khách hàng
   - Phân quyền ADMIN/CUSTOMER
4. **Quản lý đơn hàng**: `/admin/orders`
   - Lọc đơn hàng theo điều kiện
   - Thêm/sửa/xóa đơn hàng
   - Cập nhật trạng thái đơn hàng
   - Xem chi tiết và thêm sản phẩm

### Use Case 2: Khách hàng sử dụng

1. **Đăng ký**: `/auth/register`
2. **Đăng nhập**: `/auth/login`
3. **Dashboard**: Xem thông tin cá nhân và đơn hàng gần đây
4. **My Orders**: `/portal/orders` - Xem tất cả đơn hàng
5. **Order Detail**: Click vào đơn hàng để xem chi tiết + timeline
6. **Profile**: `/portal/profile` - Cập nhật thông tin và đổi mật khẩu

## Các tính năng nổi bật

### 1. Responsive Design
- Giao diện Bootstrap 5
- Tương thích mobile/tablet/desktop

### 2. Real-time Updates
- AJAX cho các thao tác CRUD
- Không reload trang khi cập nhật

### 3. Validation
- Client-side: HTML5 + JavaScript
- Server-side: Kiểm tra dữ liệu đầu vào
- Kiểm tra email trùng lặp
- Validate mật khẩu (>=6 ký tự)

### 4. Security
- Password hashing với bcrypt
- Session-based authentication
- Role-based access control (RBAC)
- Prevent SQL injection với prepared statements

### 5. User Experience
- Alert messages cho mọi thao tác
- Confirm dialog khi xóa
- Timeline hiển thị trạng thái đơn hàng
- Modals cho add/edit forms

## Cấu trúc files mới

```
sql/
  migration_update.sql          # Migration script

views/
  register.ejs                   # Form đăng ký (updated)
  my_orders.ejs                  # Danh sách đơn hàng customer
  order_detail.ejs               # Chi tiết đơn hàng customer
  admin/
    dashboard.ejs                # Admin dashboard (updated with stats)
    orders.ejs                   # Quản lý đơn hàng
    order_detail.ejs             # Chi tiết đơn hàng admin

controllers/
  authController.js              # Added register functions
  portalController.js            # Added profile, orders, change password
  adminController.js             # Added CRUD customers & orders

models/
  customerModel.js               # Added update, updatePassword
  orderModel.js                  # Added full CRUD + statistics

routes/
  auth.js                        # Added register routes
  portal.js                      # Added profile & orders routes
  admin.js                       # Added orders routes
```

## Troubleshooting

### 1. Lỗi kết nối database
- Kiểm tra MySQL đang chạy
- Kiểm tra credentials trong `.env` hoặc `config/db.js`

### 2. Lỗi session
- Xóa cookie browser
- Kiểm tra SESSION_SECRET trong `.env`

### 3. Lỗi 404 Not Found
- Kiểm tra server đã chạy
- Kiểm tra route đúng URL

### 4. Không thấy dữ liệu mới
- Chạy migration: `sql/migration_update.sql`
- Kiểm tra database có bảng `order_items`

## Next Steps (Tính năng có thể mở rộng)

1. **Email notifications**: Gửi email khi trạng thái đơn hàng thay đổi
2. **Export data**: Xuất CSV/Excel danh sách khách hàng, đơn hàng
3. **Pagination**: Phân trang cho danh sách dài
4. **Advanced search**: Tìm kiếm nâng cao với nhiều điều kiện
5. **Dashboard charts**: Biểu đồ doanh thu, đơn hàng theo thời gian
6. **Product management**: Quản lý danh mục sản phẩm
7. **Image upload**: Upload avatar khách hàng, ảnh sản phẩm
8. **Order tracking**: Theo dõi vận chuyển real-time
9. **Reviews & ratings**: Đánh giá đơn hàng
10. **Payment integration**: Tích hợp thanh toán online (đã có VNPay trong app.js)

---

**Phát triển bởi**: Customer Portal Team  
**Version**: 2.0  
**Ngày cập nhật**: 29/10/2025
