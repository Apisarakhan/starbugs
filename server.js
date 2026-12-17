// ไฟล์หลักสำหรับเริ่มต้น Express Server
const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const authRoutes = require('./authRoutes');
const productRoutes = require('./productRoutes');
const cartRoutes = require('./cartRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware พื้นฐาน
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// เสิร์ฟไฟล์หน้าเว็บ (public) และไฟล์รูปที่อัปโหลด (uploads)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use(express.static(path.join(__dirname, 'public')));

// เชื่อมต่อ API Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);

// ส่งหน้า index.html สำหรับเส้นทางอื่นที่ไม่ใช่ /api
app.get(/^(?!\/api).*$/, (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ดักจับ Error กลางของระบบ
app.use((err, req, res, next) => {
  console.error('Server Error:', err);
  res.status(500).json({ success: false, message: err.message || 'เกิดข้อผิดพลาดในเซิร์ฟเวอร์' });
});

app.listen(PORT, () => {
  console.log(`🚀 StarBugs Server running at http://localhost:${PORT}`);
});

module.exports = app;
