import { type NextFunction, type Request, type Response } from 'express';

export function requireLogin(req: Request, res: Response, next: NextFunction): void {
    if (!req.isAuthenticated()) {
        res.status(401).json({ error: 'Please log in' });
        return;
    }
    next();
}

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
    if (!req.isAuthenticated()) {
        res.status(401).json({ error: 'Please log in' });
        return;
    }
    if (req.user.role !== 'admin') {
        res.status(403).json({ error: 'Only admins can make changes' });
        return;
    }
    next();
}
