import pool from '../db/pool';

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

type DeviceWithHistory = Device & { history: StatusChange[] };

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
