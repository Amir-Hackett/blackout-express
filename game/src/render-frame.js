// Paints one frame in layers: scenery, train, night and tunnel shade with lamplight, cones, floor
// marks, people, roofs, then the strip, the bar and any screen. The 1280x800 view scales to fit.
import { VIEW } from './tuning-numbers.js';
import { drawBlowingSnow, drawPortalArchesOverTrain, drawScenery } from './draw-scenery.js';
import { drawTrain } from './draw-carriages.js';
import { castGuardCones, drawDarkEdgesAndSparks, drawDarknessAndLamplight, drawVisionCones } from './draw-lighting.js';
import { drawFootstepRipples, drawGuard, drawRoofsWhileUp, drawThief, drawThrownCoins } from './draw-figures.js';
import { drawTrackAheadStrip } from './track-ahead-strip.js';
import { drawBottomBar, drawExitAndPrizeLabels, drawOpeningBanner, drawTipsAndMessages } from './draw-hud.js';
import { drawCaughtScreen, drawLevelDoneScreen, drawNightEndScreen, drawPausedScreen, drawTitleScreen } from './draw-screens.js';
import { CAUGHT_RESTART_SECONDS } from './tuning-numbers.js';
import { box } from './paint-helpers.js';
import { CAMERA, cameraTransform } from './camera-follow.js';
import { nextLegOptions } from './game-session.js';
import { drawPatrolRoutes } from './draw-patrol-routes.js';
import { drawPlanViewLabels } from './whole-train-plan-view.js';
import { drawCallout } from './draw-callouts.js';

export function createRenderer(canvas, options = {}) {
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
    // The world, through the camera, inside the band between the strip and the bar.
    const camera = world.camera;
    const [a, b, c, d, e, f] = cameraTransform(camera);
    context.save();
    context.beginPath();
    context.rect(0, CAMERA.screenTop, VIEW.width, CAMERA.screenBottom - CAMERA.screenTop);
    context.clip();
    context.transform(a, b, c, d, e, f);
    drawScenery(context, world);
    drawTrain(context, world);
    drawPatrolRoutes(context, world);
    castGuardCones(world);
    const s = view.scale;
    shade.setTransform(s * a, 0, 0, s * d, view.x + s * e, view.y + s * f);
    drawDarknessAndLamplight(context, shadeCanvas, shade, world, view);
    drawDarkEdgesAndSparks(context, world);
    drawVisionCones(context, world);
    drawFootstepRipples(context, world);
    drawThrownCoins(context, world);
    for (const guard of world.guards) drawGuard(context, guard, world.time, world);
    drawRoofsWhileUp(context, world);
    drawThief(context, world);
    drawPortalArchesOverTrain(context, world);
    drawBlowingSnow(context, world);
    context.restore();
    drawExitAndPrizeLabels(context, world);
    drawPlanViewLabels(context, world);
    drawTrackAheadStrip(context, world, levelNumber);
    drawBottomBar(context, world);
    drawOpeningBanner(context, world, options.pinBanner);
    drawTipsAndMessages(context, world);
    drawCallout(context, world);
  }

  /** Paint the session's current screen. */
  function draw(session) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    box(context, '#05070f', 0, 0, canvas.width, canvas.height);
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
      else if (session.screen === 'done') drawLevelDoneScreen(context, session.results[session.results.length - 1], nextLegOptions(session), session.choice);
    }
    context.restore();
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw, view };
}
