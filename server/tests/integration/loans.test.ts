import type TestAgent from 'supertest/lib/agent';
import pool from '../../src/db/pool';
import { loginAs, resetDatabase } from '../helpers';

let admin: TestAgent;

beforeEach(async () => {
    await resetDatabase();
    admin = await loginAs('admin');
    await admin.post('/api/devices').send({ asset_tag: '1001', serial: 'ABC1' });
    await admin.post('/api/devices').send({ asset_tag: '1002', serial: 'ABC2' });
    await admin.post('/api/students').send({ first_name: 'Maya', last_name: 'Test', grade: 10 });
    await admin.post('/api/students').send({ first_name: 'Jordan', last_name: 'Test', grade: 11 });
});
afterAll(() => pool.end());

describe('loans', () => {
    test('assigns a device to a student', async () => {
        const response = await admin.post('/api/devices/1/assign').send({ student_id: 1 });

        expect(response.status).toBe(200);
        expect(response.body.assigned_to).toBe('Maya Test');
    });

    test('blocks a device that is already assigned', async () => {
        await admin.post('/api/devices/1/assign').send({ student_id: 1 });

        const response = await admin.post('/api/devices/1/assign').send({ student_id: 2 });
        const device = await admin.get('/api/devices/1');

        expect(response.status).toBe(409);
        expect(device.body.assigned_to).toBe('Maya Test');
    });

    test('blocks a broken device', async () => {
        await admin.post('/api/devices/1/status').send({ status: 'broken' });

        const response = await admin.post('/api/devices/1/assign').send({ student_id: 1 });

        expect(response.status).toBe(409);
    });

    test('warns about a second device, then assigns it after confirm', async () => {
        await admin.post('/api/devices/1/assign').send({ student_id: 1 });

        const warning = await admin.post('/api/devices/2/assign').send({ student_id: 1 });
        const confirmed = await admin.post('/api/devices/2/assign').send({ student_id: 1, confirm: true });

        expect(warning.status).toBe(409);
        expect(warning.body.existing.asset_tag).toBe('1001');
        expect(confirmed.status).toBe(200);
        expect(confirmed.body.assigned_to).toBe('Maya Test');
    });

    test('returns a device and keeps the old loan', async () => {
        await admin.post('/api/devices/1/assign').send({ student_id: 1 });

        const response = await admin.post('/api/devices/1/return');
        const student = await admin.get('/api/students/1');

        expect(response.status).toBe(200);
        expect(response.body.assigned_to).toBeNull();
        expect(student.body.loans).toHaveLength(1);
        expect(student.body.loans[0].returned_at).not.toBeNull();
    });
});
