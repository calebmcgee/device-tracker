import { Router } from 'express';
import { createCart, getCart, getCarts } from '../controllers/cartsController';

const cartsRouter = Router();

cartsRouter.get('/', getCarts);
cartsRouter.get('/:id', getCart);
cartsRouter.post('/', createCart);

export default cartsRouter;
