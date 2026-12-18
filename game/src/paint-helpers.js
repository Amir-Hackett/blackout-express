// Small canvas shorthands shared by the drawing modules: a filled box, a filled disc, a rounded rect path.
export function box(context, colour, x, y, w, h) {
  context.fillStyle = colour;
  context.fillRect(x, y, w, h);
}

export function disc(context, colour, x, y, r) {
  if (colour) context.fillStyle = colour;
  context.beginPath();
  context.arc(x, y, r, 0, Math.PI * 2);
  context.fill();
}

export function roundedRect(context, x, y, w, h, r) {
  context.beginPath();
  context.roundRect(x, y, w, h, r);
}

/** A closed path through a flat list of x, y pairs (cones and lamp pools). */
export function tracePolygon(context, points) {
  context.beginPath();
  context.moveTo(points[0], points[1]);
  for (let index = 2; index < points.length; index += 2) context.lineTo(points[index], points[index + 1]);
  context.closePath();
}

export function write(context, text, x, y, font, colour, maxWidth) {
  context.font = font;
  context.fillStyle = colour;
  if (maxWidth) context.fillText(text, x, y, maxWidth);
  else context.fillText(text, x, y);
}
