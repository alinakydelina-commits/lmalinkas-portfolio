(()=>{function Nd(l){let t=l.closest("header"),u=t.clientWidth,a=t.clientHeight,n=0,e=!0,f=[.11,.2,1],c=matchMedia("(max-width: 800px)").matches?2:1.25,i=l.getContext("webgl",{antialias:!1,powerPreference:"low-power"});if(!i)return()=>{};let v="attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }",g=`
    float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
      return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + vec2(1., 1.)), f.x), f.y); }
    float fbm(vec2 p){ float v = 0., a = .5; mat2 r = mat2(.8, .6, -.6, .8);
      for (int k = 0; k < 5; k++) { v += a * n(p); p = r * p * 2.02 + 7.3; a *= .5; } return v; }`,S=`
    precision highp float;
    uniform sampler2D P; uniform vec2 RES; uniform vec2 M; uniform vec2 V; uniform float ASP;
    vec2 dec(vec4 c){ return (c.xy - .5) * .5; }
    void main(){
      vec2 uv = gl_FragCoord.xy / RES;
      vec2 d0 = dec(texture2D(P, uv));
      vec2 d = dec(texture2D(P, uv - d0 * .04));          // \u0441\u0430\u043C\u043E\u043F\u0435\u0440\u0435\u043D\u043E\u0441 \u2014 \u0432\u044B\u0442\u044F\u0433\u0438\u0432\u0430\u0435\u0442 \u0441\u043B\u0435\u0434
      d *= .976;
      d = sign(d) * max(abs(d) - .0012, 0.);              // \u0433\u0430\u0440\u0430\u043D\u0442\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u043E \u0433\u0430\u0441\u0438\u043C \u0434\u043E \u043D\u0443\u043B\u044F
      vec2 q = uv - M; q.x *= ASP;
      d += V * exp(-dot(q, q) / .006);
      d = clamp(d, -.24, .24);
      gl_FragColor = vec4(d * 2. + .5, 0., 1.);
    }`,m=`
    precision highp float;
    uniform vec2 R; uniform float T; uniform sampler2D D;
    uniform float SEED; uniform float PULSE; uniform float SPLIT; uniform float MOB; uniform float AMT; uniform vec3 C;
    ${g}
    void main(){
      vec2 g = floor(gl_FragCoord.xy);
      vec2 disp = (texture2D(D, gl_FragCoord.xy / R).xy - .5) * .5;
      float j = .35 + 1.3 * h(g + 1.7);                   // \u0443 \u043A\u0430\u0436\u0434\u043E\u0439 \u043F\u0435\u0441\u0447\u0438\u043D\u043A\u0438 \u0441\u0432\u043E\u044F \xAB\u0438\u043D\u0435\u0440\u0446\u0438\u044F\xBB
      vec2 p = vec2(g.x, R.y - 1. - g.y) / R.y;
      p -= vec2(disp.x * R.x / R.y, -disp.y) * j;
      vec2 q = p * 1.35 + vec2(SEED * 1.9, -SEED * .8);
      float t = T * .02;
      vec2 w = vec2(fbm(q * 1.2 + vec2(t, -t * .6)), fbm(q * 1.2 + vec2(4.7, 2.1) - vec2(t * .7, t)));
      w += PULSE * .45 * vec2(n(q * 4. + T * .8), n(q * 4. - T * .8));
      float f = fbm(q * 1.7 + 2. * w + vec2(0., t * .4));
      float blob = smoothstep(.565, .655, f);               // \u043F\u043B\u043E\u0442\u043D\u044B\u0435 \u043F\u044F\u0442\u043D\u0430
      float r = 1. - abs(fbm(q * 2.6 + 2.8 * w) * 2. - 1.);
      float streak = smoothstep(.84, .97, r) * .75;        // \u0442\u043E\u043D\u043A\u0438\u0435 \u043F\u0440\u043E\u0436\u0438\u043B\u043A\u0438
      float dens = max(blob * .92, streak);
      dens += smoothstep(.51, .565, f) * .035;              // \u043E\u0440\u0435\u043E\u043B \u0432\u043E\u043A\u0440\u0443\u0433 \u043F\u044F\u0442\u0435\u043D
      dens += .0016 * (1. - SPLIT * .8);                                        // \u043E\u0434\u0438\u043D\u043E\u0447\u043D\u044B\u0435 \u043F\u0435\u0441\u0447\u0438\u043D\u043A\u0438

      vec2 s = gl_FragCoord.xy / R;
      dens *= mix(.4, 1., smoothstep(0., .22, s.y));       // \u0437\u0430\u0442\u0443\u0445\u0430\u043D\u0438\u0435 \u043A \u043D\u0438\u0437\u0443, \u043A\u0430\u043A \u043D\u0430 atlantic
      float left = mix(.1, .85, smoothstep(.36, .64, s.x));
      left *= mix(1., .25, smoothstep(.78, .9, s.y) * (1. - smoothstep(.3, .46, s.x)));
      float mask = mix(1., left, SPLIT * (1. - MOB));
      mask *= mix(1., .45, SPLIT * MOB);
      dens *= mask;

      dens *= AMT;
      float on = step(h(g), dens);
      float b = .5 + .65 * h(g + 3.7);
      gl_FragColor = vec4(C * b * on, 1.);
    }`;function h(k){let il=i.createProgram();for(let[mt,Jl]of[[i.VERTEX_SHADER,v],[i.FRAGMENT_SHADER,k]]){let Ut=i.createShader(mt);if(i.shaderSource(Ut,Jl),i.compileShader(Ut),!i.getShaderParameter(Ut,i.COMPILE_STATUS))throw new Error(i.getShaderInfoLog(Ut));i.attachShader(il,Ut),i.deleteShader(Ut)}if(i.linkProgram(il),!i.getProgramParameter(il,i.LINK_STATUS))throw new Error(i.getProgramInfoLog(il));let vt={},Mt=i.getProgramParameter(il,i.ACTIVE_UNIFORMS);for(let mt=0;mt<Mt;mt++){let Jl=i.getActiveUniform(il,mt).name;vt[Jl]=i.getUniformLocation(il,Jl)}return{p:il,u:vt,a:i.getAttribLocation(il,"p")}}let E=h(S),r=h(m),N=i.createBuffer();i.bindBuffer(i.ARRAY_BUFFER,N),i.bufferData(i.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),i.STATIC_DRAW);let y=[],o=0,d=0,s=0;function b(k,il){let vt=i.createTexture();i.bindTexture(i.TEXTURE_2D,vt);let Mt=new Uint8Array(k*il*4);for(let Jl=0;Jl<Mt.length;Jl+=4)Mt[Jl]=128,Mt[Jl+1]=128,Mt[Jl+3]=255;i.texImage2D(i.TEXTURE_2D,0,i.RGBA,k,il,0,i.RGBA,i.UNSIGNED_BYTE,Mt),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MAG_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE);let mt=i.createFramebuffer();return i.bindFramebuffer(i.FRAMEBUFFER,mt),i.framebufferTexture2D(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,vt,0),i.bindFramebuffer(i.FRAMEBUFFER,null),{tex:vt,fb:mt}}let O={split:0,seed:0,pulse:0,mob:0,amt:1},_={split:0,seed:0,amt:1},z={x:.5,y:.5,px:.5,py:.5,active:!1};function $(){u=t.clientWidth,a=t.clientHeight,l.width=Math.ceil(u/c),l.height=Math.ceil(a/c),o=Math.ceil(l.width/5),d=Math.ceil(l.height/5),y.forEach(k=>{i.deleteTexture(k.tex),i.deleteFramebuffer(k.fb)}),y=[b(o,d),b(o,d)],O.mob=u<960?1:0}let R=new ResizeObserver(()=>{$(),Iu()});R.observe(t),$();function at(k){let il=t.getBoundingClientRect();z.x=(k.clientX-il.left)/u,z.y=1-(k.clientY-il.top)/a,z.active||(z.px=z.x,z.py=z.y,z.active=!0)}function le(){z.active=!1}t.addEventListener("pointermove",at),t.addEventListener("pointerleave",le);function k0(k){i.bindBuffer(i.ARRAY_BUFFER,N),i.enableVertexAttribArray(k.a),i.vertexAttribPointer(k.a,2,i.FLOAT,!1,0,0),i.drawArrays(i.TRIANGLES,0,3)}let te=matchMedia("(prefers-reduced-motion: reduce)"),$u=te.matches,P0=performance.now(),Jf=P0;function lo(k){n=0;let il=Math.min(.05,(k-Jf)/1e3);Jf=k;let vt=1-Math.pow(.03,il);O.split+=(_.split-O.split)*vt,O.amt+=(_.amt-O.amt)*vt*1.4,O.seed+=(_.seed-O.seed)*vt*.6,O.pulse*=Math.pow(.2,il);let Mt=(z.x-z.px)*3,mt=(z.y-z.py)*3;z.px=z.x,z.py=z.y;let Jl=y[s],Ut=y[1-s];i.bindFramebuffer(i.FRAMEBUFFER,Ut.fb),i.viewport(0,0,o,d),i.useProgram(E.p),i.activeTexture(i.TEXTURE0),i.bindTexture(i.TEXTURE_2D,Jl.tex),i.uniform1i(E.u.P,0),i.uniform2f(E.u.RES,o,d),i.uniform2f(E.u.M,z.x,z.y),i.uniform2f(E.u.V,$u?0:Mt,$u?0:mt),i.uniform1f(E.u.ASP,u/a),k0(E),s=1-s,i.bindFramebuffer(i.FRAMEBUFFER,null),i.viewport(0,0,l.width,l.height),i.useProgram(r.p),i.bindTexture(i.TEXTURE_2D,Ut.tex),i.uniform1i(r.u.D,0),i.uniform2f(r.u.R,l.width,l.height),i.uniform1f(r.u.T,$u?0:(k-P0)/1e3),i.uniform1f(r.u.SEED,O.seed),i.uniform1f(r.u.PULSE,$u?0:O.pulse),i.uniform1f(r.u.SPLIT,O.split),i.uniform1f(r.u.MOB,O.mob),i.uniform1f(r.u.AMT,O.amt),i.uniform3fv(r.u.C,f),k0(r),!$u&&e&&!document.hidden&&(n=requestAnimationFrame(lo))}function Iu(){cancelAnimationFrame(n),n=0,Jf=performance.now(),e&&!document.hidden&&(n=requestAnimationFrame(lo))}function to(){$u=te.matches,Iu()}let uo=new IntersectionObserver(([k])=>{e=k.isIntersecting,Iu()});return uo.observe(t),document.addEventListener("visibilitychange",Iu),te.addEventListener("change",to),Iu(),()=>{cancelAnimationFrame(n),R.disconnect(),uo.disconnect(),t.removeEventListener("pointermove",at),t.removeEventListener("pointerleave",le),document.removeEventListener("visibilitychange",Iu),te.removeEventListener("change",to),y.forEach(k=>{i.deleteTexture(k.tex),i.deleteFramebuffer(k.fb)}),i.deleteBuffer(N),i.deleteProgram(E.p),i.deleteProgram(r.p)}}
const root=document.getElementById('sphere-root');
if(root){const canvas=document.createElement('canvas');canvas.className='blue-particles';canvas.setAttribute('aria-hidden','true');root.prepend(canvas);try{Nd(canvas)}catch(e){canvas.remove()}
const title=root.querySelector('.sphere-title');if(title){title.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||matchMedia('(prefers-reduced-motion: reduce)').matches)return;const b=title.getBoundingClientRect(),x=(e.clientX-b.left)/b.width*2-1,y=(e.clientY-b.top)/b.height*2-1;title.style.setProperty('--logo-x',`${x*7}px`);title.style.setProperty('--logo-y',`${y*5}px`);title.style.setProperty('--logo-rotate',`${x*1.2}deg`)});title.addEventListener('pointerleave',()=>['--logo-x','--logo-y','--logo-rotate'].forEach(p=>title.style.removeProperty(p)));}}
})();