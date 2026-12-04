import pool from '../config/db.js';
import { createSchema } from './schema.js';
import { seedNoticias } from './seeds/noticias.seed.js';

export async function initDatabase() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query("SELECT pg_advisory_xact_lock(hashtext('pelucia:bootstrap'))");
    const { rows: [schema] } = await client.query("SELECT to_regclass('noticias') AS noticias");
    await createSchema(client);
    if (!schema.noticias) await seedNoticias(client);
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}
