import express, { type Request, type Response } from 'express';
import cartRoutes from './routes/cartsRouter';

const app = express();

app.use(express.json());

app.get('/api/health', (req: Request, res: Response) => {
    res.json({ status: 'ok' });
});

app.use('/api/carts', cartRoutes);

export default app;
