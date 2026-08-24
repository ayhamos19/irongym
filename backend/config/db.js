import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
dotenv.config();

export const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASS || '',
  database: process.env.DB_NAME || 'irongym',
  port: process.env.DB_PORT || 3306,
  waitForConnections: true,
  connectionLimit: 5,
  queueLimit: 0,
  connectTimeout: 15000,
  decimalNumbers: true,
});

// Log pool-level errors instead of letting them crash the process (e.g. a brief
// network blip to a remote host like Clever Cloud/db4free).
pool.on('error', (err) => {
  console.error('MySQL pool error (non-fatal):', err.message);
});

// Ensure profile columns / role enum exist (mirrors legacy PHP migration helper)
export async function ensureSchema() {
  try {
    const [cols] = await pool.query('SHOW COLUMNS FROM users');
    const names = cols.map((c) => c.Field);
    if (!names.includes('date_naissance')) {
      await pool.query('ALTER TABLE users ADD COLUMN date_naissance DATE NULL AFTER telephone');
    }
    if (!names.includes('sexe')) {
      await pool.query(
        "ALTER TABLE users ADD COLUMN sexe ENUM('homme','femme','autre','non_precise') DEFAULT 'non_precise' AFTER date_naissance"
      );
    }
    const [roleCol] = await pool.query("SHOW COLUMNS FROM users LIKE 'role'");
    if (roleCol[0] && !roleCol[0].Type.includes('subadmin')) {
      await pool.query("ALTER TABLE users MODIFY role ENUM('membre','admin','subadmin') DEFAULT 'membre'");
    }
    await pool.query(`CREATE TABLE IF NOT EXISTS paiements (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      abonnement_id INT NOT NULL,
      montant DECIMAL(10,2) NOT NULL,
      methode VARCHAR(50) NOT NULL DEFAULT 'carte',
      reference VARCHAR(40) NOT NULL UNIQUE,
      statut ENUM('paye','echoue') DEFAULT 'paye',
      date_paiement TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (abonnement_id) REFERENCES abonnements(id)
    )`);
  } catch (e) {
    console.warn('Schema check skipped/failed (non-fatal):', e.message);
  }
}
