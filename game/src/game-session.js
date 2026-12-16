// The night as a whole: title, then each train in turn (play, pause, caught and straight back
// aboard, results), then the night's take. One session step per fixed step, live or replayed.
import { CAUGHT_RESTART_SECONDS } from './tuning-numbers.js';
import { LEVELS } from './level-layouts.js';
import { createWorld } from './world-state.js';
import { stepWorld } from './world-step.js';
import { gradeLevel, totalTheNight } from './level-grades.js';

export function createSession(seed, firstLevel = 0) {
  return { seed, screen: 'title', screenTime: 0, levelIndex: firstLevel, world: createWorld(firstLevel, seed), results: [], totals: null, tries: 1 };
}

function boardTrain(session, levelIndex, retry) {
  session.levelIndex = levelIndex;
  session.tries = retry ? session.tries + 1 : 1;
  session.world = createWorld(levelIndex, session.seed + session.tries * 7919);
  setScreen(session, 'play');
}

function setScreen(session, screen) {
  session.screen = screen;
  session.screenTime = 0;
}

/** Advance the session one fixed step. Returns the world's events for sound and announcements. */
export function stepSession(session, input, dt) {
  session.screenTime += dt;
  switch (session.screen) {
    case 'title':
      if (input.confirm) boardTrain(session, session.levelIndex, false);
      return [];
    case 'play': {
      if (input.pause) {
        setScreen(session, 'paused');
        return [];
      }
      if (input.restart) {
        boardTrain(session, session.levelIndex, true);
        return [];
      }
      const events = stepWorld(session.world, input, dt);
      if (session.world.status === 'caught') setScreen(session, 'caught');
      else if (session.world.status === 'escaped') {
        const result = gradeLevel(session.world);
        result.tries = session.tries;
        session.results.push(result);
        setScreen(session, 'done');
      }
      return events;
    }
    case 'paused':
      if (input.pause || input.confirm) setScreen(session, 'play');
      else if (input.restart) boardTrain(session, session.levelIndex, true);
      return [];
    case 'caught':
      if (session.screenTime >= CAUGHT_RESTART_SECONDS || input.restart || input.confirm) boardTrain(session, session.levelIndex, true);
      return [];
    case 'done':
      if (input.confirm && session.screenTime > 0.3) {
        if (session.levelIndex + 1 < LEVELS.length) boardTrain(session, session.levelIndex + 1, false);
        else {
          session.totals = totalTheNight(session.results);
          setScreen(session, 'night');
        }
      }
      return [];
    case 'night':
      if (input.confirm && session.screenTime > 0.5) {
        session.results = [];
        session.totals = null;
        boardTrain(session, 0, false);
      }
      return [];
    default:
      return [];
  }
}
