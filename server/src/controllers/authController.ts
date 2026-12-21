import { type NextFunction, type Request, type Response } from 'express';
import passport from '../config/passport';

export function login(req: Request, res: Response, next: NextFunction): void {
    passport.authenticate('local', (error: unknown, user: Express.User | false) => {
        if (error) {
            next(error);
            return;
        }
        if (!user) {
            res.status(401).json({ error: 'Incorrect username or password' });
            return;
        }
        req.login(user, (loginError) => {
            if (loginError) {
                next(loginError);
                return;
            }
            res.json(user);
        });
    })(req, res, next);
}

export function logout(req: Request, res: Response, next: NextFunction): void {
    req.logout((error) => {
        if (error) {
            next(error);
            return;
        }
        req.session.destroy((destroyError) => {
            if (destroyError) {
                next(destroyError);
                return;
            }
            res.clearCookie('connect.sid');
            res.status(204).end();
        });
    });
}

export function getCurrentUser(req: Request, res: Response): void {
    res.json(req.user);
}
