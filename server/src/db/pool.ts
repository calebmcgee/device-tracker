import { Pool } from 'pg';

export const UNIQUE_VIOLATION = '23505';

const pool = new Pool({
    connectionString: process.env.DATABASE_URL
});

export default pool;
