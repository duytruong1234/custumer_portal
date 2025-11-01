const CustomerModel = require('../models/customerModel');

class AuthController {
  //  Hiển thị trang đăng ký
  static async showRegister(req, res) {
    res.render('register', { error: null, success: null });
  }

  //  Xử lý đăng ký
  static async register(req, res) {
    try {
      const { email, password, confirm_password, full_name, phone } = req.body;

      // Validate input
      if (!email || !password || !full_name) {
        return res.render('register', { 
          error: 'Email, mật khẩu và họ tên là bắt buộc.', 
          success: null 
        });
      }

      // Check password match
      if (password !== confirm_password) {
        return res.render('register', { 
          error: 'Mật khẩu xác nhận không khớp.', 
          success: null 
        });
      }

      // Check password length
      if (password.length < 6) {
        return res.render('register', { 
          error: 'Mật khẩu phải có ít nhất 6 ký tự.', 
          success: null 
        });
      }

      // Check if email already exists
      const existingCustomer = await CustomerModel.findByEmail(email.trim().toLowerCase());
      if (existingCustomer) {
        return res.render('register', { 
          error: 'Email đã được sử dụng.', 
          success: null 
        });
      }

      // Create new customer
      await CustomerModel.create(
        email.trim().toLowerCase(), 
        password, 
        full_name.trim(),
        phone ? phone.trim() : null
      );

      // Redirect to login with success message
      res.render('login', { 
        error: null, 
        success: 'Đăng ký thành công! Vui lòng đăng nhập.' 
      });
    } catch (error) {
      console.error('Register error:', error);
      res.render('register', { 
        error: 'Lỗi máy chủ. Vui lòng thử lại.', 
        success: null 
      });
    }
  }

  //  Hiển thị trang đăng nhập
  static async showLogin(req, res) {
    res.render('login', { error: null, success: null });
  }

  // Xử lý đăng nhập
  static async login(req, res) {
    try {
      const { email, password } = req.body;

      // Kiểm tra dữ liệu
      if (!email || !password) {
        return res.render('login', { error: 'Email và mật khẩu là bắt buộc.', success: null });
      }

      // Tìm người dùng theo email
      const customer = await CustomerModel.findByEmail(email.trim().toLowerCase());

      if (!customer) {
        return res.render('login', { error: 'Email hoặc mật khẩu không đúng.', success: null });
      }

      // So sánh mật khẩu với hash trong DB
      const isValidPassword = await CustomerModel.verifyPassword(password, customer.password_hash);

      if (!isValidPassword) {
        return res.render('login', { error: 'Email hoặc mật khẩu không đúng.', success: null });
      }

      // Thiết lập session
      req.session.userId = customer.id;
      req.session.email = customer.email;
      req.session.full_name = customer.full_name;
      req.session.role = customer.role;

      //  Phân hướng theo quyền
      if (customer.role === 'ADMIN') {
        return res.redirect('/admin/dashboard');
      } else {
        return res.redirect('/portal/dashboard');
      }
    } catch (error) {
      console.error('Login error:', error);
      res.render('login', { error: 'Lỗi máy chủ. Vui lòng thử lại.', success: null });
    }
  }

  // Đăng xuất
  static async logout(req, res) {
    req.session.destroy((err) => {
      if (err) {
        console.error('Logout error:', err);
      }
      res.redirect('/auth/login');
    });
  }
}

module.exports = AuthController;
