import { Router } from 'express';
import { createCart, getCart, getCarts } from '../controllers/cartsController';
import { validate } from '../middleware/validate';
import { cartIdRules, createCartRules } from '../validators/cartsValidators';

const cartsRouter = Router();

cartsRouter.get('/', getCarts);
cartsRouter.get('/:id', cartIdRules, validate, getCart);
cartsRouter.post('/', createCartRules, validate, createCart);

export default cartsRouter;
