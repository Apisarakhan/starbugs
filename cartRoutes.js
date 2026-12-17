// API จัดการตะกร้าสินค้า การยืนยันสั่งซื้อ (Transaction) และประวัติคำสั่งซื้อ (/api/cart)
const express = require('express');
const router = express.Router();
const pool = require('./db');
const { authenticateToken, requireAdmin } = require('./middleware');

// สร้างรหัสบิลอัตโนมัติ รูปแบบ YYYYMMDD0001
async function generateCartId(db) {
  const now = new Date();
  const prefix = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;

  const result = await db.query(
    `SELECT "cartId" FROM carts WHERE "cartId" LIKE $1 ORDER BY "cartId" DESC LIMIT 1`,
    [`${prefix}%`]
  );
  if (result.rows.length === 0) return `${prefix}0001`;

  const nextSeq = parseInt(result.rows[0].cartId.substring(8), 10) + 1;
  return `${prefix}${String(nextSeq).padStart(4, '0')}`;
}

// 1. ดึงตะกร้าปัจจุบันที่ยังไม่ยืนยัน (cartCf = false)
router.get('/active', authenticateToken, async (req, res) => {
  try {
    const cartRes = await pool.query(
      `SELECT * FROM carts WHERE "cusId" = $1 AND "cartCf" = false ORDER BY "cartDate" DESC LIMIT 1`,
      [req.user.memEmail]
    );
    if (cartRes.rows.length === 0) {
      return res.json({ success: true, cart: null, items: [], totalItems: 0, totalAmount: 0 });
    }

    const cart = cartRes.rows[0];
    const itemsRes = await pool.query(
      `SELECT d."pdId", d.qty, d.price, (d.qty * d.price) AS "subtotal",
              p."pdName", p."image", p."stock"
       FROM "cartDtl" d
       JOIN products p ON d."pdId" = p."pdId"
       WHERE d."cartId" = $1
       ORDER BY d."pdId" ASC`,
      [cart.cartId]
    );

    const items = itemsRes.rows;
    const totalItems = items.reduce((sum, i) => sum + Number(i.qty), 0);
    const totalAmount = items.reduce((sum, i) => sum + Number(i.qty) * Number(i.price), 0);

    res.json({ success: true, cart, items, totalItems, totalAmount });
  } catch (err) {
    res.status(500).json({ success: false, message: 'โหลดตะกร้าไม่สำเร็จ' });
  }
});

// 2. เพิ่มเมนูลงตะกร้า
router.post('/item', authenticateToken, async (req, res) => {
  try {
    const { pdId, qty } = req.body;
    const quantity = parseInt(qty || 1, 10);
    const userEmail = req.user.memEmail;

    if (!pdId || quantity <= 0) {
      return res.status(400).json({ success: false, message: 'ข้อมูลสินค้าหรือจำนวนไม่ถูกต้อง' });
    }

    // ตรวจสอบว่ามีสินค้านี้ในระบบ
    const prodRes = await pool.query('SELECT * FROM products WHERE "pdId" = $1', [pdId]);
    if (prodRes.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'ไม่พบเมนูนี้ในระบบ' });
    }
    const product = prodRes.rows[0];

    // หาตะกร้าที่เปิดอยู่ ถ้ายังไม่มีให้สร้างใหม่
    let cartRes = await pool.query(
      `SELECT "cartId" FROM carts WHERE "cusId" = $1 AND "cartCf" = false LIMIT 1`,
      [userEmail]
    );

    let cartId;
    if (cartRes.rows.length === 0) {
      cartId = await generateCartId(pool);
      await pool.query(
        `INSERT INTO carts ("cartId", "cusId", "cartDate", "cartCf") VALUES ($1, $2, CURRENT_DATE, false)`,
        [cartId, userEmail]
      );
    } else {
      cartId = cartRes.rows[0].cartId;
    }

    // เช็กว่าสินค้านี้มีอยู่ในตะกร้าแล้วหรือยัง
    const existing = await pool.query(
      `SELECT qty FROM "cartDtl" WHERE "cartId" = $1 AND "pdId" = $2`,
      [cartId, pdId]
    );
    const newQty = (existing.rows.length > 0 ? Number(existing.rows[0].qty) : 0) + quantity;

    if (newQty > product.stock) {
      return res.status(400).json({
        success: false,
        message: `สต็อกไม่พอ (เหลือพร้อมเสิร์ฟ ${product.stock} ที่)`
      });
    }

    if (existing.rows.length > 0) {
      await pool.query(
        `UPDATE "cartDtl" SET qty = $1, price = $2 WHERE "cartId" = $3 AND "pdId" = $4`,
        [newQty, product.pdPrice, cartId, pdId]
      );
    } else {
      await pool.query(
        `INSERT INTO "cartDtl" ("cartId", "pdId", qty, price) VALUES ($1, $2, $3, $4)`,
        [cartId, pdId, newQty, product.pdPrice]
      );
    }

    res.json({ success: true, message: `เพิ่ม "${product.pdName}" ลงตะกร้าแล้ว`, cartId });
  } catch (err) {
    console.error('Add cart error:', err);
    res.status(500).json({ success: false, message: 'เพิ่มสินค้าลงตะกร้าไม่สำเร็จ' });
  }
});

// 3. ปรับจำนวนสินค้า (+/-) ในตะกร้า
router.put('/item/qty', authenticateToken, async (req, res) => {
  try {
    const { pdId, qty } = req.body;
    const quantity = parseInt(qty, 10);

    const cartRes = await pool.query(
      `SELECT "cartId" FROM carts WHERE "cusId" = $1 AND "cartCf" = false LIMIT 1`,
      [req.user.memEmail]
    );
    if (cartRes.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'ไม่พบตะกร้าสินค้า' });
    }
    const cartId = cartRes.rows[0].cartId;

    if (quantity <= 0) {
      await pool.query(`DELETE FROM "cartDtl" WHERE "cartId" = $1 AND "pdId" = $2`, [cartId, pdId]);
    } else {
      const prodRes = await pool.query('SELECT stock FROM products WHERE "pdId" = $1', [pdId]);
      if (prodRes.rows.length > 0 && prodRes.rows[0].stock < quantity) {
        return res.status(400).json({ success: false, message: `สต็อกมีไม่พอ (เหลือ ${prodRes.rows[0].stock} ที่)` });
      }
      await pool.query(
        `UPDATE "cartDtl" SET qty = $1 WHERE "cartId" = $2 AND "pdId" = $3`,
        [quantity, cartId, pdId]
      );
    }

    res.json({ success: true, message: 'อัปเดตจำนวนแล้ว' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 4. ลบสินค้า 1 รายการออกจากตะกร้า
router.delete('/item/:pdId', authenticateToken, async (req, res) => {
  try {
    const cartRes = await pool.query(
      `SELECT "cartId" FROM carts WHERE "cusId" = $1 AND "cartCf" = false LIMIT 1`,
      [req.user.memEmail]
    );
    if (cartRes.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'ไม่พบตะกร้าสินค้า' });
    }

    await pool.query(
      `DELETE FROM "cartDtl" WHERE "cartId" = $1 AND "pdId" = $2`,
      [cartRes.rows[0].cartId, req.params.pdId]
    );
    res.json({ success: true, message: 'ลบรายการแล้ว' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 5. ล้างตะกร้าทั้งหมด
router.delete('/clear', authenticateToken, async (req, res) => {
  try {
    const cartRes = await pool.query(
      `SELECT "cartId" FROM carts WHERE "cusId" = $1 AND "cartCf" = false LIMIT 1`,
      [req.user.memEmail]
    );
    if (cartRes.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'ไม่พบตะกร้าสินค้า' });
    }

    const cartId = cartRes.rows[0].cartId;
    await pool.query(`DELETE FROM "cartDtl" WHERE "cartId" = $1`, [cartId]);
    await pool.query(`DELETE FROM carts WHERE "cartId" = $1`, [cartId]);
    res.json({ success: true, message: 'ล้างตะกร้าเรียบร้อยแล้ว' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 6. ยืนยันคำสั่งซื้อและตัดสต็อก (ใช้ Database Transaction ป้องกันสต็อกผิดพลาด)
router.post('/confirm', authenticateToken, async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const cartRes = await client.query(
      `SELECT * FROM carts WHERE "cusId" = $1 AND "cartCf" = false FOR UPDATE LIMIT 1`,
      [req.user.memEmail]
    );
    if (cartRes.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(400).json({ success: false, message: 'ไม่มีตะกร้าที่รอยืนยัน' });
    }
    const cart = cartRes.rows[0];

    const itemsRes = await client.query(
      `SELECT d."pdId", d.qty, p."pdName", p."stock"
       FROM "cartDtl" d
       JOIN products p ON d."pdId" = p."pdId"
       WHERE d."cartId" = $1 FOR UPDATE`,
      [cart.cartId]
    );
    if (itemsRes.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(400).json({ success: false, message: 'ตะกร้าว่างเปล่า' });
    }

    // ตรวจสอบและตัดสต็อกทีละรายการ
    for (const item of itemsRes.rows) {
      if (item.stock < item.qty) {
        await client.query('ROLLBACK');
        return res.status(400).json({
          success: false,
          message: `"${item.pdName}" มีสต็อกไม่พอ (เหลือ ${item.stock} ที่)`
        });
      }
      await client.query(
        `UPDATE products SET stock = stock - $1 WHERE "pdId" = $2`,
        [item.qty, item.pdId]
      );
    }

    // เปลี่ยนสถานะบิลเป็นยืนยันแล้ว
    await client.query(
      `UPDATE carts SET "cartCf" = true, "cartDate" = CURRENT_DATE WHERE "cartId" = $1`,
      [cart.cartId]
    );

    await client.query('COMMIT');
    res.json({ success: true, message: 'ยืนยันการสั่งซื้อสำเร็จ!', cartId: cart.cartId });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Confirm order error:', err);
    res.status(500).json({ success: false, message: 'ยืนยันคำสั่งซื้อไม่สำเร็จ' });
  } finally {
    client.release();
  }
});

// 7. ดึงประวัติคำสั่งซื้อ (Member ดูของตัวเอง / Admin ดูทั้งหมด)
router.get('/history', authenticateToken, async (req, res) => {
  try {
    const isAdmin = req.user.dutyId === 'admin';
    const sql = `
      SELECT c."cartId", c."cusId", c."cartDate", c."cartCf", m."memName",
             COALESCE(SUM(d.qty), 0) AS "totalItems",
             COALESCE(SUM(d.qty * d.price), 0) AS "totalAmount"
      FROM carts c
      LEFT JOIN members m ON c."cusId" = m."memEmail"
      LEFT JOIN "cartDtl" d ON c."cartId" = d."cartId"
      ${isAdmin ? '' : 'WHERE c."cusId" = $1'}
      GROUP BY c."cartId", c."cusId", c."cartDate", c."cartCf", m."memName"
      ORDER BY c."cartDate" DESC, c."cartId" DESC
    `;

    const result = await pool.query(sql, isAdmin ? [] : [req.user.memEmail]);
    res.json({ success: true, orders: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: 'โหลดประวัติคำสั่งซื้อไม่สำเร็จ' });
  }
});

// 8. ดึงรายละเอียดบิลสำหรับแสดงใบเสร็จ
router.get('/history/:cartId', authenticateToken, async (req, res) => {
  try {
    const cartRes = await pool.query(
      `SELECT c."cartId", c."cusId", c."cartDate", c."cartCf", m."memName"
       FROM carts c
       LEFT JOIN members m ON c."cusId" = m."memEmail"
       WHERE c."cartId" = $1`,
      [req.params.cartId]
    );
    if (cartRes.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'ไม่พบคำสั่งซื้อนี้' });
    }

    const order = cartRes.rows[0];
    if (req.user.dutyId !== 'admin' && order.cusId !== req.user.memEmail) {
      return res.status(403).json({ success: false, message: 'ไม่มีสิทธิ์เข้าถึงบิลนี้' });
    }

    const itemsRes = await pool.query(
      `SELECT d."pdId", d.qty, d.price, (d.qty * d.price) AS "subtotal", p."pdName"
       FROM "cartDtl" d
       LEFT JOIN products p ON d."pdId" = p."pdId"
       WHERE d."cartId" = $1
       ORDER BY d."pdId" ASC`,
      [req.params.cartId]
    );

    const items = itemsRes.rows;
    const totalItems = items.reduce((sum, i) => sum + Number(i.qty), 0);
    const totalAmount = items.reduce((sum, i) => sum + Number(i.qty) * Number(i.price), 0);

    res.json({ success: true, order: { ...order, totalItems, totalAmount, items } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 9. [Admin] สถิติภาพรวมร้าน (ยอดขาย, จำนวนออเดอร์, สมาชิก, เมนู)
router.get('/admin/analytics', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const [revenue, orders, members, products] = await Promise.all([
      pool.query(`SELECT COALESCE(SUM(d.qty * d.price), 0) AS total FROM carts c JOIN "cartDtl" d ON c."cartId" = d."cartId" WHERE c."cartCf" = true`),
      pool.query(`SELECT COUNT(*) FROM carts WHERE "cartCf" = true`),
      pool.query(`SELECT COUNT(*) FROM members`),
      pool.query(`SELECT COUNT(*) FROM products`)
    ]);

    res.json({
      success: true,
      analytics: {
        totalRevenue: parseFloat(revenue.rows[0].total),
        totalOrders: parseInt(orders.rows[0].count, 10),
        totalMembers: parseInt(members.rows[0].count, 10),
        totalProducts: parseInt(products.rows[0].count, 10)
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
