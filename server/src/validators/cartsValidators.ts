import { body, param } from 'express-validator';
import { POSITIVE_INTEGER } from '../middleware/validate';

export const cartIdRules = [param('id', 'Cart id must be a positive whole number').isInt(POSITIVE_INTEGER).toInt()];

export const createCartRules = [
    body('cart_number', 'Cart number must be a positive whole number').not().isArray().isInt(POSITIVE_INTEGER).toInt(),
    body('room_number', 'Room number must be text').optional({ values: 'null' }).isString(),
    body('max_capacity', 'Max capacity must be a positive whole number')
        .optional()
        .not()
        .isArray()
        .isInt(POSITIVE_INTEGER)
        .toInt()
];
