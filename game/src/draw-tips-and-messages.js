// The level's tips in turn, any message, and the plan view's key, in the lower scenery band.
import { VIEW } from './tuning-numbers.js';
import { box } from './paint-helpers.js';
import { CONE_KEY } from './draw-vision-cones.js';
import { tipsFor } from './train-tips.js';

const SANS = '"Helvetica Neue", Arial, sans-serif';

export function drawTipsAndMessages(context, world) {
  context.textAlign = 'center';
  context.textBaseline = 'alphabetic';
  if (world.messageTime > 0) {
    context.font = `bold 26px ${SANS}`;
    const w = context.measureText(world.message).width + 40;
    box(context, 'rgba(40,8,8,0.8)', VIEW.width / 2 - w / 2, 652, w, 40);
    context.fillStyle = '#ffd7a0';
    context.fillText(world.message, VIEW.width / 2, 681);
    return;
  }
  const tips = tipsFor(world.level);
  if (world.camera.plan > 0.6) {
    drawPlanKey(context, world.planView ? 'TAB · BACK TO WREN' : 'TAB SHOWS IT AGAIN');
    return;
  }
  if (tips.length === 0 || world.time < 2) return;
  tipCard(context, tips[Math.floor((world.time - 2) / 8) % tips.length]);
}

/** The plan view's key in the lower-left corner of the scenery band, off the train: the three cone
 * colours, the tunnel's dark, a sleeper, and how to go back. */
function drawPlanKey(context, back) {
  const items = [
    ...CONE_KEY.map(([word, [r, g, b]]) => ({ word, swatch: `rgb(${r},${g},${b})` })),
    { word: 'TUNNEL DARK = SAFE', swatch: '#141a36', edge: '#8fb4ff' },
    { word: 'SLEEPER', swatch: '#9fb4ff' },
    { word: back },
  ];
  context.font = `bold 19px ${SANS}`;
  context.textAlign = 'left';
  let width = 32 + context.measureText('CONES').width + 14;
  for (const item of items) width += (item.swatch ? 24 : 0) + context.measureText(item.word).width + 22;
  box(context, 'rgba(8,12,30,0.82)', 16, 652, width, 38);
  context.fillStyle = '#ffd678';
  context.fillText('CONES', 32, 678);
  let x = 32 + context.measureText('CONES').width + 14;
  for (const item of items) {
    if (item.swatch) {
      box(context, item.swatch, x, 662, 18, 18);
      if (item.edge) {
        context.strokeStyle = item.edge;
        context.lineWidth = 2;
        context.strokeRect(x + 1, 663, 16, 16);
      }
      x += 24;
    }
    context.fillStyle = item.swatch ? '#e8dfc4' : '#8f9ac0';
    context.fillText(item.word, x, 678);
    x += context.measureText(item.word).width + 22;
  }
  context.textAlign = 'center';
}

/** One line of advice in a dark card in the lower scenery band. */
function tipCard(context, tip) {
  context.font = `bold 19px ${SANS}`;
  const w = context.measureText(tip).width + 32;
  box(context, 'rgba(8,12,30,0.72)', VIEW.width / 2 - w / 2, 656, w, 32);
  context.fillStyle = '#e8dfc4';
  context.fillText(tip, VIEW.width / 2, 679);
}
