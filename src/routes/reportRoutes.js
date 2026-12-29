const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth');
const controller = require('../controllers/reportController');

router.use(auth);

/**
 * @swagger
 * tags:
 *   name: PriceReports
 *   description: Laporan harga produk di berbagai toko (butuh Bearer Token)
 */

/**
 * @swagger
 * /api/price-reports:
 *   get:
 *     summary: Daftar laporan harga
 *     tags: [PriceReports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: q
 *         schema:
 *           type: string
 *         description: Cari nama produk atau toko
 *       - in: query
 *         name: product_id
 *         schema:
 *           type: integer
 *       - in: query
 *         name: store_id
 *         schema:
 *           type: integer
 *       - in: query
 *         name: mine
 *         schema:
 *           type: boolean
 *         description: Tampilkan hanya laporan milik saya
 *     responses:
 *       200:
 *         description: Berhasil mengambil daftar laporan harga
 */
router.get('/', controller.list);

/**
 * @swagger
 * /api/price-reports/{id}:
 *   get:
 *     summary: Detail laporan harga
 *     tags: [PriceReports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Detail laporan ditemukan
 *       404:
 *         description: Laporan tidak ditemukan
 */
router.get('/:id', controller.detail);

/**
 * @swagger
 * /api/price-reports:
 *   post:
 *     summary: Tambah laporan harga baru
 *     tags: [PriceReports]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [product_id, store_id, price]
 *             properties:
 *               product_id:
 *                 type: integer
 *                 example: 1
 *               store_id:
 *                 type: integer
 *                 example: 1
 *               price:
 *                 type: integer
 *                 example: 36000
 *               note:
 *                 type: string
 *                 example: Promo akhir pekan
 *     responses:
 *       201:
 *         description: Laporan harga berhasil ditambahkan
 */
router.post('/', controller.create);

/**
 * @swagger
 * /api/price-reports/{id}:
 *   put:
 *     summary: Ubah laporan harga (hanya pembuat)
 *     tags: [PriceReports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [product_id, store_id, price]
 *             properties:
 *               product_id:
 *                 type: integer
 *               store_id:
 *                 type: integer
 *               price:
 *                 type: integer
 *               note:
 *                 type: string
 *     responses:
 *       200:
 *         description: Laporan harga berhasil diubah
 *       403:
 *         description: Bukan pembuat laporan
 */
router.put('/:id', controller.update);

/**
 * @swagger
 * /api/price-reports/{id}:
 *   delete:
 *     summary: Hapus laporan harga (hanya pembuat)
 *     tags: [PriceReports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Laporan harga berhasil dihapus
 *       403:
 *         description: Bukan pembuat laporan
 */
router.delete('/:id', controller.remove);

module.exports = router;