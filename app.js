const express = require('express');
const session = require('express-session');
const mysql = require('mysql2');
const bodyParser = require('body-parser');
const bcrypt = require('bcryptjs');
const qs = require('qs');
const crypto = require('crypto');

const app = express();

// =========== VNPay Config ============
const vnp_TmnCode = '8NR10LNO';
const vnp_HashSecret = '1V1A7QE7MCD2NYS6M0WYFJT6X2U7Y78C';
const vnp_Url = 'https://sandbox.vnpayment.vn/paymentv2/vpcpay.html';
const vnp_ReturnUrl = 'http://localhost:3000/vnpay_return'; // Sửa lại đúng domain của bạn

// ========== Middleware ===============
app.use(express.static('public'));
app.use(bodyParser.urlencoded({ extended: false }));
app.use(session({ secret: 'secret', resave: false, saveUninitialized: true }));
app.set('view engine', 'ejs');


const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '', 
    database: 'customer_portal'
});
db.connect((err) => {
    if (err) throw err;
    console.log('Kết nối MySQL thành công!');
});

// =========== VNPay Route =============

// Giao diện chọn số tiền nạp qua VNPay
app.get('/wallet/vnpay', (req, res) => {
    if (!req.session.user) return res.redirect('/login');
    res.render('vnpay_deposit', { user: req.session.user });
});

// Test route
app.get('/test', (req, res) => {
    res.send('Server is working!');
});

// Test VNPay không cần login
app.get('/test-vnpay', (req, res) => {
    res.render('vnpay_deposit', { user: { fullname: 'Test User', balance: 100000 } });
});
 const date = new Date();
    let orderId = moment(date).format("DDHHmmss");
    let createDate = moment(date).format("YYYYMMDDHHmmss");

// Debug VNPay signature
app.get('/debug-vnpay', (req, res) => {
    const testParams = {
        'vnp_Version': '2.1.0',
        'vnp_Command': 'pay',
        'vnp_TmnCode': vnp_TmnCode,
        'vnp_Locale': 'vn',
        'vnp_CurrCode': 'VND',
        'vnp_TxnRef': '123456789',
        'vnp_OrderInfo': 'Test payment',
        'vnp_OrderType': 'other',
        'vnp_Amount': '1000000',
        'vnp_ReturnUrl': vnp_ReturnUrl,
        'vnp_IpAddr': '127.0.0.1',
        'vnp_CreateDate': '20250918105500',
    };

    const sorted = sortObject(testParams);
    let signData = [];
    for (let key in sorted) {
        if (sorted[key] !== '' && sorted[key] !== undefined && sorted[key] !== null) {
            signData.push(key + '=' + sorted[key]);
        }
    }
    const hashData = signData.join('&');
    const hmac = crypto.createHmac("sha512", vnp_HashSecret);
    const signed = hmac.update(Buffer.from(hashData, "utf-8")).digest("hex");
    res.json({
        params: sorted,
        hashData: hashData,
        signature: signed,
        secretKey: vnp_HashSecret
    });
});

// Xử lý tạo link thanh toán VNPay
app.post('/wallet/vnpay', (req, res) => {
    if (!req.session.user) return res.redirect('/login');
    const amount = req.body.amount;

    const ipAddr = req.headers['x-forwarded-for'] ||
        req.connection.remoteAddress ||
        req.socket.remoteAddress ||
        req.connection.socket?.remoteAddress;

    const date = new Date();
    const createDate = date.toISOString().replace(/[-:TZ.]/g, '').slice(0, 14);
    let orderId = date.getTime();

    let vnp_Params = {
        'vnp_Version': '2.1.0',
        'vnp_Command': 'pay',
        'vnp_TmnCode': vnp_TmnCode,
        'vnp_Locale': 'vn',
        'vnp_CurrCode': 'VND',
        'vnp_TxnRef': orderId,
        'vnp_OrderInfo': `Nap tien cho userID:${req.session.user.id}`,
        'vnp_OrderType': 'other',
        'vnp_Amount': amount * 100,
        'vnp_ReturnUrl': vnp_ReturnUrl,
        'vnp_IpAddr': ipAddr,
        'vnp_CreateDate': createDate,
    };

    // Bước 1: sort tham số theo key a-z
    const sorted = sortObject(vnp_Params);
    let signData = [];
    for (let key in sorted) {
        if (sorted[key] !== '' && sorted[key] !== undefined && sorted[key] !== null) {
            signData.push(key + '=' + sorted[key]);
        }
    }
    const hashData = signData.join('&');
    const hmac = crypto.createHmac("sha512", vnp_HashSecret);
    const signed = hmac.update(Buffer.from(hashData, "utf-8")).digest("hex");
    sorted['vnp_SecureHash'] = signed;

    // Build URL
    const querystring = qs.stringify(sorted, { encode: false });
    res.redirect(vnp_Url + '?' + querystring);
});

// Xử lý trả về từ VNPay
app.get('/vnpay_return', (req, res) => {
    // Clone để không ảnh hưởng khi xóa key
    const vnpReturnParams = { ...req.query };
    const returnSecureHash = vnpReturnParams['vnp_SecureHash'];

    delete vnpReturnParams['vnp_SecureHash'];
    delete vnpReturnParams['vnp_SecureHashType'];

    // Sort lại trước khi hash
    const sorted = sortObject(vnpReturnParams);
    let signData = [];
    for (let key in sorted) {
        if (sorted[key] !== '' && sorted[key] !== undefined && sorted[key] !== null) {
            signData.push(key + '=' + sorted[key]);
        }
    }
    const hashData = signData.join('&');
    const signed = crypto.createHmac("sha512", vnp_HashSecret)
        .update(Buffer.from(hashData, "utf-8"))
        .digest("hex");

    if (returnSecureHash === signed && vnpReturnParams['vnp_ResponseCode'] === '00') {
        // Thành công, cộng tiền vào ví user
        const amount = parseInt(vnpReturnParams['vnp_Amount'] || 0) / 100;
        const userId = req.session.user?.id;
        if (userId) {
            db.query('UPDATE users SET balance = balance + ? WHERE id = ?', [amount, userId], (err) => {
                return res.render('vnpay_result', { result: 'Nạp tiền thành công!', amount });
            });
        } else {
            res.render('vnpay_result', { result: 'Nạp tiền thành công nhưng không xác định được user.', amount });
        }
    } else {
        res.render('vnpay_result', { result: 'Giao dịch thất bại hoặc không hợp lệ.', amount: 0 });
    }
});

// ====== Các chức năng cơ bản: Đăng ký, đăng nhập, profile, cập nhật tên, ví ======

app.get('/register', (req, res) => {
    res.render('register');
});
app.post('/register', (req, res) => {
    const { fullname, email, password } = req.body;
    const hash = bcrypt.hashSync(password, 10);
    db.query('INSERT INTO users (fullname, email, password) VALUES (?, ?, ?)', [fullname, email, hash], (err) => {
        if (err) return res.send('Lỗi: ' + err.message);
        res.redirect('/login');
    });
});

app.get('/login', (req, res) => {
    res.render('login');
});
app.post('/login', (req, res) => {
    const { email, password } = req.body;
    db.query('SELECT * FROM users WHERE email = ?', [email], (err, results) => {
        if (err) throw err;
        if (results.length === 0) return res.send('Sai tài khoản hoặc mật khẩu');
        const user = results[0];
        if (bcrypt.compareSync(password, user.password)) {
            req.session.user = user;
            res.redirect('/profile');
        } else {
            res.send('Sai tài khoản hoặc mật khẩu');
        }
    });
});

app.get('/profile', (req, res) => {
    if (!req.session.user) return res.redirect('/login');
    db.query('SELECT * FROM users WHERE id = ?', [req.session.user.id], (err, results) => {
        if (err) return res.send('Lỗi: ' + err.message);
        if (results.length === 0) return res.redirect('/login');
        req.session.user = results[0];
        res.render('profile', { user: req.session.user });
    });
});

app.get('/logout', (req, res) => {
    req.session.destroy();
    res.redirect('/login');
});

app.post('/update-fullname', (req, res) => {
    if (!req.session.user) return res.status(401).send('Chưa đăng nhập');
    db.query('UPDATE users SET fullname = ? WHERE id = ?', [req.body.fullname, req.session.user.id], (err) => {
        if (err) return res.status(500).send('Lỗi');
        req.session.user.fullname = req.body.fullname;
        res.send('Cập nhật thành công!');
    });
});

// Ví: nạp & rút thủ công
app.post('/wallet/deposit', (req, res) => {
    if (!req.session.user) return res.redirect('/login');
    const { amount } = req.body;
    db.query('UPDATE users SET balance = balance + ? WHERE id = ?', [amount, req.session.user.id], (err) => {
        if (err) return res.send('Lỗi: ' + err.message);
        db.query('SELECT * FROM users WHERE id = ?', [req.session.user.id], (err, results) => {
            if (!err && results.length > 0) req.session.user = results[0];
            res.redirect('/profile');
        });
    });
});
app.post('/wallet/withdraw', (req, res) => {
    if (!req.session.user) return res.redirect('/login');
    const { amount } = req.body;
    db.query('UPDATE users SET balance = GREATEST(balance - ?, 0) WHERE id = ?', [amount, req.session.user.id], (err) => {
        if (err) return res.send('Lỗi: ' + err.message);
        db.query('SELECT * FROM users WHERE id = ?', [req.session.user.id], (err, results) => {
            if (!err && results.length > 0) req.session.user = results[0];
            res.redirect('/profile');
        });
    });
});

app.get('/', (req, res) => {
    if (req.session.user) return res.redirect('/profile');
    res.redirect('/login');
});

// ===== Helper: Sort object by key (A-Z) =====
function sortObject(obj) {
    const sorted = {};
    const keys = Object.keys(obj).sort();
    for (let k of keys) {
        sorted[k] = obj[k];
        }
        return sorted;
    }

    app.listen(3000, () => {
        console.log('Server chạy tại http://localhost:3000');
    });
