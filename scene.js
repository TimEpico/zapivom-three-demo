import * as T from "./three.module.min.js";
export function scene({ $, journey, gate, modal, usePhoto }) {
  const host = $("#stage"),
    r = new T.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
  const world = new T.Scene(),
    camera = new T.PerspectiveCamera(33, 1, 0.05, 60),
    glass = new T.Group();
  world.add(glass);
  glass.rotation.y = -0.23;
  glass.rotation.z = -0.055;
  const mobile = innerWidth < 760;
  r.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.1 : 1.4));
  r.transmissionResolutionScale = mobile ? 0.52 : 0.78;
  function size() {
    let w = host.clientWidth,
      h = host.clientHeight;
    r.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  size();
  new ResizeObserver(size).observe(host);
  function surface(w, h) {
    let c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c.getContext("2d");
  }
  let env = surface(1024, 512),
    bg = $(".bg");
  function light() {
    env.drawImage(bg, 0, 0, 1024, 512);
    env.fillStyle = "#06181177";
    env.fillRect(0, 0, 1024, 512);
    for (let x of [44, 85, 365, 635, 660, 910]) {
      env.fillStyle = "#fffae7";
      env.fillRect(x, 38, x === 365 ? 80 : 14, 359);
    }
    let map = new T.CanvasTexture(env.canvas);
    map.colorSpace = T.SRGBColorSpace;
    map.mapping = T.EquirectangularReflectionMapping;
    world.environment = map;
  }
  if (bg.complete) light();
  else bg.addEventListener("load", light);
  const key = new T.DirectionalLight(0xffefd9, 2.4);
  key.position.set(-4, 6, 5);
  world.add(key, new T.HemisphereLight(0xfff3df, 0x927951, 1.15));
  function mesh(g, m, parent = glass) {
    const o = new T.Mesh(g, m);
    parent.add(o);
    return o;
  }
  const mat = (p) => new T.MeshPhysicalMaterial(p),
    crystal = mat({
      transmission: 1,
      ior: 1.51,
      roughness: 0.038,
      thickness: 0.18,
      envMapIntensity: 1.15,
      clearcoat: 1,
    });
  const lathe = (a, m) =>
    mesh(
      new T.LatheGeometry(
        a.map((v) => new T.Vector2(...v)),
        mobile ? 80 : 160,
      ),
      m,
    );
  const body = lathe(
    [
      [0, -1.47],
      [0.94, -1.47],
      [1, -1.42],
      [1, -1.32],
      [0.946, -1.21],
      [0.96, 1.31],
      [0.97, 1.38],
      [0.955, 1.41],
      [0.919, 1.41],
      [0.899, 1.37],
      [0.883, -1.12],
      [0.84, -1.2],
      [0, -1.2],
    ],
    crystal,
  );
  // Fluted lower wall and a thick, polished foot.
  const wall = body.geometry.attributes.position;
  for (let i = 0; i < wall.count; i++) {
    const y = wall.getY(i),
      x = wall.getX(i),
      z = wall.getZ(i);
    if (Math.hypot(x, z) > 0.92 && y < 1.32) {
      const k =
        1 + 0.016 * Math.cos(Math.atan2(x, z) * 16) * (y < 0 ? 1 : 0.22);
      wall.setXYZ(i, x * k, y, z * k);
    }
  }
  body.geometry.computeVertexNormals();
  for (let y of [-1.4, -1.23, 1.39]) {
    const lip = mesh(
      new T.TorusGeometry(y === 1.39 ? 0.94 : 0.963, 0.031, 8, 96),
      crystal,
    );
    lip.rotation.x = Math.PI / 2;
    lip.position.y = y;
  }
  const handle = new T.CatmullRomCurve3(
    [
      [0.92, 0.91],
      [1.44, 0.95],
      [1.62, 0.65],
      [1.6, -0.36],
      [1.41, -0.76],
      [0.91, -0.9],
    ].map(([x, y]) => new T.Vector3(x, y, 0)),
  );
  const handleGlass = crystal.clone();
  handleGlass.transparent = true;
  handleGlass.opacity = 0.68;
  handleGlass.thickness = 0.26;
  mesh(new T.TubeGeometry(handle, 48, 0.129, 16, false), handleGlass);
  let amber = surface(512, 256),
    g = amber.createLinearGradient(0, 0, 0, 256);
  ["#ffec99", "#ffb021", "#e57406", "#a63c00", "#ff9e08"].forEach((c, i) =>
    g.addColorStop(i / 4, c),
  );
  amber.fillStyle = g;
  amber.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 512; i++) {
    let a = (i / 512) * Math.PI * 2;
    amber.fillStyle =
      "rgba(65,13,0," +
      (0.055 +
        0.11 * Math.pow(Math.sin(a * 8), 8) +
        0.22 * Math.pow(Math.sin(a), 4)) +
      ")";
    amber.fillRect(i, 0, 1, 256);
  }
  let beer = new T.CanvasTexture(amber.canvas);
  beer.colorSpace = T.SRGBColorSpace;
  const liquid = mesh(
    new T.CylinderGeometry(0.897, 0.876, 2.28, 64, 3),
    mat({
      map: beer,
      emissiveMap: beer,
      emissive: 0xffae45,
      emissiveIntensity: 0.42,
      roughness: 0.45,
      envMapIntensity: 0.16,
    }),
  );
  liquid.position.y = -0.04;
  const fluid = liquid.geometry.attributes.position,
    base = fluid.array.slice();
  let froth = surface(512, 256);
  froth.fillStyle = "#fff0ce";
  froth.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 37000; i++) {
    froth.fillStyle = Math.random() < 0.5 ? "#b0864b44" : "#fffefa99";
    froth.beginPath();
    froth.arc(
      Math.random() * 512,
      Math.random() * 256,
      0.2 + Math.random() ** 4 * 2,
      0,
      7,
    );
    froth.fill();
  }
  let grain = new T.CanvasTexture(froth.canvas);
  grain.wrapS = T.RepeatWrapping;
  grain.repeat.x = 3;
  grain.colorSpace = T.SRGBColorSpace;
  let head = lathe(
    [
      [0, 1.035],
      [0.904, 1.035],
      [0.913, 1.38],
      [0.93, 1.42],
      [0.94, 1.47],
      [0.9, 1.53],
      [0.77, 1.56],
      [0.6, 1.565],
      [0.3, 1.59],
      [0, 1.59],
    ],
    mat({
      map: grain,
      bumpMap: grain,
      bumpScale: 0.035,
      roughness: 0.9,
      emissive: 0xffeac3,
      emissiveIntensity: 0.31,
    }),
  );
  let pos = head.geometry.attributes.position,
    rest = pos.array.slice();
  function beads(n, drops) {
    let m = new T.InstancedMesh(
      new T.SphereGeometry(1, 8, 6),
      drops
        ? mat({
            roughness: 0.06,
            clearcoat: 1,
            transparent: true,
            opacity: 0.48,
            metalness: 0.55,
            envMapIntensity: 1.7,
          })
        : new T.MeshBasicMaterial({
            color: 0xffe399,
            transparent: true,
            opacity: 0.65,
          }),
      n,
    );
    glass.add(m);
    m.renderOrder = 2;
    let data = Array.from({ length: n }, () => [
      Math.random() * 6.28,
      Math.random(),
      0.005 + Math.random() ** 4 * (drops ? 0.031 : 0.013),
      0.72 + 0.155 * Math.random(),
    ]);
    let o = new T.Object3D();
    return (t) => {
      data.forEach(([a, y, s, d], i) => {
        let h = drops
          ? y * 2.48 - 1.18
          : ((y + t * (0.1 + s * 6)) % 1) * 2.18 - 1.13;
        let radius = drops
          ? 0.964 + h * 0.006 + 0.01 * Math.cos(a * 16)
          : 0.91 + 0.004 * Math.sin(t + a);
        o.position.set(radius * Math.sin(a), h, radius * Math.cos(a));
        o.scale.set(s, s * (drops ? 1.32 : 1), s);
        o.updateMatrix();
        m.setMatrixAt(i, o.matrix);
      });
      m.instanceMatrix.needsUpdate = true;
    };
  }
  beads(mobile ? 230 : 550, true)(0);
  let bubbles = beads(mobile ? 120 : 290, false);
  let ctx = surface(600, 336),
    logo = $("#logo"),
    label = new T.CanvasTexture(ctx.canvas);
  label.colorSpace = T.SRGBColorSpace;
  let decal = mesh(
    new T.CylinderGeometry(0.99, 0.987, 1.14, 64, 1, true, -0.71, 1.94),
    new T.MeshBasicMaterial({
      map: label,
      transparent: true,
      depthWrite: false,
    }),
  );
  decal.renderOrder = 5;
  ctx.scale(2, 2);
  // Local coordinates in the original 300 × 168 logo.
  const arm = new Path2D(
    "M109 40L117 44L119 48L126 42L126 21H157V60H135L129 72H118L114 54Z",
  );
  const stein = new Path2D("M126 45L129 37L126 20H157V59H135L131 52L126 51Z");
  const smooth = (x) => x * x * (3 - 2 * x);
  const clamp = (x) => Math.min(1, Math.max(0, x));
  function draw(t) {
    const cycle = t % 7.5;
    const lift =
      smooth(clamp((cycle - 0.45) / 1.35)) *
      smooth(clamp((5.1 - cycle) / 1.55));
    const tilt =
      smooth(clamp((cycle - 1.6) / 0.8)) * smooth(clamp((3.82 - cycle) / 0.67));
    ctx.clearRect(0, 0, 300, 168);
    ctx.drawImage(logo, 0, 0);
    if (lift > 0) {
      ctx.save();
      ctx.clip(arm);
      ctx.clearRect(0, 0, 300, 168);
      ctx.restore();
      const angle = -lift * 0.76 - tilt * 0.27,
        lipX = 130 - 26 * lift,
        lipY = 32 - 1.5 * lift - 6 * Math.sin(lift * Math.PI);
      const wristX = lipX - 2 * Math.cos(angle) - 14 * Math.sin(angle),
        wristY = lipY - 2 * Math.sin(angle) + 14 * Math.cos(angle);
      const elbowX = 124 + 3 * lift,
        elbowY = 63 - 13 * lift;
      ctx.save();
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(112, 46);
      ctx.quadraticCurveTo(117, 49, elbowX, elbowY);
      ctx.lineTo(wristX, wristY);
      for (const [color, width] of [
        ["#19130f", 12],
        ["#fff", 10],
      ]) {
        ctx.lineWidth = width;
        ctx.strokeStyle = color;
        ctx.stroke();
      }
      ctx.restore();
      ctx.save();
      ctx.translate(lipX, lipY);
      ctx.rotate(angle);
      ctx.translate(-130, -32);
      ctx.clip(stein);
      ctx.drawImage(logo, 0, 0);
      ctx.restore();
      if (tilt > 0.1) {
        ctx.fillStyle = "#f8d7b6";
        ctx.beginPath();
        ctx.ellipse(99, 36 + Math.sin(10 * t) * 0.65, 2.8, 1.7, 0, 0, 7);
        ctx.fill();
      }
    }
    label.needsUpdate = true;
  }
  let active = false,
    frame = 0,
    last = 0,
    epoch = 0,
    slowFrames = 0;
  function loop(now) {
    if (!active) return;
    frame = requestAnimationFrame(loop);
    if (
      now - last < 14 ||
      gate.open ||
      modal.open ||
      !logo.complete ||
      journey.p > 0.985
    )
      return;
    if (!epoch) epoch = now;
    slowFrames = last && now - last > 25 ? slowFrames + 1 : 0;
    if (slowFrames > 15 && now - epoch > 3000 && r.getPixelRatio() > 0.85) {
      slowFrames = 0;
      r.setPixelRatio(Math.max(0.82, r.getPixelRatio() - 0.08));
      r.transmissionResolutionScale = 0.5;
    }
    last = now;
    let t = (now - epoch) / 1000,
      p = journey.p ** 1.45;
    draw(t);
    bubbles(t);
    for (let i = 0; i < fluid.count; i++) {
      let x = base[3 * i],
        z = base[3 * i + 2],
        y = base[3 * i + 1];
      fluid.setY(
        i,
        y +
          (y > 1
            ? 0.04 * x * Math.sin(1.6 * t) + 0.024 * z * Math.cos(2 * t)
            : 0),
      );
    }
    fluid.needsUpdate = true;
    for (let i = 0; i < pos.count; i++) {
      let x = rest[i * 3],
        z = rest[i * 3 + 2];
      pos.setY(
        i,
        rest[i * 3 + 1] +
          0.022 * Math.sin(x * 6 + t) * Math.cos(5 * z + t) +
          0.028 * Math.cos(9 * x + 7 * z) +
          0.045 * Math.sin(t * 1.6) * x,
      );
    }
    pos.needsUpdate = true;
    const dist =
      Math.max(6.55, 4.43 / camera.aspect) + 1.65 * (1 - journey.intro);
    camera.position.set(
      0.35 + 0.055 * Math.sin(t * 0.5),
      1.1 + 0.2 * p,
      dist * (1 - p) + 1.26 * p,
    );
    camera.lookAt(0.18, 0.04 + 0.91 * p * p, 0.6 * p);
    glass.rotation.y = -0.23 + 0.065 * Math.sin(t * 0.7) + p * 2.7;
    r.render(world, camera);
  }
  const fallback = host.firstElementChild;
  r.domElement.addEventListener("webglcontextlost", () => {
    active = false;
    host.replaceChildren(fallback);
    usePhoto();
  });
  host.replaceChildren(r.domElement);
  new IntersectionObserver(([e]) => {
    active = e.isIntersecting;
    cancelAnimationFrame(frame);
    if (active) frame = requestAnimationFrame(loop);
  }).observe($("#hero"));
}
