// Paints one frame in layers: scenery and tunnel mountains, the train, the shade of night and
// tunnel with its lamplight, the cones, the marks on the floor, the people, the roofs, then the
// strip, the bar and any screen on top. The 1280x800 view is scaled to fit the window.
import { VIEW } from './tuning-numbers.js';
import { drawBlowingSnow, drawPortalArchesOverTrain, drawScenery } from './draw-scenery.js';
import { drawTrain } from './draw-carriages.js';
import { castGuardCones, drawDarknessAndLamplight, drawVisionCones } from './draw-lighting.js';
import { drawFootstepRipples, drawGuard, drawRoofsWhileUp, drawThief, drawThrownCoins } from './draw-figures.js';
import { drawTrackAheadStrip } from './track-ahead-strip.js';
import { drawBottomBar, drawExitAndPrizeLabels, drawOpeningBanner, drawTipsAndMessages } from './draw-hud.js';
import { drawCaughtScreen, drawLevelDoneScreen, drawNightEndScreen, drawPausedScreen, drawTitleScreen } from './draw-screens.js';
import { CAUGHT_RESTART_SECONDS } from './tuning-numbers.js';

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const shadeCanvas = document.createElement('canvas');
  const shade = shadeCanvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    shadeCanvas.width = width;
    shadeCanvas.height = height;
    view.scale = Math.min(width / VIEW.width, height / VIEW.height);
    view.x = (width - VIEW.width * view.scale) / 2;
    view.y = (height - VIEW.height * view.scale) / 2;
  }

  function drawWorld(world, levelNumber) {
    drawScenery(context, world);
    drawTrain(context, world);
    castGuardCones(world);
    shade.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    drawDarknessAndLamplight(context, shadeCanvas, shade, world, view);
    drawVisionCones(context, world);
    drawFootstepRipples(context, world);
    drawThrownCoins(context, world);
    for (const guard of world.guards) drawGuard(context, guard, world.time);
    drawRoofsWhileUp(context, world);
    drawThief(context, world);
    drawPortalArchesOverTrain(context, world);
    drawBlowingSnow(context, world);
    drawExitAndPrizeLabels(context, world);
    drawTrackAheadStrip(context, world, levelNumber);
    drawBottomBar(context, world);
    drawOpeningBanner(context, world);
    drawTipsAndMessages(context, world);
  }

  /** Paint the session's current screen. */
  function draw(session) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = '#05070f';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    context.save();
    context.beginPath();
    context.rect(0, 0, VIEW.width, VIEW.height);
    context.clip();
    if (session.screen === 'night') {
      drawNightEndScreen(context, session.results, session.totals);
    } else {
      drawWorld(session.world, session.levelIndex + 1);
      if (session.screen === 'title') drawTitleScreen(context);
      else if (session.screen === 'paused') drawPausedScreen(context);
      else if (session.screen === 'caught') drawCaughtScreen(context, session.world, CAUGHT_RESTART_SECONDS - session.screenTime);
      else if (session.screen === 'done') drawLevelDoneScreen(context, session.results[session.results.length - 1], session.levelIndex);
    }
    context.restore();
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw, view };
}
