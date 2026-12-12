'use strict';

const { matchedData, validationResult } = require('express-validator');
const Attempt = require('../models/Attempt');
const { scoreAttempt } = require('../services/scoring');

const MAX_FEEDBACK_ITEMS = 20;
const MAX_TEXT_LENGTH = 500;

function validationErrors(req, res) {
  const result = validationResult(req);
  if (result.isEmpty()) {
    return false;
  }
  res.status(400).json({
    success: false,
    message: 'Please check the submitted attempt.',
    errors: result.array().map(({ path, msg, location }) => ({ path, location, msg }))
  });
  return true;
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function validateAttemptPayload(input) {
  const errors = [];
  if (!isPlainObject(input)) {
    return ['Attempt must be an object.'];
  }
  if (!['drive', 'interview', 'rapidfire'].includes(input.type)) errors.push('Invalid attempt type.');
  if (!['mnc', 'startup'].includes(input.track)) errors.push('Invalid attempt track.');
  if (!Array.isArray(input.rounds) || input.rounds.length < 1 || input.rounds.length > 4) {
    errors.push('An attempt must contain between one and four rounds.');
  } else {
    const seenKeys = new Set();
    input.rounds.forEach((round, index) => {
      if (!isPlainObject(round)) {
        errors.push(`Round ${index + 1} must be an object.`);
        return;
      }
      if (!['aptitude', 'core', 'dsa', 'interview'].includes(round.key)) errors.push(`Round ${index + 1} has an invalid key.`);
      if (seenKeys.has(round.key)) errors.push(`Round ${index + 1} duplicates a round key.`);
      seenKeys.add(round.key);
      if (typeof round.skipped !== 'boolean') errors.push(`Round ${index + 1} skipped must be a boolean.`);
      if (round.difficulty !== undefined && (typeof round.difficulty !== 'string' || round.difficulty.length > 40)) errors.push(`Round ${index + 1} difficulty is invalid.`);
      if (!Number.isInteger(round.questionCount) || round.questionCount < 0 || round.questionCount > 1000) errors.push(`Round ${index + 1} questionCount must be an integer from 0 to 1000.`);
      if (!Number.isInteger(round.correct) || round.correct < 0 || round.correct > 1000) errors.push(`Round ${index + 1} correct must be an integer from 0 to 1000.`);
      if (Number.isInteger(round.correct) && Number.isInteger(round.questionCount) && round.correct > round.questionCount) errors.push(`Round ${index + 1} correct cannot exceed questionCount.`);
      if (round.skipped === false && round.questionCount === 0) errors.push(`Round ${index + 1} must have questions unless skipped.`);
      if (round.score !== undefined && (!Number.isFinite(round.score) || round.score < 0 || round.score > 100)) errors.push(`Round ${index + 1} score must be from 0 to 100.`);
      if (round.durationSec !== undefined && (!Number.isInteger(round.durationSec) || round.durationSec < 0 || round.durationSec > 86400)) errors.push(`Round ${index + 1} durationSec must be an integer from 0 to 86400.`);
    });
  }
  if (input.overallScore !== undefined && (!Number.isFinite(input.overallScore) || input.overallScore < 0 || input.overallScore > 100)) errors.push('overallScore must be from 0 to 100.');
  if (input.speech !== undefined) {
    const speech = input.speech;
    if (!isPlainObject(speech)) errors.push('speech must be an object.');
    else {
      if (speech.fillerTotal !== undefined && (!Number.isInteger(speech.fillerTotal) || speech.fillerTotal < 0 || speech.fillerTotal > 100000)) errors.push('speech.fillerTotal is invalid.');
      if (speech.wpm !== undefined && (!Number.isFinite(speech.wpm) || speech.wpm < 0 || speech.wpm > 1000)) errors.push('speech.wpm must be from 0 to 1000.');
      if (speech.clarityScore !== undefined && (!Number.isFinite(speech.clarityScore) || speech.clarityScore < 0 || speech.clarityScore > 100)) errors.push('speech.clarityScore must be from 0 to 100.');
      if (speech.fillerByWord !== undefined) {
        if (!isPlainObject(speech.fillerByWord) || Object.keys(speech.fillerByWord).length > 30) errors.push('speech.fillerByWord must be an object with at most 30 entries.');
        else if (Object.values(speech.fillerByWord).some(value => !Number.isInteger(value) || value < 0 || value > 100000)) errors.push('speech.fillerByWord counts must be non-negative integers.');
      }
    }
  }
  if (input.star !== undefined) {
    if (!isPlainObject(input.star) || ['situation', 'task', 'action', 'result'].some(key => input.star[key] !== undefined && typeof input.star[key] !== 'boolean')) errors.push('star must contain boolean STAR indicators.');
  }
  if (input.feedback !== undefined) {
    if (!isPlainObject(input.feedback)) errors.push('feedback must be an object.');
    else {
      for (const key of ['strengths', 'improvements']) {
        const items = input.feedback[key];
        if (items !== undefined && (!Array.isArray(items) || items.length > MAX_FEEDBACK_ITEMS || items.some(item => typeof item !== 'string' || item.length > MAX_TEXT_LENGTH))) {
          errors.push(`feedback.${key} must contain at most ${MAX_FEEDBACK_ITEMS} strings of ${MAX_TEXT_LENGTH} characters.`);
        }
      }
    }
  }
  return errors;
}

function cleanAttemptInput(input, { imported = false } = {}) {
  const rounds = input.rounds.map(round => ({
    key: round.key,
    skipped: round.skipped === true,
    difficulty: typeof round.difficulty === 'string' ? round.difficulty.slice(0, 40) : '',
    questionCount: Number(round.questionCount),
    correct: Number(round.correct),
    durationSec: Math.max(0, Math.min(86400, Math.round(Number(round.durationSec) || 0)))
  }));
  const output = {
    type: input.type,
    track: input.track,
    rounds,
    imported
  };
  if (input.speech) {
    output.speech = {
      fillerTotal: input.speech.fillerTotal,
      fillerByWord: input.speech.fillerByWord,
      wpm: input.speech.wpm,
      clarityScore: input.speech.clarityScore
    };
    for (const key of Object.keys(output.speech)) {
      if (output.speech[key] === undefined) delete output.speech[key];
    }
  }
  if (input.star) output.star = input.star;
  if (input.feedback) output.feedback = input.feedback;
  return scoreAttempt(output);
}

function setAuthenticatedOwner(attempt, req) {
  attempt.$locals.authenticatedUserId = String(req.user._id);
}

function attemptResponse(attempt) {
  const json = attempt.toObject ? attempt.toObject({ flattenMaps: true }) : attempt;
  const { user, ...safeAttempt } = json;
  return { ...safeAttempt, id: String(json._id) };
}

async function createAttempt(req, res, next) {
  if (validationErrors(req, res)) return;
  try {
    const scored = cleanAttemptInput(req.body);
    const attempt = new Attempt({ ...scored, user: req.user._id });
    setAuthenticatedOwner(attempt, req);
    await attempt.save();
    return res.status(201).json({ success: true, attempt: attemptResponse(attempt) });
  } catch (error) {
    return next(error);
  }
}

async function listAttempts(req, res, next) {
  if (validationErrors(req, res)) return;
  try {
    const { page = 1, limit = 10, type, track } = matchedData(req, { locations: ['query'], includeOptionals: true });
    const filter = { user: req.user._id };
    if (type) filter.type = type;
    if (track) filter.track = track;
    const total = await Attempt.countDocuments(filter);
    const attempts = await Attempt.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();
    return res.json({
      success: true,
      attempts: attempts.map(attempt => attemptResponse(attempt)),
      page,
      totalPages: Math.ceil(total / limit),
      total
    });
  } catch (error) {
    return next(error);
  }
}

async function getAttempt(req, res, next) {
  try {
    const attempt = await Attempt.findOne({ _id: req.params.id, user: req.user._id }).lean();
    if (!attempt) return res.status(404).json({ success: false, message: 'Attempt not found.' });
    return res.json({ success: true, attempt: attemptResponse(attempt) });
  } catch (error) {
    if (error.name === 'CastError') return res.status(404).json({ success: false, message: 'Attempt not found.' });
    return next(error);
  }
}

async function deleteAttempt(req, res, next) {
  try {
    const attempt = await Attempt.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!attempt) return res.status(404).json({ success: false, message: 'Attempt not found.' });
    return res.json({ success: true, message: 'Attempt deleted.' });
  } catch (error) {
    if (error.name === 'CastError') return res.status(404).json({ success: false, message: 'Attempt not found.' });
    return next(error);
  }
}

function legacyAttemptInput(legacy) {
  if (!isPlainObject(legacy)) return null;
  const originalRounds = Array.isArray(legacy.rounds)
    ? legacy.rounds
    : Object.entries(legacy.rounds || {}).map(([key, round]) => ({ key, ...round }));
  const rounds = [];
  for (const round of originalRounds) {
    const keyMap = { cs: 'core', ai: 'interview', rapidFire: 'interview' };
    const key = keyMap[round.key] || round.key;
    if (!['aptitude', 'core', 'dsa', 'interview'].includes(key) || rounds.some(item => item.key === key)) continue;
    const percent = Number(round.percent ?? round.score);
    if (!Number.isFinite(percent) || percent < 0 || percent > 100) continue;
    const sourceMax = Number(round.max);
    const questionCount = Number.isInteger(sourceMax) && sourceMax > 0 && !(key === 'dsa' && sourceMax === 100)
      ? sourceMax
      : 100;
    const correct = Math.max(0, Math.min(questionCount, Math.round((percent / 100) * questionCount)));
    rounds.push({
      key,
      skipped: false,
      difficulty: typeof round.difficulty === 'string' ? round.difficulty : '',
      questionCount,
      correct,
      durationSec: 0
    });
  }
  if (!rounds.length) return null;
  const label = String(legacy.label || '').toLowerCase();
  return {
    type: label.includes('rapid') ? 'rapidfire' : label.includes('drive') ? 'drive' : 'interview',
    track: legacy.track === 'startup' ? 'startup' : 'mnc',
    rounds
  };
}

async function importAttempts(req, res, next) {
  if (validationErrors(req, res)) return;
  const source = req.body.attempts;
  let imported = 0;
  let skipped = 0;
  try {
    for (const legacy of source) {
      const input = legacyAttemptInput(legacy);
      if (!input || validateAttemptPayload(input).length) {
        skipped++;
        continue;
      }
      const scored = cleanAttemptInput(input, { imported: true });
      const attempt = new Attempt({ ...scored, user: req.user._id });
      setAuthenticatedOwner(attempt, req);
      try {
        await attempt.save();
        imported++;
      } catch (error) {
        if (error.name === 'ValidationError') {
          skipped++;
          continue;
        }
        throw error;
      }
    }
    return res.json({ success: true, imported, skipped });
  } catch (error) {
    return next(error);
  }
}

async function getStats(req, res, next) {
  if (validationErrors(req, res)) return;
  try {
    const { tzOffset = 0 } = matchedData(req, { locations: ['query'], includeOptionals: true });
    const attempts = await Attempt.find({ user: req.user._id })
      .select('type track rounds overallScore speech.clarityScore createdAt')
      .sort({ createdAt: -1 })
      .lean();
    const roundTotals = new Map();
    const activeDays = new Set();
    let clarityTotal = 0;
    let clarityCount = 0;
    let scoreTotal = 0;

    for (const attempt of attempts) {
      scoreTotal += attempt.overallScore;
      const localDate = new Date(new Date(attempt.createdAt).getTime() + tzOffset * 60000)
        .toISOString()
        .slice(0, 10);
      activeDays.add(localDate);
      if (Number.isFinite(attempt.speech?.clarityScore)) {
        clarityTotal += attempt.speech.clarityScore;
        clarityCount++;
      }
      for (const round of attempt.rounds || []) {
        if (round.skipped) continue;
        const total = roundTotals.get(round.key) || { total: 0, sessions: 0 };
        total.total += round.score;
        total.sessions++;
        roundTotals.set(round.key, total);
      }
    }

    const roundAverages = [...roundTotals.entries()]
      .map(([key, value]) => ({ key, averageScore: Math.round((value.total / value.sessions) * 100) / 100, sessions: value.sessions }))
      .sort((a, b) => a.averageScore - b.averageScore);
    const dayNumbers = [...activeDays].sort().map(date => Math.floor(Date.parse(`${date}T00:00:00Z`) / 86400000));
    let longestStreak = 0;
    let streak = 0;
    let priorDay = null;
    for (const day of dayNumbers) {
      streak = priorDay !== null && day === priorDay + 1 ? streak + 1 : 1;
      longestStreak = Math.max(longestStreak, streak);
      priorDay = day;
    }

    const nowLocal = new Date(Date.now() + tzOffset * 60000);
    const today = nowLocal.toISOString().slice(0, 10);
    const yesterday = new Date(nowLocal.getTime() - 86400000).toISOString().slice(0, 10);
    const lastActiveDate = dayNumbers.length
      ? new Date(dayNumbers[dayNumbers.length - 1] * 86400000).toISOString().slice(0, 10)
      : null;
    const currentStreak = lastActiveDate === today || lastActiveDate === yesterday ? streak : 0;
    const bestRound = roundAverages.length
      ? roundAverages.reduce((best, item) => item.averageScore > best.averageScore ? item : best)
      : null;
    const weakestRound = roundAverages.length ? roundAverages[0] : null;

    return res.json({
      success: true,
      sessions: attempts.length,
      avgOverallScore: attempts.length ? Math.round((scoreTotal / attempts.length) * 100) / 100 : 0,
      bestRound,
      weakestRound,
      avgClarity: clarityCount ? Math.round((clarityTotal / clarityCount) * 100) / 100 : null,
      currentStreak,
      longestStreak,
      lastActiveDate,
      roundAverages
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  createAttempt,
  listAttempts,
  getAttempt,
  deleteAttempt,
  importAttempts,
  getStats,
  validateAttemptPayload,
  legacyAttemptInput,
  cleanAttemptInput
};
