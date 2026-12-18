// 3D 地球、軌道光點、太陽與行星
// GLOBE.view({dist,x,y}) 鏡頭；.year 時間軸年份；.win 飛入所需年數；.in 是否讓光點飛入；.show 各類亮度 [星鏈,其他衛星,火箭,碎片]
window.GLOBE = (() => {
  const W = 10, N = D.el.length / W, TAU = Math.PI * 2, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const R = new THREE.WebGLRenderer({ canvas: document.getElementById('gl'), antialias: true });
  R.autoClear = false; R.setPixelRatio(Math.min(devicePixelRatio, 2));
  const S = new THREE.Scene(), C = new THREE.PerspectiveCamera(35, 1, .01, 200), G = new THREE.Group(); S.add(G); G.rotation.order = 'XYZ';
  const tex = u => { const t = new THREE.TextureLoader().load(u); t.anisotropy = 8; return t; };
  const sun = { value: new THREE.Vector3(-.75, .35, .35).normalize() }, lum = { value: 1 };
  const VS = `varying vec2 u;varying vec3 n,v;void main(){u=uv;n=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);v=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}`;
  G.add(new THREE.Mesh(new THREE.SphereGeometry(1, 128, 96), new THREE.ShaderMaterial({ uniforms: { day: { value: tex(TEX.day) }, night: { value: tex(TEX.night) }, sun, lum }, vertexShader: VS,
    fragmentShader: `uniform sampler2D day,night;uniform vec3 sun;uniform float lum;varying vec2 u;varying vec3 n,v;void main(){vec3 d=texture2D(day,u).rgb,k=texture2D(night,u).rgb;float s=dot(n,sun),l=smoothstep(-.12,.35,s);vec3 c=mix(k*1.5,d*(.25+max(s,0.)),l);float f=pow(1.-max(dot(n,v),0.),3.);gl_FragColor=vec4(c*lum+vec3(.25,.5,1.)*f*(.15+.7*l)*mix(.5,1.,lum),1.);}` })));
  G.add(new THREE.Mesh(new THREE.SphereGeometry(1.09, 96, 64), new THREE.ShaderMaterial({ uniforms: { sun }, side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: VS,
    fragmentShader: `uniform vec3 sun;varying vec2 u;varying vec3 n,v;void main(){float a=pow(clamp(dot(-n,v)*2.2,0.,1.),3.);gl_FragColor=vec4(vec3(.2,.45,1.)*a*(.12+.6*smoothstep(-.3,.6,dot(n,sun))),1.);}` })));
  // ---- 光點：位置由克卜勒軌道參數在顯示卡上計算
  const p = new Float32Array(N * 3), q = new Float32Array(N * 4), k = new Float32Array(N * 3), m = new Float32Array(N).fill(1);
  for (let i = 0; i < N; i++) { const o = i * W; for (let j = 0; j < 3; j++) p[i * 3 + j] = D.el[o + j]; for (let j = 0; j < 4; j++) q[i * 4 + j] = D.el[o + 3 + j]; k[i * 3] = D.el[o + 7]; k[i * 3 + 1] = D.el[o + 8] + Math.random() * .01; k[i * 3 + 2] = Math.random(); }
  const g = new THREE.BufferGeometry(), attr = (n, a, s) => g.setAttribute(n, new THREE.BufferAttribute(a, s));
  attr('position', p, 3); attr('q', q, 4); attr('k', k, 3); attr('mask', m, 1);
  const U = { T: { value: 0 }, px: { value: 1 }, yr: { value: 3000 }, win: { value: .01 }, fly: { value: 0 }, show: { value: new THREE.Vector4(1, 1, 1, 1) }, pick: { value: -1 } };
  const pts = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, vertexShader: `
    uniform float T,px,yr,win,fly;uniform vec4 show;attribute vec4 q;attribute vec3 k;attribute float mask;varying vec3 c;varying float al;
    void main(){
      float t=min(clamp((yr-k.y)/win,0.,1.),clamp(fly*1.8-k.z*.8,0.,1.)),s=1.-pow(1.-t,3.);      // 飛入進度，先快後慢
      float a=position.x,e=position.y,i=position.z,M=mod(q.z+q.w*1e-4*T-(1.-s)*1.1,6.2831853),E=M;
      for(int j=0;j<6;j++)E-=(E-e*sin(E)-M)/(1.-e*cos(E));
      float x=a*(cos(E)-e),y=a*sqrt(1.-e*e)*sin(E),cw=cos(q.y),sw=sin(q.y),co=cos(q.x),so=sin(q.x),ci=cos(i),si=sin(i),X=x*cw-y*sw,Y=x*sw+y*cw;
      vec3 r=vec3(X*co-Y*ci*so,Y*si,-(X*so+Y*ci*co))*(1.+(1.-s)*(1.6+k.z*1.8));                  // 從遠處弧線滑進軌道
      float w=k.x<.5?show.x:k.x<1.5?show.y:k.x<2.5?show.z:show.w;
      c=k.x<.5?vec3(.37,.64,.96):k.x<1.5?vec3(.87,.9,.93):vec3(.93,.44,.24);
      al=smoothstep(0.,.45,t)*w*mask;vec4 mv=modelViewMatrix*vec4(r,1.);
      gl_PointSize=px*clamp(9./-mv.z,1.2,3.2)*(.75+.25*w);gl_Position=al>.01?projectionMatrix*mv:vec4(2.,2.,2.,1.);}`,
    fragmentShader: `varying vec3 c;varying float al;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(c,smoothstep(.5,.2,d)*al);}` }));
  pts.frustumCulled = false; G.add(pts);
  // ---- 太陽與行星：畫在地球後面的平面上，大小與距離不照真實比例
  const SKY = new THREE.Scene(), OC = new THREE.OrthographicCamera(-1, 1, .5, -.5, -1, 1), rad = [.1, .011, .02, .016, .058, .045, .027, .025], sunAt = new THREE.Vector2();
  // 各章節的位置 [x, y]，以畫面寬、高的比例表示，中心為 0；依序是日、水、金、火、木、土、天王、海王
  const TOP = [[-.5, .47], [-.425, .4], [-.385, .445], [.05, .4], [.115, .41], [.205, .42], [.28, .43], [.335, .435]], PLACE = {
    cover: [[-.5, .02], [-.405, -.03], [-.35, -.07], [.3, -.12], [.345, -.05], [.405, .05], [.44, .17], [.425, .28]],
    timeline: [[-.5, -.12], [-.4, -.13], [-.33, -.145], [.215, -.15], [.275, -.115], [.355, -.06], [.42, .015], [.45, .1]],
    now: TOP, starlink: TOP, photo: [[-.5, .47], [-.41, .41], [-.34, .38], [0, -.27], [-.07, -.335], [-.18, -.375], [-.275, -.4], [-.34, -.41]] };
  const sky = rad.map((r, i) => { const big = i == 0 ? 3.2 : i == 5 ? 2.5 : 1.1, M = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false,
    uniforms: { id: { value: i }, big: { value: big }, T: { value: 0 }, al: { value: 0 }, px: { value: .01 }, L: { value: new THREE.Vector3(-1, 0, .5) } },
    vertexShader: `uniform float big;varying vec2 p;void main(){p=position.xy*big;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform int id;uniform float T,al,px;uniform vec3 L;varying vec2 p;
    float h(vec3 a){a=fract(a*.3183+.1);a*=17.;return fract(a.x*a.y*a.z*(a.x+a.y+a.z));}
    float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
    float fb(vec3 x){return n3(x)*.5+n3(x*2.1+5.)*.27+n3(x*4.3+9.)*.15+n3(x*8.7+2.)*.08;}
    mat2 ro(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
    void main(){
      float r=length(p),e=1.-smoothstep(1.-px,1.+px,r);
      if(id==0){vec3 n=vec3(p,sqrt(max(0.,1.-r*r)));float f=fb(n*5.+T*.15),m=n.z;vec3 c=mix(vec3(1.,.45,.08),vec3(1.,.93,.68),clamp(m*.85+(f-.5)*.9,0.,1.));
        float g=pow(clamp(1.-(r-1.)/2.2,0.,1.),4.)*.45;gl_FragColor=vec4(mix(vec3(1.,.52,.16),c,e),max(e,g)*al);return;}
      float tilt=id==5?.42:id==6?1.35:id==4?.06:.3;vec2 q=ro(tilt)*p;
      vec3 n=vec3(q,sqrt(max(0.,1.-r*r)));float l=max(dot(normalize(vec3(p,sqrt(max(0.,1.-r*r)))),normalize(L)),0.);
      if(id==5){float c=cos(.35),s=sin(.35);n.yz=vec2(n.y*c+n.z*s,n.z*c-n.y*s);}
      float y=n.y;vec3 m=n;m.xz=ro(T*.12)*m.xz;vec3 c;
      if(id==1){float f=fb(m*4.);c=mix(vec3(.3,.27,.25),vec3(.78,.72,.66),smoothstep(.25,.75,f));}
      else if(id==2){float f=fb(vec3(m.x*1.5,m.y*4.+fb(m*2.)*2.,m.z*1.5));c=mix(vec3(.78,.55,.28),vec3(1.,.9,.68),f);}
      else if(id==3){float f=fb(m*2.6);c=mix(vec3(.36,.15,.08),vec3(.87,.43,.22),smoothstep(.32,.6,f));c=mix(c,vec3(.95),smoothstep(.86,.93,y+f*.06));}
      else if(id==4){float w=y+(fb(m*vec3(3.,9.,3.))-.5)*.09,b=sin(w*21.)*.5+.5;c=mix(vec3(.62,.4,.26),vec3(.95,.88,.76),b);c=mix(c,vec3(.8,.68,.55),smoothstep(.6,1.,abs(y)));
        vec2 d=(n.xy-vec2(-.28,-.36))/vec2(.2,.115);c=mix(c,vec3(.75,.27,.14),1.-smoothstep(.6,1.1,length(d)));}
      else if(id==5){float b=sin(y*17.+fb(m*3.))*.5+.5;c=mix(vec3(.72,.58,.36),vec3(.97,.88,.67),b*.6+.3);}
      else if(id==6){c=mix(vec3(.5,.8,.85),vec3(.72,.93,.94),smoothstep(-.6,.9,y));}
      else{float f=fb(vec3(m.x*1.4,m.y*6.,m.z*1.4));c=mix(vec3(.12,.25,.72),vec3(.36,.56,.98),f);}
      c*=.05+1.1*l;float a=e;
      if(id==5){vec2 k=vec2(q.x,q.y/.34);float d=length(k),o=smoothstep(1.28,1.34,d)*(1.-smoothstep(2.26,2.32,d));
        float den=mix(.45,.95,smoothstep(1.4,1.65,d))*(1.-.9*smoothstep(1.9,1.93,d)*(1.-smoothstep(1.99,2.02,d)))*(d>2.?.65:1.)*(.82+.18*sin(d*60.));
        vec2 ld=normalize(L.xy);float sh=1.-.8*smoothstep(0.,.5,dot(p,-ld))*smoothstep(-.1,.15,q.y)*(1.-smoothstep(1.25,1.9,r))*(1.-smoothstep(.85,1.05,abs(dot(p,vec2(-ld.y,ld.x)))));
        o*=den;if(q.y>0.)o*=1.-e;vec3 rc=mix(vec3(.6,.5,.37),vec3(.95,.86,.7),fract(d*3.))*sh;c=mix(c,rc,o);a=max(a,o);}
      gl_FragColor=vec4(c,a*al);}` })); M.userData = { r, big, x: 0, y: 0 }; M.frustumCulled = false; M.renderOrder = i; SKY.add(M); return M; });
  let place = null, skyA = 0;
  const drawSky = (e, t) => { const P = innerWidth > 760 && PLACE[api.sky], asp = innerWidth / innerHeight; if (P && skyA < .02) { place = P; sky.forEach((m, i) => { m.userData.x = P[i][0]; m.userData.y = P[i][1]; }); } if (P) place = P; skyA += ((P ? 1 : 0) - skyA) * e(P ? 2 : 5); if (!place || skyA < .01) return;
    sky.forEach((m, i) => { const d = m.userData, u = m.material.uniforms, f = .006 + i * .0028; d.x += (place[i][0] - d.x) * e(3); d.y += (place[i][1] - d.y) * e(3); const x = (d.x - ms.sx * f) * asp, y = d.y + ms.sy * f, s = d.r * Math.min(1, asp / 1.6);      // 越外圈跟著滑鼠動得越多
      m.position.set(x, y, 0); m.scale.setScalar(s * d.big); if (!i) sunAt.set(x, y); u.L.value.set(sunAt.x - x, sunAt.y - y, 0).normalize().setZ(.55); u.T.value = t * .001; u.al.value = skyA; u.px.value = 1.2 / (s * innerHeight * R.getPixelRatio()); });
    R.render(SKY, OC); R.clearDepth(); };
  // ---- 滑鼠：移動時輕微傾斜，按住拖曳可轉動地球，放開後慢慢停下
  const ms = { x: 0, y: 0, sx: 0, sy: 0 }, rot = { yaw: -2, pitch: .35, vy: 0, vp: 0 }; let drag = null;
  const free = e => !e.target.closest('button,a,input,select,label,svg,pre,.panel,#mql');
  addEventListener('pointerdown', e => { if (e.button == 0 && free(e)) { drag = [e.clientX, e.clientY]; document.body.classList.add('grab'); } });
  addEventListener('pointermove', e => { if (e.pointerType == 'mouse') { ms.x = e.clientX / innerWidth * 2 - 1; ms.y = e.clientY / innerHeight * 2 - 1; }
    if (drag) { rot.vy = (e.clientX - drag[0]) * .0045; rot.vp = (e.clientY - drag[1]) * .0035; rot.yaw += rot.vy; rot.pitch = Math.max(-1.3, Math.min(1.3, rot.pitch + rot.vp)); drag = [e.clientX, e.clientY]; } });
  for (const t of ['pointerup', 'pointercancel', 'blur']) addEventListener(t, () => { drag = null; document.body.classList.remove('grab'); });
  // ---- 每幀
  let cur = null, want = { dist: 3.7, x: 0, y: -.36 }, last = 0;
  const size = () => { R.setSize(innerWidth, innerHeight, false); C.aspect = innerWidth / innerHeight; OC.left = -C.aspect / 2; OC.right = C.aspect / 2; OC.updateProjectionMatrix(); U.px.value = R.getPixelRatio() * Math.max(1, innerHeight / 950); };
  addEventListener('resize', size); size();
  const api = { sky: '', year: 3000, win: .01, in: false, show: [1, 1, 1, 1], lum: 1, onframe: null, N, W, k, view(v) { want = v; cur = cur || { ...v }; },
    mask(fn) { for (let i = 0; i < N; i++) m[i] = fn(i) ? 1 : 0; g.attributes.mask.needsUpdate = true; },
    // 找出畫面座標附近最近的物體（只看地球正面）
    pick(px, py, max = 14) { let best = -1, bd = max * max; const v = new THREE.Vector3(), w = new THREE.Vector3(), T = U.T.value, cam = C.position;
      for (let i = 0; i < N; i++) { if (!m[i]) continue; const a = p[i * 3], e = p[i * 3 + 1], inc = p[i * 3 + 2], M = (q[i * 4 + 2] + q[i * 4 + 3] * 1e-4 * T) % TAU; let E = M; for (let j = 0; j < 5; j++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
        const x = a * (Math.cos(E) - e), y = a * Math.sqrt(1 - e * e) * Math.sin(E), cw = Math.cos(q[i * 4 + 1]), sw = Math.sin(q[i * 4 + 1]), co = Math.cos(q[i * 4]), so = Math.sin(q[i * 4]), ci = Math.cos(inc), X = x * cw - y * sw, Y = x * sw + y * cw;
        v.set(X * co - Y * ci * so, Y * Math.sin(inc), -(X * so + Y * ci * co)).applyMatrix4(G.matrixWorld); const z = v.z; w.copy(v).project(C);
        if (z < 0 && Math.hypot(v.x, v.y) < 1) continue; const dx = (w.x + 1) / 2 * innerWidth - px, dy = (1 - w.y) / 2 * innerHeight - py, d = dx * dx + dy * dy; if (d < bd) { bd = d; best = i; } } return best; } };
  (function tick(t) {
    const dt = Math.min(.1, (t - last) / 1000 || 0), e = r => 1 - Math.exp(-dt * r); last = t; api.onframe?.(dt);
    if (cur) { for (const i in want) cur[i] += (want[i] - cur[i]) * e(3); C.position.z = cur.dist; C.setViewOffset(innerWidth, innerHeight, -cur.x * innerWidth, cur.y * innerHeight, innerWidth, innerHeight); }
    ms.sx += (ms.x - ms.sx) * e(4); ms.sy += (ms.y - ms.sy) * e(4);
    if (!drag) { rot.vy *= Math.exp(-dt * 2.2); rot.vp *= Math.exp(-dt * 2.2); rot.yaw += rot.vy + dt * .02; rot.pitch = Math.max(-1.3, Math.min(1.3, rot.pitch + rot.vp)); rot.pitch += (.35 - rot.pitch) * e(.12); }
    G.rotation.set(rot.pitch + ms.sy * .1, rot.yaw + ms.sx * .22, 0);
    U.T.value = t * .06; U.yr.value = api.year; U.win.value += (api.win - U.win.value) * e(2.5); U.win.value = Math.max(.001, U.win.value);
    U.fly.value = api.in ? (reduce || api.instant ? 1 : Math.min(1, U.fly.value + dt / 2.6)) : 0;
    ['x', 'y', 'z', 'w'].forEach((c, i) => U.show.value[c] += (api.show[i] - U.show.value[c]) * e(2.5)); lum.value += (api.lum - lum.value) * e(2.5);
    R.clear(); drawSky(e, t); R.render(S, C); requestAnimationFrame(tick);
  })(0);
  return api;
})();
