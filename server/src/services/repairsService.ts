import pool from '../db/pool';
import { classifyDamageNote } from './damageNotesService';
import { getDeviceById, saveStatusChange } from './devicesService';

type Repair = {
    id: number;
    device_id: number;
    asset_tag: string;
    serial: string;
    reported_by: string;
    damage_note: string;
    category: string | null;
    priority: string | null;
    status: string;
    created_at: Date;
    resolved_at: Date | null;
};

export type RepairChanges = Partial<Pick<Repair, 'category' | 'priority' | 'status'>>;

const selectRepairs = `
    SELECT repairs.id, repairs.device_id, devices.asset_tag, devices.serial, users.username AS reported_by,
        repairs.damage_note, repairs.category, repairs.priority, repairs.status,
        repairs.created_at, repairs.resolved_at
    FROM repairs
    JOIN devices ON devices.id = repairs.device_id
    JOIN users ON users.id = repairs.reported_by`;

export async function getAllRepairs(status: string | null, priority: string | null): Promise<Repair[]> {
    const result = await pool.query<Repair>(
        `${selectRepairs}
        WHERE ($1::text IS NULL OR repairs.status = $1)
            AND ($2::text IS NULL OR repairs.priority = $2)
        ORDER BY repairs.created_at DESC, repairs.id DESC`,
        [status, priority]
    );
    return result.rows;
}

export async function getRepairById(id: number): Promise<Repair | null> {
    const result = await pool.query<Repair>(`${selectRepairs} WHERE repairs.id = $1`, [id]);
    return result.rows[0] ?? null;
}

export async function createRepair(
    deviceId: number,
    userId: number,
    damageNote: string,
    markBroken: boolean
): Promise<Repair | null> {
    const device = await getDeviceById(deviceId);
    if (!device) {
        return null;
    }

    const client = await pool.connect();
    let repairId: number;
    try {
        await client.query('BEGIN');
        const result = await client.query<{ id: number }>(
            'INSERT INTO repairs (device_id, reported_by, damage_note) VALUES ($1, $2, $3) RETURNING id',
            [deviceId, userId, damageNote]
        );
        repairId = result.rows[0].id;
        if (markBroken) {
            await saveStatusChange(client, deviceId, 'broken', userId);
        }
        await client.query('COMMIT');
    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }

    const classification = await classifyDamageNote(damageNote);
    if (classification) {
        return updateRepair(repairId, classification);
    }
    return getRepairById(repairId);
}

export async function updateRepair(id: number, changes: RepairChanges): Promise<Repair | null> {
    const current = await getRepairById(id);
    if (!current) {
        return null;
    }

    const updated = { ...current, ...changes };
    await pool.query(
        `UPDATE repairs
        SET category = $1, priority = $2, status = $3,
            resolved_at = CASE WHEN $3 = 'done' THEN COALESCE(resolved_at, CURRENT_TIMESTAMP) END
        WHERE id = $4`,
        [updated.category, updated.priority, updated.status, id]
    );
    return getRepairById(id);
}
