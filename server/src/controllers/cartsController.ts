import { type Request, type Response } from 'express';
import * as cartService from '../services/cartsService';

const MAX_INTEGER = 2147483647;

function isPositiveInteger(value: unknown): boolean {
    return typeof value === 'number' && Number.isInteger(value) && value > 0 && value <= MAX_INTEGER;
}

export async function getCarts(req: Request, res: Response): Promise<void> {
    const carts = await cartService.getAllCarts();
    res.json(carts);
}

export async function getCart(req: Request, res: Response): Promise<void> {
    const id = Number(req.params.id);
    if (!isPositiveInteger(id)) {
        res.status(400).json({ error: 'Cart id must be a positive whole number' });
        return;
    }

    const cart = await cartService.getCartById(id);
    if (!cart) {
        res.status(404).json({ error: 'Cart not found' });
        return;
    }
    res.json(cart);
}

export async function createCart(req: Request, res: Response): Promise<void> {
    const { cart_number, room_number = null, max_capacity = 30 } = req.body ?? {};

    if (!isPositiveInteger(cart_number)) {
        res.status(400).json({ error: 'Cart number must be a positive whole number' });
        return;
    }
    if (room_number !== null && typeof room_number !== 'string') {
        res.status(400).json({ error: 'Room number must be text' });
        return;
    }
    if (!isPositiveInteger(max_capacity)) {
        res.status(400).json({ error: 'Max capacity must be a positive whole number' });
        return;
    }

    const cart = await cartService.createCart(cart_number, room_number, max_capacity);
    if (!cart) {
        res.status(409).json({ error: `Cart ${cart_number} already exists` });
        return;
    }
    res.status(201).json(cart);
}
