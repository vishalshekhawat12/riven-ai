'use strict';

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { matchedData, validationResult } = require('express-validator');
const User = require('../models/User');

function sendValidationErrors(req, res) {
  const result = validationResult(req);
  if (result.isEmpty()) {
    return false;
  }

  res.status(400).json({
    success: false,
    message: 'Please check the submitted details.',
    errors: result.array().map(({ path, msg, location }) => ({ path, location, msg }))
  });
  return true;
}

function publicUser(user) {
  return {
    id: user.id || String(user._id),
    name: user.name,
    email: user.email,
    degree: user.degree,
    branch: user.branch,
    graduationYear: user.graduationYear,
    targetRoles: user.targetRoles,
    createdAt: user.createdAt
  };
}

function createToken(user) {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is not configured.');
  }

  return jwt.sign(
    { sub: String(user._id) },
    secret,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

async function register(req, res, next) {
  if (sendValidationErrors(req, res)) {
    return;
  }

  const data = matchedData(req, { locations: ['body'] });
  try {
    const existingUser = await User.exists({ email: data.email });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.'
      });
    }

    const passwordHash = await bcrypt.hash(data.password, 12);
    const user = await User.create({
      name: data.name,
      email: data.email,
      passwordHash,
      degree: data.degree || '',
      branch: data.branch || '',
      graduationYear: data.graduationYear || '',
      targetRoles: data.targetRoles || []
    });

    return res.status(201).json({
      success: true,
      token: createToken(user),
      user: publicUser(user)
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.'
      });
    }
    return next(error);
  }
}

async function login(req, res, next) {
  if (sendValidationErrors(req, res)) {
    return;
  }

  const { email, password } = matchedData(req, { locations: ['body'] });
  try {
    const user = await User.findOne({ email }).select('+passwordHash');
    const passwordMatches = user && await bcrypt.compare(password, user.passwordHash);
    if (!passwordMatches) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    return res.json({
      success: true,
      token: createToken(user),
      user: publicUser(user)
    });
  } catch (error) {
    return next(error);
  }
}

function getMe(req, res) {
  return res.json({ success: true, user: publicUser(req.user) });
}

async function updateMe(req, res, next) {
  if (sendValidationErrors(req, res)) {
    return;
  }

  const data = matchedData(req, { locations: ['body'] });
  const allowedFields = ['name', 'degree', 'branch', 'graduationYear', 'targetRoles'];
  const updates = Object.fromEntries(
    allowedFields.filter(field => Object.hasOwn(data, field)).map(field => [field, data[field]])
  );

  if (Object.keys(updates).length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Provide at least one profile field to update.'
    });
  }

  try {
    Object.assign(req.user, updates);
    await req.user.save();
    return res.json({ success: true, user: publicUser(req.user) });
  } catch (error) {
    return next(error);
  }
}

module.exports = { register, login, getMe, updateMe };
