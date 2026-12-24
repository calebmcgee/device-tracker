import { request } from './request';

export type Cart = {
    id: number;
    cart_number: number;
    room_number: string | null;
    max_capacity: number;
    device_count: number;
};

export type CartDevice = {
    id: number;
    asset_tag: string;
    serial: string;
    item_type: string | null;
    brand: string | null;
    model: string | null;
    status: string;
    slot_number: number;
};

export type CartDetails = Omit<Cart, 'device_count'> & { devices: CartDevice[] };

export function getCarts(): Promise<Cart[]> {
    return request('/carts');
}

export function getCart(id: string): Promise<CartDetails> {
    return request(`/carts/${id}`);
}

export function createCart(cartNumber: string, roomNumber: string, maxCapacity: string): Promise<{ id: number }> {
    return request('/carts', 'POST', {
        cart_number: cartNumber,
        room_number: roomNumber || null,
        max_capacity: maxCapacity
    });
}

export function deleteCart(id: number): Promise<void> {
    return request(`/carts/${id}`, 'DELETE');
}
