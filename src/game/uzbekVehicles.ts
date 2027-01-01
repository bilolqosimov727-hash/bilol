import * as THREE from 'three';

export type UzbekCarKind = 'cobalt' | 'gentra' | 'spark' | 'damas' | 'tracker' | 'taxi' | 'ypx';

export interface UzbekCar extends THREE.Group {
  axis: 'x' | 'z';
  roadCoord: number;
  dir: 1 | -1;
  len: number;
  kind: UzbekCarKind;
  baseV: number;
  v: number;
  wr: number;
  passed: boolean;
  wheels: THREE.Group[];
  lightBarRed?: THREE.MeshBasicMaterial;
  lightBarBlue?: THREE.MeshBasicMaterial;
}

function extrudeProfile(pts: [number, number][], w: number, arch?: number): THREE.BufferGeometry {
  const s = new THREE.Shape();
  s.moveTo(pts[0][0], pts[0][1]);
  pts.slice(1).forEach((p) => s.lineTo(p[0], p[1]));
  if (arch) {
    for (const ax of [-arch, arch]) {
      s.lineTo(ax - 0.48, 0.34);
      s.absarc(ax, 0.34, 0.48, Math.PI, 0, true);
    }
  }
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: w,
    bevelEnabled: true,
    bevelSize: 0.06,
    bevelThickness: 0.08,
    bevelSegments: 1,
    curveSegments: 4,
  });
  geo.translate(0, 0, -w / 2);
  geo.rotateY(Math.PI / 2);
  return geo;
}

/** Shared geometry & material cache so 56 Uzbek cars use minimal memory and zero stalls */
export function createUzbekVehicleFactory(
  shadTex: THREE.Texture,
  headGlowTex: THREE.Texture
) {
  const boxG = new THREE.BoxGeometry(1, 1, 1);
  const planeG = new THREE.PlaneGeometry(1, 1);

  const std = (color: number, roughness = 0.48, metalness = 0.22) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness, envMapIntensity: 0.24 });
  const glow = (color: number) => new THREE.MeshBasicMaterial({ color });

  const glassM = std(0x0c131f, 0.25, 0.42);
  const tireM = std(0x0c0d11, 0.94, 0.02);
  const rimM = std(0xadb6c4, 0.38, 0.6);
  const grilleM = std(0x101319, 0.68, 0.2);
  const plateM = glow(0xe2e8f0);
  const headM = glow(0xf1f5f9);
  const tailM = glow(0xdc2626);
  const taxiLampM = glow(0xfde047);
  const ypxBlueStripM = glow(0x2563eb);
  const ypxRedStripM = glow(0xef4444);

  const shadMat = new THREE.MeshBasicMaterial({ map: shadTex, transparent: true, depthWrite: false });
  const hgMat = new THREE.MeshBasicMaterial({ map: headGlowTex, transparent: true, depthWrite: false });

  // Authentic Uzbek street paint palette (classic white dominates Tashkent!)
  const whiteM = std(0xe2e6ec, 0.42, 0.14);
  const silverM = std(0x9ca6b5, 0.4, 0.38);
  const darkGreyM = std(0x454d5b, 0.42, 0.32);
  const blackM = std(0x181c24, 0.36, 0.34);
  const redM = std(0x8a1c28, 0.42, 0.28);
  const blueM = std(0x1d437a, 0.42, 0.28);
  const taxiYellowM = std(0xeab308, 0.44, 0.18);
  const sparkTealM = std(0x0d9488, 0.42, 0.22);

  const specs = {
    cobalt: {
      len: 4.5,
      w: 1.72,
      a: 1.38,
      wr: 0.36,
      body: [[2.12, 0.34], [2.22, 0.78], [1.9, 0.96], [0.85, 1.08], [-1.75, 1.14], [-2.22, 1.02], [-2.2, 0.34]] as [number, number][],
      glass: [[0.92, 1.04], [0.22, 1.54], [-0.95, 1.55], [-1.68, 1.1]] as [number, number][],
      roof: [[0.24, 1.53], [-0.95, 1.54], [-1.0, 1.62], [0.12, 1.61]] as [number, number][],
    },
    gentra: {
      len: 4.55,
      w: 1.7,
      a: 1.4,
      wr: 0.35,
      body: [[2.16, 0.32], [2.26, 0.68], [1.92, 0.88], [0.92, 0.98], [-1.68, 1.0], [-2.25, 0.9], [-2.22, 0.32]] as [number, number][],
      glass: [[0.96, 0.95], [0.26, 1.44], [-0.88, 1.46], [-1.62, 0.99]] as [number, number][],
      roof: [[0.28, 1.43], [-0.88, 1.45], [-0.92, 1.52], [0.16, 1.51]] as [number, number][],
    },
    spark: {
      len: 3.65,
      w: 1.58,
      a: 1.12,
      wr: 0.33,
      body: [[1.68, 0.32], [1.78, 0.76], [1.46, 0.98], [0.72, 1.06], [-1.62, 1.1], [-1.72, 0.32]] as [number, number][],
      glass: [[0.82, 1.02], [0.12, 1.56], [-1.22, 1.56], [-1.58, 1.08]] as [number, number][],
      roof: [[0.14, 1.54], [-1.24, 1.54], [-1.28, 1.63], [0.02, 1.62]] as [number, number][],
    },
    damas: {
      // Iconic narrow, boxy white Uzbek Chevrolet Damas microvan!
      len: 3.55,
      w: 1.44,
      a: 1.04,
      wr: 0.32,
      body: [[1.68, 0.34], [1.76, 1.08], [1.48, 1.24], [-1.72, 1.24], [-1.72, 0.34]] as [number, number][],
      glass: [[1.52, 1.2], [1.14, 1.84], [-1.6, 1.84], [-1.64, 1.22]] as [number, number][],
      roof: [[1.16, 1.82], [-1.62, 1.82], [-1.58, 1.98], [1.06, 1.96]] as [number, number][],
    },
    tracker: {
      len: 4.35,
      w: 1.78,
      a: 1.36,
      wr: 0.41,
      body: [[2.06, 0.4], [2.16, 0.88], [1.76, 1.12], [0.82, 1.18], [-1.96, 1.2], [-2.05, 0.4]] as [number, number][],
      glass: [[0.88, 1.14], [0.22, 1.72], [-1.52, 1.72], [-1.92, 1.18]] as [number, number][],
      roof: [[0.24, 1.7], [-1.54, 1.7], [-1.58, 1.82], [0.12, 1.81]] as [number, number][],
    },
  };

  const geoCache = Object.fromEntries(
    Object.entries(specs).map(([k, t]) => [
      k,
      {
        ...t,
        bg: extrudeProfile(t.body, t.w, t.a),
        gg: extrudeProfile(t.glass, t.w - 0.22),
        rg: extrudeProfile(t.roof, t.w - 0.2),
        tireG: new THREE.CylinderGeometry(t.wr, t.wr, 0.28, 12).rotateZ(Math.PI / 2),
        rimG: new THREE.CylinderGeometry(t.wr * 0.62, t.wr * 0.62, 0.3, 10).rotateZ(Math.PI / 2),
      },
    ])
  ) as unknown as Record<
    keyof typeof specs,
    (typeof specs)['cobalt'] & {
      bg: THREE.BufferGeometry;
      gg: THREE.BufferGeometry;
      rg: THREE.BufferGeometry;
      tireG: THREE.BufferGeometry;
      rimG: THREE.BufferGeometry;
    }
  >;

  const pickPaint = (kind: UzbekCarKind) => {
    if (kind === 'damas') return Math.random() < 0.88 ? whiteM : silverM;
    if (kind === 'taxi') return Math.random() < 0.72 ? taxiYellowM : whiteM;
    if (kind === 'ypx') return whiteM;
    if (kind === 'spark') {
      const p = [whiteM, sparkTealM, redM, blueM, silverM];
      return p[Math.floor(Math.random() * p.length)];
    }
    if (kind === 'gentra') {
      const p = [whiteM, whiteM, blackM, darkGreyM, silverM];
      return p[Math.floor(Math.random() * p.length)];
    }
    if (kind === 'tracker') {
      const p = [whiteM, blackM, darkGreyM, blueM, redM];
      return p[Math.floor(Math.random() * p.length)];
    }
    // Cobalt — predominantly crisp Tashkent white!
    const p = [whiteM, whiteM, whiteM, silverM, darkGreyM, blackM];
    return p[Math.floor(Math.random() * p.length)];
  };

  const build = (kind: UzbekCarKind): UzbekCar => {
    const baseKey: keyof typeof specs =
      kind === 'taxi' ? (Math.random() < 0.5 ? 'cobalt' : 'gentra') : kind === 'ypx' ? 'cobalt' : kind;
    const t = geoCache[baseKey];
    const paint = pickPaint(kind);

    const g = new THREE.Group() as UzbekCar;
    g.len = t.len;
    g.kind = kind;
    g.wheels = [];
    g.wr = t.wr;
    g.axis = 'z';
    g.roadCoord = 0;
    g.dir = -1;
    g.baseV = kind === 'damas' ? 42 : kind === 'ypx' ? 74 : 64;
    g.v = g.baseV;
    g.passed = false;

    const add = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number, sx = 1, sy = 1, sz = 1) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      m.scale.set(sx, sy, sz);
      g.add(m);
      return m;
    };

    add(t.bg, paint, 0, 0, 0);
    add(t.gg, glassM, 0, 0, 0);
    add(t.rg, paint, 0, 0, 0);

    // Distinct grille, bumpers & plates
    add(boxG, grilleM, 0, kind === 'damas' ? 0.56 : 0.62, -t.len / 2 - 0.01, t.w * 0.62, 0.24, 0.07);
    add(boxG, plateM, 0, 0.43, -t.len / 2 - 0.032, 0.48, 0.11, 0.02);
    add(boxG, plateM, 0, 0.56, t.len / 2 + 0.028, 0.48, 0.11, 0.02);

    // Side headlights, taillights & wheels
    for (const sx of [-1, 1]) {
      for (const sz of [-t.a, t.a]) {
        const w = new THREE.Group();
        w.position.set(sx * (t.w / 2 + 0.04), t.wr, sz);
        g.add(w);
        g.wheels.push(w);
        const ti = new THREE.Mesh(t.tireG, tireM);
        const ri = new THREE.Mesh(t.rimG, rimM);
        w.add(ti, ri);
      }
      add(boxG, headM, sx * t.w * 0.34, kind === 'damas' ? 0.72 : 0.74, -t.len / 2 - 0.02, 0.4, 0.13, 0.07);
      add(boxG, tailM, sx * t.w * 0.35, kind === 'damas' ? 0.8 : 0.84, t.len / 2 + 0.032, 0.36, 0.16, 0.07);
    }

    // Tracker SUV roof rails
    if (baseKey === 'tracker') {
      for (const sx of [-0.58, 0.58]) {
        add(boxG, rimM, sx, 1.84, -0.65, 0.05, 0.06, 1.6);
      }
    }

    // Taxi glowing rooftop checker sign
    if (kind === 'taxi') {
      add(boxG, taxiLampM, 0, 1.68, -0.15, 0.58, 0.16, 0.24);
    }

    // YPX Police Patrol stripes & flashing Red/Blue lightbar!
    if (kind === 'ypx') {
      for (const sx of [-1, 1]) {
        add(boxG, ypxBlueStripM, sx * (t.w / 2 + 0.065), 0.72, 0, 0.02, 0.14, t.len * 0.68);
        add(boxG, ypxRedStripM, sx * (t.w / 2 + 0.065), 0.86, 0, 0.02, 0.08, t.len * 0.68);
      }
      add(boxG, ypxBlueStripM, 0, 0.9, -t.len * 0.36, t.w * 0.72, 0.04, 0.34);

      const redMat = glow(0xef4444);
      const blueMat = glow(0x3b82f6);
      add(boxG, redMat, -0.32, 1.69, -0.2, 0.5, 0.14, 0.24);
      add(boxG, blueMat, 0.32, 1.69, -0.2, 0.5, 0.14, 0.24);
      g.lightBarRed = redMat;
      g.lightBarBlue = blueMat;
    }

    const sh = add(planeG, shadMat, 0, 0.04, 0, t.w * 1.85, t.len * 1.35, 1);
    sh.rotation.x = -Math.PI / 2;

    const hg = add(planeG, hgMat, 0, 0.046, -t.len / 2 - 3.6, 2.8, 6.2, 1);
    hg.rotation.x = -Math.PI / 2;

    return g;
  };

  return {
    build,
    headlightMat: hgMat,
    dispose: () => {
      boxG.dispose();
      planeG.dispose();
      Object.values(geoCache).forEach((t) => {
        t.bg.dispose();
        t.gg.dispose();
        t.rg.dispose();
        t.tireG.dispose();
        t.rimG.dispose();
      });
    },
  };
}
