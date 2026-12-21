import express, { type Request, type Response } from 'express';
import cartRoutes from './routes/cartsRouter';
import devicesRouter from './routes/devicesRouter';

const app = express();

app.use(express.json());

app.get('/api/health', (req: Request, res: Response) => {
    res.json({ status: 'ok' });
});

app.use('/api/carts', cartRoutes);
app.use('/api/devices', devicesRouter);

export default app;
