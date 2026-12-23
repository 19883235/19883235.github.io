// 分层绘制岛屿、松林与倒影，颜色与时间显示全部在设备端生成。
(() => {
  const $ = id => document.getElementById(id);
  const el = $('land');
  const ctx = el.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const palettes = [
    ['暮蓝','#111934','#294377','#8c83ae','#fda98d','#ffdfab','#70668e','#554d78','#34365f','#192947','#101a31','#080f22','#615b83','#2b4267','#071528','#fff1c5'],
    ['晨雾','#234d72','#5299b7','#a6cbd0','#ffd4a6','#ffe9ab','#7d9da5','#57828f','#346674','#16465a','#123141','#0a202b','#99b9bb','#407688','#0a283c','#ffefba'],
    ['星野','#030b1c','#0b1e42','#174960','#369985','#75cbb6','#22687b','#174660','#153451','#0a223c','#07172b','#040f22','#1a5c72','#11304c','#030d20','#d9fff8']
  ];
  let mode = +localStorage.getItem('isle.tone') || 0;
  if (!palettes[mode]) mode=0;
  let frame=0, W=0,H=0, base, rain=[], x=0,y=0;
  function paint() {
    const p=palettes[mode], scale=Math.min(devicePixelRatio||1,2,2400/innerWidth);
    W=innerWidth; H=innerHeight;
    el.width=Math.round(W*scale);el.height=Math.round(H*scale);
    base=document.createElement('canvas');base.width=el.width; base.height=el.height;
    const c=base.getContext('2d'); c.scale(scale,scale);
    let seed=91;
    const r=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    const sky=H*.621, sunX=W*(W<680?.72:.716),sunY=H*.342, R=Math.min(W,H)*.063;
    function grad(a,b,colors) {
      const g=c.createLinearGradient(0,a,0,b);
      colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));return g;
    }
    function haze(a,b,rad,col){
      const g=c.createRadialGradient(a,b,0,a,b,rad);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
      c.fillStyle=g;c.fillRect(a-rad,b-rad,2*rad,2*rad);
    }
    function disk(a,b,s,col){ c.fillStyle=col;c.beginPath();c.arc(a,b,s,0,Math.PI*2);c.fill(); }
    function shape(points,color) {
      c.fillStyle=color;c.beginPath();for(const [a,b] of points)c.lineTo(a,b);
      c.closePath();c.fill();
    }
    c.fillStyle=grad(0,sky,[p[1],p[2],p[3],p[4],p[5]]);c.fillRect(0,0,W,H);
    if(mode===2) {
      for(let i=0;i<190;i++){
        const a=i/190*W, h=Math.sin(a/W*7)*.06*H;
        c.fillStyle=grad(0,H*.47+h,['#80fddb00','#57e1c633','#87efcd00']);
        c.fillRect(a,0,W/180,H*.47+h);
      }
    }
    for(let i=0;i<Math.floor(W*H/2150);i++){
      const b=r()*sky*.78;
      c.globalAlpha=(.1+.78*r())*(1-b/sky);
      disk(r()*W,b,r()**4*1.2+.3,'#fff');
    }
    c.globalAlpha=1;
    haze(sunX,sunY+R,R*6.8,p[5]+'5a');haze(sunX,sunY,R*2.4,p[5]+'55');
    disk(sunX,sunY,R,p[15]);
    c.strokeStyle='#ffffff38';c.lineWidth=.7;
    for(let i=1;i<=2;i++){c.beginPath();c.arc(sunX,sunY,R*(1+i*.16),0,Math.PI*2);c.stroke()}
    for(let i=0;i<44;i++){
      const a=r()*W,b=(.31+.23*r())*H,d=W*(r()*.15+.025);
      c.globalAlpha=.04+r()*.13;
      shape([[a-d,b],[a-d*.2,b-r()*H*.009],[a+d,b],[a+d*.31,b+H*.002]],p[15]);
    }
    c.globalAlpha=1;
    // 山峦轮廓由不同尺度的折线叠加。
    function ridge(points, noise){
      const out = [];
      function mid(a,b,u,v,n) {
        if (u-a < 2){out.push([a,b]);return}
        const m=(a+u)/2,t=(b+v)/2+(r()-.5)*n;
        mid(a,b,m,t,n*.59);mid(m,t,u,v,n*.59);
      }
      for(let i=1;i<points.length;i++) {
        const [a,b]=points[i-1],[u,v]=points[i];mid(a*W,b*H,u*W,v*H,noise*H)
      }
      return out;
    }
    function pine(a,b,h,col){
      const d=h*(r()*.095+.1);c.fillStyle=col;c.fillRect(a-h*.012,b-h*.67,h*.024,h*.7);
      for(let i=0;i<5;i++){
        const t=b-h+i*h*.129,w=d*(.35+i*.16);
        shape([[a,t],[a-w,t+h*.34],[a,t+h*.3],[a+w,t+h*.35]],col);
      }
    }
    function hills(points,col,n,trees=0,floor=sky){
      const line=ridge(points,n);
      shape([...line,[line.at(-1)[0],floor],[line[0][0],floor]],col);
      if(trees) for(const [a,b] of line) if(r()<.68) pine(a,b+3,trees*(r()**3+.25),col);
    }
    hills([[0,.35],[.08,.4],[.17,.34],[.29,.45],[.35,.425],[.47,.52],[.59,.405],[.605,.419],[.646,.38],[.735,.475],[.84,.37],[.9,.39],[1.01,.27]],p[6],.047);
    hills([[0,.465],[.145,.38],[.26,.47],[.39,.445],[.51,.56],[.62,.475],[.69,.495],[.81,.42],[.875,.45],[1.01,.373]],p[7],.034);
    hills([[0,.41],[.12,.467],[.21,.457],[.32,.522],[.476,.582],[.565,.565],[.627,.59],[.8,.507],[.923,.446],[1.01,.41]],p[8],.025,H*.008);
    hills([[0,.452],[.08,.513],[.15,.515],[.255,.566],[.395,.608],[.54,.622]],p[9],.02,H*.026);
    hills([[.64,.622],[.76,.59],[.823,.552],[.89,.539],[1.01,.464]],p[9],.014,H*.022);
    c.fillStyle=grad(sky,H,[p[12],p[13],p[14]]);c.fillRect(0,sky,W,H-sky);
    c.save();c.translate(0,2*sky);c.scale(1,-1);c.globalAlpha=.37;
    c.drawImage(base,0,0,base.width,sky*scale,0,0,W,sky);c.restore();
    for(let i=0;i<1500;i++){
      const b=r()*(H-sky),a=r()*W;
      const bright=Math.abs(a-sunX)<(r()+.09)*(R+b*.6);
      c.fillStyle=bright?p[15]:p[15]+'a0';c.globalAlpha=(1-b/(H-sky))*(bright?.51:.16)*r();
      c.fillRect(a,sky+b,W*.005+r()*W*.029,.6+r()*1.15);
    }
    c.globalAlpha=1;
    hills([[.785,.722],[.846,.69],[.895,.654],[.956,.64],[1.01,.57]],p[10],.01,H*.048,H*.727);
    const hx=.872*W,hy=.68*H,d=Math.min(W,H)*.031;
    c.fillStyle=p[11];c.fillRect(hx-d*.55,hy-d*.7,d*1.3,d*.8);
    shape([[hx-d*.8,hy-d*.6],[hx-d*.2,hy-d*1.24],[hx+d*.53,hy-d*1.24],[hx+d,hy-d*.6]],p[11]);
    for(let i=0;i<3;i++){const a=hx+d*(i*.4-.38);c.fillStyle='#ffce7e';c.fillRect(a,hy-d*.45,d*.18,d*.25);haze(a,hy-d*.31,d*.9,'#ffb25255')}
    for(let i=0;i<18;i++){c.fillStyle='#ffcd7644';c.fillRect(hx+(r()-.5)*d*1.2,hy+d*1.55+r()*d*2,r()*d*.55,1)}
    hills([[0,.61],[.043,.691],[.11,.735],[.177,.75],[.27,.806],[.395,.839]],p[10],.014,H*.052,H*.842);
    hills([[0,.739],[.125,.839],[.207,.858],[.32,.93],[.46,.98],[.57,1.01],[.77,.95],[.915,.81],[1.01,.77]],p[11],.027,H*.038,H+4);
    [[.028,.79,.36],[.071,.82,.216],[.096,.827,.286],[.133,.864,.165],[.902,.855,.141],[.932,.829,.232],[.967,.834,.285],[.997,.81,.34]].forEach(([a,b,h])=>pine(a*W,b*H,Math.min(W,H)*h,p[11]));
    for(let i=0;i<Math.min(97000,W*H*.09);i++){
      c.fillStyle=r()>.5?'#ffffff0b':'#0000000b';c.fillRect(r()*W,r()*H,1,1);
    }
    rain = Array.from({length:56},()=>[r()*W,r()*H*.37,r()*7]);
    if($('tone')) $('tone').title='切换壁纸 · '+p[0];
    ctx.drawImage(base,0,0);
  }
  function animate(){
    if(document.hidden||reduce.matches)return;
    ctx.drawImage(base,0,0);
    const z=el.width/W;ctx.save();ctx.scale(z,z);
    const t=performance.now()*.001;
    for(const [a,b,v] of rain){
      ctx.globalAlpha=.4+.38*Math.sin(v+t*.8);
      ctx.fillStyle='#fff';ctx.fillRect(a,b,1.5,1.5);
      ctx.fillStyle='#ffedcb';ctx.fillRect(a*.44+W*.457+Math.sin(v+t*.2)*10,H*.635+b*.67,Math.max(0,Math.cos(t*.72+v)*12),.84);
    }
    ctx.globalAlpha=.16;ctx.strokeStyle='white';ctx.lineWidth=1;
    if(frame>0) {
      ctx.beginPath();ctx.arc(x,y,74-frame,0,Math.PI*2);ctx.stroke();frame-=2;
    }
    ctx.restore();
  }
  function clock(){
    const d=new Date();
    if($('clock')) $('clock').textContent=d.toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
    if($('date')) $('date').textContent=d.toLocaleDateString('zh-CN',{month:'long',day:'numeric',weekday:'long'});
  }
  $('tone')?.addEventListener('click',()=>{mode=(mode+1)%3;localStorage.setItem('isle.tone',mode);paint()});
  el.onclick=e=>{frame=72;x=e.clientX;y=e.clientY};
  let id;addEventListener('resize',()=>{clearTimeout(id);id=setTimeout(paint,120)});
  clock();paint();setInterval(clock,5000);setInterval(animate,80);
})();
