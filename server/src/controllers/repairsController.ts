import { type Request, type Response } from 'express';
import { matchedData } from 'express-validator';
import * as repairsService from '../services/repairsService';

export async function getRepairs(req: Request, res: Response): Promise<void> {
    const { status = null, priority = null } = matchedData(req);

    const repairs = await repairsService.getAllRepairs(status, priority);
    res.json(repairs);
}

export async function getRepair(req: Request, res: Response): Promise<void> {
    const { id } = matchedData(req);

    const repair = await repairsService.getRepairById(id);
    if (!repair) {
        res.status(404).json({ error: 'Repair not found' });
        return;
    }
    res.json(repair);
}

export async function createRepair(req: Request, res: Response): Promise<void> {
    const { id, damage_note, mark_broken = false } = matchedData(req);

    const repair = await repairsService.createRepair(id, req.user!.id, damage_note, mark_broken);
    if (!repair) {
        res.status(404).json({ error: 'Device not found' });
        return;
    }
    res.status(201).json(repair);
}

export async function updateRepair(req: Request, res: Response): Promise<void> {
    const { id } = matchedData(req, { locations: ['params'] });
    const changes = matchedData<repairsService.RepairChanges>(req, { locations: ['body'] });

    if (Object.keys(changes).length === 0) {
        res.status(400).json({ error: 'Send at least one field to change' });
        return;
    }

    const repair = await repairsService.updateRepair(id, changes);
    if (!repair) {
        res.status(404).json({ error: 'Repair not found' });
        return;
    }
    res.json(repair);
}
