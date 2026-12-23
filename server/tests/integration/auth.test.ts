import request from 'supertest';
import app from '../../src/app';
import pool from '../../src/db/pool';
import { loginAs, resetDatabase } from '../helpers';

beforeEach(resetDatabase);
afterAll(() => pool.end());

describe('login and roles', () => {
    test('rejects a wrong password', async () => {
        const response = await request(app).post('/api/auth/login').send({ username: 'admin', password: 'wrong' });

        expect(response.status).toBe(401);
    });

    test('blocks requests without a login', async () => {
        const response = await request(app).get('/api/devices');

        expect(response.status).toBe(401);
    });

    test('lets a guest view but not add devices', async () => {
        const guest = await loginAs('guest');

        const viewResponse = await guest.get('/api/devices');
        const addResponse = await guest.post('/api/devices').send({ asset_tag: '1001', serial: 'ABC1' });

        expect(viewResponse.status).toBe(200);
        expect(addResponse.status).toBe(403);
    });
});
