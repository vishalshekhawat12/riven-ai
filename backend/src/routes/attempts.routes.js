'use strict';

const express = require('express');
const { body, query, validationResult } = require('express-validator');
const authenticate = require('../middleware/auth');
const {
  createAttempt,
  listAttempts,
  getAttempt,
  deleteAttempt,
  importAttempts,
  getStats,
  validateAttemptPayload
} = require('../controllers/attempts.controller');
const { ipKeyGenerator, rateLimit } = require('express-rate-limit');

const router = express.Router();
const writeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 60,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: req => req.user?._id ? `user:${req.user._id}` : ipKeyGenerator(req.ip),
  handler(req, res) {
    res.status(429).json({
      success: false,
      message: 'Too many attempt writes. Please try again later.'
    });
  }
});

const createValidators = [
  body('type').isIn(['drive', 'interview', 'rapidfire']).withMessage('Invalid attempt type.'),
  body('track').isIn(['mnc', 'startup']).withMessage('Invalid attempt track.'),
  body('rounds').isArray({ min: 1, max: 4 }).withMessage('An attempt must contain between one and four rounds.'),
  body('rounds').custom((rounds, { req }) => {
    const errors = validateAttemptPayload(req.body);
    if (errors.length) throw new Error(errors.join(' '));
    return true;
  })
];
const listValidators = [
  query('page').optional().isInt({ min: 1, max: 100000 }).withMessage('page must be a positive integer.').toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('limit must be from 1 to 100.').toInt(),
  query('type').optional().isIn(['drive', 'interview', 'rapidfire']).withMessage('Invalid attempt type.'),
  query('track').optional().isIn(['mnc', 'startup']).withMessage('Invalid attempt track.')
];
const statsValidators = [
  query('tzOffset').optional().isInt({ min: -840, max: 840 }).withMessage('tzOffset must be from -840 to 840 minutes.').toInt()
];
const importValidators = [
  body('attempts').isArray({ max: 100 }).withMessage('attempts must be an array of at most 100 records.')
];

function respondValidationErrors(req, res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) return next();
  return res.status(400).json({
    success: false,
    message: 'Please check the request parameters.',
    errors: result.array().map(({ path, msg, location }) => ({ path, location, msg }))
  });
}

router.post('/', authenticate, writeLimiter, createValidators, createAttempt);
router.get('/stats', authenticate, statsValidators, respondValidationErrors, getStats);
router.post('/import', authenticate, writeLimiter, importValidators, respondValidationErrors, importAttempts);
router.get('/', authenticate, listValidators, respondValidationErrors, listAttempts);
router.get('/:id', authenticate, getAttempt);
router.delete('/:id', authenticate, writeLimiter, deleteAttempt);

module.exports = router;
