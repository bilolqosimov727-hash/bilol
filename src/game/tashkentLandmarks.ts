import * as THREE from 'three';
import type { LandmarkKind } from './tashkentData';
import { createCanvasTexture } from './textures';

/** Helper creating a crisp illuminated rooftop/facade sign */
function makeLandmarkSign(text: string, accent: string, width = 18, height = 4.2): THREE.Mesh {
  const tex = createCanvasTexture(512, 128, (ctx, w, h) => {
    ctx.fillStyle = '#0e1322';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 7;
    ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 48px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, w / 2, h / 2 + 2, w - 32);
  });
  return new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide })
  );
}

/** Iconic Soviet-Modernist Hotel Uzbekistan diamond/grid concrete pandjara facade texture */
function createHotelUzbekistanFacadeTexture(): THREE.CanvasTexture {
  return createCanvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#182132';
    ctx.fillRect(0, 0, w, h);

    const cols = 16;
    const rows = 14;
    const cw = w / cols;
    const rh = h / rows;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const hash = Math.sin(r * 19.3 + c * 7.7) * 43758.5453;
        const f = hash - Math.floor(hash);
        if (f > 0.34) {
          ctx.fillStyle = f > 0.78 ? '#ffe2a6' : f > 0.54 ? '#ffd080' : '#94b8db';
          ctx.fillRect(c * cw + 4, r * rh + 4, cw - 8, rh - 8);
        } else {
          ctx.fillStyle = '#101827';
          ctx.fillRect(c * cw + 4, r * rh + 4, cw - 8, rh - 8);
        }
      }
    }

    ctx.strokeStyle = '#d4cbb8';
    ctx.lineWidth = 6;
    for (let c = 0; c <= cols; c++) {
      ctx.beginPath();
      ctx.moveTo(c * cw, 0);
      ctx.lineTo(c * cw, h);
      ctx.stroke();
    }
    ctx.lineWidth = 5;
    for (let r = 0; r <= rows; r++) {
      ctx.beginPath();
      ctx.moveTo(0, r * rh);
      ctx.lineTo(w, r * rh);
      ctx.stroke();
    }
    ctx.strokeStyle = '#c2b7a1';
    ctx.lineWidth = 2.4;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = c * cw;
        const y = r * rh;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + cw / 2, y + rh / 2);
        ctx.lineTo(x + cw, y);
        ctx.stroke();
      }
    }
  });
}

/** Real Chorsu glazed turquoise Uzbek mosaic dome tile texture */
function createChorsuDomeTexture(): THREE.CanvasTexture {
  return createCanvasTexture(512, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#0ea5c6');
    g.addColorStop(0.5, '#0891b2');
    g.addColorStop(1, '#0e7490');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Subtle geometric Uzbek diamond ceramic mosaic
    ctx.strokeStyle = 'rgba(224,247,255,0.42)';
    ctx.lineWidth = 2;
    const step = 32;
    for (let y = 0; y < h; y += step) {
      for (let x = 0; x < w; x += step) {
        ctx.beginPath();
        ctx.moveTo(x + step / 2, y);
        ctx.lineTo(x + step, y + step / 2);
        ctx.lineTo(x + step / 2, y + step);
        ctx.lineTo(x, y + step / 2);
        ctx.closePath();
        ctx.stroke();
      }
    }
    // Lower cobalt & gold ornamental collar band
    ctx.fillStyle = '#0369a1';
    ctx.fillRect(0, h - 38, w, 38);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(0, h - 40, w, 4);
    ctx.fillStyle = '#e0f2fe';
    for (let x = 8; x < w; x += 28) {
      ctx.fillRect(x, h - 26, 12, 14);
    }
  });
}

/** Warm arched market drum wall for Chorsu Bazaar base */
function createBazaarArchTexture(): THREE.CanvasTexture {
  return createCanvasTexture(512, 128, (ctx, w, h) => {
    ctx.fillStyle = '#d4cab5';
    ctx.fillRect(0, 0, w, h);
    // Warm bazaar interior glow inside repeating pointed arches
    const arches = 10;
    const aw = w / arches;
    for (let i = 0; i < arches; i++) {
      const cx = i * aw + aw / 2;
      ctx.fillStyle = '#1f2937';
      ctx.beginPath();
      ctx.arc(cx, h * 0.56, aw * 0.34, Math.PI, 0, false);
      ctx.lineTo(cx + aw * 0.34, h);
      ctx.lineTo(cx - aw * 0.34, h);
      ctx.closePath();
      ctx.fill();
      // Warm amber market light inside lower arch
      ctx.fillStyle = '#f59e0b';
      ctx.globalAlpha = 0.45;
      ctx.fillRect(cx - aw * 0.24, h * 0.58, aw * 0.48, h * 0.42);
      ctx.globalAlpha = 1;
    }
    // Turquoise ceramic frieze band
    ctx.fillStyle = '#0891b2';
    ctx.fillRect(0, 0, w, 18);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(0, 18, w, 4);
  });
}

/** Real Nest One curtain-wall skyscraper glass facade with horizontal louvers & warm/cool office floors */
function createNestOneFacadeTexture(): THREE.CanvasTexture {
  return createCanvasTexture(512, 512, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#0f2238');
    g.addColorStop(0.5, '#16314f');
    g.addColorStop(1, '#0b1929');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Subtle crisp vertical curtain-wall mullions
    for (let x = 0; x < w; x += 16) {
      ctx.fillStyle = x % 64 === 0 ? 'rgba(186,230,253,0.45)' : 'rgba(125,211,252,0.16)';
      ctx.fillRect(x, 0, x % 64 === 0 ? 3 : 1.5, h);
    }
    // Dense realistic lit office floors & silver spandrel floor slabs
    for (let y = 0; y < h; y += 16) {
      for (let x = 2; x < w; x += 16) {
        const s = Math.sin(x * 1.9 + y * 2.7) * 43758.5;
        const f = s - Math.floor(s);
        if (f > 0.62) {
          ctx.fillStyle = f > 0.84 ? 'rgba(254,243,199,0.88)' : 'rgba(186,230,253,0.72)';
          ctx.fillRect(x, y + 3, 12, 9);
        }
      }
      ctx.fillStyle = y % 128 === 0 ? '#7dd3fc' : 'rgba(148,163,184,0.42)';
      ctx.fillRect(0, y, w, y % 128 === 0 ? 3 : 2);
    }
  });
}

function createGlassTowerTexture(baseHex: string, litA: string, litB: string): THREE.CanvasTexture {
  return createCanvasTexture(256, 512, (ctx, w, h) => {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, w, h);
    for (let y = 8; y < h - 8; y += 16) {
      for (let x = 6; x < w - 6; x += 20) {
        const s = Math.sin(x * 1.7 + y * 0.9) * 10000;
        const f = s - Math.floor(s);
        ctx.fillStyle = f > 0.65 ? litA : f > 0.35 ? litB : '#0e1726';
        ctx.fillRect(x, y, 14, 10);
      }
    }
    ctx.fillStyle = 'rgba(180,210,240,0.16)';
    for (let x = 0; x < w; x += 40) ctx.fillRect(x, 0, 2, h);
  });
}

/** Helper connecting two 3D points with a slender steel lattice truss strut */
function makeStrut(a: THREE.Vector3, b: THREE.Vector3, radius: number, mat: THREE.Material): THREE.Mesh {
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = dir.length();
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, len, 6), mat);
  mesh.position.copy(a).add(b).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  return mesh;
}

/**
 * Builds architecturally faithful, unmistakably recognizable 3D Tashkent landmarks
 * tuned for crisp silhouettes and smooth 60 FPS driving.
 */
export function buildTashkentLandmark(kind: LandmarkKind): THREE.Group {
  const g = new THREE.Group();
  const std = (color: number, roughness = 0.72, metalness = 0.12) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness, envMapIntensity: 0.25 });
  const glow = (color: number) => new THREE.MeshBasicMaterial({ color });

  const whiteMat = std(0xdcd8ce, 0.74, 0.06);
  const creamMat = std(0xc9bfa8, 0.78, 0.05);
  const darkGlassMat = std(0x14243b, 0.35, 0.42);
  const concreteMat = std(0x4b5362, 0.86, 0.06);
  const silverMat = std(0xb4c0d0, 0.38, 0.56);
  const goldMat = std(0xc99c36, 0.44, 0.5);
  const turquoiseMat = std(0x0ea5b8, 0.42, 0.2);

  if (kind === 'hoteluz') {
    const facadeTex = createHotelUzbekistanFacadeTexture();
    const facadeMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: facadeTex,
      emissive: 0xffd599,
      emissiveMap: facadeTex,
      emissiveIntensity: 0.38,
      roughness: 0.72,
      metalness: 0.08,
      envMapIntensity: 0.2,
    });

    const terrace = new THREE.Mesh(new THREE.BoxGeometry(64, 0.45, 52), std(0x525763, 0.88));
    terrace.position.set(0, 0.22, 4);
    g.add(terrace);

    for (const side of [-1, 1]) {
      const wingGroup = new THREE.Group();
      wingGroup.position.set(side * 15.5, 0, -4);
      wingGroup.rotation.y = -side * 0.24;

      const body = new THREE.Mesh(new THREE.BoxGeometry(28, 36, 12), creamMat);
      body.position.y = 18;
      wingGroup.add(body);

      const frontLattice = new THREE.Mesh(new THREE.PlaneGeometry(27.2, 33.5), facadeMat);
      frontLattice.position.set(0, 18.8, 6.08);
      wingGroup.add(frontLattice);

      const backLattice = new THREE.Mesh(new THREE.PlaneGeometry(27.2, 33.5), facadeMat);
      backLattice.position.set(0, 18.8, -6.08);
      backLattice.rotation.y = Math.PI;
      wingGroup.add(backLattice);

      const cap = new THREE.Mesh(new THREE.BoxGeometry(29.2, 1.8, 13), whiteMat);
      cap.position.y = 36.6;
      wingGroup.add(cap);

      const edgeTrim = new THREE.Mesh(new THREE.BoxGeometry(0.45, 36, 0.45), glow(0xfde68a));
      edgeTrim.position.set(side * 14, 18, 6.1);
      wingGroup.add(edgeTrim);

      g.add(wingGroup);
    }

    const core = new THREE.Mesh(new THREE.BoxGeometry(10, 40, 13.5), creamMat);
    core.position.set(0, 20, -2.5);
    g.add(core);
    const coreGlass = new THREE.Mesh(new THREE.BoxGeometry(6.8, 32, 14), darkGlassMat);
    coreGlass.position.set(0, 19, -2.3);
    g.add(coreGlass);

    const lobby = new THREE.Mesh(new THREE.BoxGeometry(28, 5.2, 14), glow(0x3a2e1f));
    lobby.position.set(0, 2.6, 5);
    g.add(lobby);
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(22, 1.1, 10), whiteMat);
    canopy.position.set(0, 5.6, 9);
    g.add(canopy);
    for (const px of [-9, -3, 3, 9]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 5.4, 8), whiteMat);
      col.position.set(px, 2.7, 13);
      g.add(col);
    }
    const entranceGlow = new THREE.Mesh(new THREE.BoxGeometry(14, 0.35, 0.4), glow(0xfcd34d));
    entranceGlow.position.set(0, 5.05, 13.9);
    g.add(entranceGlow);

    const sign = makeLandmarkSign('O‘ZBEKISTON', '#fbbf24', 24, 4.8);
    sign.position.set(0, 42.6, 4.2);
    g.add(sign);

    const fRim = new THREE.Mesh(new THREE.CylinderGeometry(5.5, 6.0, 0.9, 16), concreteMat);
    fRim.position.set(0, 0.65, 22);
    g.add(fRim);
    const fWater = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 4.8, 0.95, 16), std(0x0ea5b8, 0.25, 0.3));
    fWater.position.set(0, 0.66, 22);
    g.add(fWater);
    const fJet = new THREE.Mesh(new THREE.ConeGeometry(1.1, 4.2, 8), glow(0xbae6fd));
    fJet.position.set(0, 2.8, 22);
    g.add(fJet);

    g.rotation.y = -Math.PI * 0.26;
  } else if (kind === 'amirtemur') {
    const curb = new THREE.Mesh(new THREE.CylinderGeometry(24, 24.8, 0.55, 28), concreteMat);
    curb.position.y = 0.27;
    g.add(curb);
    const lawn = new THREE.Mesh(new THREE.CylinderGeometry(22.6, 22.6, 0.6, 28), std(0x1f4d35, 0.95));
    lawn.position.y = 0.3;
    g.add(lawn);
    for (let i = 0; i < 4; i++) {
      const path = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.64, 44), std(0x646b78, 0.88));
      path.position.y = 0.32;
      path.rotation.y = (i * Math.PI) / 4;
      g.add(path);
    }
    const ped1 = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 5.4, 2.2, 12), std(0x4b4844, 0.8));
    ped1.position.y = 1.4;
    g.add(ped1);
    const ped2 = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 3.6, 6.5, 10), std(0x6b6358, 0.78));
    ped2.position.y = 5.4;
    g.add(ped2);
    const bronze = std(0x8c6d3b, 0.48, 0.55);
    const horse = new THREE.Mesh(new THREE.BoxGeometry(1.8, 2.1, 4.4), bronze);
    horse.position.set(0, 9.8, 0);
    g.add(horse);
    const rider = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.78, 3.1, 8), bronze);
    rider.position.set(0, 12.1, 0.2);
    g.add(rider);
    const ringGlow = new THREE.Mesh(new THREE.TorusGeometry(6.2, 0.18, 6, 24), glow(0xfbbf24));
    ringGlow.rotation.x = Math.PI / 2;
    ringGlow.position.y = 0.75;
    g.add(ringGlow);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI * 2) / 8;
      const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 4.5, 6), concreteMat);
      lamp.position.set(Math.cos(a) * 16.5, 2.5, Math.sin(a) * 16.5);
      g.add(lamp);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.45, 8, 6), glow(0xffe2a0));
      bulb.position.set(Math.cos(a) * 16.5, 4.9, Math.sin(a) * 16.5);
      g.add(bulb);
    }
  } else if (kind === 'chorsu') {
    // =========================================================================
    // AUTHENTIC CHORSU BOZORI — Uzbek mosaic ribbed dome + arched ivan walls + 4 mini-domes!
    // =========================================================================
    const domeTex = createChorsuDomeTexture();
    const domeMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: domeTex,
      emissive: 0x0ea5b8,
      emissiveMap: domeTex,
      emissiveIntensity: 0.26,
      roughness: 0.34,
      metalness: 0.18,
    });
    const archTex = createBazaarArchTexture();
    const archMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: archTex,
      emissive: 0xf59e0b,
      emissiveMap: archTex,
      emissiveIntensity: 0.18,
      roughness: 0.78,
    });

    const apron = new THREE.Mesh(new THREE.BoxGeometry(78, 0.4, 78), std(0x4b515e, 0.9));
    apron.position.y = 0.2;
    g.add(apron);

    // Grand circular arched market base drum
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(22.5, 23.5, 10.5, 28, 1, true), archMat);
    drum.position.y = 5.4;
    g.add(drum);
    const drumCap = new THREE.Mesh(new THREE.CylinderGeometry(23.2, 23.2, 1.3, 28), whiteMat);
    drumCap.position.y = 10.8;
    g.add(drumCap);

    // Huge ribbed glazed turquoise dome
    const mainDome = new THREE.Mesh(
      new THREE.SphereGeometry(21.4, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2),
      domeMat
    );
    mainDome.position.y = 11.1;
    mainDome.scale.set(1, 0.78, 1);
    g.add(mainDome);

    // Crisp raised white architectural dome ribs
    for (let i = 0; i < 8; i++) {
      const rib = new THREE.Mesh(new THREE.TorusGeometry(21.55, 0.38, 6, 22, Math.PI), whiteMat);
      rib.position.y = 11.1;
      rib.scale.set(1, 0.78, 1);
      rib.rotation.y = (i * Math.PI) / 8;
      g.add(rib);
    }

    // Stepped turquoise & gold lantern crown cupola
    const lanternBase = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 5.2, 3.2, 14), whiteMat);
    lanternBase.position.y = 28.2;
    g.add(lanternBase);
    const lanternGlow = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 3.8, 1.8, 14), glow(0x38e2ff));
    lanternGlow.position.y = 28.4;
    g.add(lanternGlow);
    const spire = new THREE.Mesh(new THREE.ConeGeometry(2.6, 5.2, 12), goldMat);
    spire.position.y = 32.0;
    g.add(spire);

    // 4 flanking turquoise satellite bazaar domes around Chorsu square!
    for (const [dx, dz] of [
      [-26, -22],
      [26, -22],
      [-26, 22],
      [26, 22],
    ]) {
      const pav = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 7.6, 5.8, 14), creamMat);
      pav.position.set(dx, 2.9, dz);
      g.add(pav);
      const sDome = new THREE.Mesh(
        new THREE.SphereGeometry(6.8, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2),
        domeMat
      );
      sDome.position.set(dx, 5.8, dz);
      sDome.scale.set(1, 0.75, 1);
      g.add(sDome);
    }

    const sign = makeLandmarkSign('CHORSU BOZORI', '#22d3ee', 24, 4.6);
    sign.position.set(0, 14.5, 25.5);
    g.add(sign);
  } else if (kind === 'tvtower') {
    // =========================================================================
    // AUTHENTIC TASHKENT TV TOWER (TELEBACHKA) — Real 3-leg steel lattice tripod + Koinot discs + red/white mast!
    // =========================================================================
    const trussMat = std(0x8c9eb2, 0.42, 0.65);
    const deckWindowTex = createGlassTowerTexture('#17324d', '#fde68a', '#7dd3fc');
    const deckWinMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: deckWindowTex,
      emissive: 0x38bdf8,
      emissiveMap: deckWindowTex,
      emissiveIntensity: 0.42,
      roughness: 0.35,
    });

    // Paved circular base park
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(20, 22, 1.4, 20), concreteMat);
    plinth.position.y = 0.7;
    g.add(plinth);
    const foyer = new THREE.Mesh(new THREE.CylinderGeometry(9.5, 11.5, 4.8, 14), creamMat);
    foyer.position.y = 3.2;
    g.add(foyer);

    // Tapered central steel shaft core up to 88m
    const core = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 4.4, 80, 12), silverMat);
    core.position.y = 40;
    g.add(core);
    // Glowing vertical cyan architectural ribs on shaft
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI * 2) / 3;
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.45, 58, 0.45), glow(0x38e2ff));
      rib.position.set(Math.cos(a) * 3.1, 30, Math.sin(a) * 3.1);
      g.add(rib);
    }

    // 3 real steel-lattice splayed tripod legs + horizontal & X-diagonal truss struts!
    const legTop = (i: number) => {
      const a = (i * Math.PI * 2) / 3;
      return new THREE.Vector3(Math.cos(a) * 2.8, 52, Math.sin(a) * 2.8);
    };
    const legBot = (i: number) => {
      const a = (i * Math.PI * 2) / 3;
      return new THREE.Vector3(Math.cos(a) * 18.5, 1.0, Math.sin(a) * 18.5);
    };
    const legAt = (i: number, t: number) => new THREE.Vector3().lerpVectors(legBot(i), legTop(i), t);

    for (let i = 0; i < 3; i++) {
      const legMesh = makeStrut(legBot(i), legTop(i), 1.15, trussMat);
      g.add(legMesh);
      const next = (i + 1) % 3;
      // 4 tiers of horizontal ring girders & criss-cross diagonal X-bracing!
      const levels = [0.22, 0.44, 0.66, 0.84];
      levels.forEach((t, li) => {
        const p1 = legAt(i, t);
        const p2 = legAt(next, t);
        g.add(makeStrut(p1, p2, 0.34, trussMat));
        if (li > 0) {
          const b1 = legAt(i, levels[li - 1]);
          const b2 = legAt(next, levels[li - 1]);
          g.add(makeStrut(b1, p2, 0.22, trussMat));
          g.add(makeStrut(b2, p1, 0.22, trussMat));
        }
      });
    }

    // Iconic lower Koinot rotating restaurant & flared observation saucer (y=49..58)
    const saucerBot = new THREE.Mesh(new THREE.CylinderGeometry(9.6, 5.4, 3.6, 20), whiteMat);
    saucerBot.position.y = 50.5;
    g.add(saucerBot);
    const saucerWin = new THREE.Mesh(new THREE.CylinderGeometry(9.8, 9.6, 4.6, 20), deckWinMat);
    saucerWin.position.y = 54.4;
    g.add(saucerWin);
    const saucerRim = new THREE.Mesh(new THREE.TorusGeometry(9.9, 0.35, 6, 24), glow(0x38e2ff));
    saucerRim.rotation.x = Math.PI / 2;
    saucerRim.position.y = 56.7;
    g.add(saucerRim);
    const saucerRoof = new THREE.Mesh(new THREE.CylinderGeometry(6.2, 10.2, 2.8, 20), silverMat);
    saucerRoof.position.y = 58.1;
    g.add(saucerRoof);

    // Upper telecom observation disc (y=68..74)
    const upperPod = new THREE.Mesh(new THREE.CylinderGeometry(6.4, 4.6, 5.0, 18), whiteMat);
    upperPod.position.y = 70.5;
    g.add(upperPod);
    const upperRing = new THREE.Mesh(new THREE.TorusGeometry(6.55, 0.3, 6, 20), glow(0xfbbf24));
    upperRing.rotation.x = Math.PI / 2;
    upperRing.position.y = 71.2;
    g.add(upperRing);

    // Iconic red-and-white striped broadcast antenna mast soaring to 124m!
    const redMat = glow(0xef4444);
    for (let s = 0; s < 6; s++) {
      const hSeg = 8.0;
      const rTop = Math.max(0.28, 1.85 - s * 0.27);
      const rBot = Math.max(0.38, 2.1 - s * 0.27);
      const seg = new THREE.Mesh(
        new THREE.CylinderGeometry(rTop, rBot, hSeg, 10),
        s % 2 === 0 ? whiteMat : redMat
      );
      seg.position.y = 77 + s * hSeg;
      g.add(seg);
    }
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(1.5, 10, 8), glow(0xff2b45));
    beacon.position.y = 123.5;
    g.add(beacon);

    const sign = makeLandmarkSign('TELEMINORA', '#f43f5e', 22, 4.4);
    sign.position.set(0, 12.5, 20);
    g.add(sign);
  } else if (kind === 'nestone') {
    // =========================================================================
    // AUTHENTIC NEST ONE (266.5m Tashkent City) — Asymmetric stepped mirror-glass supertall!
    // =========================================================================
    const nestTex = createNestOneFacadeTexture();
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: nestTex,
      emissive: 0x38bdf8,
      emissiveMap: nestTex,
      emissiveIntensity: 0.36,
      roughness: 0.28,
      metalness: 0.48,
      envMapIntensity: 0.36,
    });

    // Multi-level sleek granite & glass mall podium base
    const pod = new THREE.Mesh(new THREE.BoxGeometry(52, 12, 34), concreteMat);
    pod.position.set(0, 6, 0);
    g.add(pod);
    const podGlass = new THREE.Mesh(new THREE.BoxGeometry(50, 8.5, 34.4), glassMat);
    podGlass.position.set(0, 6.2, 0);
    g.add(podGlass);

    // 3 overlapping asymmetric stepped Nest One tower slabs!
    const coreMain = new THREE.Mesh(new THREE.BoxGeometry(19, 114, 15), glassMat);
    coreMain.position.set(0, 57, 0);
    g.add(coreMain);

    const wingWest = new THREE.Mesh(new THREE.BoxGeometry(11, 102, 12.5), glassMat);
    wingWest.position.set(-12, 51, -1.5);
    g.add(wingWest);

    const wingEast = new THREE.Mesh(new THREE.BoxGeometry(12, 88, 16), glassMat);
    wingEast.position.set(12.5, 44, 1.8);
    g.add(wingEast);

    // Slanted glowing rooftop crown tier & signature vertical LED accent ribs!
    const crown = new THREE.Mesh(new THREE.BoxGeometry(19.6, 1.6, 15.6), glow(0xe0f2fe));
    crown.position.set(0, 114.6, 0);
    g.add(crown);
    const crownWest = new THREE.Mesh(new THREE.BoxGeometry(11.4, 1.2, 13), glow(0x38bdf8));
    crownWest.position.set(-12, 102.4, -1.5);
    g.add(crownWest);

    for (const [fx, fh, fz] of [
      [-9.7, 114, 7.6],
      [9.7, 114, 7.6],
      [-17.6, 102, 4.9],
      [18.6, 88, 9.9],
    ]) {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.6, fh, 0.8), glow(0x7dd3fc));
      fin.position.set(fx, fh / 2, fz);
      g.add(fin);
    }

    // Companion Tashkent City glass tower next to Nest One
    const sideTower = new THREE.Mesh(new THREE.BoxGeometry(16, 48, 16), glassMat);
    sideTower.position.set(-28, 24, -10);
    g.add(sideTower);

    const sign = makeLandmarkSign('NEST ONE', '#38bdf8', 22, 4.6);
    sign.position.set(0, 16.5, 17.5);
    g.add(sign);
  } else if (kind === 'humo') {
    // =========================================================================
    // AUTHENTIC HUMO ARENA — Futuristic spread bird-wing metallic roof + ice-blue curved glass bowl!
    // =========================================================================
    const bowlTex = createGlassTowerTexture('#0f233b', '#7dd3fc', '#e0f2fe');
    const bowlMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: bowlTex,
      emissive: 0x38bdf8,
      emissiveMap: bowlTex,
      emissiveIntensity: 0.34,
      roughness: 0.32,
      metalness: 0.42,
    });

    // Grand illuminated entry terrace plinth
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(74, 1.4, 52), std(0x4c5464, 0.86));
    plinth.position.y = 0.7;
    g.add(plinth);

    // Wide oval arena glass bowl (scaled cylinder, sleek ice-blue glow!)
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(20, 23, 13, 28), bowlMat);
    bowl.position.y = 7.5;
    bowl.scale.set(1.48, 1, 0.92);
    g.add(bowl);

    // Glowing icy-blue perimeter LED ribbon wrapping the whole arena
    const ribbon = new THREE.Mesh(new THREE.TorusGeometry(21.4, 0.55, 8, 36), glow(0x38e2ff));
    ribbon.rotation.x = Math.PI / 2;
    ribbon.position.y = 9.2;
    ribbon.scale.set(1.48, 0.92, 1);
    g.add(ribbon);

    // Sculpted overlapping spread-wing metallic Humo bird roof!
    const wingShape = new THREE.Shape();
    wingShape.moveTo(-36, 11.5);
    wingShape.quadraticCurveTo(-18, 22, 0, 17.5);
    wingShape.quadraticCurveTo(18, 22, 36, 11.5);
    wingShape.quadraticCurveTo(22, 15, 0, 13.5);
    wingShape.quadraticCurveTo(-22, 15, -36, 11.5);
    wingShape.closePath();

    const wingGeo = new THREE.ExtrudeGeometry(wingShape, {
      depth: 26,
      bevelEnabled: true,
      bevelSize: 0.8,
      bevelThickness: 1.2,
      bevelSegments: 2,
      curveSegments: 16,
    });
    wingGeo.translate(0, 0, -13);
    const wingMesh = new THREE.Mesh(wingGeo, silverMat);
    wingMesh.position.y = 1.2;
    g.add(wingMesh);

    // Secondary raised curved outer white wingtips (sweeping Humo silhouette!)
    for (const side of [-1, 1]) {
      const tipShape = new THREE.Shape();
      tipShape.moveTo(0, 0);
      tipShape.quadraticCurveTo(side * 16, 8, side * 34, 15);
      tipShape.quadraticCurveTo(side * 18, 2, 0, -3);
      tipShape.closePath();
      const tipGeo = new THREE.ExtrudeGeometry(tipShape, {
        depth: 12,
        bevelEnabled: true,
        bevelSize: 0.4,
        bevelThickness: 0.6,
        bevelSegments: 1,
      });
      tipGeo.translate(0, 0, -6);
      const tip = new THREE.Mesh(tipGeo, whiteMat);
      tip.position.set(side * 6, 15.8, -1);
      g.add(tip);

      // Diagonal silver exoskeleton ribs fanning across glass facade
      for (let k = -2; k <= 2; k++) {
        const rib = new THREE.Mesh(new THREE.BoxGeometry(0.85, 13.5, 1.4), whiteMat);
        rib.position.set(side * (12 + k * 4.2), 7.4, 17.5 - Math.abs(k) * 1.4);
        rib.rotation.z = side * 0.25;
        g.add(rib);
      }
    }

    const sign = makeLandmarkSign('HUMO ARENA', '#38e2ff', 24, 4.6);
    sign.position.set(0, 14.2, 22.8);
    g.add(sign);
  } else if (kind === 'magiccity') {
    const keep = new THREE.Mesh(new THREE.BoxGeometry(24, 16, 18), whiteMat);
    keep.position.y = 8;
    g.add(keep);
    for (const [tx, th, r] of [
      [-12, 26, 4.0],
      [12, 26, 4.0],
      [0, 36, 4.6],
    ]) {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.85, r, th, 10), whiteMat);
      shaft.position.set(tx, th / 2, 0);
      g.add(shaft);
      const spire = new THREE.Mesh(new THREE.ConeGeometry(r * 1.15, 10, 10), std(0x2563eb, 0.48, 0.25));
      spire.position.set(tx, th + 5, 0);
      g.add(spire);
    }
    const trim = new THREE.Mesh(new THREE.BoxGeometry(25, 0.9, 18.8), glow(0xe879f9));
    trim.position.y = 16.2;
    g.add(trim);
    const sign = makeLandmarkSign('MAGIC CITY', '#e879f9', 20, 4.2);
    sign.position.set(0, 11.5, 11.5);
    g.add(sign);
  } else if (kind === 'minor') {
    const hall = new THREE.Mesh(new THREE.BoxGeometry(28, 12, 20), whiteMat);
    hall.position.y = 6;
    g.add(hall);
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(9.2, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2),
      turquoiseMat
    );
    dome.position.y = 12;
    g.add(dome);
    for (const mx of [-17, 17]) {
      const min = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.8, 38, 10), whiteMat);
      min.position.set(mx, 19, 4);
      g.add(min);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(1.5, 5, 10), goldMat);
      cap.position.set(mx, 40.5, 4);
      g.add(cap);
    }
    const sign = makeLandmarkSign('MINOR MASJIDI', '#e2e8f0', 20, 4.2);
    sign.position.set(0, 13.5, 14);
    g.add(sign);
  } else if (kind === 'mustaqillik') {
    const plaza = new THREE.Mesh(new THREE.BoxGeometry(68, 0.45, 58), std(0x525866, 0.88));
    plaza.position.y = 0.22;
    g.add(plaza);
    for (let i = -3; i <= 3; i++) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.1, 18, 8), whiteMat);
      col.position.set(i * 5.2, 9, 0);
      g.add(col);
    }
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(36, 3.0, 4.0), whiteMat);
    lintel.position.y = 18.8;
    g.add(lintel);
    const orb = new THREE.Mesh(new THREE.SphereGeometry(3.2, 12, 10), glow(0xfacc15));
    orb.position.set(0, 24.4, 0);
    g.add(orb);
    const senate = new THREE.Mesh(new THREE.BoxGeometry(46, 16, 18), creamMat);
    senate.position.set(0, 8, -20);
    g.add(senate);
    const sign = makeLandmarkSign('MUSTAQILLIK', '#fde047', 20, 4.2);
    sign.position.set(0, 14.5, 6);
    g.add(sign);
  } else if (kind === 'algoritm') {
    const plaza = new THREE.Mesh(new THREE.BoxGeometry(74, 0.45, 74), std(0x495262, 0.88));
    plaza.position.y = 0.22;
    g.add(plaza);
    const towerTex = createGlassTowerTexture('#2c3342', '#ffd894', '#b8d7f5');
    const towerMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: towerTex,
      emissive: 0xffd599,
      emissiveMap: towerTex,
      emissiveIntensity: 0.3,
      roughness: 0.72,
    });
    const leftBlock = new THREE.Mesh(new THREE.BoxGeometry(20, 28, 14), towerMat);
    leftBlock.position.set(-18, 14, -12);
    g.add(leftBlock);
    const rightBlock = new THREE.Mesh(new THREE.BoxGeometry(20, 30, 14), towerMat);
    rightBlock.position.set(18, 15, -12);
    g.add(rightBlock);
    const arch = new THREE.Mesh(new THREE.TorusGeometry(13, 1.35, 8, 22, Math.PI), glow(0x34d399));
    arch.position.set(0, 1.2, 16);
    g.add(arch);
    const hub = new THREE.Mesh(new THREE.BoxGeometry(28, 10, 18), creamMat);
    hub.position.set(0, 5, 2);
    g.add(hub);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(28.6, 0.8, 18.6), glow(0x10b981));
    trim.position.set(0, 10.4, 2);
    g.add(trim);
    const sign = makeLandmarkSign('ALGORITM · UCHTEPA', '#34d399', 26, 4.8);
    sign.position.set(0, 18.5, 17);
    g.add(sign);
  } else if (kind === 'aeroport') {
    const terminal = new THREE.Mesh(new THREE.BoxGeometry(58, 12, 22), whiteMat);
    terminal.position.set(0, 6, 4);
    g.add(terminal);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(62, 1.6, 26), silverMat);
    roof.position.set(0, 12.6, 4);
    g.add(roof);
    const glassFront = new THREE.Mesh(new THREE.BoxGeometry(54, 7.5, 22.4), darkGlassMat);
    glassFront.position.set(0, 5.2, 4);
    g.add(glassFront);
    const accentBar = new THREE.Mesh(new THREE.BoxGeometry(60, 0.8, 26.4), glow(0x38bdf8));
    accentBar.position.set(0, 13.6, 4);
    g.add(accentBar);
    const tcShaft = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.8, 38, 10), whiteMat);
    tcShaft.position.set(22, 19, -18);
    g.add(tcShaft);
    const tcCab = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 3.2, 4.5, 12), turquoiseMat);
    tcCab.position.set(22, 39.5, -18);
    g.add(tcCab);
    const tcBeacon = new THREE.Mesh(new THREE.SphereGeometry(1.1, 8, 6), glow(0xff3b52));
    tcBeacon.position.set(22, 43.2, -18);
    g.add(tcBeacon);
    const sign = makeLandmarkSign('TOSHKENT AEROPORT', '#38bdf8', 26, 4.8);
    sign.position.set(0, 17.6, 16);
    g.add(sign);
  } else {
    const meta: Record<string, [number, string, string]> = {
      samarqand: [0xfb7185, '#fb7185', 'SAMARQAND DARVOZA'],
      vokzal: [0x34d399, '#34d399', 'TOSHKENT VOKZALI'],
      sergeli: [0xfb923c, '#fb923c', 'SERGELI AVTOBOZOR'],
      buyukipak: [0xa78bfa, '#a78bfa', 'BUYUK IPAK YO‘LI'],
      megaplanet: [0xc084fc, '#c084fc', 'MEGA PLANET'],
      bodomzor: [0x38bdf8, '#38bdf8', 'BODOMZOR · UZEXPO'],
      integro: [0xf59e0b, '#f59e0b', 'CHILONZOR · INTEGRO'],
      qatortol: [0x2dd4bf, '#2dd4bf', 'QATORTOL · FARHOD'],
      beruniy: [0x818cf8, '#818cf8', 'BERUNIY · OLMAZOR'],
      parkent: [0xfb923c, '#fb923c', 'PARKENT BOZORI'],
      qoyliq: [0xfacc15, '#facc15', 'QO‘YLIQ BOZORI'],
      yangihayot: [0x4ade80, '#4ade80', 'YANGIHAYOT INDEX'],
      bektemir: [0xf472b6, '#f472b6', 'COMPASS · BEKTEMIR'],
    };
    const [accentHex, accentStr, label] = meta[kind] ?? [0x38bdf8, '#38bdf8', 'TOSHKENT'];

    const tex = createGlassTowerTexture('#1b2435', '#ffd98a', '#bae6fd');
    const facadeMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: tex,
      emissive: 0xffd599,
      emissiveMap: tex,
      emissiveIntensity: 0.28,
      roughness: 0.55,
      metalness: 0.25,
    });
    const isMarket = kind === 'qoyliq' || kind === 'sergeli' || kind === 'parkent' || kind === 'qatortol';
    if (isMarket) {
      const hall = new THREE.Mesh(new THREE.BoxGeometry(52, 11, 34), creamMat);
      hall.position.y = 5.5;
      g.add(hall);
      const canopy = new THREE.Mesh(new THREE.BoxGeometry(56, 1.8, 38), whiteMat);
      canopy.position.y = 11.6;
      g.add(canopy);
      const trim = new THREE.Mesh(new THREE.BoxGeometry(56.4, 0.85, 38.4), glow(accentHex));
      trim.position.y = 12.6;
      g.add(trim);
      const sign = makeLandmarkSign(label, accentStr, 26, 4.6);
      sign.position.set(0, 17, 19);
      g.add(sign);
    } else {
      const mainBlock = new THREE.Mesh(new THREE.BoxGeometry(46, 20, 28), concreteMat);
      mainBlock.position.y = 10;
      g.add(mainBlock);
      const frontBand = new THREE.Mesh(new THREE.BoxGeometry(46.5, 13, 28.5), facadeMat);
      frontBand.position.y = 10.5;
      g.add(frontBand);
      const roofCap = new THREE.Mesh(new THREE.BoxGeometry(47.2, 1.4, 29.2), whiteMat);
      roofCap.position.y = 20.6;
      g.add(roofCap);
      const trim = new THREE.Mesh(new THREE.BoxGeometry(47.6, 0.8, 29.6), glow(accentHex));
      trim.position.y = 19.6;
      g.add(trim);
      const sign = makeLandmarkSign(label, accentStr, 26, 4.6);
      sign.position.set(0, 24.5, 14.8);
      g.add(sign);
    }
  }

  return g;
}

/**
 * Glowing street pickup/drop-off ring + tall sky beam at the pinned destination
 */
export function buildArrivalBeacon(): {
  group: THREE.Group;
  setStyle: (mode: 'taxi' | 'delivery') => void;
  pulse: (t: number) => void;
} {
  const group = new THREE.Group();
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x22d3ee,
    transparent: true,
    opacity: 0.85,
    side: THREE.DoubleSide,
  });
  const pillarMat = new THREE.MeshBasicMaterial({
    color: 0x22d3ee,
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const ring = new THREE.Mesh(new THREE.RingGeometry(5.2, 6.8, 28), ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.08;

  const innerRing = new THREE.Mesh(new THREE.CircleGeometry(4.8, 24), pillarMat);
  innerRing.rotation.x = -Math.PI / 2;
  innerRing.position.y = 0.06;

  const pillar = new THREE.Mesh(
    new THREE.CylinderGeometry(3.2, 5.0, 95, 16, 1, true),
    pillarMat
  );
  pillar.position.y = 47.5;

  group.add(ring, innerRing, pillar);
  group.visible = false;

  return {
    group,
    setStyle: (mode) => {
      const hex = mode === 'delivery' ? 0xf59e0b : 0x22d3ee;
      ringMat.color.setHex(hex);
      pillarMat.color.setHex(hex);
    },
    pulse: (t) => {
      const s = 1 + Math.sin(t * 4.5) * 0.08;
      ring.scale.set(s, s, 1);
      pillarMat.opacity = 0.12 + Math.sin(t * 3.5) * 0.05;
    },
  };
}
