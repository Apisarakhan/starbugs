// API จัดการเมนูอาหาร (CRUD + ค้นหา + กรองหมวดหมู่) (/api/products)
const express = require('express');
const router = express.Router();
const pool = require('./db');
const { authenticateToken, requireAdmin } = require('./middleware');
const upload = require('./uploadConfig');

const DEFAULT_IMG = 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&auto=format&fit=crop&q=80';

// 1. ดึงหมวดหมู่ (pdTypes) และครัว (brands) สำหรับตัวกรอง
router.get('/meta/categories', async (req, res) => {
  try {
    const [brands, types] = await Promise.all([
      pool.query('SELECT * FROM brands ORDER BY "brandName" ASC'),
      pool.query('SELECT * FROM "pdTypes" ORDER BY "pdTypeName" ASC')
    ]);
    res.json({ success: true, brands: brands.rows, types: types.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 2. ดึงรายการอาหารทั้งหมด (รองรับ search, type, brand, featured, min_rating, sort)
router.get('/', async (req, res) => {
  try {
    const { search, type, brand, sort, featured, min_rating } = req.query;

    let sql = `
      SELECT p."pdId", p."pdName", p."pdPrice", p."pdRemark", p."pdTypeId", p."brandId",
             p."image", p."stock", p."rating", p."rating_count", p."is_featured", p."badge_text",
             t."pdTypeName", b."brandName"
      FROM products p
      LEFT JOIN "pdTypes" t ON p."pdTypeId" = t."pdTypeId"
      LEFT JOIN brands b ON p."brandId" = b."brandId"
      WHERE 1=1
    `;
    const params = [];

    if (search && search.trim()) {
      params.push(`%${search.trim()}%`);
      sql += ` AND (p."pdName" ILIKE $${params.length} OR p."pdRemark" ILIKE $${params.length})`;
    }
    if (type) {
      params.push(type);
      sql += ` AND p."pdTypeId" = $${params.length}`;
    }
    if (brand) {
      params.push(brand);
      sql += ` AND p."brandId" = $${params.length}`;
    }
    if (featured === 'true') {
      sql += ` AND p."is_featured" = true`;
    }
    if (min_rating) {
      params.push(parseFloat(min_rating));
      sql += ` AND p."rating" >= $${params.length}`;
    }

    // จัดเรียงข้อมูล
    const sortMap = {
      price_asc: 'ORDER BY p."pdPrice" ASC',
      price_desc: 'ORDER BY p."pdPrice" DESC',
      rating_desc: 'ORDER BY p."rating" DESC NULLS LAST, p."rating_count" DESC'
    };
    sql += ` ${sortMap[sort] || 'ORDER BY p."pdId" ASC'}`;

    const result = await pool.query(sql, params);
    res.json({ success: true, products: result.rows });
  } catch (err) {
    console.error('Get products error:', err);
    res.status(500).json({ success: false, message: 'ดึงข้อมูลเมนูไม่สำเร็จ' });
  }
});

// 3. ดึงรายละเอียดเมนู 1 รายการ
router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT p."pdId", p."pdName", p."pdPrice", p."pdRemark", p."pdTypeId", p."brandId",
              p."image", p."stock", p."rating", p."rating_count", p."is_featured", p."badge_text",
              t."pdTypeName", b."brandName"
       FROM products p
       LEFT JOIN "pdTypes" t ON p."pdTypeId" = t."pdTypeId"
       LEFT JOIN brands b ON p."brandId" = b."brandId"
       WHERE p."pdId" = $1`,
      [req.params.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'ไม่พบเมนูนี้' });
    }
    res.json({ success: true, product: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 4. [Admin] เพิ่มเมนูใหม่
router.post('/', authenticateToken, requireAdmin, upload.single('image'), async (req, res) => {
  try {
    const { pdId, pdName, pdPrice, pdRemark, pdTypeId, brandId, stock, imageUrl } = req.body;
    if (!pdId || !pdName || pdPrice === undefined) {
      return res.status(400).json({ success: false, message: 'กรุณากรอกรหัส ชื่อเมนู และราคา' });
    }

    const exists = await pool.query('SELECT 1 FROM products WHERE "pdId" = $1', [pdId.trim()]);
    if (exists.rows.length > 0) {
      return res.status(400).json({ success: false, message: 'รหัสเมนูนี้มีอยู่แล้ว' });
    }

    const image = req.file ? `/uploads/${req.file.filename}` : (imageUrl || DEFAULT_IMG);

    const result = await pool.query(
      `INSERT INTO products ("pdId", "pdName", "pdPrice", "pdRemark", "pdTypeId", "brandId", "image", "stock")
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [pdId.trim(), pdName.trim(), parseFloat(pdPrice), pdRemark || '', pdTypeId || null, brandId || null, image, parseInt(stock || 50, 10)]
    );

    res.status(201).json({ success: true, message: 'เพิ่มเมนูสำเร็จ', product: result.rows[0] });
  } catch (err) {
    console.error('Create product error:', err);
    res.status(500).json({ success: false, message: 'เพิ่มเมนูไม่สำเร็จ' });
  }
});

// 5. [Admin] แก้ไขเมนูเดิม
router.put('/:id', authenticateToken, requireAdmin, upload.single('image'), async (req, res) => {
  try {
    const { id } = req.params;
    const { pdName, pdPrice, pdRemark, pdTypeId, brandId, stock, imageUrl } = req.body;

    const existing = await pool.query('SELECT * FROM products WHERE "pdId" = $1', [id]);
    if (existing.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'ไม่พบเมนูนี้' });
    }

    let image = existing.rows[0].image;
    if (req.file) image = `/uploads/${req.file.filename}`;
    else if (imageUrl && imageUrl.trim()) image = imageUrl.trim();

    const result = await pool.query(
      `UPDATE products
       SET "pdName" = COALESCE($1, "pdName"),
           "pdPrice" = COALESCE($2, "pdPrice"),
           "pdRemark" = COALESCE($3, "pdRemark"),
           "pdTypeId" = COALESCE($4, "pdTypeId"),
           "brandId" = COALESCE($5, "brandId"),
           "image" = $6,
           "stock" = COALESCE($7, "stock")
       WHERE "pdId" = $8
       RETURNING *`,
      [
        pdName ? pdName.trim() : null,
        pdPrice !== undefined ? parseFloat(pdPrice) : null,
        pdRemark !== undefined ? pdRemark : null,
        pdTypeId || null,
        brandId || null,
        image,
        stock !== undefined ? parseInt(stock, 10) : null,
        id
      ]
    );

    res.json({ success: true, message: 'แก้ไขเมนูสำเร็จ', product: result.rows[0] });
  } catch (err) {
    console.error('Update product error:', err);
    res.status(500).json({ success: false, message: 'แก้ไขเมนูไม่สำเร็จ' });
  }
});

// 6. [Admin] ลบเมนู
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM products WHERE "pdId" = $1 RETURNING "pdName"', [req.params.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'ไม่พบเมนูนี้' });
    }
    res.json({ success: true, message: `ลบเมนู "${result.rows[0].pdName}" เรียบร้อยแล้ว` });
  } catch (err) {
    res.status(500).json({ success: false, message: 'ไม่สามารถลบเมนูนี้ได้ เนื่องจากมีประวัติในบิลคำสั่งซื้อแล้ว' });
  }
});

module.exports = router;
