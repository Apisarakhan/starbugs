// API จัดการสมาชิกและการยืนยันตัวตน (/api/auth)
const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('./db');
const { authenticateToken, requireAdmin, JWT_SECRET } = require('./middleware');

// 1. สมัครสมาชิกใหม่
router.post('/register', async (req, res) => {
  try {
    const { memEmail, memName, password } = req.body;
    if (!memEmail || !memName || !password) {
      return res.status(400).json({ success: false, message: 'กรุณากรอกชื่อ อีเมล และรหัสผ่านให้ครบ' });
    }

    const email = memEmail.toLowerCase().trim();
    const exists = await pool.query('SELECT 1 FROM members WHERE "memEmail" = $1', [email]);
    if (exists.rows.length > 0) {
      return res.status(400).json({ success: false, message: 'อีเมลนี้ถูกใช้งานแล้ว' });
    }

    // เข้ารหัสผ่านด้วย bcrypt ก่อนบันทึกลงฐานข้อมูล
    const hash = await bcrypt.hash(password, 10);
    const avatar = `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(email)}`;

    const result = await pool.query(
      `INSERT INTO members ("memEmail", "memName", "dutyId", "memHash", "avatar")
       VALUES ($1, $2, 'member', $3, $4)
       RETURNING "memEmail", "memName", "dutyId", "avatar"`,
      [email, memName.trim(), hash, avatar]
    );

    res.status(201).json({ success: true, message: 'สมัครสมาชิกสำเร็จ!', user: result.rows[0] });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ success: false, message: 'สมัครสมาชิกไม่สำเร็จ' });
  }
});

// 2. เข้าสู่ระบบและออก JWT Token
router.post('/login', async (req, res) => {
  try {
    const { memEmail, password } = req.body;
    if (!memEmail || !password) {
      return res.status(400).json({ success: false, message: 'กรุณากรอกอีเมลและรหัสผ่าน' });
    }

    const result = await pool.query(
      'SELECT * FROM members WHERE "memEmail" = $1',
      [memEmail.toLowerCase().trim()]
    );
    if (result.rows.length === 0) {
      return res.status(401).json({ success: false, message: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' });
    }

    const user = result.rows[0];
    if (user.dutyId === 'suspended') {
      return res.status(403).json({ success: false, message: 'บัญชีนี้ถูกระงับการใช้งาน' });
    }

    // ตรวจสอบรหัสผ่านกับค่า Hash ในฐานข้อมูล
    const isMatch = await bcrypt.compare(password, user.memHash);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' });
    }

    const payload = {
      memEmail: user.memEmail,
      memName: user.memName,
      dutyId: user.dutyId,
      avatar: user.avatar
    };
    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });

    res.json({ success: true, message: 'เข้าสู่ระบบสำเร็จ', token, user: payload });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ success: false, message: 'เข้าสู่ระบบไม่สำเร็จ' });
  }
});

// 3. ดึงข้อมูลผู้ใช้ปัจจุบัน (ใช้เช็กสถานะล็อกอิน)
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT "memEmail", "memName", "dutyId", "avatar" FROM members WHERE "memEmail" = $1',
      [req.user.memEmail]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'ไม่พบข้อมูลผู้ใช้' });
    }
    res.json({ success: true, user: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 4. [Admin] ดึงรายชื่อสมาชิกทั้งหมด
router.get('/all', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT "memEmail", "memName", "dutyId", "avatar" FROM members ORDER BY "dutyId" ASC, "memName" ASC'
    );
    res.json({ success: true, members: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 5. [Admin] เปลี่ยนสิทธิ์สมาชิก (member / admin / suspended)
router.put('/role', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { memEmail, dutyId } = req.body;
    if (!memEmail || !['admin', 'member', 'suspended'].includes(dutyId)) {
      return res.status(400).json({ success: false, message: 'ข้อมูลไม่ถูกต้อง' });
    }

    const result = await pool.query(
      'UPDATE members SET "dutyId" = $1 WHERE "memEmail" = $2 RETURNING "memEmail", "memName", "dutyId"',
      [dutyId, memEmail]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'ไม่พบผู้ใช้นี้' });
    }

    res.json({ success: true, message: `เปลี่ยนสิทธิ์ ${memEmail} เป็น ${dutyId} แล้ว`, member: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
