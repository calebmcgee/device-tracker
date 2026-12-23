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
import { assignDevice, returnDevice } from '../controllers/loansController';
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
import { assignDeviceRules } from '../validators/loansValidators';

const devicesRouter = Router();

devicesRouter.get('/', listDevicesRules, validate, getDevices);
devicesRouter.get('/lookup', lookupDeviceRules, validate, lookupDevice);
devicesRouter.get('/:id', deviceIdRules, validate, getDevice);
devicesRouter.post('/', requireAdmin, createDeviceRules, validate, createDevice);
devicesRouter.patch('/:id', requireAdmin, deviceIdRules, updateDeviceRules, validate, updateDevice);
devicesRouter.post('/:id/move', requireAdmin, deviceIdRules, moveDeviceRules, validate, moveDevice);
devicesRouter.post('/:id/status', requireAdmin, deviceIdRules, changeStatusRules, validate, changeStatus);
devicesRouter.post('/:id/assign', requireAdmin, deviceIdRules, assignDeviceRules, validate, assignDevice);
devicesRouter.post('/:id/return', requireAdmin, deviceIdRules, validate, returnDevice);

export default devicesRouter;
