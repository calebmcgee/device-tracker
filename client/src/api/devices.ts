import { request } from './request';

export const STATUSES = ['working', 'broken', 'missing', 'retired'];

export type Device = {
    id: number;
    asset_tag: string;
    serial: string;
    item_type: string | null;
    brand: string | null;
    model: string | null;
    description: string | null;
    purchase_date: string | null;
    is_enrolled: boolean;
    status: string;
    cart_id: number | null;
    cart_number: number | null;
    slot_number: number | null;
    student_id: number | null;
    assigned_to: string | null;
};

export type StatusChange = {
    id: number;
    old_status: string | null;
    new_status: string;
    changed_at: string;
    changed_by: string;
};

export type DeviceDetails = Device & { history: StatusChange[] };

export type DeviceFields = Pick<
    Device,
    'asset_tag' | 'serial' | 'item_type' | 'brand' | 'model' | 'description' | 'purchase_date' | 'is_enrolled'
>;

export function getDevices(search: string, status: string, cart: string): Promise<Device[]> {
    const params = new URLSearchParams({ search, status, cart });
    return request(`/devices?${params}`);
}

export function getDevice(id: string): Promise<DeviceDetails> {
    return request(`/devices/${id}`);
}

export function createDevice(assetTag: string, serial: string): Promise<DeviceDetails> {
    return request('/devices', 'POST', { asset_tag: assetTag, serial });
}

export function updateDevice(id: number, fields: DeviceFields): Promise<DeviceDetails> {
    return request(`/devices/${id}`, 'PATCH', fields);
}

export function moveDevice(id: number, cart: string, slot: string, confirm: boolean): Promise<DeviceDetails> {
    return request(`/devices/${id}/move`, 'POST', { cart_number: cart, slot_number: slot, confirm });
}

export function removeFromCart(id: number): Promise<DeviceDetails> {
    return request(`/devices/${id}/move`, 'POST', { cart_number: null });
}

export function changeStatus(id: number, status: string): Promise<DeviceDetails> {
    return request(`/devices/${id}/status`, 'POST', { status });
}

export function assignDevice(id: number, studentId: number, confirm: boolean): Promise<DeviceDetails> {
    return request(`/devices/${id}/assign`, 'POST', { student_id: studentId, confirm });
}

export function returnDevice(id: number): Promise<DeviceDetails> {
    return request(`/devices/${id}/return`, 'POST');
}
