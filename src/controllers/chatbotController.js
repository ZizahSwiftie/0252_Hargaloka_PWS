exports.chat = async (req, res) => {
  try {
    const { message } = req.body;
    if (!message || typeof message !== "string") {
      return res.status(400).json({
        success: false,
        message: "Pesan tidak boleh kosong.",
      });
    }

    const q = message.toLowerCase();
    let reply =
      "Halo! Saya Asisten Hargaloka. Anda bisa menanyakan info harga, produk, kategori, promo, atau cara penggunaan API.";

    if (q.includes("halo") || q.includes("hai") || q.includes("hi")) {
      reply =
        "Halo! Ada yang bisa Asisten Hargaloka bantu hari ini? Misalnya: 'cek harga', 'kategori', atau 'swagger'.";
    } else if (q.includes("harga") || q.includes("produk")) {
      reply =
        "Untuk melihat daftar dan perbandingan harga terbaru, silakan gunakan endpoint GET /api/products di Hargaloka.";
    } else if (q.includes("kategori")) {
      reply =
        "Daftar kategori produk tersedia melalui endpoint GET /api/categories.";
    } else if (q.includes("swagger") || q.includes("api") || q.includes("docs")) {
      reply =
        "Dokumentasi lengkap REST API Hargaloka tersedia di endpoint /api-docs (Swagger UI).";
    } else if (q.includes("terima kasih") || q.includes("makasih")) {
      reply = "Sama-sama! Senang bisa membantu di Hargaloka.";
    }

    return res.status(200).json({
      success: true,
      data: {
        userMessage: message,
        botReply: reply,
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Terjadi kesalahan pada chatbot.",
      error: error.message,
    });
  }
};