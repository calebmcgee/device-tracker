import { type Request, type Response } from 'express';
import { matchedData } from 'express-validator';
import * as devicesService from '../services/devicesService';

export async function getDevices(req: Request, res: Response): Promise<void> {
    const { search = null, status = null, cart = null } = matchedData(req);

    const devices = await devicesService.getAllDevices(search, status, cart);
    res.json(devices);
}

export async function lookupDevice(req: Request, res: Response): Promise<void> {
    const { code } = matchedData(req);

    const device = await devicesService.getDeviceByCode(code);
    if (!device) {
        res.status(404).json({ error: `No device found for ${code}` });
        return;
    }
    res.json(device);
}

export async function getDevice(req: Request, res: Response): Promise<void> {
    const { id } = matchedData(req);

    const device = await devicesService.getDeviceById(id);
    if (!device) {
        res.status(404).json({ error: 'Device not found' });
        return;
    }
    res.json(device);
}

export async function createDevice(req: Request, res: Response): Promise<void> {
    const {
        asset_tag,
        serial,
        item_type = null,
        brand = null,
        model = null,
        description = null,
        purchase_date = null,
        is_enrolled = false
    } = matchedData(req);

    const device = await devicesService.createDevice({
        asset_tag,
        serial,
        item_type,
        brand,
        model,
        description,
        purchase_date,
        is_enrolled
    });
    if (device) {
        res.status(201).json(device);
        return;
    }

    const sameTag = await devicesService.getDeviceByCode(asset_tag);
    if (sameTag) {
        res.status(409).json({
            error: `Asset tag ${asset_tag} is already on the device with serial ${sameTag.serial}`
        });
        return;
    }
    res.status(409).json({ error: `Serial ${serial} has already been added` });
}

export async function updateDevice(req: Request, res: Response): Promise<void> {
    const { id } = matchedData(req, { locations: ['params'] });
    const changes = matchedData<Partial<devicesService.NewDevice>>(req, { locations: ['body'] });

    if (Object.keys(changes).length === 0) {
        res.status(400).json({ error: 'Send at least one field to change' });
        return;
    }

    const result = await devicesService.updateDevice(id, changes);
    if (result === 'not_found') {
        res.status(404).json({ error: 'Device not found' });
        return;
    }
    if (result === 'duplicate_tag') {
        res.status(409).json({ error: `Asset tag ${changes.asset_tag} is already on another device` });
        return;
    }
    if (result === 'duplicate_serial') {
        res.status(409).json({ error: `Serial ${changes.serial} is already on another device` });
        return;
    }
    res.json(result);
}

export async function moveDevice(req: Request, res: Response): Promise<void> {
    const { id, cart_number, slot_number, confirm = false } = matchedData(req);

    if (cart_number === null) {
        const device = await devicesService.removeFromCart(id);
        if (!device) {
            res.status(404).json({ error: 'Device not found' });
            return;
        }
        res.json(device);
        return;
    }

    const result = await devicesService.moveDevice(id, cart_number, slot_number, confirm);
    if ('device' in result) {
        res.json(result.device);
        return;
    }

    switch (result.problem) {
        case 'device_not_found':
            res.status(404).json({ error: 'Device not found' });
            break;
        case 'cart_not_found':
            res.status(404).json({ error: `Cart ${cart_number} not found` });
            break;
        case 'invalid_slot':
            res.status(400).json({ error: `Cart ${cart_number} only has slots 1 to ${result.maxCapacity}` });
            break;
        case 'label_taken':
            res.status(409).json({
                error: `Another device already has ${cart_number}-${slot_number}`,
                existing: result.existing
            });
            break;
    }
}

export async function changeStatus(req: Request, res: Response): Promise<void> {
    const { id, status } = matchedData(req);

    const device = await devicesService.changeStatus(id, status, req.user!.id);
    if (!device) {
        res.status(404).json({ error: 'Device not found' });
        return;
    }
    res.json(device);
}
