import type TestAgent from 'supertest/lib/agent';
import pool from '../../src/db/pool';
import { loginAs, resetDatabase } from '../helpers';

let admin: TestAgent;

beforeEach(async () => {
    await resetDatabase();
    admin = await loginAs('admin');
    await admin.post('/api/carts').send({ cart_number: 19 });
});
afterAll(() => pool.end());

describe('deleting carts', () => {
    test('deletes an empty cart', async () => {
        const response = await admin.delete('/api/carts/1');
        const cart = await admin.get('/api/carts/1');

        expect(response.status).toBe(204);
        expect(cart.status).toBe(404);
    });

    test('blocks deleting a cart that has devices', async () => {
        await admin.post('/api/devices').send({ asset_tag: '1001', serial: 'ABC1' });
        await admin.post('/api/devices/1/move').send({ cart_number: 19, slot_number: 1 });

        const response = await admin.delete('/api/carts/1');
        const cart = await admin.get('/api/carts/1');

        expect(response.status).toBe(409);
        expect(cart.body.devices).toHaveLength(1);
    });
});
