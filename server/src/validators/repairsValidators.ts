import { body, param, query } from 'express-validator';
import { isNotNull, POSITIVE_INTEGER } from '../middleware/validate';

export const CATEGORIES = ['screen', 'keyboard', 'battery', 'charging', 'case', 'software', 'other'];
export const PRIORITIES = ['low', 'medium', 'high'];
const REPAIR_STATUSES = ['open', 'in_progress', 'done'];

export const repairIdRules = [param('id', 'Repair id must be a positive whole number').isInt(POSITIVE_INTEGER).toInt()];

export const listRepairsRules = [
    query('status', `Status must be one of: ${REPAIR_STATUSES.join(', ')}`)
        .optional({ values: 'falsy' })
        .isString()
        .isIn(REPAIR_STATUSES),
    query('priority', `Priority must be one of: ${PRIORITIES.join(', ')}`)
        .optional({ values: 'falsy' })
        .isString()
        .isIn(PRIORITIES)
];

export const createRepairRules = [
    body('damage_note', 'Describe the damage').isString().trim().notEmpty(),
    body('mark_broken', 'Mark broken must be true or false').optional().isBoolean({ strict: true })
];

export const updateRepairRules = [
    body('category', `Category must be one of: ${CATEGORIES.join(', ')}`)
        .optional()
        .if(isNotNull)
        .isString()
        .isIn(CATEGORIES),
    body('priority', `Priority must be one of: ${PRIORITIES.join(', ')}`)
        .optional()
        .if(isNotNull)
        .isString()
        .isIn(PRIORITIES),
    body('status', `Status must be one of: ${REPAIR_STATUSES.join(', ')}`)
        .optional()
        .isString()
        .isIn(REPAIR_STATUSES)
];
