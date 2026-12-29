const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth');
const controller = require('../controllers/productController');

router.use(auth);

/**
 * @swagger
 * tags:
 *   name: Products
 *   description: Pengelolaan produk dan perbandingan harga antar toko (butuh Bearer Token)
 */

/**
 * @swagger
 * /api/products:
 *   get:
 *     summary: Daftar produk beserta harga termurah terbaru
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: q
 *         schema:
 *           type: string
 *         description: Cari nama atau merek produk
 *       - in: query
 *         name: category_id
 *         schema:
 *           type: integer
 *         description: Filter berdasarkan ID kategori
 *     responses:
 *       200:
 *         description: Berhasil mengambil daftar produk
 */
router.get('/', controller.list);

/**
 * @swagger
 * /api/products/{id}/prices:
 *   get:
 *     summary: Perbandingan harga terbaru per toko (diurutkan dari termurah)
 *     tags: [Products]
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
 *         description: Daftar perbandingan harga berhasil diambil
 *       404:
 *         description: Produk tidak ditemukan
 */
router.get('/:id/prices', controller.prices);

/**
 * @swagger
 * /api/products/{id}:
 *   get:
 *     summary: Detail produk berdasarkan ID
 *     tags: [Products]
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
 *         description: Detail produk ditemukan
 *       404:
 *         description: Produk tidak ditemukan
 */
router.get('/:id', controller.detail);

/**
 * @swagger
 * /api/products:
 *   post:
 *     summary: Tambah produk baru
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, category_id]
 *             properties:
 *               name:
 *                 type: string
 *                 example: Minyak Goreng Sunco
 *               brand:
 *                 type: string
 *                 example: Sunco
 *               size_label:
 *                 type: string
 *                 example: 2 liter
 *               category_id:
 *                 type: integer
 *                 example: 1
 *     responses:
 *       201:
 *         description: Produk berhasil ditambahkan
 */
router.post('/', controller.create);

/**
 * @swagger
 * /api/products/{id}:
 *   put:
 *     summary: Ubah produk (hanya pembuat)
 *     tags: [Products]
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
 *             required: [name, category_id]
 *             properties:
 *               name:
 *                 type: string
 *               brand:
 *                 type: string
 *               size_label:
 *                 type: string
 *               category_id:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Produk berhasil diubah
 *       403:
 *         description: Bukan pembuat produk
 */
router.put('/:id', controller.update);

/**
 * @swagger
 * /api/products/{id}:
 *   delete:
 *     summary: Hapus produk (hanya pembuat)
 *     tags: [Products]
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
 *         description: Produk berhasil dihapus
 *       409:
 *         description: Produk masih dipakai laporan harga atau watchlist
 */
router.delete('/:id', controller.remove);

module.exports = router;