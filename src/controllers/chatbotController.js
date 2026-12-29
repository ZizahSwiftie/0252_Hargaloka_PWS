const db = require('../config/db');

// Format angka ke Rupiah (misal: 35000 -> "Rp 35.000")
const formatRupiah = (angka) =>
    new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(angka);

// Kata umum yang diabaikan saat mencari produk/toko di kalimat user
const STOP_WORDS = new Set([
    'berapa', 'harga', 'cek', 'cari', 'info', 'tanya', 'dong', 'ya', 'yah',
    'di', 'ke', 'dari', 'yang', 'yg', 'untuk', 'buat', 'ada', 'gak', 'nggak',
    'tidak', 'tolong', 'bisa', 'mau', 'lihat', 'tampilkan', 'daftar', 'termurah',
    'paling', 'murah', 'mahal', 'produk', 'barang', 'toko', 'mana', 'dimana',
    'sekarang', 'terbaru', 'ini', 'itu', 'dan', 'atau', 'dengan', 'adalah',
    'apa', 'bagaimana', 'gimana', 'kak', 'min', 'bot', 'asisten', 'hargaloka',
]);

exports.chat = async (req, res) => {
    try {
        const { message } = req.body;
        if (!message || typeof message !== 'string' || !message.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Pesan tidak boleh kosong.',
            });
        }

        const raw = message.trim();
        const q = raw.toLowerCase();

        // 1. Sapaan / bantuan umum
        if (/^(halo|hai|hi|hello|assalamualaikum|pagi|siang|sore|malam)\b/.test(q) && q.split(/\s+/).length <= 3) {
            return res.status(200).json({
                success: true,
                data: {
                    userMessage: raw,
                    botReply:
                        'Halo! Saya Asisten Hargaloka. Coba ketik nama produk atau toko yang ingin dicek, misalnya:\n• "berapa harga minyak sunco di indomaret?"\n• "cek harga beras"\n• "kategori"',
                    timestamp: new Date().toISOString(),
                },
            });
        }

        if (q.includes('terima kasih') || q.includes('makasih') || q.includes('thanks')) {
            return res.status(200).json({
                success: true,
                data: {
                    userMessage: raw,
                    botReply: 'Sama-sama! Senang bisa membantu membandingkan harga di Hargaloka.',
                    timestamp: new Date().toISOString(),
                },
            });
        }

        if (q.includes('swagger') || q.includes('docs') || q.includes('dokumentasi')) {
            return res.status(200).json({
                success: true,
                data: {
                    userMessage: raw,
                    botReply: 'Dokumentasi lengkap REST API Hargaloka dapat diakses di /api-docs (Swagger UI).',
                    timestamp: new Date().toISOString(),
                },
            });
        }

        // 2. Jika user menanyakan daftar kategori
        if (q.includes('kategori')) {
            const [cats] = await db.query('SELECT name FROM categories ORDER BY name ASC');
            const reply =
                cats.length > 0
                    ? `Daftar kategori di Hargaloka:\n• ${cats.map((c) => c.name).join('\n• ')}`
                    : 'Belum ada kategori yang terdaftar di database.';

            return res.status(200).json({
                success: true,
                data: { userMessage: raw, botReply: reply, timestamp: new Date().toISOString() },
            });
        }

        // 3. Jika user menanyakan daftar toko
        if (q.includes('toko') && !q.includes('harga') && !q.includes('berapa')) {
            const [stores] = await db.query('SELECT name, address FROM stores ORDER BY name ASC LIMIT 10');
            const reply =
                stores.length > 0
                    ? `Berikut beberapa toko yang terdaftar di Hargaloka:\n${stores
                          .map((s) => `• ${s.name}${s.address ? ` (${s.address})` : ''}`)
                          .join('\n')}`
                    : 'Belum ada toko yang terdaftar di database.';

            return res.status(200).json({
                success: true,
                data: { userMessage: raw, botReply: reply, timestamp: new Date().toISOString() },
            });
        }

        // 4. Ambil kata kunci penting dari kalimat user (hilangkan tanda baca & stop words)
        const keywords = q
            .replace(/[^a-z0-9\s]/g, ' ')
            .split(/\s+/)
            .filter((w) => w.length >= 2 && !STOP_WORDS.has(w));

        if (keywords.length === 0) {
            return res.status(200).json({
                success: true,
                data: {
                    userMessage: raw,
                    botReply:
                        'Saya bisa membantu mencari harga dari database Hargaloka. Coba sebutkan nama produknya, misalnya: "harga minyak sunco" atau "beras indomaret".',
                    timestamp: new Date().toISOString(),
                },
            });
        }

        // 5. Cari di tabel price_reports + products + stores (prioritaskan harga termurah & terbaru)
        const conditions = keywords.map(
            () => '(p.name LIKE ? OR p.brand LIKE ? OR s.name LIKE ? OR s.address LIKE ?)'
        );
        const params = [];
        keywords.forEach((kw) => {
            const pattern = `%${kw}%`;
            params.push(pattern, pattern, pattern, pattern);
        });

        const sql = `
            SELECT
                p.name AS product_name,
                p.brand AS product_brand,
                p.size_label AS product_size,
                s.name AS store_name,
                s.address AS store_address,
                r.price,
                DATE_FORMAT(r.reported_at, '%Y-%m-%d %H:%i') AS reported_at
            FROM price_reports r
            JOIN products p ON p.id = r.product_id
            JOIN stores s ON s.id = r.store_id
            WHERE ${conditions.join(' AND ')}
            ORDER BY r.price ASC, r.reported_at DESC
            LIMIT 5
        `;

        let [rows] = await db.query(sql, params);

        // Fallback: jika pencarian AND terlalu ketat (0 hasil), coba pakai OR
        if (rows.length === 0 && keywords.length > 1) {
            const sqlOr = `
                SELECT
                    p.name AS product_name,
                    p.brand AS product_brand,
                    p.size_label AS product_size,
                    s.name AS store_name,
                    s.address AS store_address,
                    r.price,
                    DATE_FORMAT(r.reported_at, '%Y-%m-%d %H:%i') AS reported_at
                FROM price_reports r
                JOIN products p ON p.id = r.product_id
                JOIN stores s ON s.id = r.store_id
                WHERE ${conditions.join(' OR ')}
                ORDER BY r.price ASC, r.reported_at DESC
                LIMIT 5
            `;
            [rows] = await db.query(sqlOr, params);
        }

        let reply;
        if (rows.length > 0) {
            const lines = rows.map((r, i) => {
                const detailProduk = [r.product_name, r.product_brand, r.product_size]
                    .filter(Boolean)
                    .join(' ');
                const badge = i === 0 ? ' (Termurah)' : '';
                return `• ${detailProduk} di ${r.store_name}: ${formatRupiah(r.price)}${badge}\n  Dilaporkan: ${r.reported_at}`;
            });
            reply = `Ini hasil harga yang saya temukan di database Hargaloka:\n${lines.join('\n')}`;
        } else {
            // Cek apakah produknya ada tapi belum ada laporan harga
            const prodCond = keywords.map(() => '(name LIKE ? OR brand LIKE ?)').join(' OR ');
            const prodParams = [];
            keywords.forEach((kw) => prodParams.push(`%${kw}%`, `%${kw}%`));

            const [products] = await db.query(
                `SELECT name, brand, size_label FROM products WHERE ${prodCond} LIMIT 5`,
                prodParams
            );

            if (products.length > 0) {
                const list = products
                    .map((p) => `• ${[p.name, p.brand, p.size_label].filter(Boolean).join(' ')}`)
                    .join('\n');
                reply = `Produk berikut ditemukan, tetapi belum memiliki laporan harga:\n${list}`;
            } else {
                reply = `Maaf, belum ditemukan data produk atau laporan harga untuk "${raw}". Coba gunakan kata kunci yang lebih singkat.`;
            }
        }

        return res.status(200).json({
            success: true,
            data: {
                userMessage: raw,
                botReply: reply,
                timestamp: new Date().toISOString(),
            },
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Terjadi kesalahan pada chatbot.',
            error: error.message,
        });
    }
};