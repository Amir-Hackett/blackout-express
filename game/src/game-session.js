// The night as a whole: title, then each train in turn (play, pause, caught and straight back
// aboard, results), then the night's take. One session step per fixed step, live or replayed.
import { stepWorld } from './world-step.js';
import { createWorld } from './world-state.js';
import { gradeLevel, totalTheNight } from './level-grades.js';
import { CAUGHT_RESTART_SECONDS } from './tuning-numbers.js';
import { LINE_LEGS } from './level-layouts.js';

export function createSession(seed, firstLevel = 0) {
  const leg = Math.max(0, LINE_LEGS.findIndex((options) => options.includes(firstLevel)));
  return { seed, screen: 'title', screenTime: 0, levelIndex: firstLevel, legIndex: leg, choice: 0, world: createWorld(firstLevel, seed), results: [], totals: null, tries: 1 };
}

/** The trains offered for the next leg of the night, or null when the night is over. */
export function nextLegOptions(session) {
  return session.legIndex + 1 < LINE_LEGS.length ? LINE_LEGS[session.legIndex + 1] : null;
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
      if (input.timetable) {
        session.timetableFrom = 'title';
        setScreen(session, 'timetable');
      } else if (input.confirm) boardTrain(session, session.levelIndex, false);
      return [];
    case 'timetable':
      // The Timetable goes back where it was opened; Enter boards (or carries on) from there.
      if (input.timetable || input.pause) setScreen(session, session.timetableFrom);
      else if (input.confirm && session.screenTime > 0.3) {
        if (session.timetableFrom === 'title') boardTrain(session, session.levelIndex, false);
        else setScreen(session, 'play');
      }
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
      if (input.timetable) {
        session.timetableFrom = 'paused';
        setScreen(session, 'timetable');
      } else if (input.pause || input.confirm) setScreen(session, 'play');
      else if (input.restart) boardTrain(session, session.levelIndex, true);
      return [];
    case 'caught':
      if (session.screenTime >= CAUGHT_RESTART_SECONDS || input.restart || input.confirm) boardTrain(session, session.levelIndex, true);
      return [];
    case 'done': {
      // At a junction the player picks which of two trains to board next (left or right).
      const options = nextLegOptions(session);
      if (options && options.length > 1 && input.moveX !== 0) session.choice = input.moveX < 0 ? 0 : 1;
      if (input.confirm && session.screenTime > 0.3) {
        if (options) {
          session.legIndex += 1;
          boardTrain(session, options[Math.min(session.choice, options.length - 1)], false);
          session.choice = 0;
        } else {
          session.totals = totalTheNight(session.results);
          setScreen(session, 'night');
        }
      }
      return [];
    }
    case 'night':
      if (input.confirm && session.screenTime > 0.5) {
        session.results = [];
        session.totals = null;
        session.legIndex = 0;
        boardTrain(session, LINE_LEGS[0][0], false);
      }
      return [];
    default:
      return [];
  }
}
