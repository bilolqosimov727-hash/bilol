import * as THREE from 'three';
import { CITY_LIMIT, ROAD_COORDS } from './tashkentData';

export type SignalState = 'green' | 'yellow' | 'red';

export interface TrafficLightNode {
  rx: number;
  rz: number;
  nsRed: THREE.MeshBasicMaterial;
  nsYellow: THREE.MeshBasicMaterial;
  nsGreen: THREE.MeshBasicMaterial;
  ewRed: THREE.MeshBasicMaterial;
  ewYellow: THREE.MeshBasicMaterial;
  ewGreen: THREE.MeshBasicMaterial;
  nsState: SignalState;
  ewState: SignalState;
  phaseOffset: number;
}

export interface YpxPost {
  x: number;
  z: number;
  name: string;
  strobeRed: THREE.MeshBasicMaterial;
  strobeBlue: THREE.MeshBasicMaterial;
}

export interface PedestrianAgent extends THREE.Group {
  axis: 'x' | 'z';
  sideCoord: number;
  dir: 1 | -1;
  speed: number;
  stridePhase: number;
  armL: THREE.Mesh;
  armR: THREE.Mesh;
  legL: THREE.Mesh;
  legR: THREE.Mesh;
}

export interface SkyPalette {
  zenith: THREE.Color;
  horizon: THREE.Color;
  fog: THREE.Color;
  hemiSky: THREE.Color;
  hemiGround: THREE.Color;
  hemiInt: number;
  sunColor: THREE.Color;
  sunInt: number;
  cityFillInt: number;
  headlightOpacity: number;
  sunElev: number;
  sunAzim: number;
  starOpacity: number;
  timeLabel: string;
}

const _cZenithDay = new THREE.Color(0x2d74c7);
const _cHorizonDay = new THREE.Color(0xaad0ef);
const _cZenithSunset = new THREE.Color(0x262f5a);
const _cHorizonSunset = new THREE.Color(0xf08c4f);
const _cZenithNight = new THREE.Color(0x091124);
const _cHorizonNight = new THREE.Color(0x162442);
const _cZenithDawn = new THREE.Color(0x30497c);
const _cHorizonDawn = new THREE.Color(0xf2b38a);

const _hemiDay = new THREE.Color(0xcce4ff);
const _hemiSunset = new THREE.Color(0xf7c5a1);
const _hemiNight = new THREE.Color(0x7c98c9);
const _gndDay = new THREE.Color(0x525760);
const _gndSunset = new THREE.Color(0x3a2e33);
const _gndNight = new THREE.Color(0x1e202c);

const _sunDay = new THREE.Color(0xfff6e0);
const _sunSunset = new THREE.Color(0xff9b52);
const _sunNight = new THREE.Color(0x9fb8e8);

export function computeSkyPalette(dayT: number, out: SkyPalette): SkyPalette {
  // dayT in [0, 1): 0.0 = midnight, 0.25 = dawn (06:00), 0.5 = noon (12:00), 0.78 = sunset (18:45), 0.90 = dusk
  const t = ((dayT % 1) + 1) % 1;
  const totalMin = Math.floor(t * 24 * 60);
  const hh = String(Math.floor(totalMin / 60)).padStart(2, '0');
  const mm = String(Math.floor((totalMin % 60) / 5) * 5).padStart(2, '0');
  out.timeLabel = `${hh}:${mm}`;

  const smooth = (a: number, b: number, x: number) => {
    const k = Math.max(0, Math.min(1, (x - a) / (b - a)));
    return k * k * (3 - 2 * k);
  };

  if (t < 0.2) {
    // Deep night
    out.zenith.copy(_cZenithNight);
    out.horizon.copy(_cHorizonNight);
    out.hemiSky.copy(_hemiNight);
    out.hemiGround.copy(_gndNight);
    out.hemiInt = 0.72;
    out.sunColor.copy(_sunNight);
    out.sunInt = 0.42;
    out.cityFillInt = 0.34;
    out.headlightOpacity = 0.26;
    out.starOpacity = 0.92;
  } else if (t < 0.32) {
    // Dawn transition
    const k = smooth(0.2, 0.32, t);
    out.zenith.copy(_cZenithNight).lerp(_cZenithDawn, k);
    out.horizon.copy(_cHorizonNight).lerp(_cHorizonDawn, k);
    out.hemiSky.copy(_hemiNight).lerp(_hemiSunset, k);
    out.hemiGround.copy(_gndNight).lerp(_gndSunset, k);
    out.hemiInt = 0.72 + k * 0.42;
    out.sunColor.copy(_sunNight).lerp(_sunSunset, k);
    out.sunInt = 0.42 + k * 0.75;
    out.cityFillInt = 0.34 + k * 0.08;
    out.headlightOpacity = 0.26 * (1 - k * 0.7);
    out.starOpacity = Math.max(0, 0.9 * (1 - k * 1.4));
  } else if (t < 0.42) {
    // Morning to crisp Tashkent day
    const k = smooth(0.32, 0.42, t);
    out.zenith.copy(_cZenithDawn).lerp(_cZenithDay, k);
    out.horizon.copy(_cHorizonDawn).lerp(_cHorizonDay, k);
    out.hemiSky.copy(_hemiSunset).lerp(_hemiDay, k);
    out.hemiGround.copy(_gndSunset).lerp(_gndDay, k);
    out.hemiInt = 1.14 + k * 0.22;
    out.sunColor.copy(_sunSunset).lerp(_sunDay, k);
    out.sunInt = 1.17 + k * 0.25;
    out.cityFillInt = 0.42;
    out.headlightOpacity = 0.03;
    out.starOpacity = 0;
  } else if (t < 0.7) {
    // Full sunny Tashkent day
    out.zenith.copy(_cZenithDay);
    out.horizon.copy(_cHorizonDay);
    out.hemiSky.copy(_hemiDay);
    out.hemiGround.copy(_gndDay);
    out.hemiInt = 1.36;
    out.sunColor.copy(_sunDay);
    out.sunInt = 1.42;
    out.cityFillInt = 0.44;
    out.headlightOpacity = 0.02;
    out.starOpacity = 0;
  } else if (t < 0.82) {
    // Golden Tashkent sunset (Oqshom)
    const k = smooth(0.7, 0.82, t);
    out.zenith.copy(_cZenithDay).lerp(_cZenithSunset, k);
    out.horizon.copy(_cHorizonDay).lerp(_cHorizonSunset, k);
    out.hemiSky.copy(_hemiDay).lerp(_hemiSunset, k);
    out.hemiGround.copy(_gndDay).lerp(_gndSunset, k);
    out.hemiInt = 1.36 - k * 0.4;
    out.sunColor.copy(_sunDay).lerp(_sunSunset, k);
    out.sunInt = 1.42 - k * 0.35;
    out.cityFillInt = 0.44 - k * 0.06;
    out.headlightOpacity = 0.03 + k * 0.14;
    out.starOpacity = k * 0.25;
  } else if (t < 0.91) {
    // Sunset to night
    const k = smooth(0.82, 0.91, t);
    out.zenith.copy(_cZenithSunset).lerp(_cZenithNight, k);
    out.horizon.copy(_cHorizonSunset).lerp(_cHorizonNight, k);
    out.hemiSky.copy(_hemiSunset).lerp(_hemiNight, k);
    out.hemiGround.copy(_gndSunset).lerp(_gndNight, k);
    out.hemiInt = 0.96 - k * 0.24;
    out.sunColor.copy(_sunSunset).lerp(_sunNight, k);
    out.sunInt = 1.07 - k * 0.65;
    out.cityFillInt = 0.38 - k * 0.04;
    out.headlightOpacity = 0.17 + k * 0.09;
    out.starOpacity = 0.25 + k * 0.67;
  } else {
    // Night
    out.zenith.copy(_cZenithNight);
    out.horizon.copy(_cHorizonNight);
    out.hemiSky.copy(_hemiNight);
    out.hemiGround.copy(_gndNight);
    out.hemiInt = 0.72;
    out.sunColor.copy(_sunNight);
    out.sunInt = 0.42;
    out.cityFillInt = 0.34;
    out.headlightOpacity = 0.26;
    out.starOpacity = 0.92;
  }

  out.fog.copy(out.horizon).lerp(out.zenith, 0.18);
  const angle = (t - 0.25) * Math.PI * 2; // sunrise at 0.25, noon at 0.5, sunset at 0.75
  out.sunElev = Math.sin(angle);
  out.sunAzim = Math.cos(angle);
  return out;
}

/** Lightweight vertex-less gradient sky dome + glowing Sun/Moon + twinkling star field */
export function buildSkyDome() {
  const group = new THREE.Group();

  const skyGeo = new THREE.SphereGeometry(535, 22, 14);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uZenith: { value: new THREE.Color(0x262f5a) },
      uHorizon: { value: new THREE.Color(0xf08c4f) },
    },
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uZenith;
      uniform vec3 uHorizon;
      varying vec3 vWorldPos;
      void main() {
        float h = clamp(normalize(vWorldPos).y, 0.0, 1.0);
        vec3 col = mix(uHorizon, uZenith, pow(h, 0.55));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const dome = new THREE.Mesh(skyGeo, skyMat);
  group.add(dome);

  // Sun / Moon discs traveling along the sky arc
  const sunGeo = new THREE.CircleGeometry(18, 20);
  const sunMat = new THREE.MeshBasicMaterial({ color: 0xfff0c4, fog: false, depthWrite: false });
  const sunDisc = new THREE.Mesh(sunGeo, sunMat);
  group.add(sunDisc);

  const moonGeo = new THREE.CircleGeometry(12, 18);
  const moonMat = new THREE.MeshBasicMaterial({ color: 0xdbeafe, fog: false, depthWrite: false });
  const moonDisc = new THREE.Mesh(moonGeo, moonMat);
  group.add(moonDisc);

  // Subtle star field visible at dusk & night
  const starCount = 160;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(0.18 + Math.random() * 0.82);
    const r = 490;
    starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = r * Math.cos(phi);
    starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({
    color: 0xe2e8f0,
    size: 2.2,
    transparent: true,
    opacity: 0.4,
    fog: false,
    depthWrite: false,
  });
  const stars = new THREE.Points(starGeo, starMat);
  group.add(stars);

  const palette: SkyPalette = {
    zenith: new THREE.Color(),
    horizon: new THREE.Color(),
    fog: new THREE.Color(),
    hemiSky: new THREE.Color(),
    hemiGround: new THREE.Color(),
    hemiInt: 1,
    sunColor: new THREE.Color(),
    sunInt: 1,
    cityFillInt: 0.4,
    headlightOpacity: 0.2,
    sunElev: 0.5,
    sunAzim: 0.5,
    starOpacity: 0,
    timeLabel: '18:30',
  };

  const update = (dayT: number, playerX: number, playerZ: number) => {
    computeSkyPalette(dayT, palette);
    group.position.set(playerX, 0, playerZ);
    skyMat.uniforms.uZenith.value.copy(palette.zenith);
    skyMat.uniforms.uHorizon.value.copy(palette.horizon);

    const sx = palette.sunAzim * 360;
    const sy = Math.max(-60, palette.sunElev * 360);
    sunDisc.position.set(sx, sy, -220);
    sunDisc.lookAt(playerX, 0, playerZ);
    sunDisc.visible = palette.sunElev > -0.08;
    sunMat.color.copy(palette.sunColor);

    moonDisc.position.set(-sx, Math.max(-60, -palette.sunElev * 340), 220);
    moonDisc.lookAt(playerX, 0, playerZ);
    moonDisc.visible = palette.sunElev < 0.08;

    starMat.opacity = palette.starOpacity;
    stars.visible = palette.starOpacity > 0.03;
    return palette;
  };

  return {
    group,
    update,
    dispose: () => {
      skyGeo.dispose();
      skyMat.dispose();
      sunGeo.dispose();
      sunMat.dispose();
      moonGeo.dispose();
      moonMat.dispose();
      starGeo.dispose();
      starMat.dispose();
    },
  };
}

/** 3D overhead Traffic Lights (svetofor) at 12 major Tashkent intersections */
export function buildTrafficLights() {
  const group = new THREE.Group();
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x2b3340, roughness: 0.6, metalness: 0.4 });
  const housingMat = new THREE.MeshStandardMaterial({ color: 0x11151d, roughness: 0.7, metalness: 0.2 });

  const poleGeo = new THREE.CylinderGeometry(0.14, 0.19, 6.2, 7);
  const armGeo = new THREE.BoxGeometry(5.6, 0.18, 0.18);
  const boxGeo = new THREE.BoxGeometry(0.62, 1.55, 0.36);
  const lampGeo = new THREE.CircleGeometry(0.19, 10);

  const coords: [number, number][] = [
    [0, -120],
    [0, 120],
    [-120, 0],
    [120, 0],
    [-120, -120],
    [-120, 120],
    [120, -120],
    [120, 120],
    [-240, 120],
    [-360, 120],
    [0, -240],
    [0, 240],
  ];

  const nodes: TrafficLightNode[] = [];

  coords.forEach(([rx, rz], idx) => {
    const nsRed = new THREE.MeshBasicMaterial({ color: 0x3b0f14 });
    const nsYellow = new THREE.MeshBasicMaterial({ color: 0x3b2d0a });
    const nsGreen = new THREE.MeshBasicMaterial({ color: 0x22c55e });
    const ewRed = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const ewYellow = new THREE.MeshBasicMaterial({ color: 0x3b2d0a });
    const ewGreen = new THREE.MeshBasicMaterial({ color: 0x0b331d });

    const makeHead = (x: number, z: number, rotY: number, rMat: THREE.MeshBasicMaterial, yMat: THREE.MeshBasicMaterial, gMat: THREE.MeshBasicMaterial) => {
      const h = new THREE.Group();
      h.position.set(x, 5.4, z);
      h.rotation.y = rotY;
      h.add(new THREE.Mesh(boxGeo, housingMat));
      for (const side of [-1, 1]) {
        const red = new THREE.Mesh(lampGeo, rMat);
        red.position.set(0, 0.45, side * 0.19);
        if (side < 0) red.rotation.y = Math.PI;
        const yel = new THREE.Mesh(lampGeo, yMat);
        yel.position.set(0, 0, side * 0.19);
        if (side < 0) yel.rotation.y = Math.PI;
        const grn = new THREE.Mesh(lampGeo, gMat);
        grn.position.set(0, -0.45, side * 0.19);
        if (side < 0) grn.rotation.y = Math.PI;
        h.add(red, yel, grn);
      }
      group.add(h);
    };

    // Place 2 corner poles per intersection with cantilevered gantries over lanes
    const pole1 = new THREE.Mesh(poleGeo, poleMat);
    pole1.position.set(rx + 10.6, 3.1, rz + 10.6);
    const arm1 = new THREE.Mesh(armGeo, poleMat);
    arm1.position.set(rx + 7.8, 6.0, rz + 10.6);
    group.add(pole1, arm1);
    makeHead(rx + 5.3, rz + 10.6, 0, nsRed, nsYellow, nsGreen);

    const pole2 = new THREE.Mesh(poleGeo, poleMat);
    pole2.position.set(rx - 10.6, 3.1, rz - 10.6);
    const arm2 = new THREE.Mesh(armGeo, poleMat);
    arm2.position.set(rx - 7.8, 6.0, rz - 10.6);
    group.add(pole2, arm2);
    makeHead(rx - 5.3, rz - 10.6, 0, nsRed, nsYellow, nsGreen);

    const arm3 = new THREE.Mesh(armGeo, poleMat);
    arm3.rotation.y = Math.PI / 2;
    arm3.position.set(rx - 10.6, 6.0, rz + 7.8);
    group.add(arm3);
    makeHead(rx - 10.6, rz + 5.3, Math.PI / 2, ewRed, ewYellow, ewGreen);

    const arm4 = new THREE.Mesh(armGeo, poleMat);
    arm4.rotation.y = Math.PI / 2;
    arm4.position.set(rx + 10.6, 6.0, rz - 7.8);
    group.add(arm4);
    makeHead(rx + 10.6, rz - 5.3, Math.PI / 2, ewRed, ewYellow, ewGreen);

    nodes.push({
      rx,
      rz,
      nsRed,
      nsYellow,
      nsGreen,
      ewRed,
      ewYellow,
      ewGreen,
      nsState: 'green',
      ewState: 'red',
      phaseOffset: (idx % 3) * 7.5,
    });
  });

  const cycleLen = 24; // 10s green, 2s yellow, 10s red, 2s yellow
  const update = (timeS: number) => {
    for (const n of nodes) {
      const p = (timeS + n.phaseOffset) % cycleLen;
      if (p < 10) {
        n.nsState = 'green';
        n.ewState = 'red';
      } else if (p < 12) {
        n.nsState = 'yellow';
        n.ewState = 'red';
      } else if (p < 22) {
        n.nsState = 'red';
        n.ewState = 'green';
      } else {
        n.nsState = 'red';
        n.ewState = 'yellow';
      }

      n.nsRed.color.setHex(n.nsState === 'red' ? 0xff2b3a : 0x3b0f14);
      n.nsYellow.color.setHex(n.nsState === 'yellow' ? 0xfacc15 : 0x3b2d0a);
      n.nsGreen.color.setHex(n.nsState === 'green' ? 0x22c55e : 0x0b331d);

      n.ewRed.color.setHex(n.ewState === 'red' ? 0xff2b3a : 0x3b0f14);
      n.ewYellow.color.setHex(n.ewState === 'yellow' ? 0xfacc15 : 0x3b2d0a);
      n.ewGreen.color.setHex(n.ewState === 'green' ? 0x22c55e : 0x0b331d);
    }
  };

  /** Check nearest intersection signal along the given movement axis */
  const findAhead = (x: number, z: number, axis: 'x' | 'z', dir: number, maxDist = 26): { node: TrafficLightNode; state: SignalState; dist: number } | null => {
    for (const n of nodes) {
      if (axis === 'z') {
        if (Math.abs(x - n.rx) > 10.5) continue;
        const dist = (n.rz - z) * dir;
        if (dist > 7 && dist < maxDist) return { node: n, state: n.nsState, dist };
      } else {
        if (Math.abs(z - n.rz) > 10.5) continue;
        const dist = (n.rx - x) * dir;
        if (dist > 7 && dist < maxDist) return { node: n, state: n.ewState, dist };
      }
    }
    return null;
  };

  return {
    group,
    nodes,
    update,
    findAhead,
    dispose: () => {
      poleGeo.dispose();
      armGeo.dispose();
      boxGeo.dispose();
      lampGeo.dispose();
    },
  };
}

/** 5 YPX roadside checkpoints with glowing sign gantry & flashing cones */
export function buildYpxPosts() {
  const group = new THREE.Group();
  const signCanvas = document.createElement('canvas');
  signCanvas.width = 256;
  signCanvas.height = 96;
  const ctx = signCanvas.getContext('2d')!;
  ctx.fillStyle = '#0f2d6b';
  ctx.fillRect(0, 0, 256, 96);
  ctx.strokeStyle = '#60a5fa';
  ctx.lineWidth = 6;
  ctx.strokeRect(4, 4, 248, 88);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 54px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('YPX', 128, 49);
  const signTex = new THREE.CanvasTexture(signCanvas);
  signTex.colorSpace = THREE.SRGBColorSpace;
  signTex.generateMipmaps = false;
  signTex.minFilter = THREE.LinearFilter;

  const boothMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.55 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.45 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.25, metalness: 0.4 });
  const signMat = new THREE.MeshBasicMaterial({ map: signTex });
  const coneMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.6 });

  const postCoords: [number, number, string, number][] = [
    [11.8, -62, 'Amir Temur YPX', 0],
    [-11.8, 178, 'Islom Karimov YPX', 0],
    [-348, 132, 'Uchtepa Algoritm YPX', Math.PI / 2],
    [-132, -62, 'Chorsu YPX', 0],
    [132, 62, 'Afrosiyob YPX', 0],
  ];

  const posts: YpxPost[] = [];
  const boxG = new THREE.BoxGeometry(1, 1, 1);
  const coneG = new THREE.ConeGeometry(0.28, 0.72, 6);

  for (const [x, z, name, rotY] of postCoords) {
    const p = new THREE.Group();
    p.position.set(x, 0, z);
    p.rotation.y = rotY;

    const booth = new THREE.Mesh(boxG, boothMat);
    booth.position.set(0, 1.35, 0);
    booth.scale.set(2.4, 2.7, 2.4);
    const roof = new THREE.Mesh(boxG, roofMat);
    roof.position.set(0, 2.85, 0);
    roof.scale.set(2.85, 0.35, 2.85);
    const win = new THREE.Mesh(boxG, glassMat);
    win.position.set(0, 1.7, 0);
    win.scale.set(2.46, 0.9, 1.75);
    const sign = new THREE.Mesh(boxG, signMat);
    sign.position.set(0, 3.55, 0);
    sign.scale.set(2.4, 0.9, 0.18);

    const strobeRed = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const strobeBlue = new THREE.MeshBasicMaterial({ color: 0x3b82f6 });
    const sR = new THREE.Mesh(boxG, strobeRed);
    sR.position.set(-0.65, 3.12, 0);
    sR.scale.set(0.45, 0.18, 0.45);
    const sB = new THREE.Mesh(boxG, strobeBlue);
    sB.position.set(0.65, 3.12, 0);
    sB.scale.set(0.45, 0.18, 0.45);

    p.add(booth, roof, win, sign, sR, sB);

    for (const cz of [-2.2, 2.2]) {
      const c = new THREE.Mesh(coneG, coneMat);
      c.position.set(-1.7, 0.36, cz);
      p.add(c);
    }

    group.add(p);
    posts.push({ x, z, name, strobeRed, strobeBlue });
  }

  const update = (blinkLit: boolean) => {
    for (const p of posts) {
      p.strobeRed.color.setHex(blinkLit ? 0xff2b3a : 0x450a0a);
      p.strobeBlue.color.setHex(blinkLit ? 0x172554 : 0x38bdf8);
    }
  };

  return {
    group,
    posts,
    update,
    dispose: () => {
      signTex.dispose();
      boxG.dispose();
      coneG.dispose();
    },
  };
}

/** 44 animated low-poly Tashkent pedestrians walking along sidewalks near the player */
export function buildPedestrians() {
  const group = new THREE.Group();
  const boxG = new THREE.BoxGeometry(1, 1, 1);
  const headG = new THREE.SphereGeometry(0.16, 7, 6);

  const skinMats = [0xdcb491, 0xc99c77, 0xe5c3a4].map(
    (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.78 })
  );
  const shirtMats = [0xef4444, 0x2563eb, 0xf8fafc, 0x10b981, 0xf59e0b, 0x8b5cf6, 0x0ea5e9, 0xe11d48, 0x1e293b].map(
    (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8 })
  );
  const pantsMats = [0x1e293b, 0x334155, 0x1d4ed8, 0x44403c, 0x0f172a].map(
    (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.88 })
  );

  const agents: PedestrianAgent[] = [];
  const sidewalkOffset = 12.2;

  const respawnNear = (a: PedestrianAgent, px: number, pz: number) => {
    const nearX = [...ROAD_COORDS].sort((u, v) => Math.abs(u - px) - Math.abs(v - px)).slice(0, 2);
    const nearZ = [...ROAD_COORDS].sort((u, v) => Math.abs(u - pz) - Math.abs(v - pz)).slice(0, 2);
    const axis: 'x' | 'z' = Math.random() < 0.5 ? 'z' : 'x';
    const rc = axis === 'z' ? nearX[Math.floor(Math.random() * nearX.length)] : nearZ[Math.floor(Math.random() * nearZ.length)];
    const side = Math.random() < 0.5 ? 1 : -1;
    a.axis = axis;
    a.sideCoord = rc + side * sidewalkOffset;
    a.dir = Math.random() < 0.5 ? 1 : -1;
    a.speed = 1.15 + Math.random() * 0.85;
    let along = (axis === 'z' ? pz : px) + (Math.random() - 0.5) * 230;
    along = Math.max(-CITY_LIMIT + 18, Math.min(CITY_LIMIT - 18, along));
    if (axis === 'z') {
      a.position.set(a.sideCoord, 0, along);
      a.rotation.y = a.dir > 0 ? 0 : Math.PI;
    } else {
      a.position.set(along, 0, a.sideCoord);
      a.rotation.y = a.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
    }
  };

  for (let i = 0; i < 44; i++) {
    const g = new THREE.Group() as PedestrianAgent;
    const skin = skinMats[i % skinMats.length];
    const shirt = shirtMats[i % shirtMats.length];
    const pants = pantsMats[i % pantsMats.length];

    const head = new THREE.Mesh(headG, skin);
    head.position.y = 1.56;
    const torso = new THREE.Mesh(boxG, shirt);
    torso.position.y = 1.12;
    torso.scale.set(0.42, 0.58, 0.24);

    const armL = new THREE.Mesh(boxG, shirt);
    armL.position.set(-0.28, 1.1, 0);
    armL.scale.set(0.14, 0.52, 0.14);
    const armR = new THREE.Mesh(boxG, shirt);
    armR.position.set(0.28, 1.1, 0);
    armR.scale.set(0.14, 0.52, 0.14);

    const legL = new THREE.Mesh(boxG, pants);
    legL.position.set(-0.11, 0.44, 0);
    legL.scale.set(0.17, 0.84, 0.18);
    const legR = new THREE.Mesh(boxG, pants);
    legR.position.set(0.11, 0.44, 0);
    legR.scale.set(0.17, 0.84, 0.18);

    g.add(head, torso, armL, armR, legL, legR);
    g.armL = armL;
    g.armR = armR;
    g.legL = legL;
    g.legR = legR;
    g.stridePhase = Math.random() * Math.PI * 2;
    g.axis = 'z';
    g.sideCoord = 12.2;
    g.dir = 1;
    g.speed = 1.5;

    respawnNear(g, 4, 50);
    // Keep several pedestrians visibly walking right near the opening Amir Temur plaza
    if (i < 8) {
      g.axis = 'z';
      g.sideCoord = i % 2 === 0 ? 12.2 : -12.2;
      g.position.set(g.sideCoord, 0, 58 - i * 11);
      g.rotation.y = g.dir > 0 ? 0 : Math.PI;
    }

    group.add(g);
    agents.push(g);
  }

  const update = (dt: number, px: number, pz: number) => {
    for (const a of agents) {
      a.stridePhase += dt * a.speed * 5.2;
      const swing = Math.sin(a.stridePhase) * 0.45;
      a.armL.rotation.x = swing;
      a.armR.rotation.x = -swing;
      a.legL.rotation.x = -swing;
      a.legR.rotation.x = swing;

      const step = a.speed * dt * a.dir;
      if (a.axis === 'z') a.position.z += step;
      else a.position.x += step;

      if (Math.hypot(a.position.x - px, a.position.z - pz) > 175 || Math.abs(a.position.x) > CITY_LIMIT - 12 || Math.abs(a.position.z) > CITY_LIMIT - 12) {
        respawnNear(a, px, pz);
      }
    }
  };

  return {
    group,
    update,
    dispose: () => {
      boxG.dispose();
      headG.dispose();
    },
  };
}

/** Player third-person avatar shown when exiting the Malibu 2 to walk around Tashkent! */
export function buildPlayerAvatar() {
  const group = new THREE.Group();
  const boxG = new THREE.BoxGeometry(1, 1, 1);
  const headG = new THREE.SphereGeometry(0.17, 8, 7);

  const skin = new THREE.MeshStandardMaterial({ color: 0xdcb491, roughness: 0.75 });
  const jacket = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.58 });
  const tee = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.7 });
  const jeans = new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.85 });

  const head = new THREE.Mesh(headG, skin);
  head.position.y = 1.6;
  const torso = new THREE.Mesh(boxG, jacket);
  torso.position.y = 1.14;
  torso.scale.set(0.46, 0.62, 0.26);
  const front = new THREE.Mesh(boxG, tee);
  front.position.set(0, 1.14, -0.125);
  front.scale.set(0.18, 0.52, 0.03);

  const armL = new THREE.Mesh(boxG, jacket);
  armL.position.set(-0.31, 1.1, 0);
  armL.scale.set(0.15, 0.54, 0.15);
  const armR = new THREE.Mesh(boxG, jacket);
  armR.position.set(0.31, 1.1, 0);
  armR.scale.set(0.15, 0.54, 0.15);

  const legL = new THREE.Mesh(boxG, jeans);
  legL.position.set(-0.12, 0.44, 0);
  legL.scale.set(0.18, 0.86, 0.19);
  const legR = new THREE.Mesh(boxG, jeans);
  legR.position.set(0.12, 0.44, 0);
  legR.scale.set(0.18, 0.86, 0.19);

  group.add(head, torso, front, armL, armR, legL, legR);
  group.visible = false;

  let walkPhase = 0;
  const animateWalk = (moving: boolean, sprint: boolean, dt: number) => {
    if (moving) {
      walkPhase += dt * (sprint ? 12 : 7.5);
      const sw = Math.sin(walkPhase) * (sprint ? 0.65 : 0.42);
      armL.rotation.x = sw;
      armR.rotation.x = -sw;
      legL.rotation.x = -sw;
      legR.rotation.x = sw;
    } else {
      armL.rotation.x *= Math.exp(-8 * dt);
      armR.rotation.x *= Math.exp(-8 * dt);
      legL.rotation.x *= Math.exp(-8 * dt);
      legR.rotation.x *= Math.exp(-8 * dt);
    }
  };

  return {
    group,
    animateWalk,
    dispose: () => {
      boxG.dispose();
      headG.dispose();
    },
  };
}
