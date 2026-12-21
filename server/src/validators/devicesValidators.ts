import { body, param, query } from 'express-validator';
import { POSITIVE_INTEGER } from '../middleware/validate';

const STATUSES = ['working', 'broken', 'missing', 'retired'];

export const deviceIdRules = [param('id', 'Device id must be a positive whole number').isInt(POSITIVE_INTEGER).toInt()];

export const listDevicesRules = [
    query('search', 'Search must be text').optional({ values: 'falsy' }).isString().trim(),
    query('status', `Status must be one of: ${STATUSES.join(', ')}`)
        .optional({ values: 'falsy' })
        .isString()
        .isIn(STATUSES),
    query('cart', 'Cart must be a positive whole number')
        .optional({ values: 'falsy' })
        .isString()
        .isInt(POSITIVE_INTEGER)
        .toInt()
];

export const lookupDeviceRules = [
    query('code', 'Scan or type an asset tag or serial number').isString().trim().notEmpty()
];

export const createDeviceRules = [
    body('asset_tag', 'Asset tag must be text that contains only numbers').isString().trim().matches(/^\d+$/),
    body('serial', 'Serial must contain only letters, numbers and dashes')
        .isString()
        .trim()
        .matches(/^[A-Za-z0-9-]+$/),
    body(['item_type', 'brand', 'model', 'description'], 'Item type, brand, model and description must be text')
        .optional({ values: 'null' })
        .isString(),
    body('purchase_date', 'Purchase date must be a real date like 2023-06-30')
        .optional({ values: 'null' })
        .isDate({ format: 'YYYY-MM-DD', strictMode: true }),
    body('is_enrolled', 'Enrolled must be true or false').optional().isBoolean({ strict: true })
];
