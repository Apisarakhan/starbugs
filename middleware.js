// Middleware ตรวจสอบ JWT Token และสิทธิ์ Admin
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'starbugs_secret_key_2026';

// 1. ตรวจสอบว่าผู้ใช้ล็อกอินแล้วหรือไม่ (จาก Header: Authorization: Bearer <token>)
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ success: false, message: 'กรุณาเข้าสู่ระบบก่อนทำรายการ' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ success: false, message: 'เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่' });
    }
    req.user = user; // เก็บข้อมูลผู้ใช้ไว้ใช้ใน Route ถัดไป
    next();
  });
}

// 2. ตรวจสอบว่าผู้ใช้เป็น Admin หรือไม่
function requireAdmin(req, res, next) {
  if (!req.user || req.user.dutyId !== 'admin') {
    return res.status(403).json({ success: false, message: 'ต้องมีสิทธิ์ผู้ดูแลระบบ (Admin) เท่านั้น' });
  }
  next();
}

module.exports = { authenticateToken, requireAdmin, JWT_SECRET };
