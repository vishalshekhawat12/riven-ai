'use strict';

const TRACK_WEIGHTS = {
  mnc: { aptitude: 30, core: 30, dsa: 20, interview: 20 },
  startup: { aptitude: 10, core: 20, dsa: 35, interview: 35 }
};

function calculateRoundScore(round) {
  if (round.skipped || round.questionCount === 0) {
    return 0;
  }
  return Math.round((round.correct / round.questionCount) * 10000) / 100;
}

function calculateOverallScore(track, rounds) {
  const weights = TRACK_WEIGHTS[track];
  const activeRounds = rounds.filter(round => !round.skipped);
  const totalWeight = activeRounds.reduce((total, round) => total + weights[round.key], 0);
  if (!totalWeight) {
    return 0;
  }

  const weightedScore = activeRounds.reduce(
    (total, round) => total + round.score * weights[round.key],
    0
  );
  return Math.round((weightedScore / totalWeight) * 100) / 100;
}

function scoreAttempt(input) {
  const rounds = input.rounds.map(round => ({
    ...round,
    score: calculateRoundScore(round)
  }));
  return {
    ...input,
    rounds,
    overallScore: calculateOverallScore(input.track, rounds)
  };
}

module.exports = { TRACK_WEIGHTS, calculateRoundScore, calculateOverallScore, scoreAttempt };
