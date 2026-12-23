import bcrypt from 'bcrypt';
import request from 'supertest';
import app from '../src/app';
import pool from '../src/db/pool';

const PASSWORD = 'test-password';

export async function resetDatabase(): Promise<void> {
    const hash = await bcrypt.hash(PASSWORD, 4);
    await pool.query(
        'TRUNCATE users, students, carts, devices, loans, status_history, repairs, session RESTART IDENTITY'
    );
    await pool.query(
        "INSERT INTO users (username, password_hash, role) VALUES ('admin', $1, 'admin'), ('guest', $1, 'guest')",
        [hash]
    );
}

export async function loginAs(username: 'admin' | 'guest') {
    const agent = request.agent(app);
    await agent.post('/api/auth/login').send({ username, password: PASSWORD }).expect(200);
    return agent;
}
