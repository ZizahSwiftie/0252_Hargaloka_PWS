const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth');
const controller = require('../controllers/watchlistController');

router.use(auth);

/**
 * @swagger
 * tags:
 *   name: Watchlists
 *   description: Pantauan target harga produk milik pengguna yang login (butuh Bearer Token)
 */

/**
 * @swagger
 * /api/watchlists:
 *   get:
 *     summary: Daftar watchlist milik saya
 *     tags: [Watchlists]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: q
 *         schema:
 *           type: string
 *         description: Cari berdasarkan nama produk
 *     responses:
 *       200:
 *         description: Berhasil mengambil watchlist
 */
router.get('/', controller.list);

/**
 * @swagger
 * /api/watchlists:
 *   post:
 *     summary: Tambah produk ke watchlist
 *     tags: [Watchlists]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [product_id, target_price]
 *             properties:
 *               product_id:
 *                 type: integer
 *                 example: 1
 *               target_price:
 *                 type: integer
 *                 example: 32000
 *     responses:
 *       201:
 *         description: Produk ditambahkan ke watchlist
 *       409:
 *         description: Produk sudah ada di watchlist
 */
router.post('/', controller.create);

/**
 * @swagger
 * /api/watchlists/{id}:
 *   put:
 *     summary: Ubah target harga watchlist (hanya pemilik)
 *     tags: [Watchlists]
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
 *             required: [target_price]
 *             properties:
 *               target_price:
 *                 type: integer
 *                 example: 30000
 *     responses:
 *       200:
 *         description: Target harga berhasil diubah
 *       403:
 *         description: Bukan pemilik watchlist
 */
router.put('/:id', controller.update);

/**
 * @swagger
 * /api/watchlists/{id}:
 *   delete:
 *     summary: Hapus produk dari watchlist (hanya pemilik)
 *     tags: [Watchlists]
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
 *         description: Pantauan berhasil dihentikan
 *       403:
 *         description: Bukan pemilik watchlist
 */
router.delete('/:id', controller.remove);

module.exports = router;