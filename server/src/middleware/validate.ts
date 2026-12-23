import { type NextFunction, type Request, type Response } from 'express';
import { validationResult } from 'express-validator';

export const POSITIVE_INTEGER = { min: 1, max: 2147483647 };

export function isNotNull(value: unknown): boolean {
    return value !== null;
}

export function validate(req: Request, res: Response, next: NextFunction): void {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        res.status(400).json({ error: errors.array()[0].msg });
        return;
    }
    next();
}
