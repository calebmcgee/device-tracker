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
