const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth');
const controller = require('../controllers/categoryController');

router.use(auth); // semua endpoint kategori membutuhkan access token

/**
 * @swagger
 * tags:
 *   name: Categories
 *   description: Pengelolaan kategori produk (butuh Bearer Token)
 */

/**
 * @swagger
 * /api/categories:
 *   get:
 *     summary: Daftar kategori produk
 *     tags: [Categories]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: q
 *         schema:
 *           type: string
 *         description: Cari berdasarkan nama kategori
 *     responses:
 *       200:
 *         description: Berhasil mengambil daftar kategori
 *       401:
 *         description: Unauthorized
 */
router.get('/', controller.list);

/**
 * @swagger
 * /api/categories:
 *   post:
 *     summary: Tambah kategori baru
 *     tags: [Categories]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name]
 *             properties:
 *               name:
 *                 type: string
 *                 example: Sembako
 *     responses:
 *       201:
 *         description: Kategori berhasil ditambahkan
 *       400:
 *         description: Validasi gagal
 */
router.post('/', controller.create);

/**
 * @swagger
 * /api/categories/{id}:
 *   put:
 *     summary: Ubah kategori (hanya pembuat)
 *     tags: [Categories]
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
 *             required: [name]
 *             properties:
 *               name:
 *                 type: string
 *                 example: Minyak & Bumbu
 *     responses:
 *       200:
 *         description: Kategori berhasil diubah
 *       403:
 *         description: Bukan pembuat kategori
 *       404:
 *         description: Kategori tidak ditemukan
 */
router.put('/:id', controller.update);

/**
 * @swagger
 * /api/categories/{id}:
 *   delete:
 *     summary: Hapus kategori (hanya pembuat)
 *     tags: [Categories]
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
 *         description: Kategori berhasil dihapus
 *       403:
 *         description: Bukan pembuat kategori
 *       409:
 *         description: Kategori masih dipakai oleh produk
 */
router.delete('/:id', controller.remove);

module.exports = router;