import { body } from 'express-validator';
import { POSITIVE_INTEGER } from '../middleware/validate';

export const assignDeviceRules = [
    body('student_id', 'Student id must be a positive whole number').not().isArray().isInt(POSITIVE_INTEGER).toInt(),
    body('confirm', 'Confirm must be true or false').optional().isBoolean({ strict: true })
];
