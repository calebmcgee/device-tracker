import { Router } from 'express';
import { createCart, deleteCart, getCart, getCarts } from '../controllers/cartsController';
import { requireAdmin } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { cartIdRules, createCartRules } from '../validators/cartsValidators';

const cartsRouter = Router();

cartsRouter.get('/', getCarts);
cartsRouter.get('/:id', cartIdRules, validate, getCart);
cartsRouter.post('/', requireAdmin, createCartRules, validate, createCart);
cartsRouter.delete('/:id', requireAdmin, cartIdRules, validate, deleteCart);

export default cartsRouter;
