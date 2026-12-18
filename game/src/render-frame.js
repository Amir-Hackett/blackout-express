// Paints one frame in layers: scenery, train, night and tunnel shade with lamplight, cones, floor
// marks, people, roofs, then the strip, the bar and any screen. The 1280x800 view scales to fit.
import { drawPatrolRoutes } from './draw-patrol-routes.js';
import { castGuardCones, drawVisionCones } from './draw-vision-cones.js';
import { drawFootstepRipples } from './draw-footstep-rings.js';
import { drawGuard } from './draw-guard-awareness.js';
import { drawMomentLabels } from './draw-moment-labels.js';
import { drawDarknessAndLamplight } from './lighting-shows-what-is-safe.js';
import { drawBottomBar } from './draw-bottom-bar.js';
import { drawTopBar } from './draw-top-bar.js';
import { drawPlanViewLabels } from './whole-train-plan-view.js';
import { drawExitAndPrizeLabels } from './draw-exit-and-prize-labels.js';
import { drawRoofsWhileUp } from './draw-roofs-while-up.js';
import { drawWren } from './draw-wren.js';
import { drawThrownCoins } from './draw-thrown-coins.js';
import { drawDarts, drawDrowsyRing, drawSleeper } from './draw-sleepers-and-darts.js';
import { drawOpeningBanner, drawTunnelWarning } from './draw-opening-banner.js';
import { drawTipsAndMessages } from './draw-tips-and-messages.js';
import { drawBlowingSnow, drawPortalArchesOverTrain, drawScenery } from './draw-scenery.js';
import { drawTrain } from './draw-carriages.js';
import { drawDarkEdgesAndSparks } from './draw-tunnel-lining-and-sparks.js';
import { drawPausedScreen, drawTitleScreen } from './draw-title-and-pause.js';
import { drawCaughtScreen } from './draw-caught-screen.js';
import { drawLevelDoneScreen } from './draw-level-done-screen.js';
import { drawNightEndScreen } from './draw-night-take-screen.js';
import { drawTimetableScreen } from './draw-timetable-screen.js';
import { CAUGHT_RESTART_SECONDS, VIEW } from './tuning-numbers.js';
import { readDetectionMeter } from './detection-you-can-recover-from.js';
import { box } from './paint-helpers.js';
import { CAMERA, cameraTransform } from './camera-follow.js';
import { nextLegOptions } from './game-session.js';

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

  function drawWorld(world, levelNumber, inPlay) {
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
    drawDarts(context, world);
    for (const guard of world.guards) {
      if (guard.state === 'asleep') {
        drawSleeper(context, guard, world.time);
        continue;
      }
      drawGuard(context, guard, world.time, world);
      drawDrowsyRing(context, guard, world.time);
    }
    drawRoofsWhileUp(context, world);
    drawWren(context, world.thief, world.time, readDetectionMeter(world).value);
    drawPortalArchesOverTrain(context, world);
    drawBlowingSnow(context, world);
    context.restore();
    drawExitAndPrizeLabels(context, world);
    if (inPlay) drawPlanViewLabels(context, world);
    drawTopBar(context, world, levelNumber);
    drawBottomBar(context, world);
    // Banners, tips and callouts speak to the player in play, never from under a menu's veil.
    if (!inPlay) return;
    drawOpeningBanner(context, world, options.pinBanner);
    drawTipsAndMessages(context, world);
    drawTunnelWarning(context, world);
    drawMomentLabels(context, world);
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
    } else if (session.screen === 'timetable') {
      drawTimetableScreen(context);
    } else {
      drawWorld(session.world, session.levelIndex + 1, session.screen === 'play');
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
