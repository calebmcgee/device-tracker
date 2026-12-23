import { DatabaseError, type PoolClient } from 'pg';
import pool, { UNIQUE_VIOLATION } from '../db/pool';

type Device = {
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

type StatusChange = {
    id: number;
    old_status: string | null;
    new_status: string;
    changed_at: Date;
    changed_by: string;
};

export type DeviceWithHistory = Device & { history: StatusChange[] };

export type NewDevice = {
    asset_tag: string;
    serial: string;
    item_type: string | null;
    brand: string | null;
    model: string | null;
    description: string | null;
    purchase_date: string | null;
    is_enrolled: boolean;
};

type UpdateResult = DeviceWithHistory | 'not_found' | 'duplicate_tag' | 'duplicate_serial';

type ExistingDevice = { id: number; asset_tag: string; serial: string; status: string };

type MoveResult =
    | { device: DeviceWithHistory | null }
    | { problem: 'device_not_found' }
    | { problem: 'cart_not_found' }
    | { problem: 'invalid_slot'; maxCapacity: number }
    | { problem: 'label_taken'; existing: ExistingDevice };

const selectDevices = `
    SELECT devices.id, devices.asset_tag, devices.serial, devices.item_type, devices.brand, devices.model,
        devices.description, devices.purchase_date::text AS purchase_date, devices.is_enrolled, devices.status,
        devices.cart_id, carts.cart_number, devices.slot_number,
        students.id AS student_id, students.first_name || ' ' || students.last_name AS assigned_to
    FROM devices
    LEFT JOIN carts ON carts.id = devices.cart_id
    LEFT JOIN loans ON loans.device_id = devices.id AND loans.returned_at IS NULL
    LEFT JOIN students ON students.id = loans.student_id`;

export async function getAllDevices(
    search: string | null,
    status: string | null,
    cartNumber: number | null
): Promise<Device[]> {
    const result = await pool.query<Device>(
        `${selectDevices}
        WHERE ($1::text IS NULL
                OR devices.asset_tag ILIKE '%' || $1 || '%'
                OR devices.serial ILIKE '%' || $1 || '%'
                OR students.first_name || ' ' || students.last_name ILIKE '%' || $1 || '%')
            AND ($2::text IS NULL OR devices.status = $2)
            AND ($3::int IS NULL OR carts.cart_number = $3)
        ORDER BY devices.id`,
        [search, status, cartNumber]
    );
    return result.rows;
}

export async function getDeviceById(id: number): Promise<DeviceWithHistory | null> {
    const deviceResult = await pool.query<Device>(`${selectDevices} WHERE devices.id = $1`, [id]);
    if (deviceResult.rows.length === 0) {
        return null;
    }

    const historyResult = await pool.query<StatusChange>(
        `SELECT status_history.id, old_status, new_status, changed_at, users.username AS changed_by
        FROM status_history
        JOIN users ON users.id = status_history.changed_by
        WHERE device_id = $1
        ORDER BY changed_at DESC`,
        [id]
    );
    return { ...deviceResult.rows[0], history: historyResult.rows };
}

export async function getDeviceByCode(code: string): Promise<DeviceWithHistory | null> {
    const result = await pool.query<{ id: number }>(
        'SELECT id FROM devices WHERE asset_tag = $1::text OR serial = $1::citext',
        [code]
    );
    if (result.rows.length === 0) {
        return null;
    }
    return getDeviceById(result.rows[0].id);
}

export async function createDevice(device: NewDevice): Promise<DeviceWithHistory | null> {
    const result = await pool.query<{ id: number }>(
        `INSERT INTO devices (asset_tag, serial, item_type, brand, model, description, purchase_date, is_enrolled)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        ON CONFLICT DO NOTHING
        RETURNING id`,
        [
            device.asset_tag,
            device.serial,
            device.item_type,
            device.brand,
            device.model,
            device.description,
            device.purchase_date,
            device.is_enrolled
        ]
    );
    if (result.rows.length === 0) {
        return null;
    }
    return getDeviceById(result.rows[0].id);
}

export async function updateDevice(id: number, changes: Partial<NewDevice>): Promise<UpdateResult> {
    const current = await getDeviceById(id);
    if (!current) {
        return 'not_found';
    }

    const updated = { ...current, ...changes };
    try {
        await pool.query(
            `UPDATE devices
            SET asset_tag = $1, serial = $2, item_type = $3, brand = $4, model = $5,
                description = $6, purchase_date = $7, is_enrolled = $8
            WHERE id = $9`,
            [
                updated.asset_tag,
                updated.serial,
                updated.item_type,
                updated.brand,
                updated.model,
                updated.description,
                updated.purchase_date,
                updated.is_enrolled,
                id
            ]
        );
    } catch (error) {
        if (error instanceof DatabaseError && error.code === UNIQUE_VIOLATION) {
            return error.constraint === 'devices_asset_tag_key' ? 'duplicate_tag' : 'duplicate_serial';
        }
        throw error;
    }
    return (await getDeviceById(id)) ?? 'not_found';
}

export async function removeFromCart(id: number): Promise<DeviceWithHistory | null> {
    await pool.query('UPDATE devices SET cart_id = NULL, slot_number = NULL WHERE id = $1', [id]);
    return getDeviceById(id);
}

export async function moveDevice(
    id: number,
    cartNumber: number,
    slotNumber: number,
    confirm: boolean
): Promise<MoveResult> {
    const device = await getDeviceById(id);
    if (!device) {
        return { problem: 'device_not_found' };
    }

    const cartResult = await pool.query<{ id: number; max_capacity: number }>(
        'SELECT id, max_capacity FROM carts WHERE cart_number = $1',
        [cartNumber]
    );
    if (cartResult.rows.length === 0) {
        return { problem: 'cart_not_found' };
    }

    const cart = cartResult.rows[0];
    if (slotNumber > cart.max_capacity) {
        return { problem: 'invalid_slot', maxCapacity: cart.max_capacity };
    }

    if (!confirm) {
        const existingResult = await pool.query<ExistingDevice>(
            `SELECT id, asset_tag, serial, status
            FROM devices
            WHERE cart_id = $1 AND slot_number = $2 AND id <> $3
            ORDER BY id`,
            [cart.id, slotNumber, id]
        );
        if (existingResult.rows.length > 0) {
            return { problem: 'label_taken', existing: existingResult.rows[0] };
        }
    }

    await pool.query('UPDATE devices SET cart_id = $1, slot_number = $2 WHERE id = $3', [cart.id, slotNumber, id]);
    return { device: await getDeviceById(id) };
}

export async function saveStatusChange(
    client: PoolClient,
    id: number,
    newStatus: string,
    userId: number
): Promise<void> {
    const result = await client.query<{ status: string }>('SELECT status FROM devices WHERE id = $1 FOR UPDATE', [id]);

    if (result.rows.length > 0 && result.rows[0].status !== newStatus) {
        await client.query('UPDATE devices SET status = $1 WHERE id = $2', [newStatus, id]);
        await client.query(
            'INSERT INTO status_history (device_id, changed_by, old_status, new_status) VALUES ($1, $2, $3, $4)',
            [id, userId, result.rows[0].status, newStatus]
        );
    }
}

export async function changeStatus(id: number, newStatus: string, userId: number): Promise<DeviceWithHistory | null> {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        await saveStatusChange(client, id, newStatus, userId);
        await client.query('COMMIT');
    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
    return getDeviceById(id);
}
