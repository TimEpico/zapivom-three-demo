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
  const panorama = new T.CanvasTexture(env.canvas);
  function light() {
    env.drawImage(bg, 0, 0, 1024, 512);
    env.fillStyle = "#06181177";
    env.fillRect(0, 0, 1024, 512);
    for (let x of [44, 85, 365, 635, 660, 910]) {
      env.fillStyle = "#fffae7";
      env.fillRect(x, 38, x === 365 ? 80 : 14, 359);
    }
    panorama.needsUpdate = true;
    let map = panorama.clone();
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
  // A continuous film of condensation. The same noise field travels with the glass.
  const noise = new T.DataTexture(
    crypto.getRandomValues(new Uint8Array(256 * 256)), 256, 256, T.RedFormat
  );
  noise.wrapS = noise.wrapT = T.RepeatWrapping;
  noise.magFilter = T.LinearFilter;
  noise.minFilter = T.LinearMipMapLinearFilter;
  noise.generateMipmaps = true;
  noise.needsUpdate = true;
  const vertexShader = `
    varying vec3 vN, vP, local;
    void main(){
      local=position;
      vP=(modelMatrix*vec4(position,1.)).xyz;
      vN=mat3(modelMatrix)*normal;
      gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);
    }`;
  function opticalSurface(handle=false) {
    return new T.ShaderMaterial({
      uniforms:{room:{value:panorama},grain:{value:noise},handle:{value:handle}},
      transparent:true, depthWrite:false, vertexShader,
      fragmentShader:`
      uniform sampler2D room, grain;
      uniform bool handle;
      varying vec3 vN,vP,local;
      vec3 sampleRoom(vec3 d){
        vec2 uv=vec2(atan(d.z,d.x)*.159155+.5,asin(clamp(d.y,-1.,1.))*.31831+.5);
        return texture2D(room,uv).rgb;
      }
      float strip(float v,float width){return 1.-smoothstep(width*.66,width+fwidth(v),abs(v));}
      void main(){
        vec3 viewDir=normalize(cameraPosition-vP);
        vec3 n=normalize(vN);
        float edge=1.-clamp(dot(viewDir,n),0.,1.);
        float fresnel=.041+.959*pow(edge,5.);
        float wall=handle?0.:smoothstep(-1.22,-1.08,local.y)*(1.-smoothstep(1.16,1.35,local.y));
        vec2 uv=vec2(atan(local.x,local.z)*.95493,local.y);
        float patches=texture2D(grain,uv*.017).r*.68+texture2D(grain,uv*.049).r*.32;
        float mist=wall*(.22+.78*smoothstep(.15,.83,patches));
        float fine=texture2D(grain,uv*1.23).r-.5;
        float fleck=texture2D(grain,uv*.73).r-.5;
        vec3 ray=reflect(-viewDir,n);
        vec3 refr=refract(-viewDir,n,1./1.515);
        vec3 reflected=sampleRoom(ray);
        vec3 through=sampleRoom(normalize(refr-.52*n));
        // Broad window reflection, dark flags and thin highlights at grazing angles.
        float s=ray.x+.055*ray.y;
        float shine=(strip(s+.78,.021)*.88+strip(s+.71,.085)*.26+
          strip(s-.91,.026)*.75+strip(s-.77,.010)*.45+
          strip(s+.3,.17)*.085)*smoothstep(-.98,.12,ray.z);
        vec3 light=vec3(.94,.985,1.)*(shine*(.68+.17*ray.y)+fresnel*.55);
        float thick=handle?1.:1.-smoothstep(-1.24,-1.16,local.y);
        float scatter=mist*clamp(.14+.41*fine+.17*fleck,0.,.37);
        float alpha=clamp(.032+fresnel*.84+shine*.62+scatter+.56*thick+.45*edge*edge,.0,1.);
        vec3 radiance=light+reflected*(.075+.5*fresnel)+through*.44*thick
          +vec3(.66,.75,.81)*scatter;
        gl_FragColor=vec4(radiance/max(alpha,.001),alpha);
        #include <colorspace_fragment>
      }`
    });
  }
  const crystal=opticalSurface();
  const lathe = (a, m) =>
    mesh(
      new T.LatheGeometry(
        a.map((v) => new T.Vector2(...v)),
        mobile ? 128 : 192,
      ),
      m,
    );
  const body = lathe(
    [
      [0,-1.45],[.76,-1.45],[.87,-1.48],[.94,-1.48],[.982,-1.46],
      [1,-1.42],[1,-1.35],[.986,-1.31],[.965,-1.26],[.955,-1.19],
      [.95,-1.12],[.95,-.94],[.953,-.65],[.958,.4],[.96,1.26],
      [.963,1.36],[.961,1.39],[.95,1.408],[.935,1.414],[.917,1.408],
      [.904,1.39],[.902,1.36],[.899,-1.08],[.878,-1.15],[.81,-1.19],[0,-1.19],
    ],crystal);
  body.renderOrder=3;
  const wall=body.geometry.attributes.position;
  for(let i=0;i<wall.count;i++){
    const x=wall.getX(i), y=wall.getY(i), z=wall.getZ(i);
    if(Math.hypot(x,z)>.925 && y<-.65 && y>-1.35){
      let k=1+.009*Math.cos(Math.atan2(x,z)*16);
      wall.setXYZ(i,x*k,y,z*k);
    }
  }
  body.geometry.computeVertexNormals();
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
  mesh(new T.TubeGeometry(handle,72,.137,32,false),opticalSurface(true)).renderOrder=2;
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
    new T.CylinderGeometry(0.898, 0.889, 2.29, 96, 3),
    new T.MeshPhysicalMaterial({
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
  // The crown and its overhanging lip share a single surface. The lower
  // edge folds back against the wall, so the spill has a rounded underside.
  const rings=[
    [0,1.018],[.909,1.018],[.909,1.38],[.924,1.42],[.963,1.42],
    [.975,1.43],[.99,1.45],[.985,1.49],[.963,1.53],[.9,1.57],
    [.79,1.59],[.64,1.6],[.51,1.61],[.38,1.62],[.22,1.62],[0,1.62]
  ];
  const head=lathe(rings,new T.MeshStandardMaterial({
    map:grain,bumpMap:grain,bumpScale:.018,roughness:.94,
    emissive:0xfff4df,emissiveIntensity:.31
  }));
  const pos=head.geometry.attributes.position;
  const segments=pos.count/rings.length;
  const profiles=Array.from({length:segments},(_,j)=>{
    const a=2*Math.PI*j/(segments-1);
    const lobe=(center,width)=>1 / (1 + ((a-center)/width)**4);
    return {x:Math.sin(a),z:Math.cos(a),
      spill:.54*lobe(5.96,.115)+.14*lobe(5.72,.19)+.18*lobe(.86,.12)+.34*lobe(4.58,.17),
      roll:.018*Math.cos(8*a)+.011*Math.sin(13*a)+.006*Math.sin(23*a)};
  });
  const lower=[0,0,0,.7,1,.99,.91,.62,.18,0];
  function pour(t,p){
    const surge=.5-.5*Math.cos(t*1.42-.35);
    const flow=.19+.53*surge+.31*Math.sin(Math.PI*p);
    glass.rotation.z=-.022+.048*Math.sin(t*1.42+.4)+.065*Math.sin(Math.PI*p);
    profiles.forEach(({x,z,spill,roll},j)=>{
      const depth=spill*flow;
      for(let k=0;k<rings.length;k++){
        const i=j*rings.length+k;
        const [radius,y]=rings[k];
        const weight=lower[k]||0;
        const wave=.032*Math.sin(5*x*radius+1.4*t)*Math.cos(6*z*radius+t)
          +.018*Math.cos(10*radius*x+6*radius*z)+roll*radius;
        const rim=k>=3&&k<=7;
        const rad=radius+(rim?weight*Math.min(.055,depth*.34):0);
        const height=y+(k<2 ? .012*wave + .032*x*Math.sin(1.6*t) + .019*z*Math.cos(2*t)
            : rim ? roll*.48 : wave)-weight*depth;
        pos.setXYZ(i,rad*x,height,rad*z);
      }
    });
    pos.needsUpdate=true;
    head.geometry.computeVertexNormals();
  }
  // Fine rising carbonation stays behind the outer glass.
  const count=mobile?110:240;
  const fizz=new T.BufferGeometry();
  const coords=new T.BufferAttribute(new Float32Array(count*3),3);
  fizz.setAttribute('position',coords);
  const seeds=Array.from({length:count},()=>[Math.random()*6.283,Math.random(),.07+Math.random()*.1]);
  const points=new T.Points(fizz,new T.PointsMaterial({color:0xffe6a4,size:.009,opacity:.43,transparent:true,depthWrite:false}));
  points.renderOrder=1;
  glass.add(points);
  function bubbles(t){
    seeds.forEach(([a,y,s],i)=>{
      const angle=a+.009*Math.sin(t*2+i);
      coords.setXYZ(i,.901*Math.sin(angle),((y+t*s)%1)*2.12-1.11,.901*Math.cos(angle));
    });
    coords.needsUpdate=true;
  }
  // Resample the original print once, keeping the animation in logo coordinates.
  const scale = mobile ? 4 : 5;
  let print;
  function preparePrint(image) {
    const w = 300 * scale, h = 168 * scale;
    const source = surface(w, h);
    source.imageSmoothingQuality = "high";
    source.drawImage(image, 0, 0, w, h);
    const pixels = source.getImageData(0, 0, w, h);
    const data = pixels.data, original = data.slice();
    const dx = 4 * scale, dy = dx * w;
    // Sharpen edges without pulling transparent black into the gold lettering.
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = 4 * (y*w+x);
        if (!original[i+3]) continue;
        const l = x < scale ? i : i-dx, r = x+scale >= w ? i : i+dx;
        const u = y < scale ? i : i-dy, d = y+scale >= h ? i : i+dy;
        const a = original[l+3]+original[r+3]+original[u+3]+original[d+3];
        data[i+3] += 1.25*(original[i+3]-a/4);
        if (!a) continue;
        for (let k=0; k<3; k++) {
          const mean = (original[l+k]*original[l+3]+original[r+k]*original[r+3]+
            original[u+k]*original[u+3]+original[d+k]*original[d+3])/a;
          data[i+k] += 1.1*(original[i+k]-mean);
        }
      }
    }
    source.putImageData(pixels, 0, 0);
    return source.canvas;
  }
  let ctx = surface(300 * scale, 168 * scale),
    logo = $("#logo"),
    label = new T.CanvasTexture(ctx.canvas);
  label.anisotropy = Math.min(4, r.capabilities.getMaxAnisotropy());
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
  ctx.scale(scale, scale);
  // Local coordinates in the original 300 × 168 logo.
  // Cut along the original sleeve fold. Keep the cuff, hand and stein together.
  const forearm = new Path2D(
    "M119 48L125 41L125 20H157V72H120L119 66Q116 62 120 58Q118 54 119 48Z",
  );
  const hand = new Path2D(
    "M125 44L125 21H157V58H135L131 54L130 51L125 50Z",
  );
  const sleeve = new Path2D();
  sleeve.rect(100, 20, 60, 55);
  sleeve.addPath(hand);
  const sleeveCut = new Path2D(forearm);
  sleeveCut.rect(118, 63, 5, 6);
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
    ctx.drawImage(print, 0, 0, 300, 168);
    if (lift > 0) {
      const angle = -.59 * lift - .24 * tilt;
      const lipX = 130 - 27 * lift;
      const lipY = 32 - 1.5 * lift - 3 * Math.sin(lift * Math.PI);
      const wristX = lipX - 2 * Math.cos(angle) - 14 * Math.sin(angle);
      const wristY = lipY - 2 * Math.sin(angle) + 14 * Math.cos(angle);
      // Bend at the wrist so the elbow stays outside the vest.
      const bend = -.84 * lift - .09 * tilt;
      ctx.save();
      ctx.clip(sleeveCut);
      ctx.clearRect(0, 0, 300, 168);
      ctx.restore();

      ctx.save();
      ctx.translate(wristX, wristY);
      ctx.rotate(bend);
      ctx.translate(-128, -46);
      // A small overlap under the cuff keeps the two cut edges joined.
      ctx.fillStyle = "#fff";
      ctx.fillRect(124, 46, 7, 6);
      ctx.beginPath();
      ctx.moveTo(119, 49);
      ctx.quadraticCurveTo(118, 54, 120, 58);
      ctx.quadraticCurveTo(116, 62, 119, 66);
      ctx.lineWidth = 1.65;
      ctx.strokeStyle = "rgba(28,21,19," + Math.min(1, lift * 3) + ")";
      ctx.stroke();
      ctx.clip(forearm);
      ctx.clip(sleeve, "evenodd");
      ctx.drawImage(print, 0, 0, 300, 168);
      ctx.restore();

      ctx.save();
      ctx.translate(lipX, lipY);
      ctx.rotate(angle);
      ctx.translate(-130, -32);
      ctx.clip(hand);
      ctx.drawImage(print, 0, 0, 300, 168);
      ctx.restore();
    }
    label.needsUpdate = true;
  }
  let density = r.getPixelRatio();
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
    if (slowFrames > 15 && now - epoch > 3000 && density > 0.85) {
      slowFrames = 0;
      density = Math.max(0.82, density - 0.08);

    }
    last = now;
    let t = (now - epoch) / 1000,
      p = journey.p ** 1.45;
    if (!print) print = preparePrint(logo);
    // Offset CSS magnification during the close-up, with a fixed pixel budget.
    const zoom = journey.p > .18 && journey.p < .68;
    const ratio = zoom ? Math.max(density, Math.min(2.4, density*2.15,
      Math.sqrt(3000000 / Math.max(1, host.clientWidth*host.clientHeight)))) : density;
    if (r.getPixelRatio() !== ratio) r.setPixelRatio(ratio);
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
    pour(t,p);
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
