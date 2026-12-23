import { type Request, type Response } from 'express';
import { requireAdmin } from '../../src/middleware/auth';

function createFakeRequest(role: string | null): Request {
    return { isAuthenticated: () => role !== null, user: { role } } as unknown as Request;
}

function createFakeResponse() {
    return { status: jest.fn().mockReturnThis(), json: jest.fn() };
}

describe('requireAdmin', () => {
    test('lets an admin continue', () => {
        const res = createFakeResponse();
        const next = jest.fn();

        requireAdmin(createFakeRequest('admin'), res as unknown as Response, next);

        expect(next).toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
    });

    test('blocks a guest', () => {
        const res = createFakeResponse();
        const next = jest.fn();

        requireAdmin(createFakeRequest('guest'), res as unknown as Response, next);

        expect(next).not.toHaveBeenCalled();
        expect(res.status).toHaveBeenCalledWith(403);
    });

    test('blocks someone who is not logged in', () => {
        const res = createFakeResponse();
        const next = jest.fn();

        requireAdmin(createFakeRequest(null), res as unknown as Response, next);

        expect(next).not.toHaveBeenCalled();
        expect(res.status).toHaveBeenCalledWith(401);
    });
});
