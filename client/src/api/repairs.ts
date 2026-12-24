import { request } from './request';

export const CATEGORIES = ['screen', 'keyboard', 'battery', 'charging', 'case', 'software', 'other'];
export const PRIORITIES = ['low', 'medium', 'high'];
export const REPAIR_STATUSES = ['open', 'in_progress', 'done'];

export type Repair = {
    id: number;
    device_id: number;
    asset_tag: string;
    serial: string;
    reported_by: string;
    damage_note: string;
    category: string | null;
    priority: string | null;
    status: string;
    created_at: string;
    resolved_at: string | null;
};

export type RepairChanges = Partial<Pick<Repair, 'category' | 'priority' | 'status'>>;

export function getRepairs(status: string, priority: string): Promise<Repair[]> {
    const params = new URLSearchParams({ status, priority });
    return request(`/repairs?${params}`);
}

export function updateRepair(id: number, changes: RepairChanges): Promise<Repair> {
    return request(`/repairs/${id}`, 'PATCH', changes);
}

export function createRepair(deviceId: number, damageNote: string, markBroken: boolean): Promise<Repair> {
    return request(`/devices/${deviceId}/repairs`, 'POST', { damage_note: damageNote, mark_broken: markBroken });
}
