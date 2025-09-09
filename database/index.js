const { Pool } = require("pg");
require("dotenv").config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL, // Neon connection string
  ssl: { rejectUnauthorized: false } // ✅ required for Neon
});

// Test the connection
pool.connect()
  .then(client => {
    console.log("Connected to Neon Postgres ✅");
    client.release();
  })
  .catch(err => {
    console.error("Database connection failed ❌:", err.stack);
  });

module.exports = pool;
