'use strict';

const express = require('express');
const { body } = require('express-validator');
const authenticate = require('../middleware/auth');
const { register, login, getMe, updateMe } = require('../controllers/auth.controller');

const router = express.Router();

const optionalString = field => body(field).optional().isString().withMessage(`${field} must be a string.`).trim();
const profileValidators = [
  body('name').optional().isString().withMessage('Name must be a string.').trim().notEmpty().withMessage('Name cannot be empty.'),
  optionalString('degree'),
  optionalString('branch'),
  optionalString('graduationYear'),
  body('targetRoles').optional().isArray().withMessage('Target roles must be a list.'),
  body('targetRoles.*').optional().isString().withMessage('Each target role must be a string.').trim().notEmpty()
];

router.post('/register', [
  body('name').isString().withMessage('Name is required.').trim().notEmpty().withMessage('Name is required.'),
  body('email').isEmail().withMessage('Enter a valid email address.').normalizeEmail(),
  body('password').isString().withMessage('Password is required.').isLength({ min: 8 }).withMessage('Password must be at least 8 characters long.'),
  optionalString('degree'),
  optionalString('branch'),
  optionalString('graduationYear'),
  body('targetRoles').optional().isArray().withMessage('Target roles must be a list.'),
  body('targetRoles.*').optional().isString().withMessage('Each target role must be a string.').trim().notEmpty()
], register);

router.post('/login', [
  body('email').isEmail().withMessage('Enter a valid email address.').normalizeEmail(),
  body('password').isString().withMessage('Password is required.').notEmpty().withMessage('Password is required.')
], login);

router.get('/me', authenticate, getMe);
router.put('/me', authenticate, profileValidators, updateMe);

module.exports = router;
