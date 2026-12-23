import { Router } from 'express';
import {
    changeStatus,
    createDevice,
    getDevice,
    getDevices,
    lookupDevice,
    moveDevice,
    updateDevice
} from '../controllers/devicesController';
import { requireAdmin } from '../middleware/auth';
import { validate } from '../middleware/validate';
import {
    changeStatusRules,
    createDeviceRules,
    deviceIdRules,
    listDevicesRules,
    lookupDeviceRules,
    moveDeviceRules,
    updateDeviceRules
} from '../validators/devicesValidators';

const devicesRouter = Router();

devicesRouter.get('/', listDevicesRules, validate, getDevices);
devicesRouter.get('/lookup', lookupDeviceRules, validate, lookupDevice);
devicesRouter.get('/:id', deviceIdRules, validate, getDevice);
devicesRouter.post('/', requireAdmin, createDeviceRules, validate, createDevice);
devicesRouter.patch('/:id', requireAdmin, deviceIdRules, updateDeviceRules, validate, updateDevice);
devicesRouter.post('/:id/move', requireAdmin, deviceIdRules, moveDeviceRules, validate, moveDevice);
devicesRouter.post('/:id/status', requireAdmin, deviceIdRules, changeStatusRules, validate, changeStatus);

export default devicesRouter;
