import type TestAgent from 'supertest/lib/agent';
import pool from '../../src/db/pool';
import { loginAs, resetDatabase } from '../helpers';

let admin: TestAgent;

beforeEach(async () => {
    await resetDatabase();
    admin = await loginAs('admin');
    await admin.post('/api/devices').send({ asset_tag: '1001', serial: 'ABC1' });
});
afterAll(() => pool.end());

describe('repairs', () => {
    test('reports damage without changing the device status', async () => {
        const response = await admin.post('/api/devices/1/repairs').send({ damage_note: 'missing key' });
        const device = await admin.get('/api/devices/1');

        expect(response.status).toBe(201);
        expect(response.body).toMatchObject({ status: 'open', category: null, priority: null, reported_by: 'admin' });
        expect(device.body.status).toBe('working');
    });

    test('marks the device broken when asked', async () => {
        await admin.post('/api/devices/1/repairs').send({ damage_note: 'cracked screen', mark_broken: true });
        const device = await admin.get('/api/devices/1');

        expect(device.body.status).toBe('broken');
        expect(device.body.history).toHaveLength(1);
    });

    test('sets resolved_at when done and clears it when reopened', async () => {
        await admin.post('/api/devices/1/repairs').send({ damage_note: 'cracked screen' });

        const done = await admin.patch('/api/repairs/1').send({ status: 'done' });
        const reopened = await admin.patch('/api/repairs/1').send({ status: 'open' });

        expect(done.body.resolved_at).not.toBeNull();
        expect(reopened.body.resolved_at).toBeNull();
    });
});
