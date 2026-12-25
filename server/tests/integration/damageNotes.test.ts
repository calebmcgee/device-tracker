import type TestAgent from 'supertest/lib/agent';
import pool from '../../src/db/pool';
import { loginAs, resetDatabase } from '../helpers';

const mockCreate = jest.fn();
jest.mock('@google/genai', () => ({
    GoogleGenAI: jest.fn(() => ({ interactions: { create: mockCreate } }))
}));

let admin: TestAgent;

beforeEach(async () => {
    process.env.GEMINI_API_KEY = 'fake-key';
    mockCreate.mockReset();
    jest.spyOn(console, 'error').mockImplementation(() => {});
    await resetDatabase();
    admin = await loginAs('admin');
    await admin.post('/api/devices').send({ asset_tag: '1001', serial: 'ABC1' });
});
afterEach(() => {
    delete process.env.GEMINI_API_KEY;
    jest.restoreAllMocks();
});
afterAll(() => pool.end());

describe('damage notes', () => {
    test('saves the category and priority from the AI', async () => {
        mockCreate.mockResolvedValue({ output_text: '{"category":"keyboard","priority":"high"}' });

        const response = await admin.post('/api/devices/1/repairs').send({ damage_note: 'half the keys are dead' });

        expect(response.status).toBe(201);
        expect(response.body).toMatchObject({ category: 'keyboard', priority: 'high', status: 'open' });
        expect(mockCreate.mock.calls[0][0].input).toBe('half the keys are dead');
    });

    test('still saves the repair when the AI fails', async () => {
        mockCreate.mockRejectedValue(new Error('AI is down'));

        const response = await admin.post('/api/devices/1/repairs').send({ damage_note: 'cracked screen' });

        expect(response.status).toBe(201);
        expect(response.body).toMatchObject({ damage_note: 'cracked screen', category: null, priority: null });
    });

    test('ignores an answer that is not on the list', async () => {
        mockCreate.mockResolvedValue({ output_text: '{"category":"banana","priority":"high"}' });

        const response = await admin.post('/api/devices/1/repairs').send({ damage_note: 'cracked screen' });

        expect(response.status).toBe(201);
        expect(response.body).toMatchObject({ category: null, priority: null });
    });
});
