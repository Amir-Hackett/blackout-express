// The tools in hand as small icons: coin, snuffer, latch key, rope, fog signal, dart, handkerchief.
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

/** The cane blowpipe's sleeping dart: a needle with a pale tuft. */
export function drawDartIcon(context, x, y, spent = false) {
  context.strokeStyle = spent ? '#5a5a66' : '#e8e0d0';
  context.lineWidth = 2.5;
  context.beginPath();
  context.moveTo(x - 11, y + 8);
  context.lineTo(x + 10, y - 9);
  context.stroke();
  disc(context, spent ? '#5a5a66' : '#c8b8ff', x - 10, y + 7, 4.5);
}

/** The chloroform handkerchief: a folded white square with a blue bottle. */
export function drawHandkerchiefIcon(context, x, y, spent = false) {
  context.fillStyle = spent ? '#5a5a66' : '#f2f0ea';
  context.beginPath();
  context.moveTo(x - 11, y - 6);
  context.lineTo(x + 5, y - 10);
  context.lineTo(x + 9, y + 7);
  context.lineTo(x - 8, y + 10);
  context.closePath();
  context.fill();
  box(context, spent ? '#3a3a46' : '#4a78c8', x + 4, y - 3, 7, 11);
}
