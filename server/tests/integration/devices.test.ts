import type TestAgent from 'supertest/lib/agent';
import pool from '../../src/db/pool';
import { changeStatus } from '../../src/services/devicesService';
import { loginAs, resetDatabase } from '../helpers';

let admin: TestAgent;

beforeEach(async () => {
    await resetDatabase();
    admin = await loginAs('admin');
});
afterAll(() => pool.end());

describe('adding devices', () => {
    test('adds a device with only an asset tag and serial', async () => {
        const response = await admin.post('/api/devices').send({ asset_tag: '1001', serial: 'ABC1' });

        expect(response.status).toBe(201);
        expect(response.body).toMatchObject({ asset_tag: '1001', serial: 'ABC1', status: 'working' });
    });

    test('blocks a duplicate asset tag', async () => {
        await admin.post('/api/devices').send({ asset_tag: '1001', serial: 'ABC1' });

        const response = await admin.post('/api/devices').send({ asset_tag: '1001', serial: 'ABC2' });

        expect(response.status).toBe(409);
    });

    test('blocks a duplicate serial even with different capital letters', async () => {
        await admin.post('/api/devices').send({ asset_tag: '1001', serial: 'ABC1' });

        const response = await admin.post('/api/devices').send({ asset_tag: '1002', serial: 'abc1' });

        expect(response.status).toBe(409);
    });
});

describe('moving devices', () => {
    beforeEach(async () => {
        await admin.post('/api/carts').send({ cart_number: 19, max_capacity: 30 });
        await admin.post('/api/devices').send({ asset_tag: '1001', serial: 'ABC1' });
        await admin.post('/api/devices').send({ asset_tag: '1002', serial: 'ABC2' });
    });

    test('warns about a taken cart label, then moves the device after confirm', async () => {
        await admin.post('/api/devices/1/move').send({ cart_number: 19, slot_number: 14 });

        const warning = await admin.post('/api/devices/2/move').send({ cart_number: 19, slot_number: 14 });
        const confirmed = await admin
            .post('/api/devices/2/move')
            .send({ cart_number: 19, slot_number: 14, confirm: true });

        expect(warning.status).toBe(409);
        expect(warning.body.existing.asset_tag).toBe('1001');
        expect(confirmed.status).toBe(200);
        expect(confirmed.body).toMatchObject({ cart_number: 19, slot_number: 14 });
    });

    test('blocks a slot above the cart capacity', async () => {
        const response = await admin
            .post('/api/devices/1/move')
            .send({ cart_number: 19, slot_number: 31, confirm: true });

        expect(response.status).toBe(400);
    });
});

describe('changing status', () => {
    beforeEach(async () => {
        await admin.post('/api/devices').send({ asset_tag: '1001', serial: 'ABC1' });
    });

    test('saves the change in the history', async () => {
        const response = await admin.post('/api/devices/1/status').send({ status: 'broken' });

        expect(response.body.status).toBe('broken');
        expect(response.body.history).toHaveLength(1);
        expect(response.body.history[0]).toMatchObject({
            old_status: 'working',
            new_status: 'broken',
            changed_by: 'admin'
        });
    });

    test('undoes the status change when the history cannot be saved', async () => {
        const missingUserId = 9999;

        await expect(changeStatus(1, 'broken', missingUserId)).rejects.toThrow();

        const response = await admin.get('/api/devices/1');
        expect(response.body.status).toBe('working');
        expect(response.body.history).toHaveLength(0);
    });
});
