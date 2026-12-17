// The tools in hand as small icons for the bottom bar: coin, snuffer, latch key, rope, fog signal.
// A spent coin purse greys out, so the player sees at a glance there is none left to throw.
import { box, disc } from './paint-helpers.js';

export function drawCoinIcon(context, x, y, spent = false) {
  disc(context, spent ? '#5a5a66' : '#ffd866', x, y, 10);
  context.strokeStyle = '#8a6418';
  context.lineWidth = 2;
  context.stroke();
}

export function drawSnufferIcon(context, x, y) {
  context.strokeStyle = '#d8c8a0';
  context.lineWidth = 3;
  context.beginPath();
  context.moveTo(x - 12, y + 10);
  context.lineTo(x + 4, y - 4);
  context.stroke();
  context.fillStyle = '#d8c8a0';
  context.beginPath();
  context.moveTo(x + 2, y - 2);
  context.lineTo(x + 12, y - 12);
  context.lineTo(x + 14, y + 2);
  context.closePath();
  context.fill();
}

export function drawKeyIcon(context, x, y) {
  context.strokeStyle = '#e0b860';
  context.lineWidth = 3;
  context.beginPath();
  context.arc(x - 6, y, 6, 0, Math.PI * 2);
  context.moveTo(x, y);
  context.lineTo(x + 14, y);
  context.lineTo(x + 14, y + 6);
  context.moveTo(x + 9, y);
  context.lineTo(x + 9, y + 5);
  context.stroke();
}

export function drawRopeIcon(context, x, y) {
  context.strokeStyle = '#d8c090';
  context.lineWidth = 2.5;
  for (const r of [9, 5]) {
    context.beginPath();
    context.arc(x, y, r, 0, Math.PI * 2);
    context.stroke();
  }
}

export function drawFogSignalIcon(context, x, y) {
  disc(context, '#c8352a', x, y, 8);
  box(context, '#e8d8b0', x - 9, y - 2, 18, 4);
}
