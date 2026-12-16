// 3D models for the portfolio, built with three.js.
// Source file: bundled into js/scenes.js (see README).
//
// Each 3D model lives in an element like:
//   <div class="scene" data-scene="hero" role="img" aria-label="..."> <img fallback> </div>
// If WebGL is not available, the fallback drawing stays visible.
//
// To keep things smooth, a scene only animates while it is on screen
// and while the browser tab is visible.

import * as THREE from "three";

const COLORS = {
  navy: 0x14213d,
  navy2: 0x1f3263,
  teal: 0x0f9d8f,
  orange: 0xf28c28,
  red: 0xb7322c,
  tennis: 0xd4e157,
  white: 0xffffff,
  wood: 0xd9b382,
};

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---------- shared helpers ----------

function mat(color, opts = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.45, metalness: 0.1, ...opts });
}

function addLights(scene) {
  scene.add(new THREE.HemisphereLight(0xffffff, 0xb8c6e6, 1.6));
  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(3, 5, 4);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x7fe3d6, 1.2);
  rim.position.set(-4, 2, -3);
  scene.add(rim);
}

// soft round shadow under a model
function shadowDisc(radius, y) {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d");
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, "rgba(20,33,61,0.35)");
  grad.addColorStop(1, "rgba(20,33,61,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(radius * 2, radius * 2),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false })
  );
  m.rotation.x = -Math.PI / 2;
  m.position.y = y;
  return m;
}

function cricketBall(r = 0.32) {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.SphereGeometry(r, 40, 28), mat(COLORS.red, { roughness: 0.35 })));
  // the stitched seam
  const seam = new THREE.Mesh(new THREE.TorusGeometry(r * 1.005, r * 0.06, 8, 64), mat(0xf4efe6, { roughness: 0.8 }));
  seam.rotation.y = Math.PI / 2;
  g.add(seam);
  return g;
}

function tennisBall(r = 0.26) {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.SphereGeometry(r, 36, 24), mat(COLORS.tennis, { roughness: 0.9 })));
  // curved white line made from a tube following a "baseball" curve
  const pts = [];
  for (let i = 0; i <= 120; i++) {
    const t = (i / 120) * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(t), Math.sin(2 * t) * 0.45, Math.sin(t)).normalize().multiplyScalar(r * 1.01));
  }
  const line = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 120, r * 0.05, 6, true),
    mat(0xffffff, { roughness: 0.9 })
  );
  g.add(line);
  return g;
}

// a texture that looks like code on a screen
function codeScreenTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 320;
  const g = c.getContext("2d");
  g.fillStyle = "#1f3263";
  g.fillRect(0, 0, 512, 320);
  const colors = ["#0f9d8f", "#9fb3d9", "#f28c28", "#9fb3d9", "#5fd6c8"];
  let y = 34;
  const rows = [
    [0, 90, 150], [30, 180, 70], [30, 60, 120, 60], [60, 140], [60, 100, 90], [30, 70],
    [0, 50], [0, 120, 110], [30, 160],
  ];
  rows.forEach((row, ri) => {
    let x = 30 + row[0];
    row.slice(1).forEach((w, wi) => {
      g.fillStyle = colors[(ri + wi) % colors.length];
      g.beginPath();
      g.roundRect(x, y, w, 14, 7);
      g.fill();
      x += w + 14;
    });
    y += 30;
  });
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ---------- the scenes ----------

// Home: a laptop showing code, with a cricket ball, tennis ball and chip in orbit.
function buildHero(scene, camera) {
  camera.position.set(0, 1.1, 6.0);
  camera.lookAt(0, 0.15, 0);

  const root = new THREE.Group();
  scene.add(root);

  const laptop = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.12, 1.6), mat(COLORS.navy, { metalness: 0.4, roughness: 0.35 }));
  laptop.add(base);
  const pad = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.01, 0.4), mat(COLORS.navy2));
  pad.position.set(0, 0.065, 0.45);
  laptop.add(pad);
  const keys = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.01, 0.6), mat(0x2a3d6e));
  keys.position.set(0, 0.065, -0.2);
  laptop.add(keys);

  const lid = new THREE.Group();
  lid.position.set(0, 0.06, -0.8);
  const lidBack = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.55, 0.08), mat(COLORS.navy, { metalness: 0.4, roughness: 0.35 }));
  lidBack.position.y = 0.775;
  lid.add(lidBack);
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(2.2, 1.37),
    new THREE.MeshBasicMaterial({ map: codeScreenTexture() })
  );
  screen.position.set(0, 0.775, 0.041);
  lid.add(screen);
  lid.rotation.x = -0.22;
  laptop.add(lid);
  laptop.position.y = -0.35;
  root.add(laptop);

  root.add(shadowDisc(2.2, -0.5));

  // orbiting things
  const orbit = new THREE.Group();
  root.add(orbit);
  const ball = cricketBall(0.28);
  const tball = tennisBall(0.24);
  const chip = new THREE.Group();
  chip.add(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.08, 0.42), mat(COLORS.teal)));
  for (let i = 0; i < 4; i++) {
    for (const s of [-1, 1]) {
      const pin = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.03, 0.1), mat(0xcfd8e6, { metalness: 0.8 }));
      pin.position.set(-0.15 + i * 0.1, -0.01, s * 0.26);
      chip.add(pin);
      const pin2 = pin.clone();
      pin2.rotation.y = Math.PI / 2;
      pin2.position.set(s * 0.26, -0.01, -0.15 + i * 0.1);
      chip.add(pin2);
    }
  }
  const dot = new THREE.Mesh(new THREE.CircleGeometry(0.06, 20), new THREE.MeshBasicMaterial({ color: COLORS.orange }));
  dot.rotation.x = -Math.PI / 2;
  dot.position.y = 0.041;
  chip.add(dot);
  const items = [ball, tball, chip];
  items.forEach((m) => orbit.add(m));

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(2.05, 0.008, 6, 120),
    new THREE.MeshBasicMaterial({ color: COLORS.teal, transparent: true, opacity: 0.35 })
  );
  ring.rotation.x = Math.PI / 2 - 0.25;
  root.add(ring);

  return (t, pointer) => {
    const a = t * 0.45;
    items.forEach((m, i) => {
      const ang = a + (i * Math.PI * 2) / 3;
      m.position.set(Math.cos(ang) * 2.05, 0.35 + Math.sin(ang) * 0.5, Math.sin(ang) * 2.05 * 0.55);
      m.rotation.x = t * (0.8 + i * 0.3);
      m.rotation.y = t * (0.6 + i * 0.2);
    });
    laptop.position.y = -0.35 + Math.sin(t * 1.2) * 0.06;
    root.rotation.y += ((pointer.x * 0.5 - 0.25 + Math.sin(t * 0.3) * 0.15) - root.rotation.y) * 0.05;
    root.rotation.x += ((pointer.y * 0.18) - root.rotation.x) * 0.05;
  };
}

// My Interests: a cricket bat and ball, with a tennis ball bouncing behind.
function buildSports(scene, camera) {
  camera.position.set(0, 0.6, 6.2);
  camera.lookAt(0, 0.25, 0);

  const root = new THREE.Group();
  scene.add(root);

  const bat = new THREE.Group();
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.5, 2.0, 0.14), mat(COLORS.wood, { roughness: 0.7 }));
  bat.add(blade);
  const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.5, 3), mat(COLORS.wood, { roughness: 0.7 }));
  spine.rotation.y = Math.PI / 2;
  spine.position.set(0, -0.05, -0.06);
  spine.scale.set(1, 1, 0.6);
  bat.add(spine);
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.9, 20), mat(COLORS.navy, { roughness: 0.9 }));
  handle.position.y = 1.4;
  bat.add(handle);
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.12, 20), mat(COLORS.teal));
  grip.position.y = 1.85;
  bat.add(grip);
  const sticker = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.5), new THREE.MeshBasicMaterial({ color: COLORS.orange }));
  sticker.position.set(0, 0.45, 0.071);
  bat.add(sticker);
  bat.position.set(-0.7, -0.35, 0);
  bat.rotation.z = 0.35;
  root.add(bat);

  const ball = cricketBall(0.3);
  root.add(ball);
  const tball = tennisBall(0.25);
  root.add(tball);

  root.add(shadowDisc(1.8, -1.35));

  return (t, pointer) => {
    // gentle swing of the bat
    bat.rotation.z = 0.35 + Math.sin(t * 1.4) * 0.12;
    bat.rotation.y = Math.sin(t * 0.7) * 0.4;
    ball.position.set(0.9, 0.2 + Math.sin(t * 1.4 + 1) * 0.25, 0.4);
    ball.rotation.x = t * 2;
    ball.rotation.z = t * 0.6;
    // tennis ball bounce (abs of sine looks like a bounce)
    tball.position.set(1.7, -1.1 + Math.abs(Math.sin(t * 2.2)) * 1.3, -0.9);
    tball.rotation.y = t * 1.5;
    root.rotation.y += ((pointer.x * 0.6) - root.rotation.y) * 0.05;
    root.rotation.x += ((pointer.y * 0.15) - root.rotation.x) * 0.05;
  };
}

// My AI Learning: Nova as a friendly robot head that looks at your cursor and blinks.
function buildNova(scene, camera) {
  camera.position.set(0, 0.35, 5.9);
  camera.lookAt(0, 0.2, 0);

  const root = new THREE.Group();
  scene.add(root);

  const head = new THREE.Group();
  root.add(head);

  const shell = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), mat(0xf2f5fb, { roughness: 0.3 }));
  shell.scale.set(1.25, 1.0, 1.0);
  head.add(shell);

  const visor = new THREE.Mesh(
    new THREE.SphereGeometry(1, 48, 24, Math.PI * 0.08, Math.PI * 0.84, Math.PI * 0.3, Math.PI * 0.38),
    mat(COLORS.navy, { roughness: 0.15, metalness: 0.5 })
  );
  visor.scale.set(1.27, 1.02, 1.02);
  head.add(visor);

  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x5fe3d4 });
  const eyes = [-0.38, 0.38].map((x) => {
    const e = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.12, 6, 16), eyeMat);
    e.position.set(x, 0.08, 1.05);
    head.add(e);
    return e;
  });

  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.03, 8, 24, Math.PI), eyeMat);
  smile.rotation.z = Math.PI;
  smile.position.set(0, -0.22, 1.03);
  head.add(smile);

  // ears
  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.16, 28), mat(COLORS.teal));
    ear.rotation.z = Math.PI / 2;
    ear.position.set(s * 1.27, 0, 0);
    head.add(ear);
  }

  // antenna with a glowing tip
  const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.45, 12), mat(0x9fb3d9, { metalness: 0.6 }));
  stalk.position.y = 1.15;
  head.add(stalk);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.11, 20, 16), new THREE.MeshBasicMaterial({ color: COLORS.orange }));
  tip.position.y = 1.42;
  head.add(tip);
  const glow = new THREE.Mesh(
    new THREE.SphereGeometry(0.2, 20, 16),
    new THREE.MeshBasicMaterial({ color: COLORS.orange, transparent: true, opacity: 0.25 })
  );
  glow.position.y = 1.42;
  head.add(glow);

  // little orbiting "idea" sparks
  const sparks = new THREE.Group();
  root.add(sparks);
  const sparkMat = new THREE.MeshStandardMaterial({ color: COLORS.teal, emissive: COLORS.teal, emissiveIntensity: 0.4 });
  for (let i = 0; i < 6; i++) {
    const s = new THREE.Mesh(new THREE.OctahedronGeometry(0.09 + (i % 2) * 0.04), sparkMat);
    s.userData.offset = (i / 6) * Math.PI * 2;
    sparks.add(s);
  }

  root.add(shadowDisc(1.6, -1.35));

  let nextBlink = 2;
  return (t, pointer) => {
    head.position.y = Math.sin(t * 1.3) * 0.08;
    head.rotation.y += ((pointer.x * 0.7) - head.rotation.y) * 0.08;
    head.rotation.x += ((-pointer.y * 0.35) - head.rotation.x) * 0.08;

    // blink
    let s = 1;
    if (t > nextBlink) {
      const p = (t - nextBlink) / 0.18;
      if (p >= 1) nextBlink = t + 2 + Math.random() * 3;
      else s = Math.abs(Math.cos(p * Math.PI));
    }
    eyes.forEach((e) => (e.scale.y = Math.max(0.08, s)));

    const pulse = 0.5 + 0.5 * Math.sin(t * 3);
    glow.scale.setScalar(1 + pulse * 0.5);
    glow.material.opacity = 0.15 + pulse * 0.2;

    sparks.children.forEach((sp, i) => {
      const a = t * 0.6 + sp.userData.offset;
      sp.position.set(Math.cos(a) * 1.9, Math.sin(a * 2 + i) * 0.5 + 0.1, Math.sin(a) * 0.9);
      sp.rotation.x = t * 2;
      sp.rotation.y = t * 1.5;
    });
  };
}

const BUILDERS = { hero: buildHero, sports: buildSports, nova: buildNova };

// ---------- running a scene smoothly ----------

function start(el) {
  const build = BUILDERS[el.dataset.scene];
  if (!build) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
  } catch (e) {
    return; // no WebGL: keep the fallback drawing
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  addLights(scene);
  const update = build(scene, camera);

  el.appendChild(renderer.domElement);
  el.classList.add("is-3d");

  function resize() {
    const w = el.clientWidth;
    const h = el.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(el);
  resize();

  // pointer position from -1 to 1, relative to the whole window
  const pointer = { x: 0, y: 0 };
  window.addEventListener(
    "pointermove",
    (e) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    },
    { passive: true }
  );

  let visible = false;
  let running = false;
  let last = performance.now();
  let t = 0;

  function frame(now) {
    if (!visible || document.hidden) {
      running = false;
      return;
    }
    const dt = Math.min((now - last) / 1000, 0.05); // avoid jumps after a pause
    last = now;
    t += dt;
    update(t, pointer);
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }

  function play() {
    if (running || reduceMotion) return;
    running = true;
    last = performance.now();
    requestAnimationFrame(frame);
  }

  // draw one still frame straight away (also used when motion is reduced)
  update(0.6, pointer);
  renderer.render(scene, camera);

  new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
    if (visible) play();
  }).observe(el);

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && visible) play();
  });
}

document.querySelectorAll(".scene[data-scene]").forEach(start);
