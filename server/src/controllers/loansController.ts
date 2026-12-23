import { type Request, type Response } from 'express';
import { matchedData } from 'express-validator';
import * as loansService from '../services/loansService';

export async function assignDevice(req: Request, res: Response): Promise<void> {
    const { id, student_id, confirm = false } = matchedData(req);

    const result = await loansService.assignDevice(id, student_id, confirm);
    if ('device' in result) {
        res.json(result.device);
        return;
    }

    switch (result.problem) {
        case 'device_not_found':
            res.status(404).json({ error: 'Device not found' });
            break;
        case 'device_not_working':
            res.status(409).json({ error: `Only working devices can be assigned. This one is ${result.status}` });
            break;
        case 'already_assigned':
            res.status(409).json({ error: 'This device is already assigned to a student' });
            break;
        case 'student_not_found':
            res.status(404).json({ error: 'Student not found' });
            break;
        case 'student_inactive':
            res.status(409).json({ error: 'This student is not active' });
            break;
        case 'student_has_device':
            res.status(409).json({
                error: `${result.studentName} already has device ${result.existing.asset_tag}`,
                existing: result.existing
            });
            break;
    }
}

export async function returnDevice(req: Request, res: Response): Promise<void> {
    const { id } = matchedData(req);

    const result = await loansService.returnDevice(id);
    if (!result) {
        res.status(404).json({ error: 'Device not found' });
        return;
    }
    if (result === 'not_assigned') {
        res.status(409).json({ error: 'This device is not assigned to anyone' });
        return;
    }
    res.json(result);
}
