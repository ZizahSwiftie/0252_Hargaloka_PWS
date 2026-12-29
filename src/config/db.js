const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.DATABASE_URL ? { rejectUnauthorized: false } : false,
});

// Helper: ubah placeholder MySQL (?) menjadi PostgreSQL ($1, $2, ...)
const toPgQuery = (sql) => {
    let idx = 0;
    return sql.replace(/\?/g, () => `$${++idx}`);
};

const query = async (sql, params = []) => {
    let pgSql = toPgQuery(sql);

    // Ganti DATE_FORMAT MySQL ke TO_CHAR PostgreSQL jika ada
    pgSql = pgSql.replace(
        /DATE_FORMAT\s*\(\s*([^,]+)\s*,\s*'%Y-%m-%d %H:%i:%s'\s*\)/gi,
        "TO_CHAR($1, 'YYYY-MM-DD HH24:MI:SS')"
    );
    pgSql = pgSql.replace(
        /DATE_FORMAT\s*\(\s*([^,]+)\s*,\s*'%Y-%m-%d %H:%i'\s*\)/gi,
        "TO_CHAR($1, 'YYYY-MM-DD HH24:MI')"
    );

    const isInsert = /^\s*INSERT\s+INTO/i.test(pgSql);
    if (isInsert && !/RETURNING\s+/i.test(pgSql)) {
        pgSql = pgSql.replace(/;?\s*$/, ' RETURNING id');
    }

    const res = await pool.query(pgSql, params);

    if (isInsert) {
        return [{ insertId: res.rows[0]?.id, rowCount: res.rowCount }, res.fields];
    }

    return [res.rows, res.fields];
};

module.exports = {
    query,
    pool,
};