const express = require("express");
const router = express.Router();
const chatbotController = require("../controllers/chatbotController");

/**
 * @swagger
 * /api/chatbot:
 *   post:
 *     summary: Kirim pesan ke Asisten Chatbot Hargaloka
 *     tags: [Chatbot]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [message]
 *             properties:
 *               message:
 *                 type: string
 *                 example: halo
 *     responses:
 *       200:
 *         description: Balasan dari chatbot
 */
router.post("/", chatbotController.chat);

module.exports = router;