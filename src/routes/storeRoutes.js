const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth');
const controller = require('../controllers/storeController');

router.use(auth);

/**
 * @swagger
 * tags:
 *   name: Stores
 *   description: Pengelolaan data toko (butuh Bearer Token)
 */

/**
 * @swagger
 * /api/stores:
 *   get:
 *     summary: Daftar toko
 *     tags: [Stores]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: q
 *         schema:
 *           type: string
 *         description: Cari berdasarkan nama toko
 *     responses:
 *       200:
 *         description: Berhasil mengambil daftar toko
 */
router.get('/', controller.list);

/**
 * @swagger
 * /api/stores/{id}:
 *   get:
 *     summary: Detail toko berdasarkan ID
 *     tags: [Stores]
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
 *         description: Detail toko ditemukan
 *       404:
 *         description: Toko tidak ditemukan
 */
router.get('/:id', controller.detail);

/**
 * @swagger
 * /api/stores:
 *   post:
 *     summary: Tambah toko baru
 *     tags: [Stores]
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
 *                 example: Indomaret Kasihan
 *               address:
 *                 type: string
 *                 example: Jl. Brawijaya, Tamantirto
 *               store_type:
 *                 type: string
 *                 example: Minimarket
 *     responses:
 *       201:
 *         description: Toko berhasil ditambahkan
 */
router.post('/', controller.create);

/**
 * @swagger
 * /api/stores/{id}:
 *   put:
 *     summary: Ubah data toko (hanya pembuat)
 *     tags: [Stores]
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
 *               address:
 *                 type: string
 *               store_type:
 *                 type: string
 *     responses:
 *       200:
 *         description: Toko berhasil diubah
 *       403:
 *         description: Bukan pembuat toko
 */
router.put('/:id', controller.update);

/**
 * @swagger
 * /api/stores/{id}:
 *   delete:
 *     summary: Hapus toko (hanya pembuat)
 *     tags: [Stores]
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
 *         description: Toko berhasil dihapus
 *       409:
 *         description: Toko masih dipakai oleh laporan harga
 */
router.delete('/:id', controller.remove);

module.exports = router;