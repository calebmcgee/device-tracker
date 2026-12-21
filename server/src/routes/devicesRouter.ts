import { Router } from 'express';
import { createDevice, getDevice, getDevices, lookupDevice } from '../controllers/devicesController';
import { requireAdmin } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { createDeviceRules, deviceIdRules, listDevicesRules, lookupDeviceRules } from '../validators/devicesValidators';

const devicesRouter = Router();

devicesRouter.get('/', listDevicesRules, validate, getDevices);
devicesRouter.get('/lookup', lookupDeviceRules, validate, lookupDevice);
devicesRouter.get('/:id', deviceIdRules, validate, getDevice);
devicesRouter.post('/', requireAdmin, createDeviceRules, validate, createDevice);

export default devicesRouter;
