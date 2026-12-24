import { type Request, type Response } from 'express';
import { matchedData } from 'express-validator';
import * as cartService from '../services/cartsService';

export async function getCarts(req: Request, res: Response): Promise<void> {
    const carts = await cartService.getAllCarts();
    res.json(carts);
}

export async function getCart(req: Request, res: Response): Promise<void> {
    const { id } = matchedData(req);

    const cart = await cartService.getCartById(id);
    if (!cart) {
        res.status(404).json({ error: 'Cart not found' });
        return;
    }
    res.json(cart);
}

export async function createCart(req: Request, res: Response): Promise<void> {
    const { cart_number, room_number = null, max_capacity = 30 } = matchedData(req);

    const cart = await cartService.createCart(cart_number, room_number, max_capacity);
    if (!cart) {
        res.status(409).json({ error: `Cart ${cart_number} already exists` });
        return;
    }
    res.status(201).json(cart);
}

export async function deleteCart(req: Request, res: Response): Promise<void> {
    const { id } = matchedData(req);

    const cart = await cartService.getCartById(id);
    if (!cart) {
        res.status(404).json({ error: 'Cart not found' });
        return;
    }

    const deleted = await cartService.deleteCart(id);
    if (!deleted) {
        res.status(409).json({ error: `Cart ${cart.cart_number} still has devices in it (${cart.devices.length})` });
        return;
    }
    res.status(204).end();
}
