import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Client } from 'pg';

export default async function globalSetup(): Promise<void> {
    const { DATABASE_URL } = process.env;
    if (!DATABASE_URL || !new URL(DATABASE_URL).pathname.endsWith('_test')) {
        throw new Error('Tests delete all data, so the database name must end in _test');
    }

    const schema = readFileSync(join(__dirname, '../src/db/schema.sql'), 'utf8');
    const client = new Client({ connectionString: DATABASE_URL });
    await client.connect();
    await client.query('DROP SCHEMA public CASCADE');
    await client.query('CREATE SCHEMA public');
    await client.query(schema);
    await client.end();
}
