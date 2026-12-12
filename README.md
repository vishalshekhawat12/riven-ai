# Riven

Riven is a browser-based placement-preparation and mock-interview platform for students. It brings placement-drive practice, focused interview drills, voice or text answers, and local progress tracking into one responsive workspace, helping you sharpen your edge before the real round.

## Features

- **Placement Drive:** Configure aptitude, CS fundamentals, DSA coding, and interview rounds, then review a local scorecard.
- **Direct Interview:** Practice with a timer, optional resume-aware prompts, speech recognition, and typed-answer fallback.
- **60-Second Rapid Fire:** Move through track-specific questions back to back, with a live countdown and a saved session summary.
- **Confidence and Filler-Word Counter:** Review filler words, speaking pace, and a local clarity/confidence score after answering.
- **STAR Answer Checker:** See whether interview answers include Situation, Task, Action, and Result, with a tip for the missing part.
- **Resume ATS Analyzer:** Paste resume text, choose a target role, and review a transparent ATS-style score, section checks, keyword chips, and five suggestions. Only the analysis result is saved.
- **Mistake Notebook:** Missed quiz questions are grouped by topic and can be retried; a question is cleared after two consecutive correct retries.
- **Daily Challenge and achievements:** Answer one date-picked question per day to extend your streak; earn First Drive, streak, filler-free, and ATS score badges.
- **MNC and Startup Tracks:** Separate aptitude, CS Core, DSA, and interview question banks tailor every round. MNC scoring weights Aptitude/CS/DSA/Interview at 30/30/20/20%; Startup weights them at 10/20/35/35%. Skipped rounds are excluded and the remaining weights are normalized.
- **Profile & Results:** View attempt history, round scores, and your latest clarity/confidence score.
- **Theme and accessibility:** Switch between light and dark themes; reduced-motion preferences are respected.
- **Local-first practice data:** Preferences, optional Direct Interview resume context, ATS analysis results, mistakes, daily challenge completions, and attempt history stay in browser storage. Account credentials and profile data are handled by the backend; the ATS analyzer does not save pasted resume text.

Interview prompts and scoring are practice aids generated in the browser. Riven does not provide a live AI interview service or claim to evaluate answer correctness.

## Tech Stack

- HTML
- CSS
- Vanilla JavaScript
- Web Speech API (where supported by the browser)
- Node.js and Express
- MongoDB Atlas with Mongoose

The frontend has no build step. The backend is a plain CommonJS Node.js service.

## How to Run

1. Download or clone the `riven-ai` project.
2. Follow [backend setup](backend/README.md) to configure MongoDB Atlas and start the API.
3. Serve the frontend with VS Code Live Server at `http://127.0.0.1:5500` (or add your chosen origin to `backend/.env`).
4. Allow microphone access to use speech recognition. If it is unavailable or denied, type or paste answers instead.

Speech recognition may require `localhost` or a secure HTTPS origin, depending on the browser. Account login and registration require the backend; practice data continues to stay in browser storage.

## Project Structure

| File | Purpose |
| --- | --- |
| [`index.html`](index.html) | Page structure, SVG brand mark, favicon, and stylesheet/script links. |
| [`style.css`](style.css) | Theme variables, component styling, animations, and responsive layouts. |
| [`script.js`](script.js) | Navigation, question banks, timers, voice input, scoring, and local storage. |
| [`README.md`](README.md) | Project overview and run instructions. |
| [`backend/`](backend/) | Express API, MongoDB user model, and authentication routes. |

## Future Scope

- Extend the backend to sync practice attempts, results, and resume-analysis data across devices.
- Integrate real AI scoring with transparent, explainable feedback.
- Add native PDF parsing and richer role-specific resume diagnostics.
- Add a leaderboard and opt-in peer challenges.
