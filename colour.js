// The pipeline's own colour rules (pipeline/engine/colour.mjs), as a plain script
// Two brand colours in -> every colour the graphics need, adjusted so text is always readable.
// Shared by the pipeline and the website preview, so what you see on the site is what gets rendered.
const hexToRgb = (h) => { h = String(h).replace('#', ''); if (h.length === 3) h = [...h].map((c) => c + c).join(''); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); };
const rgbToHex = (c) => '#' + c.map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => { const x = hexToRgb(a), y = hexToRgb(b); return rgbToHex(x.map((v, i) => v + (y[i] - v) * t)); };
const lum = (h) => { const [r, g, b] = hexToRgb(h).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
// move `c` towards `target` in small steps until ok(c)
const until = (c, target, ok) => { for (let i = 0; i <= 50; i++) { const x = i ? mix(c, target, i / 50) : c; if (ok(x)) return x; } return target; };

function palette(colors = {}) {
  let wantP = colors.primary || '#2340e8', wantA = colors.accent || '#ffe94d';
  const swapped = !colors.exact && lum(wantP) > lum(wantA);                                  // the darker colour carries white text, the lighter one is the accent
  if (swapped) [wantP, wantA] = [wantA, wantP];
  const primary = until(wantP, '#000000', (c) => contrast(c, '#ffffff') >= 5.5);            // white text sits on it
  const ink = colors.ink || mix(primary, '#000000', 0.8);
  const slides = (a) => [mix(a, '#ffffff', 0.35), mix(a, '#ffffff', 0.1), mix(a, primary, 0.1)];
  const accent = until(wantA, '#ffffff', (c) => contrast(c, ink) >= 5 && contrast(primary, slides(c)[2]) >= 4.5);
  const plate = mix(accent, '#ffffff', 0.9);
  return {
    white: '#ffffff', ink, primary, accent,
    box: mix(primary, ink, 0.12),                                                            // name card
    onAccent: ink,                                                                           // arrow on an accent circle
    cover: [mix(accent, '#ffffff', 0.25), accent, mix(accent, primary, 0.1)],                // quote cover background
    slides: slides(accent),                                                                  // quote slide background
    plate, plateEm: until(accent, primary, (c) => contrast(c, plate) >= 4.5),
    ...colors, primary: colors.exact ? wantP : primary, accent: colors.exact ? wantA : accent,
    swapped, adjusted: colors.exact ? [] : [primary !== wantP && 'primary', accent !== wantA && 'accent'].filter(Boolean),
  };
}
