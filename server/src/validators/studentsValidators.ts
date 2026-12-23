import { body, param, query } from 'express-validator';
import { isNotNull, POSITIVE_INTEGER } from '../middleware/validate';

const GRADE = { min: 9, max: 12 };

export const studentIdRules = [
    param('id', 'Student id must be a positive whole number').isInt(POSITIVE_INTEGER).toInt()
];

export const listStudentsRules = [
    query('search', 'Search must be text').optional({ values: 'falsy' }).isString().trim()
];

export const createStudentRules = [
    body('student_number', 'Student number must be text and not empty')
        .optional({ values: 'null' })
        .isString()
        .trim()
        .notEmpty(),
    body(['first_name', 'last_name'], 'First name and last name are required').isString().trim().notEmpty(),
    body('grade', 'Grade must be 9, 10, 11 or 12').not().isArray().isInt(GRADE).toInt()
];

export const updateStudentRules = [
    body('student_number', 'Student number must be text and not empty')
        .optional()
        .if(isNotNull)
        .isString()
        .trim()
        .notEmpty(),
    body(['first_name', 'last_name'], 'First name and last name must be text and not empty')
        .optional()
        .isString()
        .trim()
        .notEmpty(),
    body('grade', 'Grade must be 9, 10, 11 or 12').optional().not().isArray().isInt(GRADE).toInt(),
    body('is_active', 'Active must be true or false').optional().isBoolean({ strict: true })
];
