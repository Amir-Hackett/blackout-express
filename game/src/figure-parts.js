// Parts every figure seen from above is built from: ellipses, stepping feet, shoulders with a pale rim
// that reads on any floor, and a shadow. Figures are drawn facing +x and rotated into place.
export const FIGURE_SCALE = 1.22;

export function ellipse(context, colour, x, y, rx, ry, rotation = 0) {
  context.fillStyle = colour;
  context.beginPath();
  context.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
  context.fill();
}

/** Two feet under the body, swinging forward and back with the step. */
export function feet(context, colour, phase, moving, stride) {
  const swing = moving ? Math.sin(phase) * stride : 0;
  ellipse(context, colour, swing, -5.5, 4.5, 2.6);
  ellipse(context, colour, -swing, 5.5, 4.5, 2.6);
}

/** Shoulders and coat: a broad oval across the direction of travel, with a pale rim to read on any floor. */
export function shoulders(context, coat, rim, rx = 9, ry = 14) {
  ellipse(context, coat, 0, 0, rx, ry);
  context.strokeStyle = rim;
  context.lineWidth = 1.6;
  context.stroke();
}

export function shadow(context, rx, ry) {
  ellipse(context, 'rgba(0,0,0,0.22)', 5, 7, rx * 1.45, ry * 1.35);
  ellipse(context, 'rgba(0,0,0,0.38)', 3, 5, rx, ry);
}

/** A guard in the tunnel's dark keeps a cool ring, so he can still be found against the floor. */
export function drawDarkRing(context, x, y) {
  context.strokeStyle = 'rgba(140,180,255,0.55)';
  context.lineWidth = 1.5;
  context.beginPath();
  context.arc(x, y, 19, 0, Math.PI * 2);
  context.stroke();
}
