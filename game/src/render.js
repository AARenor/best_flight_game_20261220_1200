// Canvas art and instruments for the dawn archipelago rescue sortie.
import { FONT, INTERCEPTOR, ISLANDS, MONO, RUNWAY, VIEW } from './config.js';
import { SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './world.js';

const TAU = Math.PI * 2;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const pad = (value, length) => String(value).padStart(length, '0');

function rounded(ctx, x, y, w, h, radius) {
  const r = Math.min(radius, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function label(ctx, value, x, y, size, color, align = 'left', weight = '400', family = FONT) {
  ctx.font = weight + ' ' + size + 'px ' + family;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(value, x, y);
}

function panel(ctx, x, y, w, h, title, accent = '#79e2e7') {
  rounded(ctx, x, y, w, h, 10);
  ctx.fillStyle = 'rgba(7, 24, 38, 0.82)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(150, 224, 231, 0.22)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = accent;
  ctx.fillRect(x, y, 4, h);
  label(ctx, title, x + 16, y + 23, 12, accent, 'left', '700', MONO);
  ctx.fillStyle = 'rgba(150, 224, 231, 0.16)';
  ctx.fillRect(x + 16, y + 32, w - 32, 1);
}

function bar(ctx, x, y, w, value, color, back = 'rgba(255,255,255,0.12)') {
  rounded(ctx, x, y, w, 8, 4);
  ctx.fillStyle = back;
  ctx.fill();
  rounded(ctx, x, y, Math.max(2, w * clamp(value, 0, 1)), 8, 4);
  ctx.fillStyle = color;
  ctx.fill();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const clouds = [
    [110, 150, 1.1], [340, 112, 0.7], [780, 128, 0.9], [1080, 220, 1.2],
    [520, 236, 0.55], [910, 74, 0.55], [1220, 122, 0.65],
  ];

  function project(state, x, y, z) {
    const p = state.plane;
    const depth = z - (p.z - VIEW.camBack);
    if (depth < 32) return null;
    const scale = VIEW.fov / depth;
    return {
      x: VIEW.width / 2 + (x - p.x) * scale,
      y: 330 - (y - (p.y + VIEW.camUp)) * scale,
      scale, depth,
    };
  }

  function drawSky(state) {
    const sky = ctx.createLinearGradient(0, 0, 0, 420);
    sky.addColorStop(0, '#102643');
    sky.addColorStop(0.48, '#365574');
    sky.addColorStop(0.8, '#c77f83');
    sky.addColorStop(1, '#f2b28e');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    const glow = ctx.createRadialGradient(974, 190, 4, 974, 190, 220);
    glow.addColorStop(0, 'rgba(255,236,185,0.95)');
    glow.addColorStop(0.18, 'rgba(255,193,143,0.42)');
    glow.addColorStop(1, 'rgba(255,157,137,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(730, 0, 500, 420);
    ctx.fillStyle = '#ffe4b0';
    ctx.beginPath();
    ctx.arc(974, 190, 29, 0, TAU);
    ctx.fill();
    for (let i = 0; i < clouds.length; i += 1) {
      const c = clouds[i];
      const drift = Math.sin(state.elapsed * 0.025 + i) * 8;
      ctx.fillStyle = 'rgba(220,190,190,' + (0.08 + (i % 3) * 0.025) + ')';
      ctx.beginPath();
      ctx.ellipse(c[0] + drift, c[1], 118 * c[2], 15 * c[2], -0.08, 0, TAU);
      ctx.ellipse(c[0] + 62 * c[2] + drift, c[1] - 9 * c[2], 72 * c[2], 12 * c[2], 0.08, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,205,166,0.18)';
    ctx.fillRect(0, 326, VIEW.width, 3);
  }

  function drawOcean(state) {
    const ocean = ctx.createLinearGradient(0, 330, 0, 720);
    ocean.addColorStop(0, '#537f8d');
    ocean.addColorStop(0.38, '#175571');
    ocean.addColorStop(1, '#082d4b');
    ctx.fillStyle = ocean;
    ctx.fillRect(0, 330, VIEW.width, 390);
    const reflection = ctx.createLinearGradient(0, 330, 0, 690);
    reflection.addColorStop(0, 'rgba(255,197,143,0.32)');
    reflection.addColorStop(1, 'rgba(255,197,143,0)');
    ctx.fillStyle = reflection;
    ctx.beginPath();
    ctx.moveTo(944, 330); ctx.lineTo(1004, 330); ctx.lineTo(1130, 720); ctx.lineTo(790, 720); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 34; i += 1) {
      const y = 348 + i * 11;
      const x = (i * 173 + 41) % 1280;
      const length = 32 + (i % 5) * 19;
      ctx.strokeStyle = 'rgba(144,213,218,' + (0.08 + (i % 4) * 0.025) + ')';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x - length, y);
      ctx.quadraticCurveTo(x, y - 3 - (i % 3), x + length, y);
      ctx.stroke();
    }
  }

  function drawIsland(state, island, index) {
    const p = project(state, island.x, island.height, island.z);
    if (!p || p.x < -500 || p.x > 1780 || p.y < 250 || p.y > 850) return;
    const w = island.rx * p.scale;
    const h = Math.max(10, island.rz * p.scale * 0.25);
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.fillStyle = 'rgba(3, 25, 38, 0.28)';
    ctx.beginPath(); ctx.ellipse(12, h * 0.58 + 9, w * 1.04, h * 0.42, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = island.runway ? '#7c8066' : '#4c6258';
    ctx.beginPath(); ctx.ellipse(0, h * 0.24, w, h * 0.62, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = island.runway ? '#a59b73' : '#8b8b6c';
    ctx.beginPath(); ctx.ellipse(0, h * 0.08, w * 0.96, h * 0.47, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = island.runway ? '#5d7756' : '#315c50';
    ctx.beginPath(); ctx.ellipse(0, -h * 0.08, w * 0.86, h * 0.37, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(179,211,157,0.35)';
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.ellipse(-w * 0.08, -h * 0.13, w * 0.62, h * 0.22, -0.08, 0, TAU); ctx.stroke();
    for (let j = 0; j < 9; j += 1) {
      const tx = ((j * 37 + index * 19) % 100) / 100 * 1.3 - 0.65;
      const ty = ((j * 23 + index * 11) % 100) / 100 * 0.34 - 0.18;
      ctx.fillStyle = j % 2 ? '#234b43' : '#3d6850';
      ctx.beginPath();
      ctx.moveTo(tx * w, ty * h - 13 * p.scale);
      ctx.lineTo(tx * w - 5 * p.scale, ty * h + 3 * p.scale);
      ctx.lineTo(tx * w + 5 * p.scale, ty * h + 3 * p.scale);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }

  function drawRunway(state) {
    const p = state.plane;
    const near = Math.max(RUNWAY.start, p.z - 8);
    const far = RUNWAY.end;
    if (far <= near) return;
    const corners = [
      project(state, RUNWAY.x - RUNWAY.width / 2, RUNWAY.y + 1, near),
      project(state, RUNWAY.x + RUNWAY.width / 2, RUNWAY.y + 1, near),
      project(state, RUNWAY.x + RUNWAY.width / 2, RUNWAY.y + 1, far),
      project(state, RUNWAY.x - RUNWAY.width / 2, RUNWAY.y + 1, far),
    ];
    if (corners.some((c) => !c)) return;
    ctx.beginPath();
    ctx.moveTo(corners[0].x, corners[0].y);
    for (let i = 1; i < 4; i += 1) ctx.lineTo(corners[i].x, corners[i].y);
    ctx.closePath();
    ctx.fillStyle = '#263b45'; ctx.fill();
    ctx.strokeStyle = '#d7c88e'; ctx.lineWidth = 2; ctx.stroke();
    const left = project(state, RUNWAY.x - RUNWAY.width / 2 + 8, RUNWAY.y + 2, near);
    const right = project(state, RUNWAY.x + RUNWAY.width / 2 - 8, RUNWAY.y + 2, near);
    const leftFar = project(state, RUNWAY.x - RUNWAY.width / 2 + 8, RUNWAY.y + 2, far);
    const rightFar = project(state, RUNWAY.x + RUNWAY.width / 2 - 8, RUNWAY.y + 2, far);
    if (left && right && leftFar && rightFar) {
      ctx.strokeStyle = 'rgba(244,231,174,0.8)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(left.x, left.y); ctx.lineTo(leftFar.x, leftFar.y); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(right.x, right.y); ctx.lineTo(rightFar.x, rightFar.y); ctx.stroke();
    }
    for (let z = near + 35; z < far; z += 72) {
      const a = project(state, RUNWAY.x, RUNWAY.y + 2, z);
      const b = project(state, RUNWAY.x, RUNWAY.y + 2, Math.min(far, z + 30));
      if (!a || !b) continue;
      ctx.strokeStyle = '#e7dbac'; ctx.lineWidth = Math.max(1, 4 * a.scale);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
    const number = project(state, RUNWAY.x, RUNWAY.y + 3, near + 80);
    if (number && number.scale > 0.45) {
      ctx.save(); ctx.translate(number.x, number.y); ctx.scale(Math.min(2.2, number.scale), Math.min(1.1, number.scale * 0.55));
      label(ctx, RUNWAY.name, 0, 0, 28, '#f4e7b5', 'center', '800', MONO); ctx.restore();
    }
    for (let z = near; z <= far; z += 95) {
      for (const side of [-1, 1]) {
        const light = project(state, RUNWAY.x + side * (RUNWAY.width / 2 + 7), RUNWAY.y + 4, z);
        if (!light) continue;
        ctx.fillStyle = side < 0 ? '#ffca7a' : '#8df4e5';
        ctx.beginPath(); ctx.arc(light.x, light.y, Math.max(1.5, 3 * light.scale), 0, TAU); ctx.fill();
      }
    }
  }

  function drawBeacon(state, beacon, index) {
    if (beacon.collected) return;
    const p = project(state, beacon.x, beacon.y, beacon.z);
    if (!p || p.x < -150 || p.x > 1430 || p.y < -150 || p.y > 850) return;
    const active = index === state.beaconIndex;
    const radius = clamp(52 * p.scale, 15, 74);
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.strokeStyle = active ? '#8df4e5' : 'rgba(141,244,229,0.35)';
    ctx.lineWidth = active ? 3 : 1.5;
    ctx.shadowColor = active ? '#65e5e0' : 'transparent';
    ctx.shadowBlur = active ? 18 : 0;
    ctx.beginPath(); ctx.ellipse(0, 0, radius, radius * 0.58, 0, 0, TAU); ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.setLineDash([5, 7]);
    ctx.beginPath(); ctx.ellipse(0, 0, radius * 0.72, radius * 0.4, 0, 0, TAU); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = active ? '#d8fff1' : '#8db5ae';
    ctx.fillRect(-5, -radius * 0.9, 10, radius * 0.55);
    ctx.fillStyle = '#ffca7a';
    ctx.beginPath(); ctx.arc(0, -radius * 0.95, 5, 0, TAU); ctx.fill();
    if (active) {
      const distance = Math.round(Math.hypot(state.plane.x - beacon.x, state.plane.y - beacon.y, state.plane.z - beacon.z));
      label(ctx, 'MEDICAL 0' + (index + 1), 0, -radius - 22, 14, '#d8fff1', 'center', '700', MONO);
      label(ctx, distance + ' M', 0, -radius - 5, 13, '#ffca7a', 'center', '700', MONO);
      if (beacon.progress > 0) {
        bar(ctx, -radius, radius * 0.72, radius * 2, beacon.progress, '#8df4e5');
        label(ctx, 'WINCH ' + Math.round(beacon.progress * 100) + '%', 0, radius * 0.72 + 25, 12, '#d8fff1', 'center', '700', MONO);
      }
    }
    ctx.restore();
  }

  function drawInterceptor(state) {
    const drone = state.interceptor;
    if (!drone.active && !drone.down) return;
    const p = project(state, drone.x, drone.y, drone.z);
    if (!p || p.x < -150 || p.x > 1430 || p.y < -150 || p.y > 850) return;
    const s = clamp(p.scale * 0.85, 0.35, 1.5);
    ctx.save(); ctx.translate(p.x, p.y); ctx.scale(s, s);
    if (drone.down) {
      ctx.strokeStyle = '#ff8b75'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-22, -18); ctx.lineTo(22, 18); ctx.moveTo(22, -18); ctx.lineTo(-22, 18); ctx.stroke();
      label(ctx, 'DISABLED', 0, 42, 13, '#ffb08e', 'center', '700', MONO);
      ctx.restore(); return;
    }
    ctx.shadowColor = '#ff6f61'; ctx.shadowBlur = 16;
    ctx.fillStyle = '#402f3d';
    ctx.beginPath(); ctx.moveTo(0, -19); ctx.lineTo(15, -4); ctx.lineTo(10, 17); ctx.lineTo(-10, 17); ctx.lineTo(-15, -4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#d36b62'; ctx.fillRect(-37, -5, 74, 7);
    ctx.fillStyle = '#1a2433';
    ctx.beginPath(); ctx.ellipse(-37, -7, 13, 5, 0, 0, TAU); ctx.ellipse(37, -7, 13, 5, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ffdf9e'; ctx.beginPath(); ctx.arc(0, 2, 4, 0, TAU); ctx.fill();
    ctx.shadowBlur = 0;
    label(ctx, 'INTERCEPTOR', 0, -31, 12, '#ffb08e', 'center', '700', MONO);
    bar(ctx, -35, 27, 70, drone.hp / INTERCEPTOR.maxHp, '#ff8b75');
    ctx.restore();
  }

  function drawEffects(state) {
    for (const tracer of state.tracers) {
      const a = project(state, tracer.x, tracer.y, tracer.z);
      const b = project(state, tracer.tx, tracer.ty, tracer.tz);
      if (!a || !b) continue;
      ctx.strokeStyle = tracer.friendly ? 'rgba(141,244,229,' + (tracer.life / tracer.maxLife) + ')' : 'rgba(255,128,104,' + (tracer.life / tracer.maxLife) + ')';
      ctx.lineWidth = tracer.friendly ? 2 : 3;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
    for (const number of state.numbers) {
      const p = project(state, number.x, number.y, number.z);
      if (!p) continue;
      const alpha = clamp(number.life / number.maxLife, 0, 1);
      label(ctx, (number.friendly ? '−' : '−') + number.amount, p.x, p.y, 24, number.friendly ? 'rgba(141,244,229,' + alpha + ')' : 'rgba(255,145,116,' + alpha + ')', 'center', '800', MONO);
    }
  }

  function drawAircraft(state) {
    const p = state.plane;
    const x = 640;
    const y = 492 + Math.sin(state.elapsed * 2.2) * (state.screen === SCREEN_PLAY ? 2 : 0);
    ctx.save();
    ctx.translate(x + Math.sin(state.elapsed * 31) * state.cameraShake * 22, y);
    ctx.rotate(p.roll * 0.42);
    const scale = state.screen === SCREEN_TITLE ? 1.08 : 1;
    ctx.scale(scale, scale);
    ctx.fillStyle = 'rgba(2, 18, 28, 0.32)';
    ctx.beginPath(); ctx.ellipse(0, 100, 116, 17, 0, 0, TAU); ctx.fill();
    if (p.hull < 45 || state.screen === SCREEN_OVER) {
      for (let i = 0; i < 5; i += 1) {
        ctx.fillStyle = 'rgba(40,45,52,' + (0.2 + i * 0.07) + ')';
        ctx.beginPath(); ctx.arc(-22 - i * 13, 38 - i * 17, 10 + i * 3, 0, TAU); ctx.fill();
      }
    }
    // Floats and their struts make the amphibian readable from the chase camera.
    ctx.strokeStyle = '#b7c7c4'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-62, 24); ctx.lineTo(-78, 76); ctx.moveTo(62, 24); ctx.lineTo(78, 76); ctx.stroke();
    const floatGradient = ctx.createLinearGradient(0, 54, 0, 94);
    floatGradient.addColorStop(0, '#e5e1cf'); floatGradient.addColorStop(1, '#718b91');
    ctx.fillStyle = floatGradient;
    ctx.beginPath(); ctx.moveTo(-103, 72); ctx.quadraticCurveTo(-91, 58, -55, 63); ctx.lineTo(-42, 82); ctx.quadraticCurveTo(-74, 96, -103, 82); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(103, 72); ctx.quadraticCurveTo(91, 58, 55, 63); ctx.lineTo(42, 82); ctx.quadraticCurveTo(74, 96, 103, 82); ctx.closePath(); ctx.fill();
    // High wing, tailplane and fuselage.
    const wing = ctx.createLinearGradient(0, -20, 0, 22);
    wing.addColorStop(0, '#f1e9d5'); wing.addColorStop(1, '#9eb4b5');
    ctx.fillStyle = wing;
    ctx.beginPath(); ctx.moveTo(-142, -4); ctx.lineTo(-42, -20); ctx.lineTo(42, -20); ctx.lineTo(142, -4); ctx.lineTo(132, 13); ctx.lineTo(35, 5); ctx.lineTo(-35, 5); ctx.lineTo(-132, 13); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#526d78'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#d77b55';
    ctx.beginPath(); ctx.moveTo(-139, -3); ctx.lineTo(-43, -17); ctx.lineTo(-39, -10); ctx.lineTo(-134, 5); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(139, -3); ctx.lineTo(43, -17); ctx.lineTo(39, -10); ctx.lineTo(134, 5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e8e4d4';
    ctx.beginPath(); ctx.moveTo(0, -82); ctx.quadraticCurveTo(25, -60, 22, -12); ctx.lineTo(17, 58); ctx.lineTo(0, 79); ctx.lineTo(-17, 58); ctx.lineTo(-22, -12); ctx.quadraticCurveTo(-25, -60, 0, -82); ctx.fill();
    ctx.strokeStyle = '#526d78'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#d77b55'; ctx.fillRect(-19, 16, 38, 9);
    ctx.fillStyle = '#254454';
    ctx.beginPath(); ctx.moveTo(-14, -48); ctx.quadraticCurveTo(0, -63, 14, -48); ctx.lineTo(11, -25); ctx.lineTo(-11, -25); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8ed4d4'; ctx.beginPath(); ctx.moveTo(-10, -46); ctx.quadraticCurveTo(0, -55, 10, -46); ctx.lineTo(8, -36); ctx.lineTo(-8, -36); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e8e4d4';
    ctx.beginPath(); ctx.moveTo(-62, 52); ctx.lineTo(0, 42); ctx.lineTo(62, 52); ctx.lineTo(55, 61); ctx.lineTo(0, 54); ctx.lineTo(-55, 61); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#d77b55'; ctx.beginPath(); ctx.moveTo(0, 42); ctx.lineTo(8, 75); ctx.lineTo(0, 68); ctx.lineTo(-8, 75); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#364d59'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, -82); ctx.lineTo(0, -103); ctx.stroke();
    ctx.strokeStyle = 'rgba(220,239,231,0.75)'; ctx.lineWidth = 2;
    const prop = state.elapsed * 28;
    ctx.beginPath(); ctx.moveTo(Math.cos(prop) * 30, -103 + Math.sin(prop) * 5); ctx.lineTo(-Math.cos(prop) * 30, -103 - Math.sin(prop) * 5); ctx.stroke();
    ctx.fillStyle = '#ff6f61'; ctx.beginPath(); ctx.arc(-137, 2, 4, 0, TAU); ctx.fill();
    ctx.fillStyle = '#8df4e5'; ctx.beginPath(); ctx.arc(137, 2, 4, 0, TAU); ctx.fill();
    label(ctx, 'DC–09', 0, 34, 10, '#425c65', 'center', '800', MONO);
    ctx.restore();
  }

  function gauge(cx, cy, radius, name, value, max, display, color) {
    ctx.fillStyle = 'rgba(4,18,29,0.85)';
    ctx.beginPath(); ctx.arc(cx, cy, radius, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(160,216,218,0.28)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = color; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, cy, radius - 7, Math.PI * 0.75, Math.PI * 0.75 + Math.PI * 1.5 * clamp(value / max, 0, 1)); ctx.stroke();
    for (let i = 0; i <= 8; i += 1) {
      const a = Math.PI * 0.75 + i / 8 * Math.PI * 1.5;
      ctx.strokeStyle = 'rgba(210,235,224,0.5)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * (radius - 12), cy + Math.sin(a) * (radius - 12)); ctx.lineTo(cx + Math.cos(a) * (radius - 17), cy + Math.sin(a) * (radius - 17)); ctx.stroke();
    }
    const angle = Math.PI * 0.75 + Math.PI * 1.5 * clamp(value / max, 0, 1);
    ctx.strokeStyle = '#ffca7a'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(angle) * (radius - 20), cy + Math.sin(angle) * (radius - 20)); ctx.stroke();
    ctx.fillStyle = '#ffca7a'; ctx.beginPath(); ctx.arc(cx, cy, 3, 0, TAU); ctx.fill();
    label(ctx, display, cx, cy + 7, 15, '#f3f0d8', 'center', '800', MONO);
    label(ctx, name, cx, cy + radius + 17, 11, '#a7c8c7', 'center', '700', MONO);
  }

  function drawHud(state, best) {
    const p = state.plane;
    ctx.fillStyle = 'rgba(5, 20, 33, 0.9)'; ctx.fillRect(0, 0, 1280, 66);
    ctx.fillStyle = '#79e2e7'; ctx.fillRect(0, 64, 1280, 2);
    label(ctx, 'DAWN CURRENT', 22, 31, 23, '#f3f0d8', 'left', '800');
    label(ctx, 'ARCHIPELAGO RESCUE  //  SORTIE 01', 23, 50, 11, '#8fb9bd', 'left', '700', MONO);
    const heading = ((Math.round(p.heading * 180 / Math.PI) % 360) + 360) % 360;
    label(ctx, 'HDG', 640, 20, 11, '#8fb9bd', 'center', '700', MONO);
    label(ctx, pad(heading, 3) + '°', 640, 50, 30, '#f3f0d8', 'center', '800', MONO);
    for (let i = -3; i <= 3; i += 1) {
      const x = 640 + i * 32;
      ctx.strokeStyle = i === 0 ? '#ffca7a' : 'rgba(160,216,218,0.35)';
      ctx.beginPath(); ctx.moveTo(x, 57); ctx.lineTo(x, i === 0 ? 63 : 60); ctx.stroke();
    }
    label(ctx, 'SCORE', 1000, 20, 11, '#8fb9bd', 'left', '700', MONO);
    label(ctx, String(state.score).padStart(5, '0'), 1000, 49, 25, '#ffca7a', 'left', '800', MONO);
    label(ctx, 'T+' + state.elapsed.toFixed(1) + '  /  ' + Math.ceil(state.timeLeft) + 'S', 1248, 49, 14, '#d8fff1', 'right', '700', MONO);

    panel(ctx, 20, 86, 278, 238, 'MISSION  //  MEDICAL RELAY');
    label(ctx, state.missionComplete ? 'RETURN TO RUNWAY 09' : 'WINCH THREE BEACONS', 36, 139, 16, '#f3f0d8', 'left', '700');
    for (let i = 0; i < state.beacons.length; i += 1) {
      const b = state.beacons[i];
      const y = 169 + i * 30;
      ctx.fillStyle = b.collected ? '#8df4e5' : (i === state.beaconIndex ? '#ffca7a' : '#49656d');
      ctx.beginPath(); ctx.arc(42, y - 4, 6, 0, TAU); ctx.fill();
      label(ctx, '0' + (i + 1) + '  ' + (b.collected ? 'SECURED' : i === state.beaconIndex ? 'SIGNAL ACTIVE' : 'AWAITING'), 58, y, 13, b.collected ? '#8df4e5' : '#c3d7d2', 'left', '700', MONO);
    }
    const target = state.beacons[Math.min(state.beaconIndex, state.beacons.length - 1)];
    const distance = Math.round(Math.hypot(p.x - target.x, p.y - target.y, p.z - target.z));
    label(ctx, state.missionComplete ? 'RUNWAY 09  ·  ' + Math.max(0, Math.round(RUNWAY.start - p.z)) + ' M' : 'NEXT  ·  ' + distance + ' M', 36, 270, 14, '#ffca7a', 'left', '800', MONO);
    label(ctx, state.missionComplete ? 'THROTTLE DOWN · LAND SOFTLY' : 'HOLD E WITHIN 170 M TO WINCH', 36, 294, 12, '#d8fff1', 'left', '700', MONO);
    if (target && target.progress > 0) bar(ctx, 36, 305, 242, target.progress, '#8df4e5');

    panel(ctx, 982, 86, 278, 238, 'FLIGHT SYSTEMS');
    label(ctx, 'AIRSPEED', 1000, 141, 11, '#8fb9bd', 'left', '700', MONO);
    label(ctx, String(Math.round(p.speed)), 1000, 176, 34, '#f3f0d8', 'left', '800', MONO);
    label(ctx, 'KT', 1080, 175, 13, '#8fb9bd', 'left', '700', MONO);
    label(ctx, 'ALTITUDE', 1160, 141, 11, '#8fb9bd', 'left', '700', MONO);
    label(ctx, String(Math.round(p.y)), 1160, 176, 34, '#f3f0d8', 'left', '800', MONO);
    label(ctx, 'M', 1230, 175, 13, '#8fb9bd', 'left', '700', MONO);
    label(ctx, 'FUEL', 1000, 207, 12, '#8fb9bd', 'left', '700', MONO);
    label(ctx, Math.ceil(p.fuel) + '%', 1238, 207, 12, p.fuel < 20 ? '#ff8b75' : '#d8fff1', 'right', '800', MONO);
    bar(ctx, 1000, 215, 238, p.fuel / 82, p.fuel < 20 ? '#ff8b75' : '#ffca7a');
    label(ctx, 'HULL', 1000, 246, 12, '#8fb9bd', 'left', '700', MONO);
    label(ctx, Math.ceil(p.hull) + '%', 1238, 246, 12, p.hull < 40 ? '#ff8b75' : '#d8fff1', 'right', '800', MONO);
    bar(ctx, 1000, 254, 238, p.hull / 100, p.hull < 40 ? '#ff8b75' : '#8df4e5');
    label(ctx, 'THROTTLE', 1000, 286, 11, '#8fb9bd', 'left', '700', MONO);
    bar(ctx, 1080, 279, 158, p.throttle, '#d77b55');
    label(ctx, Math.round(p.throttle * 100) + '%', 1238, 305, 12, '#ffca7a', 'right', '800', MONO);

    panel(ctx, 20, 534, 300, 132, 'THREAT  //  INTERCEPTOR', '#ff9b82');
    label(ctx, state.interceptor.down ? 'DISABLED' : state.interceptor.active ? state.interceptor.mode + ' · 700 MS CYCLE' : 'CLEAR', 36, 578, 15, state.interceptor.down ? '#8df4e5' : '#ffb08e', 'left', '800', MONO);
    bar(ctx, 36, 590, 264, state.interceptor.hp / INTERCEPTOR.maxHp, '#ff8b75');
    label(ctx, 'Q  DECOY', 36, 625, 13, '#f3f0d8', 'left', '700', MONO);
    label(ctx, state.decoyTime > 0 ? 'ACTIVE ' + state.decoyTime.toFixed(1) + 'S' : state.decoyReady ? 'READY · 7 FUEL' : 'RECHARGING', 302, 625, 12, state.decoyTime > 0 ? '#8df4e5' : '#ffca7a', 'right', '700', MONO);
    label(ctx, 'F / CLICK  FIRE     E  WINCH', 36, 650, 12, '#a7c8c7', 'left', '700', MONO);

    panel(ctx, 336, 554, 608, 112, 'FLIGHT INSTRUMENTS');
    gauge(408, 610, 38, 'SPEED', p.speed, 165, String(Math.round(p.speed)), '#79e2e7');
    gauge(536, 610, 38, 'ALT', p.y, 380, String(Math.round(p.y)), '#79e2e7');
    gauge(664, 610, 38, 'V/S', Math.abs(p.vy), 40, (p.vy >= 0 ? '+' : '') + p.vy.toFixed(1), '#ffca7a');
    gauge(792, 610, 38, 'HEADING', heading, 360, pad(heading, 3) + '°', '#ffca7a');
    label(ctx, 'P ' + (p.pitch >= 0 ? '+' : '') + p.pitch.toFixed(2) + '  R ' + (p.roll >= 0 ? '+' : '') + p.roll.toFixed(2), 882, 603, 10, '#d8fff1', 'center', '700', MONO);
    label(ctx, p.stall ? 'STALL' : state.missionComplete ? 'LANDING' : 'STABLE', 882, 626, 10, p.stall ? '#ff8b75' : '#8df4e5', 'center', '800', MONO);
    label(ctx, 'BEST ' + String(best).padStart(5, '0'), 882, 649, 10, '#8fb9bd', 'center', '700', MONO);

    panel(ctx, 960, 534, 300, 132, 'PILOT CONTROLS');
    label(ctx, 'W / S   THROTTLE', 978, 578, 13, '#f3f0d8', 'left', '700', MONO);
    label(ctx, 'A / D   BANK · MOUSE STEERS', 978, 600, 13, '#f3f0d8', 'left', '700', MONO);
    label(ctx, 'I / K   PITCH', 978, 622, 13, '#f3f0d8', 'left', '700', MONO);
    label(ctx, 'P / ESC  PAUSE     R  RESTART', 978, 644, 12, '#a7c8c7', 'left', '700', MONO);

    if (state.bannerTimer > 0 || state.noticeTimer > 0) {
      const title = state.bannerTimer > 0 ? state.banner : state.notice;
      const sub = state.bannerTimer > 0 ? state.bannerSub : '';
      rounded(ctx, 390, 80, 500, sub ? 60 : 42, 8);
      ctx.fillStyle = 'rgba(7,24,38,0.88)'; ctx.fill();
      ctx.strokeStyle = 'rgba(255,202,122,0.5)'; ctx.stroke();
      label(ctx, title, 640, sub ? 105 : 107, 16, '#ffca7a', 'center', '800', MONO);
      if (sub) label(ctx, sub, 640, 127, 12, '#d8fff1', 'center', '700', MONO);
    }
    label(ctx, 'OFFLINE FLIGHT  ·  KEYBOARD + MOUSE  ·  RECOVER 3  ·  LAND ON 09', 640, 704, 12, '#a7c8c7', 'center', '700', MONO);
    if (state.hitFlash > 0) {
      ctx.fillStyle = 'rgba(255,80,65,' + state.hitFlash * 0.7 + ')'; ctx.fillRect(0, 0, 1280, 720);
    }
  }

  function drawTitle(state) {
    rounded(ctx, 34, 136, 398, 348, 12);
    ctx.fillStyle = 'rgba(6,22,36,0.9)'; ctx.fill();
    ctx.strokeStyle = 'rgba(121,226,231,0.5)'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = '#79e2e7'; ctx.fillRect(34, 136, 5, 348);
    label(ctx, 'A  D A W N  P A T R O L', 60, 171, 12, '#79e2e7', 'left', '700', MONO);
    label(ctx, 'DAWN', 58, 235, 55, '#f3f0d8', 'left', '800');
    label(ctx, 'CURRENT', 58, 287, 55, '#f3f0d8', 'left', '800');
    label(ctx, 'ARCHIPELAGO RESCUE', 61, 318, 16, '#ffca7a', 'left', '700', MONO);
    label(ctx, 'Three medical signals. One closing dawn.', 61, 353, 15, '#d8fff1');
    label(ctx, 'Winch the beacons, evade the interceptor,', 61, 377, 14, '#a7c8c7');
    label(ctx, 'then bring the amphibian down on runway 09.', 61, 398, 14, '#a7c8c7');
    rounded(ctx, 60, 424, 344, 40, 6); ctx.fillStyle = '#d77b55'; ctx.fill();
    label(ctx, 'ENTER / CLICK  ·  LAUNCH', 232, 450, 15, '#102b46', 'center', '800', MONO);
  }

  function drawResult(state) {
    const won = state.screen === SCREEN_WIN;
    rounded(ctx, 34, 136, 390, 362, 12);
    ctx.fillStyle = 'rgba(6,22,36,0.92)'; ctx.fill();
    ctx.strokeStyle = won ? 'rgba(141,244,229,0.65)' : 'rgba(255,139,117,0.65)'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = won ? '#8df4e5' : '#ff8b75'; ctx.fillRect(34, 136, 5, 362);
    label(ctx, won ? 'SORTIE COMPLETE' : 'SORTIE ENDED', 60, 174, 13, won ? '#8df4e5' : '#ff8b75', 'left', '800', MONO);
    label(ctx, won ? 'RESCUE' : 'DAWN', 58, 230, 43, '#f3f0d8', 'left', '800');
    label(ctx, won ? 'COMPLETE' : 'CURRENT', 58, 275, 43, '#f3f0d8', 'left', '800');
    if (won) {
      label(ctx, 'LANDING GRADE', 60, 315, 12, '#8fb9bd', 'left', '700', MONO);
      label(ctx, state.landingGrade, 60, 366, 52, '#ffca7a', 'left', '800', MONO);
      label(ctx, 'TOUCHDOWN ' + state.landingSink.toFixed(1) + ' M/S', 142, 351, 13, '#d8fff1', 'left', '700', MONO);
      label(ctx, 'HULL ' + Math.ceil(state.plane.hull) + '%  ·  FUEL ' + Math.ceil(state.plane.fuel) + '%', 142, 373, 13, '#d8fff1', 'left', '700', MONO);
    } else {
      label(ctx, state.overReason, 60, 323, 14, '#ffb08e', 'left', '700', MONO);
      label(ctx, 'The current keeps its secrets.', 60, 353, 15, '#a7c8c7');
    }
    label(ctx, 'SCORE  ' + String(state.score).padStart(5, '0'), 60, 413, 22, '#ffca7a', 'left', '800', MONO);
    rounded(ctx, 60, 438, 336, 38, 6); ctx.fillStyle = won ? '#79e2e7' : '#d77b55'; ctx.fill();
    label(ctx, 'R / ENTER  ·  FLY AGAIN', 228, 463, 14, '#102b46', 'center', '800', MONO);
  }

  function draw(state, best = 0) {
    ctx.clearRect(0, 0, VIEW.width, VIEW.height);
    drawSky(state);
    drawOcean(state);
    const ordered = ISLANDS.map((island, index) => ({ island, index, depth: island.z - state.plane.z })).sort((a, b) => b.depth - a.depth);
    for (const item of ordered) drawIsland(state, item.island, item.index);
    drawRunway(state);
    for (let i = 0; i < state.beacons.length; i += 1) drawBeacon(state, state.beacons[i], i);
    drawInterceptor(state);
    drawEffects(state);
    drawAircraft(state);
    drawHud(state, best);
    if (state.screen === SCREEN_TITLE) drawTitle(state);
    if (state.screen === SCREEN_WIN || state.screen === SCREEN_OVER) drawResult(state);
    if (state.screen === SCREEN_PAUSED) {
      rounded(ctx, 465, 294, 350, 112, 10); ctx.fillStyle = 'rgba(6,22,36,0.94)'; ctx.fill();
      ctx.strokeStyle = '#79e2e7'; ctx.stroke();
      label(ctx, 'PAUSED', 640, 340, 30, '#f3f0d8', 'center', '800', MONO);
      label(ctx, 'P / ESC OR CLICK TO RESUME', 640, 374, 13, '#8df4e5', 'center', '700', MONO);
    }
  }

  return { draw, project };
}
