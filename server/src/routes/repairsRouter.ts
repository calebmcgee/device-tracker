import { Router } from 'express';
import { getRepair, getRepairs, updateRepair } from '../controllers/repairsController';
import { requireAdmin } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { listRepairsRules, repairIdRules, updateRepairRules } from '../validators/repairsValidators';

const repairsRouter = Router();

repairsRouter.get('/', listRepairsRules, validate, getRepairs);
repairsRouter.get('/:id', repairIdRules, validate, getRepair);
repairsRouter.patch('/:id', requireAdmin, repairIdRules, updateRepairRules, validate, updateRepair);

export default repairsRouter;
