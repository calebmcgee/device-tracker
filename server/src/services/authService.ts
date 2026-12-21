import pool from '../db/pool';

type User = {
    id: number;
    username: string;
    role: string;
};

type UserWithPassword = User & { password_hash: string };

export async function getUserByUsername(username: string): Promise<UserWithPassword | null> {
    const result = await pool.query<UserWithPassword>(
        'SELECT id, username, role, password_hash FROM users WHERE username = $1',
        [username]
    );
    return result.rows[0] ?? null;
}

export async function getUserById(id: number): Promise<User | null> {
    const result = await pool.query<User>('SELECT id, username, role FROM users WHERE id = $1', [id]);
    return result.rows[0] ?? null;
}
