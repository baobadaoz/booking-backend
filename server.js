const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const db = mysql.createConnection({
    host: "mysql-325448bc-webbooking.b.aivencloud.com",
    port: 14216,
    user: "avnadmin",
    password: "AVNS_YwQWfIjhJmdOGh0h8YZ",
    database: "defaultdb",
    ssl: {
        rejectUnauthorized: false
    }
});

db.connect(err => {
    if (err) {
        console.log("Lỗi kết nối CSDL:", err);
    } else {
        console.log("Đã kết nối MySQL thành công");
    }
});
app.post('/register', (req, res) => {
    const { name, email, password } = req.body;
    const checkSql = "SELECT * FROM users WHERE email = ?";
    
    db.query(checkSql, [email], (err, result) => {
        if (err) {
            console.log(err);
            return res.status(500).json({ error: "Lỗi database" });
        }
        if (result.length > 0) return res.status(400).json({ error: "Email đã tồn tại" });
        
        const insertSql = "INSERT INTO users (name, email, password) VALUES (?, ?, ?)";
        db.query(insertSql, [name, email, password], (err, result) => {
            if (err) return res.status(500).json({ error: "Lỗi database" });
            res.json({ message: "Đăng ký thành công", userId: result.insertId });
        });
    });
});

app.post('/login', (req, res) => {
    const { email, password } = req.body;
    const sql = "SELECT * FROM users WHERE email = ? AND password = ?";
    
    db.query(sql, [email, password], (err, result) => {
        if (err) return res.status(500).json({ error: "Lỗi database" });
        
        if (result.length > 0) {
            res.json({ message: "Đăng nhập thành công", userId: result[0].id });
        } else {
            res.status(401).json({ error: "Sai email hoặc mật khẩu" });
        }
    });
});
app.post('/booking', (req, res) => {
    const { user_id, booking_time } = req.body;
    const checkSql = "SELECT * FROM bookings WHERE booking_time = ?";
    
    db.query(checkSql, [booking_time], (err, result) => {
        if (err) return res.status(500).json({ error: "Lỗi database" });
        if (result.length > 0) return res.status(400).json({ error: "Trùng lịch hẹn" });
        
        const insertSql = "INSERT INTO bookings (user_id, booking_time) VALUES (?, ?)";
        db.query(insertSql, [user_id, booking_time], (err, result) => {
            if (err) return res.status(500).json({ error: "Lỗi database" });
            res.json({ message: "Đặt lịch thành công", bookingId: result.insertId });
        });
    });
});

app.get('/booking', (req, res) => {
    const sql = "SELECT * FROM bookings";
    db.query(sql, (err, result) => {
        if (err) return res.status(500).json({ error: "Lỗi database" });
        res.json(result);
    });
});

app.delete('/booking', (req, res) => {
    const { id } = req.body;
    const sql = "DELETE FROM bookings WHERE id = ?";
    db.query(sql, [id], (err, result) => {
        if (err) return res.status(500).json({ error: "Lỗi database" });
        res.json({ message: "Xóa lịch thành công" });
    });
});
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server đang chạy ở port ${PORT}`);
});
