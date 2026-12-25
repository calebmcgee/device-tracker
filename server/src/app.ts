import path from 'node:path';
import connectPgSimple from 'connect-pg-simple';
import express, { type NextFunction, type Request, type Response } from 'express';
import session from 'express-session';
import passport from './config/passport';
import pool from './db/pool';
import { requireLogin } from './middleware/auth';
import authRouter from './routes/authRouter';
import cartRoutes from './routes/cartsRouter';
import devicesRouter from './routes/devicesRouter';
import repairsRouter from './routes/repairsRouter';
import studentsRouter from './routes/studentsRouter';

const SESSION_SECRET = process.env.SESSION_SECRET;
if (!SESSION_SECRET) {
    throw new Error('SESSION_SECRET must be set in .env');
}

const SEVEN_DAYS = 7 * 24 * 60 * 60 * 1000;
const CLIENT_DIST = path.join(__dirname, '../../client/dist');
const PgSession = connectPgSimple(session);

const app = express();

app.use(express.json());
app.use(
    session({
        store: new PgSession({ pool }),
        secret: SESSION_SECRET,
        resave: false,
        saveUninitialized: false,
        cookie: {
            maxAge: SEVEN_DAYS,
            httpOnly: true,
            sameSite: 'lax',
            secure: process.env.NODE_ENV === 'production'
        }
    })
);
app.use(passport.initialize());
app.use(passport.session());

app.get('/api/health', (req: Request, res: Response) => {
    res.json({ status: 'ok' });
});

app.use('/api/auth', authRouter);
app.use('/api/carts', requireLogin, cartRoutes);
app.use('/api/devices', requireLogin, devicesRouter);
app.use('/api/students', requireLogin, studentsRouter);
app.use('/api/repairs', requireLogin, repairsRouter);
app.use('/api', (req: Request, res: Response) => {
    res.status(404).json({ error: 'Not found' });
});

app.use(express.static(CLIENT_DIST));
app.get('/*path', (req: Request, res: Response) => {
    res.sendFile(path.join(CLIENT_DIST, 'index.html'));
});

app.use((error: unknown, req: Request, res: Response, next: NextFunction) => {
    if (error instanceof SyntaxError) {
        res.status(400).json({ error: 'Request body must be valid JSON' });
        return;
    }
    console.error(error);
    res.status(500).json({ error: 'Something went wrong' });
});

export default app;
