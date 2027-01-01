import * as THREE from 'three';
import type { PaintFinish } from './types';
import { createSoftRadialTexture, createUzbekPlateTexture } from './textures';

export interface MalibuExteriorHandle {
  group: THREE.Group;
  wheels: THREE.Group[];
  frontWheelPivots: THREE.Group[];
  length: number;
  wheelRadius: number;
  setPaint: (finish: PaintFinish) => void;
  setBrakeLight: (active: boolean) => void;
  setSignals: (left: boolean, right: boolean, lit: boolean) => void;
  dispose: () => void;
}

function createBowtieMesh(
  goldMat: THREE.Material,
  chromeMat: THREE.Material,
  scale = 1
): THREE.Group {
  const g = new THREE.Group();
  const s = new THREE.Shape();
  s.moveTo(-0.075 * scale, -0.017 * scale);
  s.lineTo(-0.020 * scale, -0.017 * scale);
  s.lineTo(-0.020 * scale, -0.032 * scale);
  s.lineTo(0.020 * scale, -0.032 * scale);
  s.lineTo(0.020 * scale, -0.017 * scale);
  s.lineTo(0.068 * scale, -0.017 * scale);
  s.lineTo(0.084 * scale, 0.017 * scale);
  s.lineTo(0.020 * scale, 0.017 * scale);
  s.lineTo(0.020 * scale, 0.032 * scale);
  s.lineTo(-0.020 * scale, 0.032 * scale);
  s.lineTo(-0.020 * scale, 0.017 * scale);
  s.lineTo(-0.084 * scale, 0.017 * scale);
  s.closePath();

  const frame = new THREE.Mesh(
    new THREE.ExtrudeGeometry(s, {
      depth: 0.012 * scale,
      bevelEnabled: false,
    }),
    chromeMat
  );
  g.add(frame);

  const core = new THREE.Mesh(
    new THREE.ExtrudeGeometry(s, {
      depth: 0.014 * scale,
      bevelEnabled: false,
    }),
    goldMat
  );
  core.scale.set(0.84, 0.78, 1);
  core.position.z = 0.004 * scale;
  g.add(core);
  return g;
}

/**
 * Chevrolet Malibu 2 (9th Gen 2019–2023 Facelift Premier / 2.0T Turbo)
 * Optimized fast MeshStandardMaterials with calibrated non-glare night finishes.
 */
export function buildMalibuExterior(
  initialPaint: PaintFinish,
  maxAnisotropy: number
): MalibuExteriorHandle {
  const group = new THREE.Group();
  const length = 4.94;
  const bodyWidth = 1.76;
  const wheelbaseHalf = 1.44;
  const wheelRadius = 0.355;

  // Calibrated satin-metallic automotive finish (NO blinding glare at night!)
  const paintMat = new THREE.MeshStandardMaterial({
    color: initialPaint.hex,
    metalness: initialPaint.metalness,
    roughness: initialPaint.roughness,
    envMapIntensity: initialPaint.envMapIntensity,
  });

  const glossBlackMat = new THREE.MeshStandardMaterial({
    color: 0x0e1116,
    metalness: 0.28,
    roughness: 0.38,
    envMapIntensity: 0.32,
  });

  const matteBlackMat = new THREE.MeshStandardMaterial({
    color: 0x101319,
    metalness: 0.08,
    roughness: 0.85,
    envMapIntensity: 0.12,
  });

  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xbac4d2,
    metalness: 0.78,
    roughness: 0.28,
    envMapIntensity: 0.55,
  });

  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xb88b2c,
    metalness: 0.68,
    roughness: 0.34,
    envMapIntensity: 0.45,
  });

  const tintedGlassMat = new THREE.MeshStandardMaterial({
    color: 0x0a1019,
    metalness: 0.45,
    roughness: 0.22,
    envMapIntensity: 0.35,
  });

  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x0e1015,
    roughness: 0.92,
    metalness: 0.02,
    envMapIntensity: 0.08,
  });

  const machinedAlloyMat = new THREE.MeshStandardMaterial({
    color: 0xb5bfcc,
    metalness: 0.72,
    roughness: 0.30,
    envMapIntensity: 0.48,
  });

  const innerWheelMat = new THREE.MeshStandardMaterial({
    color: 0x1d222b,
    metalness: 0.42,
    roughness: 0.55,
    envMapIntensity: 0.2,
  });

  const caliperMat = new THREE.MeshStandardMaterial({
    color: 0xa81b2a,
    metalness: 0.22,
    roughness: 0.48,
  });

  const rotorMat = new THREE.MeshStandardMaterial({
    color: 0x6c7582,
    metalness: 0.65,
    roughness: 0.45,
    envMapIntensity: 0.3,
  });

  // Balanced night lights (crisp & visible without washing out!)
  const tailLightMat = new THREE.MeshBasicMaterial({ color: 0xb81424 });
  const tailCoreMat = new THREE.MeshBasicMaterial({ color: 0xff2838 });
  const brakeCenterMat = new THREE.MeshBasicMaterial({ color: 0x5c0a14 });
  const headLightMat = new THREE.MeshBasicMaterial({ color: 0xe6f0fa });
  const drlMat = new THREE.MeshBasicMaterial({ color: 0x9bdbf5 });
  const signalLeftMat = new THREE.MeshBasicMaterial({ color: 0x3a2608 });
  const signalRightMat = new THREE.MeshBasicMaterial({ color: 0x3a2608 });

  // Uzbek Plate texture (01 A 777 AA)
  const plateTex = createUzbekPlateTexture('01 A 777 AA');
  plateTex.anisotropy = maxAnisotropy;
  const plateMat = new THREE.MeshBasicMaterial({ map: plateTex, color: 0xd0d6de });

  // Soft contact shadow directly under the sedan
  const shadowTex = createSoftRadialTexture('rgba(0,0,0,0.88)');
  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(bodyWidth * 1.62, length * 1.24),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.025;
  group.add(shadowPlane);

  // =========================================================================
  // 1. MALIBU 2 LOW-SLUNG FASTBACK SEDAN BODY (SLEEK & OPTIMIZED)
  // =========================================================================
  const bodyShape = new THREE.Shape();
  bodyShape.moveTo(2.38, 0.24);
  bodyShape.lineTo(2.46, 0.54); // aggressive low front chin
  bodyShape.quadraticCurveTo(2.40, 0.72, 2.20, 0.76); // sleek Malibu 2 nose brow
  bodyShape.quadraticCurveTo(1.74, 0.87, 1.00, 0.93); // long sculpted hood
  bodyShape.lineTo(0.82, 0.96);
  bodyShape.lineTo(-1.38, 1.01); // rising shoulder beltline
  bodyShape.quadraticCurveTo(-2.08, 1.03, -2.32, 0.95); // short muscular trunk deck
  bodyShape.quadraticCurveTo(-2.46, 0.82, -2.45, 0.42);
  bodyShape.lineTo(-2.34, 0.24);

  // Rear wheel arch cutout
  bodyShape.lineTo(-wheelbaseHalf - 0.415, 0.24);
  bodyShape.absarc(-wheelbaseHalf, 0.355, 0.42, Math.PI * 1.08, -Math.PI * 0.08, true);
  // Lower rocker skirt
  bodyShape.lineTo(wheelbaseHalf - 0.415, 0.21);
  // Front wheel arch cutout
  bodyShape.absarc(wheelbaseHalf, 0.355, 0.42, Math.PI * 1.08, -Math.PI * 0.08, true);
  bodyShape.closePath();

  const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
    depth: bodyWidth - 0.16,
    bevelEnabled: true,
    bevelSize: 0.075,
    bevelThickness: 0.095,
    bevelSegments: 2,
    curveSegments: 10,
  });
  bodyGeo.translate(0, 0, -(bodyWidth - 0.16) / 2);
  bodyGeo.rotateY(Math.PI / 2);
  group.add(new THREE.Mesh(bodyGeo, paintMat));

  // Inner dark wheel tubs & flat underbody
  for (const ax of [-wheelbaseHalf, wheelbaseHalf]) {
    const well = new THREE.Mesh(
      new THREE.CylinderGeometry(0.41, 0.41, bodyWidth - 0.08, 12),
      matteBlackMat
    );
    well.rotation.z = Math.PI / 2;
    well.position.set(0, 0.355, -ax);
    group.add(well);
  }
  const underbody = new THREE.Mesh(
    new THREE.BoxGeometry(bodyWidth - 0.1, 0.08, length - 0.26),
    matteBlackMat
  );
  underbody.position.set(0, 0.23, 0);
  group.add(underbody);

  // Malibu 2 quadruple sculpted hood creases
  for (const side of [-1, 1]) {
    const innerCrease = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.022, 1.32), paintMat);
    innerCrease.position.set(side * 0.38, 0.885, -1.62);
    innerCrease.rotation.x = 0.105;
    innerCrease.rotation.y = side * 0.05;
    group.add(innerCrease);

    const outerCrease = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.02, 1.12), paintMat);
    outerCrease.position.set(side * 0.64, 0.86, -1.56);
    outerCrease.rotation.x = 0.1;
    outerCrease.rotation.y = side * 0.08;
    group.add(outerCrease);
  }

  // =========================================================================
  // 2. FASTBACK GREENHOUSE, CHROME WINDOW SURROUND & SIDE DETAILS
  // =========================================================================
  const glassShape = new THREE.Shape();
  glassShape.moveTo(0.95, 0.93);
  glassShape.quadraticCurveTo(0.44, 1.27, 0.14, 1.35);
  glassShape.quadraticCurveTo(-0.44, 1.42, -0.96, 1.32);
  glassShape.quadraticCurveTo(-1.58, 1.16, -1.96, 0.98);
  glassShape.lineTo(-1.35, 0.95);
  glassShape.closePath();

  const glassGeo = new THREE.ExtrudeGeometry(glassShape, {
    depth: bodyWidth - 0.34,
    bevelEnabled: true,
    bevelSize: 0.035,
    bevelThickness: 0.055,
    bevelSegments: 2,
    curveSegments: 10,
  });
  glassGeo.translate(0, 0, -(bodyWidth - 0.34) / 2);
  glassGeo.rotateY(Math.PI / 2);
  group.add(new THREE.Mesh(glassGeo, tintedGlassMat));

  // Painted coupe roof arch
  const roofShape = new THREE.Shape();
  roofShape.moveTo(0.18, 1.33);
  roofShape.quadraticCurveTo(-0.44, 1.43, -1.00, 1.32);
  roofShape.lineTo(-1.08, 1.37);
  roofShape.quadraticCurveTo(-0.44, 1.48, 0.22, 1.38);
  roofShape.closePath();
  const roofGeo = new THREE.ExtrudeGeometry(roofShape, {
    depth: bodyWidth - 0.42,
    bevelEnabled: true,
    bevelSize: 0.02,
    bevelThickness: 0.045,
    bevelSegments: 2,
    curveSegments: 10,
  });
  roofGeo.translate(0, 0, -(bodyWidth - 0.42) / 2);
  roofGeo.rotateY(Math.PI / 2);
  group.add(new THREE.Mesh(roofGeo, paintMat));

  for (const side of [-1, 1]) {
    // A- & C-pillars
    const aPillar = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.62, 0.07), paintMat);
    aPillar.position.set(side * 0.74, 1.17, -0.58);
    aPillar.rotation.x = 0.74;
    aPillar.rotation.z = side * 0.26;
    group.add(aPillar);

    const cPillar = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.78, 0.15), paintMat);
    cPillar.position.set(side * 0.72, 1.15, 1.44);
    cPillar.rotation.x = -1.08;
    cPillar.rotation.z = side * 0.22;
    group.add(cPillar);

    // Chrome window trim (iconic Malibu Premier feature)
    const beltCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.79, 0.98, -0.78),
      new THREE.Vector3(side * 0.80, 0.99, 0.25),
      new THREE.Vector3(side * 0.79, 1.02, 1.40),
      new THREE.Vector3(side * 0.73, 1.04, 1.66),
    ]);
    group.add(new THREE.Mesh(new THREE.TubeGeometry(beltCurve, 14, 0.01, 6, false), chromeMat));

    const archCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.78, 1.01, -0.70),
      new THREE.Vector3(side * 0.69, 1.34, -0.05),
      new THREE.Vector3(side * 0.69, 1.33, 0.92),
      new THREE.Vector3(side * 0.73, 1.05, 1.62),
    ]);
    group.add(new THREE.Mesh(new THREE.TubeGeometry(archCurve, 16, 0.009, 6, false), chromeMat));

    // Gloss-black B-pillar
    const bPillar = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.34, 0.11), glossBlackMat);
    bPillar.position.set(side * 0.75, 1.17, 0.22);
    bPillar.rotation.z = side * 0.24;
    group.add(bPillar);

    // Door handles & side wing mirror with LED turn strip
    for (const hz of [-0.14, 0.84]) {
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.032, 0.17), chromeMat);
      handle.position.set(side * 0.90, 0.87, hz);
      group.add(handle);
    }

    const mirrorCap = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.09, 0.135), paintMat);
    mirrorCap.position.set(side * 0.93, 1.01, -0.68);
    mirrorCap.rotation.y = side * 0.18;
    group.add(mirrorCap);
    const mirrorStem = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.075, 0.085), glossBlackMat);
    mirrorStem.position.set(side * 0.85, 0.97, -0.68);
    group.add(mirrorStem);
    const mirrorLed = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.014, 0.018),
      side < 0 ? signalLeftMat : signalRightMat
    );
    mirrorLed.position.set(side * 0.94, 1.015, -0.745);
    group.add(mirrorLed);

    // Side boomerang character crease & lower chrome rocker bar
    const skirtChrome = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.018, 2.02), chromeMat);
    skirtChrome.position.set(side * 0.89, 0.28, 0.0);
    group.add(skirtChrome);
  }

  // Shark-fin roof antenna
  const sharkFin = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.08, 0.17), paintMat);
  sharkFin.position.set(0, 1.44, 0.95);
  sharkFin.rotation.x = -0.25;
  group.add(sharkFin);

  // Subtle integrated RS/Premier trunk lip spoiler
  const spoiler = new THREE.Mesh(new THREE.BoxGeometry(1.40, 0.038, 0.11), glossBlackMat);
  spoiler.position.set(0, 1.02, 2.28);
  spoiler.rotation.x = 0.24;
  group.add(spoiler);

  // =========================================================================
  // 3. MALIBU 2 (2019–2023 FACELIFT) WIDE CASCADING DUAL-PORT FRONT GRILLE
  // =========================================================================
  // Unified hourglass / cascading front grille outer chrome frame
  const gFrameShape = new THREE.Shape();
  gFrameShape.moveTo(-0.46, 0.72);
  gFrameShape.lineTo(0.46, 0.72);
  gFrameShape.lineTo(0.56, 0.56);
  gFrameShape.lineTo(0.60, 0.34);
  gFrameShape.lineTo(-0.60, 0.34);
  gFrameShape.lineTo(-0.56, 0.56);
  gFrameShape.closePath();

  const grilleOuter = new THREE.Mesh(
    new THREE.ExtrudeGeometry(gFrameShape, { depth: 0.045, bevelEnabled: false }),
    chromeMat
  );
  grilleOuter.position.set(0, 0, -2.50);
  group.add(grilleOuter);

  const grilleInner = new THREE.Mesh(
    new THREE.ExtrudeGeometry(gFrameShape, { depth: 0.05, bevelEnabled: false }),
    glossBlackMat
  );
  grilleInner.scale.set(0.94, 0.92, 1);
  grilleInner.position.set(0, 0.042, -2.504);
  group.add(grilleInner);

  // Iconic Malibu 2 sweeping horizontal chrome winged crossbar splitting the grille
  const crossBar = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.052, 0.065), chromeMat);
  crossBar.position.set(0, 0.60, -2.495);
  group.add(crossBar);

  // Lower horizontal slats inside the big cascading lower opening
  for (let i = 0; i < 3; i++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.98 + i * 0.04, 0.012, 0.058), chromeMat);
    slat.position.set(0, 0.50 - i * 0.055, -2.506);
    group.add(slat);
  }

  // Front Chevrolet Bowtie Emblem centered on crossbar
  const frontBowtie = createBowtieMesh(goldMat, chromeMat, 1.12);
  frontBowtie.position.set(0, 0.60, -2.535);
  frontBowtie.rotation.y = Math.PI;
  group.add(frontBowtie);

  // Front Uzbek plate
  const frontPlate = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.1, 0.02), plateMat);
  frontPlate.position.set(0, 0.45, -2.535);
  frontPlate.rotation.y = Math.PI;
  group.add(frontPlate);

  // Aggressive Razor-Sharp Facelift LED Headlights + L-shaped DRLs
  for (const side of [-1, 1]) {
    const hlHousing = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.095, 0.11), glossBlackMat);
    hlHousing.position.set(side * 0.65, 0.70, -2.42);
    hlHousing.rotation.y = side * 0.30;
    hlHousing.rotation.z = side * 0.11;
    group.add(hlHousing);

    const hlLens = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.054, 0.04), headLightMat);
    hlLens.position.set(side * 0.65, 0.705, -2.475);
    hlLens.rotation.y = side * 0.30;
    hlLens.rotation.z = side * 0.11;
    group.add(hlLens);

    // Malibu 2 swept DRL blade along lower headlight edge
    const drlBlade = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.018, 0.03), drlMat);
    drlBlade.position.set(side * 0.64, 0.66, -2.482);
    drlBlade.rotation.y = side * 0.30;
    drlBlade.rotation.z = side * 0.12;
    group.add(drlBlade);

    // Lower bumper vertical air curtain + LED strip
    const intake = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.21, 0.04), glossBlackMat);
    intake.position.set(side * 0.73, 0.40, -2.42);
    intake.rotation.y = side * 0.36;
    group.add(intake);
    const lowDrl = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.15, 0.045), drlMat);
    lowDrl.position.set(side * 0.76, 0.40, -2.43);
    lowDrl.rotation.y = side * 0.36;
    group.add(lowDrl);
  }

  // Front lower sport splitter lip
  const frontLip = new THREE.Mesh(new THREE.BoxGeometry(1.70, 0.042, 0.16), matteBlackMat);
  frontLip.position.set(0, 0.22, -2.40);
  group.add(frontLip);

  // =========================================================================
  // 4. MALIBU 2 (2019–2023) ICONIC REAR FASCIA — TWIN Y-SHAPED LED TAILLIGHTS!
  // =========================================================================
  // Rear dark license plate recess
  const rearPocket = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.18, 0.03), matteBlackMat);
  rearPocket.position.set(0, 0.70, 2.47);
  group.add(rearPocket);

  const rearPlate = new THREE.Mesh(new THREE.BoxGeometry(0.49, 0.108, 0.02), plateMat);
  rearPlate.position.set(0, 0.70, 2.49);
  group.add(rearPlate);

  // Centered Rear Chevrolet Bowtie
  const rearBowtie = createBowtieMesh(goldMat, chromeMat, 1.02);
  rearBowtie.position.set(0, 0.87, 2.49);
  group.add(rearBowtie);

  // Subtle chrome badge bars ("MALIBU" left, "TURBO" right)
  const badgeL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.016, 0.012), chromeMat);
  badgeL.position.set(-0.56, 0.71, 2.475);
  group.add(badgeL);
  const badgeR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.016, 0.012), chromeMat);
  badgeR.position.set(0.58, 0.71, 2.475);
  group.add(badgeR);

  // High-mount third brake LED strip
  const thirdBrake = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.026, 0.024), brakeCenterMat);
  thirdBrake.position.set(0, 1.07, 1.95);
  group.add(thirdBrake);

  // Signature Malibu 2 Facelift Dual Y-Shaped Interlocking LED Taillights
  for (const side of [-1, 1]) {
    const yaw = -side * 0.14;
    // Smoked black full-wing housing
    const housing = new THREE.Mesh(new THREE.BoxGeometry(0.59, 0.145, 0.085), glossBlackMat);
    housing.position.set(side * 0.56, 0.855, 2.445);
    housing.rotation.y = yaw;
    group.add(housing);

    // Outer Y-blade LED signature
    const outerTop = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.024, 0.036), tailCoreMat);
    outerTop.position.set(side * 0.68, 0.895, 2.482);
    outerTop.rotation.y = yaw - side * 0.06;
    group.add(outerTop);
    const outerBot = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.024, 0.036), tailCoreMat);
    outerBot.position.set(side * 0.68, 0.818, 2.482);
    outerBot.rotation.y = yaw - side * 0.06;
    group.add(outerBot);
    const outerEdge = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.10, 0.038), tailCoreMat);
    outerEdge.position.set(side * 0.79, 0.855, 2.46);
    outerEdge.rotation.y = yaw - side * 0.14;
    group.add(outerEdge);

    // Inner wing LED slash stretching onto trunk lid
    const innerTop = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.024, 0.036), tailLightMat);
    innerTop.position.set(side * 0.42, 0.892, 2.496);
    innerTop.rotation.y = yaw;
    group.add(innerTop);
    const innerBot = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.024, 0.036), tailLightMat);
    innerBot.position.set(side * 0.41, 0.818, 2.496);
    innerBot.rotation.y = yaw;
    group.add(innerBot);
    const innerVert = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.095, 0.038), tailCoreMat);
    innerVert.position.set(side * 0.54, 0.855, 2.492);
    innerVert.rotation.y = yaw;
    group.add(innerVert);

    // Crisp turn signal sliver tucked along bottom edge
    const sigBar = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.016, 0.032),
      side < 0 ? signalLeftMat : signalRightMat
    );
    sigBar.position.set(side * 0.62, 0.792, 2.482);
    sigBar.rotation.y = yaw;
    group.add(sigBar);

    // Lower bumper reflector
    const refl = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.02, 0.02), tailLightMat);
    refl.position.set(side * 0.65, 0.40, 2.47);
    refl.rotation.y = yaw;
    group.add(refl);
  }

  // Sculpted Rear Diffuser + Dual Trapezoidal Chrome Exhaust Tips (2.0T Premier!)
  const diffuser = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.13, 0.14), matteBlackMat);
  diffuser.position.set(0, 0.30, 2.42);
  group.add(diffuser);
  for (const side of [-1, 1]) {
    const exBezel = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, 0.08), chromeMat);
    exBezel.position.set(side * 0.56, 0.30, 2.475);
    group.add(exBezel);
    const exPipe = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.054, 0.086), glossBlackMat);
    exPipe.position.set(side * 0.56, 0.30, 2.48);
    group.add(exPipe);
  }

  // =========================================================================
  // 5. 19" MALIBU 2 PREMIER BI-TONE MULTI-SPOKE ALLOY WHEELS (OPTIMIZED)
  // =========================================================================
  const tireGeo = new THREE.CylinderGeometry(wheelRadius, wheelRadius, 0.255, 20);
  tireGeo.rotateZ(Math.PI / 2);
  const rimBarrelGeo = new THREE.CylinderGeometry(wheelRadius * 0.72, wheelRadius * 0.72, 0.262, 18);
  rimBarrelGeo.rotateZ(Math.PI / 2);
  const rotorGeo = new THREE.CylinderGeometry(wheelRadius * 0.54, wheelRadius * 0.54, 0.036, 14);
  rotorGeo.rotateZ(Math.PI / 2);
  const hubCapGeo = new THREE.CylinderGeometry(0.054, 0.054, 0.278, 12);
  hubCapGeo.rotateZ(Math.PI / 2);
  const spokeGeo = new THREE.BoxGeometry(0.022, wheelRadius * 0.62, 0.025);

  const wheels: THREE.Group[] = [];
  const frontWheelPivots: THREE.Group[] = [];

  for (const side of [-1, 1]) {
    for (const zSign of [-1, 1]) {
      const isFront = zSign < 0;
      const pivot = new THREE.Group();
      pivot.position.set(side * (bodyWidth / 2 - 0.02), wheelRadius, zSign * wheelbaseHalf);
      group.add(pivot);
      if (isFront) frontWheelPivots.push(pivot);

      const caliper = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.125, 0.085), caliperMat);
      caliper.position.set(-side * 0.02, 0.08, isFront ? 0.11 : -0.11);
      pivot.add(caliper);

      const wheel = new THREE.Group();
      pivot.add(wheel);
      wheels.push(wheel);

      wheel.add(new THREE.Mesh(tireGeo, tireMat));
      wheel.add(new THREE.Mesh(rimBarrelGeo, innerWheelMat));
      wheel.add(new THREE.Mesh(rotorGeo, rotorMat));
      wheel.add(new THREE.Mesh(hubCapGeo, machinedAlloyMat));

      const lipRing = new THREE.Mesh(
        new THREE.TorusGeometry(wheelRadius * 0.70, 0.014, 6, 20),
        machinedAlloyMat
      );
      lipRing.rotation.y = Math.PI / 2;
      lipRing.position.x = side * 0.132;
      wheel.add(lipRing);

      for (let s = 0; s < 5; s++) {
        const baseA = (s * Math.PI * 2) / 5;
        for (const spread of [-0.14, 0.14]) {
          const spoke = new THREE.Mesh(spokeGeo, machinedAlloyMat);
          const a = baseA + spread;
          const rMid = wheelRadius * 0.40;
          spoke.position.set(side * 0.128, Math.cos(a) * rMid, Math.sin(a) * rMid);
          spoke.rotation.x = a;
          wheel.add(spoke);
        }
      }
    }
  }

  const setPaint = (finish: PaintFinish) => {
    paintMat.color.setHex(finish.hex);
    paintMat.metalness = finish.metalness;
    paintMat.roughness = finish.roughness;
    paintMat.envMapIntensity = finish.envMapIntensity;
    paintMat.needsUpdate = true;
  };

  const setBrakeLight = (active: boolean) => {
    tailLightMat.color.setHex(active ? 0xff2836 : 0xa61220);
    tailCoreMat.color.setHex(active ? 0xff4552 : 0xd91d2e);
    brakeCenterMat.color.setHex(active ? 0xff2938 : 0x520912);
  };

  const setSignals = (left: boolean, right: boolean, lit: boolean) => {
    signalLeftMat.color.setHex(left && lit ? 0xffaa00 : 0x3a2608);
    signalRightMat.color.setHex(right && lit ? 0xffaa00 : 0x3a2608);
  };

  const dispose = () => {
    plateTex.dispose();
    shadowTex.dispose();
    group.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else obj.material.dispose();
      }
    });
  };

  return {
    group,
    wheels,
    frontWheelPivots,
    length,
    wheelRadius,
    setPaint,
    setBrakeLight,
    setSignals,
    dispose,
  };
}
