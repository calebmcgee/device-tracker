import { body } from 'express-validator';

export const loginRules = [
    body('username', 'Username is required').isString().notEmpty(),
    body('password', 'Password is required').isString().notEmpty()
];
