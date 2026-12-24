import { DatabaseError } from 'pg';
import pool, { FOREIGN_KEY_VIOLATION } from '../db/pool';

type Cart = {
    id: number;
    cart_number: number;
    room_number: string | null;
    max_capacity: number;
};

type CartWithCount = Cart & { device_count: number };

type CartDevice = {
    id: number;
    asset_tag: string;
    serial: string;
    item_type: string | null;
    brand: string | null;
    model: string | null;
    status: string;
    slot_number: number;
};

type CartWithDevices = Cart & { devices: CartDevice[] };

export async function getAllCarts(): Promise<CartWithCount[]> {
    const result = await pool.query<CartWithCount>(
        `SELECT carts.*, COUNT(devices.id)::int AS device_count
        FROM carts
        LEFT JOIN devices ON devices.cart_id = carts.id
        GROUP BY carts.id
        ORDER BY carts.cart_number`
    );
    return result.rows;
}

export async function getCartById(id: number): Promise<CartWithDevices | null> {
    const cartResult = await pool.query<Cart>('SELECT * FROM carts WHERE id = $1', [id]);
    if (cartResult.rows.length === 0) {
        return null;
    }

    const deviceResult = await pool.query<CartDevice>(
        `SELECT id, asset_tag, serial, item_type, brand, model, status, slot_number
        FROM devices
        WHERE cart_id = $1
        ORDER BY slot_number`,
        [id]
    );
    return { ...cartResult.rows[0], devices: deviceResult.rows };
}

export async function createCart(cartNumber: number, roomNumber: string | null, maxCapacity: number): Promise<Cart | null> {
    const result = await pool.query<Cart>(
        `INSERT INTO carts (cart_number, room_number, max_capacity)
        VALUES ($1, $2, $3)
        ON CONFLICT (cart_number) DO NOTHING
        RETURNING *`,
        [cartNumber, roomNumber, maxCapacity]
    );
    return result.rows[0] ?? null;
}

export async function deleteCart(id: number): Promise<boolean> {
    try {
        await pool.query('DELETE FROM carts WHERE id = $1', [id]);
        return true;
    } catch (error) {
        if (error instanceof DatabaseError && error.code === FOREIGN_KEY_VIOLATION) {
            return false;
        }
        throw error;
    }
}
