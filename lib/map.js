// A globe that turns to Nigeria. Drawn on a canvas from data/map.json, so it
// needs no map tiles, no key and no network once the app is saved.
import { geoOrthographic, geoPath, geoGraticule10, geoContains, geoBounds } from 'd3-geo';

const NIGERIA = { lon: 8.1, lat: 9.1, zoom: 8.6 };
const WORLD = { lon: 8.1, lat: 6, zoom: 1 };
const COLORS = { low: '#1f6b45', watch: '#f2c230', warning: '#c84a0a', severe: '#a3161c', unknown: '#5b6b6d', past: '#15555f', report: '#0b4fb3' };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export function stateAt(geo, lon, lat) {
  return geo.states.find((f) => geoContains(f, [lon, lat]))?.properties.name ?? null;
}

export function createMap(canvas, geo, { onMarker, onSpot }) {
  const ctx = canvas.getContext('2d');
  const projection = geoOrthographic().clipAngle(90);
  const path = geoPath(projection, ctx);
  const nigeria = { type: 'FeatureCollection', features: geo.states };
  const big = { type: 'FeatureCollection', features: geo.rivers.filter((f) => f.properties.big) };
  const small = { type: 'FeatureCollection', features: geo.rivers.filter((f) => !f.properties.big) };
  const lakes = { type: 'FeatureCollection', features: geo.lakes };
  const grid = geoGraticule10();
  const centers = geo.states.map((f) => {
    const [[x0, y0], [x1, y1]] = geoBounds(f);
    return { name: f.properties.name, at: [(x0 + x1) / 2, (y0 + y1) / 2], width: x1 - x0 };
  });

  let view = { ...WORLD };
  let size = { w: 0, h: 0 };
  let markers = [];
  let heat = null; // { lat, lon, color }: the heat wave around the chosen place
  let spot = null;
  let stateName = null;
  let selected = null;
  let frame = 0;
  let flight = 0;

  const radius = () => Math.min(size.w, size.h) * 0.46 * view.zoom;
  const draw = () => { if (!frame) frame = requestAnimationFrame(() => { frame = 0; paint(); }); };

  function shape(level, x, y, r) {
    ctx.beginPath();
    if (level === 'report') { // a water drop: a resident's report, not a forecast
      ctx.moveTo(x, y - r * 1.9);
      ctx.quadraticCurveTo(x + r * 1.25, y - r * 0.4, x + r, y + r * 0.2);
      ctx.arc(x, y + r * 0.2, r, 0, Math.PI);
      ctx.quadraticCurveTo(x - r * 1.25, y - r * 0.4, x, y - r * 1.9);
      ctx.closePath();
    } else if (level === 'warning') ctx.rect(x - r * 0.9, y - r * 0.9, r * 1.8, r * 1.8);
    else if (level === 'severe') { ctx.moveTo(x, y - r * 1.3); ctx.lineTo(x + r * 1.3, y); ctx.lineTo(x, y + r * 1.3); ctx.lineTo(x - r * 1.3, y); ctx.closePath(); }
    else ctx.arc(x, y, r, 0, Math.PI * 2);
  }
  function label(text, x, y, font, color) {
    ctx.font = font;
    ctx.lineWidth = 3.5;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(255,255,255,.92)';
    ctx.strokeText(text, x, y);
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
  }
  function fill(shapeData, color) { ctx.beginPath(); path(shapeData); ctx.fillStyle = color; ctx.fill(); }
  function line(shapeData, color, width) { ctx.beginPath(); path(shapeData); ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke(); }

  function paint() {
    const { w, h } = size;
    if (!w) return;
    const near = view.zoom > 4;
    projection.scale(radius()).translate([w / 2, h / 2]).rotate([-view.lon, -view.lat]).clipExtent([[-5, -5], [w + 5, h + 5]]);
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = near ? '#a9d0d4' : '#0d3b40';
    ctx.fillRect(0, 0, w, h);
    if (!near) fill({ type: 'Sphere' }, '#2b7c86');
    line(grid, 'rgba(255,255,255,.18)', 1);
    fill(geo.land, near ? '#dfe5dc' : '#c9d6c6');
    fill(nigeria, near ? '#ffffff' : '#f2c230');
    if (near) {
      const chosen = geo.states.find((f) => f.properties.name === stateName);
      if (chosen) fill(chosen, '#d3e6e4');
      if (heat) {
        // A heat wave around the chosen place only: soft rings in its heat colour.
        const xy = projection([heat.lon, heat.lat]);
        if (xy) {
          const r = Math.max(radius() * Math.PI / 180 * 0.55, 46); // about 60 km, never too small to see
          const fade = heat.color.replace('rgb(', 'rgba(').replace(')', ',0)');
          const g = ctx.createRadialGradient(xy[0], xy[1], 0, xy[0], xy[1], r);
          g.addColorStop(0, heat.color);
          g.addColorStop(1, fade);
          ctx.save();
          ctx.globalAlpha = 0.6;
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(xy[0], xy[1], r, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
          ctx.strokeStyle = heat.color;
          for (const [k, a] of [[0.4, 1], [0.7, 0.75], [1, 0.45]]) {
            ctx.globalAlpha = a;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(xy[0], xy[1], r * k, 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.restore();
        }
      }
      line(nigeria, '#93a8a5', 1);
      fill(lakes, '#5fa9b1');
      line(small, '#5fa9b1', 1.2);
      line(big, '#2b7c86', clamp(view.zoom / 4, 2.2, 7));
      if (chosen) line(chosen, '#0d3b40', 2.5);
    } else line(nigeria, '#f2c230', 1.5);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (near) {
      const placed = markers.map((m) => ({ ...m, xy: projection([m.lon, m.lat]) })).filter((m) => m.xy);
      // Most serious last, so danger is never hidden under a calm marker.
      placed.sort((a, b) => (a.rank ?? 0) - (b.rank ?? 0));
      for (const m of placed) {
        const r = m.id === selected ? 11 : 8;
        shape(m.level, m.xy[0], m.xy[1], r);
        ctx.fillStyle = COLORS[m.level];
        ctx.fill();
        ctx.lineWidth = m.id === selected ? 4 : 2.5;
        ctx.strokeStyle = m.id === selected ? '#10262a' : '#ffffff';
        ctx.stroke();
      }
      ctx.textAlign = 'left';
      // A label may not cover another label or marker: try right, then left, else hide it.
      const boxes = placed.map((m) => ({ id: m.id, b: [m.xy[0] - 9, m.xy[1] - 9, m.xy[0] + 9, m.xy[1] + 9] }));
      for (const m of [...placed].reverse().sort((a, b) => (b.id === selected) - (a.id === selected))) {
        if (!m.label) continue;
        ctx.font = '750 13px system-ui, sans-serif';
        const tw = ctx.measureText(m.label).width;
        const x = [m.xy[0] + 15, m.xy[0] - 15 - tw].find((at) => at > 2 && at + tw < w - 2
          && !boxes.some(({ id, b }) => id !== m.id && at - 2 < b[2] && at + tw + 2 > b[0] && m.xy[1] - 8 < b[3] && m.xy[1] + 8 > b[1]));
        if (x === undefined) continue;
        boxes.push({ b: [x - 2, m.xy[1] - 8, x + tw + 2, m.xy[1] + 8] });
        label(m.label, x, m.xy[1], '750 13px system-ui, sans-serif', '#10262a');
      }
      // State names only go where they do not cover a community.
      const perDegree = radius() * Math.PI / 180;
      ctx.textAlign = 'center';
      for (const c of centers) {
        const at = projection(c.at);
        const half = c.name.length * 3.6;
        if (!at || c.width * perDegree < half * 2 + 14) continue;
        if (boxes.some(({ b }) => at[0] - half < b[2] && at[0] + half > b[0] && at[1] - 8 < b[3] && at[1] + 8 > b[1])) continue;
        boxes.push({ b: [at[0] - half, at[1] - 8, at[0] + half, at[1] + 8] });
        label(c.name, at[0], at[1], '600 12px system-ui, sans-serif', '#5a6f6d');
      }
      const p = spot && projection([spot.lon, spot.lat]);
      if (p) {
        ctx.beginPath();
        ctx.arc(p[0], p[1] - 20, 10, Math.PI * 0.85, Math.PI * 0.15);
        ctx.lineTo(p[0], p[1]);
        ctx.closePath();
        ctx.fillStyle = '#0b63ce';
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = '#fff';
        ctx.stroke();
      }
    } else {
      const p = projection([8.1, 9.1]);
      ctx.textAlign = 'left';
      if (p) label('Nigeria', p[0] + 16, p[1], '800 15px system-ui, sans-serif', '#10262a');
    }
  }

  function flyTo(target) {
    cancelAnimationFrame(flight);
    const from = { ...view };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { view = { ...target }; draw(); return; }
    const start = performance.now();
    const step = (now) => {
      const q = clamp((now - start) / 1300, 0, 1);
      const e = q < 0.5 ? 4 * q ** 3 : 1 - (-2 * q + 2) ** 3 / 2;
      view = {
        lon: from.lon + (target.lon - from.lon) * e,
        lat: from.lat + (target.lat - from.lat) * e,
        zoom: Math.exp(Math.log(from.zoom) + (Math.log(target.zoom) - Math.log(from.zoom)) * e),
      };
      draw();
      if (q < 1) flight = requestAnimationFrame(step);
    };
    flight = requestAnimationFrame(step);
  }
  const zoomBy = (f) => { cancelAnimationFrame(flight); view.zoom = clamp(view.zoom * f, 1, 60); draw(); };

  /* Touch, mouse and wheel */
  const pointers = new Map();
  let moved = 0;
  let gap = 0;
  const spread = () => { const [a, b] = [...pointers.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
  canvas.addEventListener('pointerdown', (e) => {
    cancelAnimationFrame(flight);
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 1) moved = 0;
    if (pointers.size === 2) { gap = spread(); moved = 99; }
  });
  canvas.addEventListener('pointermove', (e) => {
    const last = pointers.get(e.pointerId);
    if (!last) return;
    const dx = e.clientX - last.x;
    const dy = e.clientY - last.y;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    moved += Math.hypot(dx, dy);
    if (pointers.size === 2) { const now = spread(); if (gap) zoomBy(now / gap); gap = now; return; }
    if (moved < 6) return;
    const turn = 180 / Math.PI / radius();
    view.lon -= (dx * turn) / Math.max(0.2, Math.cos(view.lat * Math.PI / 180));
    view.lat = clamp(view.lat + dy * turn, -80, 80);
    draw();
  });
  const end = (e) => {
    const tap = e.type === 'pointerup' && pointers.size === 1 && moved < 6;
    pointers.delete(e.pointerId);
    if (!tap) return;
    const box = canvas.getBoundingClientRect();
    const x = e.clientX - box.left;
    const y = e.clientY - box.top;
    if (Math.hypot(x - size.w / 2, y - size.h / 2) > radius()) return;
    const at = projection.invert([x, y]);
    if (!at) return;
    if (view.zoom <= 4) { if (stateAt(geo, ...at)) flyTo(NIGERIA); return; }
    let hit = null;
    for (const m of markers) {
      const p = projection([m.lon, m.lat]);
      const d = p ? Math.hypot(p[0] - x, p[1] - y) : 99;
      if (d < 24 && (!hit || d < hit.d)) hit = { m, d };
    }
    if (hit) { onMarker(hit.m.id); return; }
    const name = stateAt(geo, ...at);
    if (name) onSpot({ lon: +at[0].toFixed(3), lat: +at[1].toFixed(3), state: name });
  };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); zoomBy(Math.exp(-e.deltaY * 0.002)); }, { passive: false });

  const resize = new ResizeObserver(() => {
    const box = canvas.getBoundingClientRect();
    if (!box.width) return;
    const dpr = Math.min(2, devicePixelRatio || 1);
    size = { w: box.width, h: box.height };
    canvas.width = Math.round(box.width * dpr);
    canvas.height = Math.round(box.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    paint();
  });
  resize.observe(canvas);

  return {
    destroy() { cancelAnimationFrame(frame); cancelAnimationFrame(flight); resize.disconnect(); },
    update(next) {
      if ('markers' in next) markers = next.markers;
      if ('heat' in next) heat = next.heat ?? null;
      if ('spot' in next) spot = next.spot;
      if ('selected' in next) selected = next.selected;
      if ('state' in next) stateName = next.state;
      draw();
    },
    nigeria: () => flyTo(NIGERIA),
    world: () => flyTo(WORLD),
    zoomIn: () => zoomBy(1.6),
    zoomOut: () => zoomBy(1 / 1.6),
    toState(name) {
      const f = geo.states.find((s) => s.properties.name === name);
      if (!f) return;
      const [[x0, y0], [x1, y1]] = geoBounds(f);
      const span = Math.max(x1 - x0, y1 - y0) * Math.PI / 180;
      flyTo({ lon: (x0 + x1) / 2, lat: (y0 + y1) / 2, zoom: clamp(1.7 / span, 8.6, 60) });
    },
    toPoint: (p) => flyTo({ lon: p.lon, lat: p.lat, zoom: Math.max(view.zoom, 22) }),
    project: (lon, lat) => projection([lon, lat]),
  };
}
