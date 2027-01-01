import * as THREE from 'three';
import type { CabinState } from './types';

function rand(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function createCanvasTexture(
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  options?: {
    colorSpace?: THREE.ColorSpace;
    anisotropy?: number;
    repeatX?: number;
    repeatY?: number;
    wrap?: boolean;
  }
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = options?.colorSpace ?? THREE.SRGBColorSpace;
  if (options?.anisotropy) {
    tex.anisotropy = options.anisotropy;
  }
  if (options?.wrap) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(options.repeatX ?? 1, options.repeatY ?? 1);
  }
  tex.needsUpdate = true;
  return tex;
}

/** Fine automotive soft-touch leather/vinyl grain bump map */
export function createLeatherBumpMap(repeatX = 6, repeatY = 6): THREE.CanvasTexture {
  return createCanvasTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#808080';
      ctx.fillRect(0, 0, w, h);
      // Organic pebble grain
      for (let i = 0; i < 4200; i++) {
        const x = Math.random() * w;
        const y = Math.random() * h;
        const r = 0.8 + Math.random() * 1.9;
        const v = Math.floor(92 + Math.random() * 88);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      // Subtle micro creases
      ctx.strokeStyle = 'rgba(55,55,55,0.22)';
      ctx.lineWidth = 0.7;
      for (let i = 0; i < 65; i++) {
        const x = Math.random() * w;
        const y = Math.random() * h;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + rand(-22, 22), y + rand(-10, 10));
        ctx.stroke();
      }
    },
    { colorSpace: THREE.NoColorSpace, wrap: true, repeatX, repeatY }
  );
}

/** Perforated seat center insert texture (albedo + bump) */
export function createPerforatedLeatherMaps(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const draw = (ctx: CanvasRenderingContext2D, w: number, h: number, isBump: boolean) => {
    ctx.fillStyle = isBump ? '#929292' : '#181c22';
    ctx.fillRect(0, 0, w, h);

    // Subtle horizontal rib shading
    for (let y = 0; y < h; y += 64) {
      const grad = ctx.createLinearGradient(0, y, 0, y + 64);
      if (isBump) {
        grad.addColorStop(0, '#5a5a5a');
        grad.addColorStop(0.18, '#a0a0a0');
        grad.addColorStop(0.82, '#a0a0a0');
        grad.addColorStop(1, '#555555');
      } else {
        grad.addColorStop(0, '#0f1217');
        grad.addColorStop(0.16, '#1c2128');
        grad.addColorStop(0.5, '#20262e');
        grad.addColorStop(0.84, '#1b2027');
        grad.addColorStop(1, '#0e1116');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, y, w, 64);
    }

    // Perforation dots grid
    ctx.fillStyle = isBump ? '#222222' : '#0a0c10';
    for (let y = 10; y < h; y += 10) {
      if (y % 64 < 6 || y % 64 > 58) continue;
      for (let x = 6; x < w; x += 10) {
        const ox = ((y / 10) % 2) * 5;
        ctx.beginPath();
        ctx.arc(x + ox, y, 1.35, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Faint stitching lines on the seams
    ctx.strokeStyle = isBump ? '#c8c8c8' : 'rgba(130, 140, 155, 0.25)';
    ctx.lineWidth = 1.4;
    ctx.setLineDash([5, 5]);
    for (let y = 64; y < h; y += 64) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    ctx.setLineDash([]);
  };

  return {
    map: createCanvasTexture(256, 256, (c, w, h) => draw(c, w, h, false), {
      wrap: true,
      repeatX: 2,
      repeatY: 2,
    }),
    bumpMap: createCanvasTexture(256, 256, (c, w, h) => draw(c, w, h, true), {
      colorSpace: THREE.NoColorSpace,
      wrap: true,
      repeatX: 2,
      repeatY: 2,
    }),
  };
}

/** Light warm-grey woven automotive headliner & A-pillar fabric */
export function createHeadlinerFabricMap(): THREE.CanvasTexture {
  return createCanvasTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#c9c7bf';
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 3) {
        for (let x = 0; x < w; x += 3) {
          const jitter = ((x * 7 + y * 13) % 19) - 9;
          const v = Math.min(225, Math.max(175, 198 + jitter));
          ctx.fillStyle = `rgb(${v},${v - 2},${v - 7})`;
          ctx.fillRect(x, y, 2.5, 2.5);
        }
      }
    },
    { wrap: true, repeatX: 5, repeatY: 5 }
  );
}

/** Micro-perforated Bose-style speaker grille texture */
export function createSpeakerGrilleMap(): THREE.CanvasTexture {
  return createCanvasTexture(
    256,
    128,
    (ctx, w, h) => {
      ctx.fillStyle = '#181c22';
      ctx.fillRect(0, 0, w, h);
      for (let y = 6; y < h - 4; y += 6) {
        for (let x = 6; x < w - 4; x += 6) {
          const ox = ((y / 6) % 2) * 3;
          ctx.fillStyle = '#07080b';
          ctx.beginPath();
          ctx.arc(x + ox, y, 1.75, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      // Subtle metallic badge bar in the corner
      ctx.fillStyle = '#8b95a4';
      ctx.fillRect(w - 58, 12, 38, 9);
      ctx.fillStyle = '#11151b';
      ctx.font = 'bold 7px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('BOSE', w - 39, 16.5);
    },
    { wrap: false }
  );
}

/** Soft brushed satin silver/aluminum map */
export function createBrushedMetalMap(): THREE.CanvasTexture {
  return createCanvasTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#c5cdd8';
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y++) {
        const shade = 185 + Math.sin(y * 0.4) * 8 + (Math.random() - 0.5) * 18;
        ctx.fillStyle = `rgb(${shade},${shade + 4},${shade + 10})`;
        ctx.fillRect(0, y, w, 1);
      }
    },
    { wrap: true, repeatX: 2, repeatY: 2 }
  );
}

/** Soft radial glow/shadow sprite texture */
export function createSoftRadialTexture(color: string): THREE.CanvasTexture {
  return createCanvasTexture(128, 128, (ctx, w, h) => {
    const r = ctx.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2);
    r.addColorStop(0, color);
    r.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = r;
    ctx.fillRect(0, 0, w, h);
  });
}

/** Uzbek License Plate texture (01 A 777 AA) */
export function createUzbekPlateTexture(plateText = '01 A 777 AA'): THREE.CanvasTexture {
  return createCanvasTexture(512, 128, (ctx, w, h) => {
    ctx.fillStyle = '#f3f5f8';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#181c22';
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, w - 8, h - 8);

    // Region divider
    ctx.beginPath();
    ctx.moveTo(106, 4);
    ctx.lineTo(106, h - 4);
    ctx.lineWidth = 5;
    ctx.stroke();

    // Small Uzbekistan flag on right
    const fx = w - 66;
    const fy = 20;
    ctx.fillStyle = '#0099b5';
    ctx.fillRect(fx, fy, 46, 12);
    ctx.fillStyle = '#ce1126';
    ctx.fillRect(fx, fy + 12, 46, 2);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(fx, fy + 14, 46, 12);
    ctx.fillStyle = '#ce1126';
    ctx.fillRect(fx, fy + 26, 46, 2);
    ctx.fillStyle = '#1eb53a';
    ctx.fillRect(fx, fy + 28, 46, 12);

    ctx.fillStyle = '#0066b2';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('UZ', w - 43, 88);

    const parts = plateText.split(' ');
    ctx.fillStyle = '#111418';
    ctx.font = 'bold 64px sans-serif';
    ctx.fillText(parts[0] ?? '01', 55, h / 2 + 4);
    ctx.font = 'bold 68px sans-serif';
    ctx.fillText(parts.slice(1).join(' '), 270, h / 2 + 4);
  });
}

/** Realistic dark night highway asphalt texture */
export function createRoadTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const tex = createCanvasTexture(
    512,
    512,
    (ctx) => {
      ctx.fillStyle = '#20222d';
      ctx.fillRect(0, 0, 512, 512);
      // Subtle lane tire-wear sheen bands
      for (let i = 0; i < 5; i++) {
        const cx = i * 102.4 + 51.2;
        const g = ctx.createLinearGradient(cx - 32, 0, cx + 32, 0);
        g.addColorStop(0, 'rgba(18,18,26,0)');
        g.addColorStop(0.5, 'rgba(54,58,76,0.22)');
        g.addColorStop(1, 'rgba(18,18,26,0)');
        ctx.fillStyle = g;
        ctx.fillRect(cx - 32, 0, 64, 512);
      }
      // Mineral grain
      for (let i = 0; i < 6500; i++) {
        ctx.fillStyle = pick(['#171822', '#282a37', '#2f3242']);
        ctx.fillRect(rand(0, 512), rand(0, 512), 2, 2);
      }
      // Crisp dashed white lane dividers (5 lanes)
      ctx.fillStyle = '#e6eaf2';
      for (let i = 1; i < 5; i++) {
        ctx.fillRect(i * 102.4 - 3, 0, 6, 250);
      }
      // Amber shoulder edge lines
      ctx.fillStyle = '#f5be28';
      ctx.fillRect(4, 0, 8, 512);
      ctx.fillRect(500, 0, 8, 512);
    },
    { wrap: true, repeatX: 1, repeatY: 60, anisotropy: maxAnisotropy }
  );
  return tex;
}

/** Chevrolet Bowtie metallic logo canvas texture for wheel/grille/trunk */
export function createSteeringControlsTexture(side: 'left' | 'right'): THREE.CanvasTexture {
  return createCanvasTexture(256, 128, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#14171c';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(200,210,224,0.35)';
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, w - 8, h - 8);

    ctx.fillStyle = '#d8e1ec';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (side === 'left') {
      // Cruise control symbols (SET-, RES+, GAP, CANCEL)
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText('RES+', 66, 36);
      ctx.fillText('SET−', 66, 92);
      ctx.strokeStyle = '#9aa6b5';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(165, 38, 16, 0.3, Math.PI * 1.9);
      ctx.stroke();
      ctx.font = 'bold 17px sans-serif';
      ctx.fillText('GAP', 165, 92);
    } else {
      // Voice / Phone / D-Pad / OK
      ctx.beginPath();
      ctx.arc(62, 42, 16, 0, Math.PI * 2);
      ctx.strokeStyle = '#d8e1ec';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.font = 'bold 17px sans-serif';
      ctx.fillText('CALL', 62, 92);
      // Mini D-pad
      ctx.beginPath();
      ctx.arc(174, 64, 34, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(180,192,208,0.6)';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillText('OK', 174, 65);
    }
  });
}

/** Dynamic Chevrolet Malibu 9th Gen Instrument Cluster renderer (Dual analog pods + Center DIC) */
export function drawMalibuCluster(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  speedKmh: number,
  rpmK: number,
  gearLabel: string,
  leftBlink: boolean,
  rightBlink: boolean,
  nosActive: boolean,
  headlightsOn: boolean
): void {
  ctx.clearRect(0, 0, w, h);

  // Deep obsidian cluster backing
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#070a0f');
  bg.addColorStop(0.5, '#0b1018');
  bg.addColorStop(1, '#04060a');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Helper for authentic white/silver Malibu round dial
  const drawDial = (
    cx: number,
    cy: number,
    radius: number,
    value: number,
    max: number,
    majorCount: number,
    redStartRatio: number,
    label: string,
    stepLabel: number
  ) => {
    const startA = Math.PI * 0.78;
    const sweep = Math.PI * 1.44;

    // Subtle dark recessed face
    const dialGrad = ctx.createRadialGradient(cx, cy, radius * 0.15, cx, cy, radius);
    dialGrad.addColorStop(0, '#101620');
    dialGrad.addColorStop(0.76, '#0b0f17');
    dialGrad.addColorStop(1, '#05070c');
    ctx.fillStyle = dialGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();

    // Brushed satin silver outer ring
    ctx.beginPath();
    ctx.arc(cx, cy, radius + 3, 0, Math.PI * 2);
    ctx.strokeStyle = '#9aa6b6';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Subtle glowing blue inner trim ring (classic Malibu ICE blue halo)
    ctx.beginPath();
    ctx.arc(cx, cy, radius - 4, startA, startA + sweep);
    ctx.strokeStyle = nosActive ? 'rgba(56,226,255,0.65)' : 'rgba(92,165,220,0.28)';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Redline zone
    if (redStartRatio < 1) {
      ctx.beginPath();
      ctx.arc(cx, cy, radius - 11, startA + sweep * redStartRatio, startA + sweep);
      ctx.strokeStyle = '#e02840';
      ctx.lineWidth = 6;
      ctx.stroke();
    }

    // Tick marks & crisp white numerals
    const totalTicks = majorCount * 2;
    for (let i = 0; i <= totalTicks; i++) {
      const ratio = i / totalTicks;
      const a = startA + sweep * ratio;
      const isMajor = i % 2 === 0;
      const rIn = radius - (isMajor ? 22 : 14);
      const rOut = radius - 6;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * rIn, cy + Math.sin(a) * rIn);
      ctx.lineTo(cx + Math.cos(a) * rOut, cy + Math.sin(a) * rOut);
      ctx.strokeStyle = ratio >= redStartRatio ? '#ff3c55' : isMajor ? '#eef4fa' : '#7b8999';
      ctx.lineWidth = isMajor ? 3 : 1.5;
      ctx.stroke();

      if (isMajor) {
        const nr = radius - 39;
        const valText = String((i / 2) * stepLabel);
        ctx.fillStyle = ratio >= redStartRatio ? '#ff556d' : '#e6eef7';
        ctx.font = 'bold 21px "Chakra Petch", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(valText, cx + Math.cos(a) * nr, cy + Math.sin(a) * nr);
      }
    }

    // Unit caption inside lower half
    ctx.fillStyle = '#8fa0b2';
    ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, cx, cy + radius * 0.44);

    // Tapered glowing red/white needle
    const vRatio = Math.max(0, Math.min(1, value / max));
    const na = startA + sweep * vRatio;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(na);
    ctx.fillStyle = '#ff364a';
    ctx.beginPath();
    ctx.moveTo(-16, -3.5);
    ctx.lineTo(radius - 18, -1.6);
    ctx.lineTo(radius - 18, 1.6);
    ctx.lineTo(-16, 3.5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Brushed center cap
    ctx.beginPath();
    ctx.arc(cx, cy, 15, 0, Math.PI * 2);
    ctx.fillStyle = '#1c222b';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#aeb9c7';
    ctx.stroke();
  };

  // Left: Tachometer (0–8 x1000 RPM)
  drawDial(165, 166, 128, rpmK, 8, 8, 0.78, 'RPM x1000', 1);

  // Right: Speedometer (0–280 km/h)
  drawDial(675, 166, 128, speedKmh, 280, 7, 1.1, 'km/h', 40);

  // Center Upper Mini Gauges (Coolant Temp left, Fuel right)
  const drawMiniArc = (cx: number, cy: number, r: number, val: number, start: number, end: number, color: string, labelL: string, labelR: string) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r, start, end);
    ctx.strokeStyle = '#25303d';
    ctx.lineWidth = 6;
    ctx.stroke();
    const curEnd = start + (end - start) * val;
    ctx.beginPath();
    ctx.arc(cx, cy, r, start, curEnd);
    ctx.strokeStyle = color;
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.fillStyle = '#b4c2d0';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(labelL, cx - r - 8, cy + 4);
    ctx.fillText(labelR, cx + r + 8, cy + 4);
  };
  drawMiniArc(362, 74, 24, 0.48, Math.PI, Math.PI * 1.9, '#38bdf8', 'C', 'H');
  drawMiniArc(478, 74, 24, 0.78, Math.PI * 1.1, Math.PI * 2, '#f8fafc', 'E', 'F');

  // Center Rectangular Digital Driver Information Center (DIC)
  const dx = 320;
  const dy = 104;
  const dw = 200;
  const dh = 152;
  ctx.fillStyle = '#060c14';
  ctx.fillRect(dx, dy, dw, dh);
  ctx.strokeStyle = '#6f7e90';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(dx, dy, dw, dh);

  // Subtle top cyan accent bar in DIC
  ctx.fillStyle = nosActive ? '#38e2ff' : '#1e5078';
  ctx.fillRect(dx + 10, dy + 10, dw - 20, 4);

  // Large digital speed readout
  ctx.fillStyle = '#f8fbff';
  ctx.font = 'bold 58px "Chakra Petch", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(Math.round(speedKmh)), dx + dw / 2, dy + 64);

  ctx.fillStyle = '#8fa8c0';
  ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('km/soat', dx + dw / 2, dy + 98);

  // Divider
  ctx.fillStyle = '#203040';
  ctx.fillRect(dx + 22, dy + 114, dw - 44, 1.5);

  // Gear strip P R N D M
  const gears = ['P', 'R', 'N', 'D', 'M'];
  gears.forEach((g, idx) => {
    const gx = dx + 38 + idx * 31;
    const active = g === gearLabel;
    if (active) {
      ctx.fillStyle = '#2563eb';
      ctx.fillRect(gx - 11, dy + 123, 22, 20);
    }
    ctx.fillStyle = active ? '#ffffff' : '#6c7c8e';
    ctx.font = active ? 'bold 14px sans-serif' : '600 13px sans-serif';
    ctx.fillText(g, gx, dy + 133.5);
  });

  // Bottom turn signal arrows & headlight indicator
  const drawArrow = (x: number, y: number, dir: -1 | 1, on: boolean) => {
    ctx.fillStyle = on ? '#22e568' : '#172b20';
    ctx.beginPath();
    ctx.moveTo(x + dir * 16, y);
    ctx.lineTo(x - dir * 4, y - 11);
    ctx.lineTo(x - dir * 4, y - 4);
    ctx.lineTo(x - dir * 16, y - 4);
    ctx.lineTo(x - dir * 16, y + 4);
    ctx.lineTo(x - dir * 4, y + 4);
    ctx.lineTo(x - dir * 4, y + 11);
    ctx.closePath();
    ctx.fill();
  };
  drawArrow(308, 286, -1, leftBlink);
  drawArrow(532, 286, 1, rightBlink);

  // Small headlight telltale
  ctx.fillStyle = headlightsOn ? '#38e2ff' : '#1e2c3a';
  ctx.beginPath();
  ctx.arc(420, 286, 6, Math.PI * 0.5, Math.PI * 1.5);
  ctx.fill();
  ctx.strokeStyle = headlightsOn ? '#38e2ff' : '#1e2c3a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(423, 282);
  ctx.lineTo(432, 280);
  ctx.moveTo(423, 286);
  ctx.lineTo(433, 286);
  ctx.moveTo(423, 290);
  ctx.lineTo(432, 292);
  ctx.stroke();

  // Odometer readout
  ctx.fillStyle = '#8fa0b2';
  ctx.font = '600 12px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('048 777 km', 420, 28);
}

/** Dynamic Chevrolet MyLink 8" Infotainment screen matching the attached photo (2x4 crisp icon grid) */
export function drawMyLinkScreen(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  cabin: CabinState,
  speedKmh: number,
  timeLabel: string,
  navLabel?: string
): void {
  ctx.clearRect(0, 0, w, h);

  // Subtle dark slate-blue MyLink background matching photo
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#0a0f18');
  bg.addColorStop(0.5, '#0c1522');
  bg.addColorStop(1, '#070b12');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Faint radial glow behind the center icon row
  const glow = ctx.createRadialGradient(w / 2, h * 0.52, 20, w / 2, h * 0.52, w * 0.55);
  glow.addColorStop(0, 'rgba(56, 130, 210, 0.18)');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  // Top status bar
  ctx.fillStyle = 'rgba(20, 28, 42, 0.72)';
  ctx.fillRect(0, 0, w, 46);
  ctx.fillStyle = '#d4e2f0';
  ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('18°C', 22, 23);

  ctx.textAlign = 'center';
  ctx.font = '700 22px "Chakra Petch", sans-serif';
  ctx.fillText(timeLabel, w / 2, 23);

  ctx.textAlign = 'right';
  ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = cabin.radioOn ? '#38e2ff' : '#8fa0b5';
  ctx.fillText(cabin.radioOn ? 'FM 98.5' : 'LTE', w - 22, 23);

  // If Radio is ON, show a sleek small live ribbon at the bottom without hiding the iconic 2x4 grid
  const tiles = [
    { label: 'Audio', color: '#2b7de9', glyph: '♪', active: cabin.radioOn },
    { label: 'Telefon', color: '#1fb96a', glyph: '☏', active: false },
    { label: 'CarPlay', color: '#22a3c4', glyph: '▷', active: false },
    { label: 'Iqlim', color: '#d97724', glyph: '❄', active: cabin.acOn || cabin.heatOn },
    { label: 'Sozlama', color: '#5c6b80', glyph: '⚙', active: false },
    { label: 'Xarita', color: '#3b82f6', glyph: '◎', active: false },
    { label: 'Oyna', color: '#0ea5e9', glyph: '▤', active: cabin.defOn },
    { label: 'O‘rindiq', color: '#e11d48', glyph: '♨', active: cabin.seatOn },
  ];

  const cols = 4;
  const tileW = 112;
  const tileH = 104;
  const gapX = 28;
  const gapY = 26;
  const gridW = cols * tileW + (cols - 1) * gapX;
  const startX = (w - gridW) / 2;
  const startY = 82;

  const roundRect = (x: number, y: number, rw: number, rh: number, r: number) => {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + rw - r, y);
    ctx.quadraticCurveTo(x + rw, y, x + rw, y + r);
    ctx.lineTo(x + rw, y + rh - r);
    ctx.quadraticCurveTo(x + rw, y + rh, x + rw - r, y + rh);
    ctx.lineTo(x + r, y + rh);
    ctx.quadraticCurveTo(x, y + rh, x, y + rh - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  };

  tiles.forEach((t, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const x = startX + col * (tileW + gapX);
    const y = startY + row * (tileH + gapY);

    // Tile icon square
    roundRect(x + 12, y, tileW - 24, tileW - 24, 18);
    ctx.fillStyle = t.active ? t.color : 'rgba(255,255,255,0.08)';
    ctx.fill();
    ctx.strokeStyle = t.active ? '#ffffff' : 'rgba(180,205,230,0.3)';
    ctx.lineWidth = t.active ? 2.5 : 1.5;
    ctx.stroke();

    // Glyph
    ctx.fillStyle = t.active ? '#ffffff' : '#dce8f5';
    ctx.font = 'bold 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(t.glyph, x + tileW / 2, y + (tileW - 24) / 2 + 1);

    // Label beneath tile
    ctx.fillStyle = t.active ? '#ffffff' : '#b8c8d8';
    ctx.font = '600 16px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(t.label, x + tileW / 2, y + tileH + 2);
  });

  // Bottom bar (matching Malibu MyLink home bar / live status strip)
  ctx.fillStyle = 'rgba(12, 18, 28, 0.9)';
  ctx.fillRect(0, h - 56, w, 56);
  ctx.fillStyle = 'rgba(120, 160, 200, 0.25)';
  ctx.fillRect(0, h - 56, w, 1.5);

  ctx.textAlign = 'left';
  ctx.font = '600 17px "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = cabin.radioOn ? '#38e2ff' : '#9eb0c4';
  const bottomText = navLabel
    ? navLabel
    : cabin.radioOn
      ? '♫ Toshkent FM 98.5  ·  Efirda'
      : `Chevrolet MyLink  ·  ${Math.round(speedKmh)} km/soat`;
  ctx.fillText(bottomText, 24, h - 28);

  // Climate temp readout badges on right
  ctx.textAlign = 'right';
  ctx.fillStyle = cabin.heatOn ? '#fb923c' : cabin.acOn ? '#38bdf8' : '#cbd5e1';
  ctx.font = 'bold 18px "Chakra Petch", sans-serif';
  ctx.fillText(`${cabin.driverTemp}°  |  ${cabin.passengerTemp}°`, w - 24, h - 28);
}

/** Dynamic Rearview Mirror texture showing night neon street lights & trailing cars */
export function drawRearviewMirror(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  scrollOffset: number,
  steer: number,
  hazardOn: boolean,
  blinkLit: boolean
): void {
  // Realistic Tashkent evening sky
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.55);
  sky.addColorStop(0, '#0c1424');
  sky.addColorStop(1, '#1a2842');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Asphalt avenue receding to center
  const cx = w * 0.5 - steer * 24;
  ctx.fillStyle = '#1b202b';
  ctx.fillRect(0, h * 0.45, w, h * 0.55);

  // Concrete curb lines & yellow Tashkent avenue edge
  ctx.strokeStyle = '#6c7788';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(cx - 8, h * 0.46);
  ctx.lineTo(0, h * 0.96);
  ctx.stroke();

  ctx.strokeStyle = '#6c7788';
  ctx.beginPath();
  ctx.moveTo(cx + 8, h * 0.46);
  ctx.lineTo(w, h * 0.96);
  ctx.stroke();

  // Dashed lane lines scrolling behind
  ctx.strokeStyle = 'rgba(230,235,245,0.5)';
  ctx.lineWidth = 2;
  const phase = (scrollOffset * 6) % 1;
  for (let i = 0; i < 4; i++) {
    const t = (i + phase) / 4;
    const y1 = h * 0.48 + t * t * h * 0.5;
    const y2 = h * 0.48 + Math.min(1, t + 0.14) ** 2 * h * 0.5;
    ctx.beginPath();
    ctx.moveTo(cx - t * 34, y1);
    ctx.lineTo(cx - Math.min(1, t + 0.14) * 34, y2);
    ctx.moveTo(cx + t * 34, y1);
    ctx.lineTo(cx + Math.min(1, t + 0.14) * 34, y2);
    ctx.stroke();
  }

  // Trailing city streetlight orbs
  for (let i = 0; i < 3; i++) {
    const t = ((i / 3 + phase * 0.4) % 1);
    const py = h * 0.42 - t * 8;
    const dx = 22 + t * 110;
    ctx.fillStyle = 'rgba(255,232,170,0.7)';
    ctx.beginPath();
    ctx.arc(cx - dx, py, 2 + t * 3, 0, Math.PI * 2);
    ctx.arc(cx + dx, py, 2 + t * 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle trailing car headlights behind us
  ctx.fillStyle = 'rgba(255,248,220,0.85)';
  ctx.beginPath();
  ctx.arc(cx - 28, h * 0.66, 5, 0, Math.PI * 2);
  ctx.arc(cx + 28, h * 0.66, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,248,220,0.22)';
  ctx.beginPath();
  ctx.arc(cx - 28, h * 0.66, 14, 0, Math.PI * 2);
  ctx.arc(cx + 28, h * 0.66, 14, 0, Math.PI * 2);
  ctx.fill();

  // Hazard glow reflection tint if active
  if (hazardOn && blinkLit) {
    ctx.fillStyle = 'rgba(255,165,30,0.16)';
    ctx.fillRect(0, 0, w, h);
  }

  // Slight dark anti-glare mirror edge vignette
  const vig = ctx.createRadialGradient(w / 2, h / 2, h * 0.25, w / 2, h / 2, w * 0.62);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(4,8,16,0.52)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);
}
