// One deterministic timeline shared between the player and offline renderer.
function makeFilm(ctx,images){
const {sin,cos,PI,round,max,min,floor}=Math,tau=PI*2,W=360,H=640;
const ink='#10092e',mint='#79ffec',pink='#ff94be',white='#fff6df',gold='#ffdf6c',blue='#a09af4';
const cap=v=>min(1,max(v,0)), ease=v=>cap(v)**2*(3-2*cap(v));
let time=0,seed=12927;
const random=()=>((seed=16807*seed%2147483647)/2147483647);
const specks=Array.from({length:175},()=>[random()*360,random()*640,random(),random()*6]);
function rect(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(round(x),round(y),round(w),round(h))}
const box=(...p)=>rect(ctx,...p);
function fade(a,draw){if(a<=0)return;ctx.save();ctx.globalAlpha*=cap(a);draw();ctx.restore()}
function light(x,y,r,color,p=1){
 fade(p,()=>{const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color+'00');box(x-r,y-r,2*r,2*r,g)})
}
function text(str,x,y,size,color=white,shadow=ink,limit=330){
 ctx.font=size+'px Jersey';ctx.textAlign='center';ctx.textBaseline='middle';
 const w=Math.min(1,limit/ctx.measureText(str).width);
 ctx.save();ctx.translate(round(x),round(y));ctx.scale(w,1);
 if(shadow){ctx.fillStyle=shadow;ctx.fillText(str,0,max(1,round(size*.07)))}
 ctx.fillStyle=color;ctx.fillText(str,0,0);ctx.restore()
}
function twinkle(x,y,r,c){box(x-r,y-1,2*r,2,c);box(x-1,y-r,2,r*2,c)}
function stars(){
 for(const [x,y,s,a] of specks){
  fade(.48+.46*sin(a+time*2),()=>{if(s>.91)twinkle(x,y,3,white);else box(x,y,1+s,1+s,s>.7?gold:'#cbcafa')})
 }
}
function night(){
 box(0,0,W,H,'#09062c');light(180,310,286,'#41217a',.82);stars()
}
function tag(x,y,w,h,col){
 box(x+5,y,w-10,h,col);box(x,y+5,w,h-10,col);
 box(x+6,y+2,w-12,h-4,ink);box(x+2,y+6,w-4,h-12,ink)
}
function band(y=0,h=220){
 const v=ctx.createLinearGradient(0,y,0,y+h);
 v.addColorStop(0,'#080323cf');v.addColorStop(1,'#08032300');box(0,y,W,h,v)
}
function pixels(rows,pal,x,y,u){
 ctx.save();ctx.translate(Math.round(x-rows[0].length*u/2),Math.round(y-rows.length*u/2));ctx.scale(u,u);
 rows.forEach((row,i)=>[...row].forEach((p,j)=>{if(pal[p]){ctx.fillStyle=pal[p];ctx.fillRect(j,i,1.05,1.05)}}));ctx.restore()
}
function mochi(x,y,w){
 const flap=Math.round(Math.sin(time*19)*1.5);
 const u=w/14;
 for(const d of [-1,1]){
  rect(ctx,x+d*7*u-1.5*u,y+flap*u,3*u,2*u,white);
  rect(ctx,x+d*6*u-1.5*u,y+u+flap*u,3*u,u,'#abbcff')
 }
 pixels([' p       p ',' ppp   ppp ',' pwwpppwwp ','pwwwwwwwwwp','pwXXwwwXXwp','pwXXwwwXXwp','prrwXXXwrrp',' pwwrwrwwp ','   ppppp   '],{p:'#ff71b9',w:'#ffe2ef',X:'#2a1031',r:'#ff89ac'},x,y,u)
}
function pet(x,y,w){
 const u=w/14;mochi(x,y,w);
 for(let j=0;j<5;j++)box(x-u*(.5+j*.5),y-(9-j)*u,(j+1)*u,u,j%2?pink:gold);
 twinkle(x,y-9.3*u,u*.9,white)
}
function intro(){
 const t=time;
 night();
 for(let y=0;y<640;y+=4)box(0,y,W,1,'#0d06302a');
 text('31  ·  DIC  ·  2026',180,97,22,blue);
 text('23:59',180,153,86,white,'#843774');
 const ok=t>=4.95;
 const x=180+(t>2.45&&t<4.6?sin(t*65)*3:0);
 light(180,285,100,ok?'#56fff7':'#fb58cd',.18);
 pet(x,290+sin(t*4)*6,102);
 if(t>2.38&&t<4.67)for(let i=0;i<4;i++){
  const a=271+i*17;
  if(sin(t*21+i)>0)box(x-75+40*sin(t*50+i),a,66,2,i%2?'#de47b6':'#93dff9')
 }
 tag(27,369,306,126,ok?mint:'#8378d4');
 text(ok?'¡Conexión establecida!':'Conectando con 2027…',180,400,26,ok?mint:white);
 const prog=ok?20:t<2.25?floor(t*8):t<4.5?18:19;
 for(let i=0;i<20;i++)box(51+13*i,426,10,16,i<prog?(ok?mint:t<2.25?gold:'#ff7088'):'#352862');
 text(ok?'Kat está en línea':t<2.25?'Buscando a Kat…':t<3.55?'Ping de Kat: 999 ms':'Intentando de nuevo…',180,468,22,ok?white:t<2.25?blue:pink);
 if(t>4.95)for(let i=0;i<16;i++){let a=i*tau/16,r=37+(t-4.95)*105;fade(1-(t-4.95),()=>twinkle(180+r*cos(a),276+r*sin(a),4,gold))}
}
// Pixel rig, local grid. Build color runs, outline the silhouette, then draw at integer resolution.
function actor(x,y,scale,crimson,dir,step,walk,hi){
 const u=scale, C=crimson, beat=walk*sin(step), t=time-6;
 ctx.save();ctx.fillStyle='#14052493';ctx.beginPath();ctx.ellipse(x,y+1,41,8,0,0,tau);ctx.fill();ctx.restore();
 const grid=new Map(),key=(a,b)=>(b+20)*100+a+45,edge='#171024',dusk='#2a1e3c';
 let ox=0,oy=0;
 function q(a,b,w,h,c){for(let j=0;j<h;j++)for(let i=0;i<w;i++)grid.set(key(round(a+ox)+i,round(b+oy)+j),c)}
 function line(x1,y1,x2,y2,color,w=1){
  const n=max(1,Math.abs(x1-x2),Math.abs(y1-y2));for(let j=0;j<=n;j++)q(x1+j*(x2-x1)/n,y1+j*(y2-y1)/n,w,w,color)
 }
 function poly(col,...pts){
  let lo=88,hi=-88;for(let j=1;j<pts.length;j+=2){lo=min(lo,pts[j]);hi=max(hi,pts[j])}
  for(let b=lo;b<hi;b++){
   const xs=[];for(let j=0;j<pts.length;j+=2){
    let k=(j+2)%pts.length,dy=pts[k+1]-pts[j+1],f=(b+.5-pts[j+1])/dy;
    if(f>=0&&f<1)xs.push(round(pts[j]+(pts[k]-pts[j])*f))
   }
   xs.sort((a,b)=>a-b);for(let j=0;j<xs.length;j+=2)q(xs[j],b,xs[j+1]-xs[j],1,col)
  }
 }
 const [shade,base,mid,ray,shine]=C?['#65517e','#9082b3','#baafe1','#e0dcff','#fffbff']:['#402333','#653342','#924d54','#c57670','#ffb995'];
 const skin='#ffdbbe',blush='#fb8e89',metal='#bfb9df',cloth='#3c334c',slate='#544966';
 // Boots and trouser legs
 for(let d of [1,-1]){
  const f=d*beat,dx=round(2.5*f),lift=round(3*walk*max(0,d*cos(step)));
  let k=d*3+dx;
  line(d*3-2,34,k-2,38-lift,edge,5);
  line(d*3-2,33,k-2,36-lift,d===1?cloth:dusk,4);
  q(k-2,37-lift,5,1,slate);q(k-3,38-lift,6,4,edge);q(k-2,38-lift,4,2,cloth);
  q(k-2,39-lift,3,1,metal);q(k-2,41-lift,7,3,edge);q(k-1,41-lift,5,1,slate);q(k-2,43-lift,7,1,'#88719e');
 }
 oy=-round(Math.abs(beat)*1.45+(.5+.5*cos(time*3.8))*(1-walk)*.68);
 // Coat, lace, sash, chain, belt buckle
 poly(edge,-6,25,6,25,7,30,6,34,8,37,-8,37,-6,33);
 poly(cloth,-5,25,6,26,5,31,6,34,-5,34,-4,30);
 q(-4,27,8,6,dusk);q(-2,26,6,2,skin);
 line(-4,27,0,30,metal);line(4,27,1,30,metal);q(0,30,2,2,white);
 q(-6,32,13,3,edge);q(-5,33,11,1,slate);q(0,32,4,3,metal);q(1,33,2,1,edge);
 if(C){
  line(5,27,-4,35,slate);line(6,27,-3,35,edge);q(-7,32,7,6,edge);q(-6,33,5,4,metal);q(-6,34,5,2,white);q(-5,34,1,2,edge);q(-3,34,1,2,edge);q(-5,36,3,1,white)
 }else{
  for(let j=0;j<6;j++)q(-6+j,33+round(sin(j*.6)*2),1,1,metal)
 }
 for(const d of [-1,1]){
  const wave=d>0?hi:0;
  const k=round(d*7-d*beat*2+wave*3),b=30-round(wave*3);
  const hand=round(d*8-d*beat*3+wave*9),wrist=round(34-wave*12-Math.abs(beat)*2);
  line(d*5-2,26,k-2,b,edge,5);line(k-2,b,hand-2,wrist-2,edge,5);
  line(d*5-1,26,k-1,b,cloth,3);line(k-1,b,hand-1,wrist-2,dusk,3);
  q(hand-2,wrist-1,5,1,slate);q(hand-1,wrist,3,3,blush);q(hand-1,wrist,3,2,skin);q(hand-2,wrist,1,2,skin);if(wave>.4){q(hand-2,wrist-2,4,3,skin);q(hand-1,wrist-3,1,2,skin);q(hand+1,wrist-3,1,2,skin)}
 }
 ox=round(walk*.9);oy+=round(.55*sin(t*4+(C?0:2)));
 const flutter=round(sin(t*5)*1.1-walk);
 // Back locks, with independently moving tips.
 if(C){
  for(const d of [-1,1]){
   for(let j=0;j<3;j++){
    const k=15-j*2,y0=21+j*4,tip=d*(k+1)+flutter;
    poly(shade,d*8,12,d*k,y0-2,tip,y0-4,d*(k-1),y0+1,d*(k-4),y0+1,d*6,y0-1);
    line(d*(k-5),y0-3,d*(k-2),y0,mid,2);line(d*(k-2),y0,tip,y0-3,ray)
   }
  }
 }
 poly(shade,-12,9,9,7,13,13,13,20,10,26,4,26,-2,25,-10,27,-13,23);
 // Face
 q(-9,10,21,13,'#dd857d');q(-8,16,19,8,skin);q(-6,22,15,3,skin);q(-3,24,10,2,skin);
 q(-10,19,3,4,blush);q(-10,19,2,2,skin);
 const laugh=C?(t>5.45&&t<6.6):(t>8.22&&t<10.05);
 const blink=laugh||((t+(C?.6:0))%2.6<.14);
 for(let j of [-4,7]){
  q(j-2,22,4,1,blush);
  if(blink){q(j-1,19,3,1,edge);q(j-2,20,1,1,edge);q(j+2,20,1,1,edge)}
  else{
   q(j-2,17,4,1,edge);q(j-1,18,3,4,edge);q(j-1,18,1,1,white);
   q(j,20,2,1,C?'#e84c86':'#954b70');q(j,21,1,1,C?'#ffa7c4':'#e394a2');
   q(j+(j<0?-3:2),16,1,1,edge)
  }
 }
 if(laugh||((C&&t>4.7&&t<8.23)&&sin(t*17)>0)){q(0,22,4,2,'#722d4f');q(1,23,2,1,'#ff7996')}
 else{q(0,22,1,1,shade);q(1,23,2,1,shade);q(3,22,1,1,shade)}
 if(C){
  // Eye patch on the viewer's left.
  const p=dir>0?-4:7;
  q(p-4,16,8,5,edge);q(p-3,21,6,1,edge);q(p-3,17,6,3,'#30293e');q(p-2,17,4,1,slate);
  line(p,17,p+(dir>0?11:-11),11,edge,2)
 }
 // Layered chibi hair
 poly(base,-13,19,-14,13,-13,8,-10,5,-4,2,4,2,10,5,13,10,14,17,12,23,10,25,11,16,8,14,1,15,-6,15,-9,24,-12,22);
 poly(mid,-13,14,-12,9,-9,6,-5,4,0,3,6,4,10,7,12,11,8,12,4,9,1,11,-2,10,-7,14);
 line(-10,7,-6,4,ray);line(-5,4,2,3,ray);line(4,4,8,6,ray);
 poly(mid,-13,11,-10,10,-9,17,-9,22,-7,25,-12,23);
 line(-12,13,-11,20,ray);line(-12,20,-10,23,base);q(-12,11,1,3,shine);
 if(C){
  for(let i=-2;i<=2;i++){
   const k=i*4;
   poly(shade,k-3,8,k+3,8,k-2,16+(i===0?2:0),k-3,14);
   poly(mid,k-3,7,k+3,7,k-2,15+(i===0?2:0),k-3,12);
   poly(ray,k-1,7,k+2,7,k-2,14,k-2,11)
  }
  poly(ray,4,4,10,6,15,10,10,9,13,14,7,11,5,9);
  poly(mid,-5,5,-11,4,-8,7,-16,10,-11,11,-14,16,-9,12);
  line(-11,9,-9,13,edge,2);line(-11,9,-10,12,white);
  line(-14,10,-12,14,shade,2);line(-14,10,-13,12,white);
  const z=-2+round(sin(t*3)*.6);
  q(-12,z,25,1,edge);q(-9,z+1,18,1,shade);q(-8,z-1,17,1,edge);
  for(const j of [-9,0,9]){
   const h=j===0?4:2;
   q(j,z-h,1,h*2,edge);q(j-1,z-1,3,2,edge);q(j,z-1,1,1,'#f182cf')
  }
 }else{
  for(let i=-2;i<=2;i++){
   const k=i*4+1;
   poly(shade,k-2,8,k+2,8,k+2,15,k-3,16);
   poly(mid,k-1,6,k+1,6,k+2,14,k-1,15,k-2,14);
   line(k-2,10,k-1,9,ray);
   if(i===1||i===-2)q(k,9,2,1,shine);
   if(i===0||i===2)line(k+1,7,k,14,base)
  }
  poly(base,-9,15,-6,8,-8,18,-9,22,-11,18);
  poly(base,11,10,13,17,10,22,11,19);
  line(-9,13,-10,18,mid);line(-12,22,-9,25,mid);
  line(12,16,11,21,ray);q(11,22,1,1,shine);
  line(-2,3,1,0,shade,2);line(1,0,4,0,mid);line(4,0,5,2,ray);
  line(10,9,11,13,ray);line(5,5,9,7,ray);q(-11,8,1,1,shine);q(-8,8,3,1,ray);q(-6,7,2,1,shine);
  q(-12,17,2,1,shade);q(-13,18,4,1,gold);q(-12,21,1,1,white)
 }
 for(const p of [[-4,6],[-3,5],[4,7],[6,8],[-10,10]])q(...p,2,1,ray);
 if(time>=59){
  const p=time-59;
  if(C){
   // Two-colour fool's cap, gold bells and a contrasting rim.
   const violet='#9d53f6',green='#4eee99';
   const bend=round(sin(step)*walk+sin(p*6)*.7);
   poly('#572194',-14,7,-16,-3,-20,0,-16,-8,-10,-9,-2,-6,1,5);
   poly(violet,-14,4,-15,-5,-20,0,-16,-8,-11,-8,-5,-5,-1,4);
   poly('#198361',-3,5,2,-8,9,-12,16,-11,20,-2,13,-6,10,5);
   poly(green,-2,4,3,-8,9,-11,16,-10,19,-3,13,-8,8,4);
   for(const [a,b] of [[-20,bend],[19,-3-bend]]){
    q(a-1,b,3,3,'#fa932f');q(a-1,b,2,2,gold);q(a-1,b,1,1,white)
   }
   q(-13,3,25,4,edge);q(-12,4,23,2,gold);
   for(let i=-10;i<=10;i+=4)q(i,4,2,2,violet)
   if(p>8.25&&p<11.4){q(-9,15,2,4,'#66dfff');q(-9,16,1,1,white)}
  }else if(p>=7.5){
   for(let i=-4;i<=4;i++){
    const a=i*3,b=round(-4-5*Math.abs(sin(i*3.9+1)));
    poly(shade,a-4,8,a*1.6,b,a+4,7);poly(mid,a-2,7,a*1.6,b+2,a+2,7);
    line(a,5,round(a*1.45),b+4,base)
   }
   for(const d of [-1,1]){
    poly(shade,11*d,9,20*d,4,12*d,14,19*d,13,11*d,20);
    poly(mid,11*d,10,17*d,7,11*d,14)
   }
   for(const a of [-4,7]){
    q(a-2,16,5,6,skin);
    if(p<8.27){line(a-2,17,a+2,21,edge);line(a-2,21,a+2,17,edge)}
    else if(p<9.72)q(a-1,19,2,2,edge);
    else{line(a-2,17+(a>0?2:0),a+2,17+(a>0?0:2),edge);q(a-1,19,3,2,'#b62c4e')}
   }
   q(-1,22,6,2,skin);q(0,22,4,p>9.72?2:1,edge)
  }else if(p>5.95){
   for(const a of [-4,7]){q(a-1,18,3,3,gold);q(a,17,1,5,white);q(a-2,19,5,1,white)}
  }
 }
 // Silhouette and fill are rendered on the same grid without fractional seams.
 ctx.save();ctx.translate(round(x),round(y));ctx.scale(dir*u,u);
 for(const [k] of grid){
  const a=k%100-45,b=floor(k/100)-64;
  for(const [d,e] of [[1,0],[-1,0],[0,1],[0,-1]])if(!grid.has(k+d+100*e))box(a+d,b+e,1,1,edge)
 }
 for(const [k,col] of grid)box(k%100-45,floor(k/100)-64,1,1,col);
 ctx.restore()
}
function dialogue(name,lines,who){
 const col=who?mint:pink;
 tag(21,107,318,113,col);text(name,180,132,22,col);
 lines.forEach((line,i)=>text(line,180,164+i*28,26,white,null,292));
 for(let i=0;i<5;i++)box((who?247:98)+i*2,218+i*2,18-i*4,2,col)
}
function street(){
 const t=time-6;
 ctx.drawImage(images.street,-562*ease(t/5.85),0,1138,640);
 box(0,0,W,H,"#27104128");
 band(0,280);
 const walk=1-ease((t-4)/1.4)+ease((t-9.65)/.3);
 const go=ease((t-9.5)/2.65)*425;
 const kat=76+25*ease(t/5)+go;
 const c=502-245*ease((t-3.1)/1.85)+go;
 actor(kat,565,4,false,1,t*10,walk,0);
 actor(c,565,4,true,t<9.72?-1:1,t*11,(t<5.5?1:0)+ease((t-9.6)/.3),ease((t-5.08)*5)*ease((6.65-t)*5)*(.99+.15*sin(t*14)));
 pet(kat-37+114*ease(t/6),308+12*sin(t*3),62);
 if(t<4.55){
  fade(ease(t*3)*ease((4.55-t)*3),()=>{
   text('Una última noche',180,92,43,gold,'#481640');text('31 de diciembre  ·  23:59',180,132,21)
  })
 }else if(t<8.35)dialogue('Crimson',['Vamos, linda, que el lag','nos hará llegar tarde.'],true);
 else if(t<10.35)dialogue('Kat',['JAJAJA','¡Ya voy, ya voy!'],false);
 for(let i=0;i<42;i++){
  const [x,y,s,a]=specks[i];fade(.68,()=>box((x+720-t*22+sin(t+a)*14)%360,(y+t*(25+s*25))%640,s*4+1,3,i%2?gold:pink))
 }
}

function flash(p,color=white){fade(p,()=>box(0,0,W,H,color))}
function roof(){
 ctx.drawImage(images.roof,0,0,W,H);
 for(const [x,y,r,a] of specks){
  if(y<215&&r>.53)fade(.5+.5*sin(time*3+a),()=>twinkle(x,y,1+r*2,white));
  if(y>305&&y<345)fade(.35+.33*sin(time*5+x),()=>box(x+sin(time*2+a)*3,y,2+6*r,1,white))
 }
 for(const [x,y] of [[22,540],[338,540],[179,485],[39,592],[315,590]])light(x,y,22+4*sin(time*5),'#ffac37',.28);
}
const hues=['#ff6098','#6ce6ff','#ffcf50','#ffa3f4','#a0ffcb','#fff4ad'];
const shells=[
 [31,180,108,126,2],[31.32,11,176,60,0],[31.57,349,145,66,1],
 [32.16,25,41,52,3],[32.55,343,49,56,4],[33.04,33,215,56,2],
 [33.41,329,226,49,0],[33.91,38,112,66,1],[34.22,298,86,87,2],
 [34.66,52,157,79,1],[34.89,296,149,97,2],[35.48,128,66,86,5],
 [35.95,228,112,141,1],[36.52,58,166,118,2],[36.71,316,177,112,0],
 [37.08,180,88,137,3],[37.64,178,150,152,2],
 [38.12,34,136,103,3],[38.33,344,182,129,1],[39.02,172,123,150,0],
 [39.8,76,163,99,2],[40.11,296,165,105,4],[40.65,194,56,92,1],
 [41.15,175,131,141,2],[41.68,10,122,94,3],[41.82,344,126,104,5],[42.06,188,96,143,2]
];
const sparks=Array.from({length:125},(_,i)=>[i*tau/125,.75+random()*.3,random(),random()]);
// Choreographed aerial shells, sampled along the outlines of the designs.
const shapes=[];
function trace(start,cx,cy,col,paths){
 const points=[];
 for(const path of paths){
  for(let i=2;i<path.length;i+=2){
   const dx=path[i]-path[i-2],dy=path[i+1]-path[i-1],n=Math.ceil(Math.hypot(dx,dy)/4);
   for(let j=0;j<n;j++)points.push([path[i-2]+dx*j/n,path[i-1]+dy*j/n,random(),random()])
  }
 }
 shapes.push({start,cx,cy,col,points})
}
trace(31.03,180,108,'#ff79be',[
 [-65,-5,-61,-53,-30,-30,-13,-33,13,-33,30,-30,61,-53,65,-5,70,10,64,28,48,41,20,48,-20,48,-48,41,-64,28,-70,10,-65,-5],
 [-77,11,-97,6],[-76,21,-96,25],[77,11,97,6],[76,21,96,25]]);
trace(31.03,180,108,'#ffce63',[
 [-39,9,-33,2,-26,2,-20,9],[20,9,26,2,33,2,39,9],[-14,18,-10,23,-5,23,0,18,5,23,10,23,14,18],[-3,13,3,13,0,17,-3,13]]);
trace(32.22,180,206,'#54f5ff',[
 [-68,22,-68,-22,-37,22,-37,-22],[-17,-22,0,0,17,-22],[0,0,0,22],[33,22,51,-22,69,22],[40,7,62,7]]);
function designs(){
 ctx.save();ctx.globalCompositeOperation='lighter';
 for(const {start,cx,cy,col,points} of shapes){
  const age=time-start;
  if(age<0||time>34.56)continue;
  const decay=ease((time-33.86)/.7);
  for(const [dx,dy,a,b] of points){
   const p=1-(1-cap(age/(.42+.23*a)))**3;
   const x=cx+dx*p+(a-.5)*decay*68,y=cy+dy*p+decay*(19+b*51);
   const power=(1-decay)*(.8+.19*sin(time*11+b*31));
   if(p<.99){
    ctx.strokeStyle=col;ctx.lineWidth=1;ctx.globalAlpha=power*.74;
    ctx.beginPath();ctx.moveTo(cx+dx*p*.72,cy+dy*p*.72);ctx.lineTo(x,y);ctx.stroke()
   }
   ctx.globalAlpha=power;
   light(x,y,8,col,.48);box(x-1.5,y-1.5,3,3,col);box(x-1,y-1,2,2,white);
   if(sin(12*time+a*43)>.968)twinkle(x,y,4,white)
  }
 }
 ctx.restore()
}
function dino(x,y){
 const rows=['         ggggg  ','        gllglgg ','       glllglllG','       glllllllg','       gllygggg ','       glly     ','       glly     ','      gglyy     ','   ggglllyy     ','g gllllllly     ','gglllllllyy     ',' ggglglgly      ','   ggg ggg      '];
 pixels(rows,{g:'#48b994',l:'#8ef7b0',y:'#ffed97',G:'#6cdca7'},x,y,2);
 box(x+6,y-10,2,2,ink)
}
function fireworks(){
 ctx.save();ctx.globalCompositeOperation='lighter';
 for(const [start,x,y,r,k] of shells){
  const age=time-start,col=hues[k];
  if(age<-.62||age>1.83)continue;
  if(age<0){
   for(let i=0;i<12;i++){
    const p=(-age+i*.009)/.62;
    fade((1-i/12)*cap(1-p),()=>box(x+(180-x)*p*.42,y+(264-y)*p*p,2,4,col))
   }
   continue
  }
  light(x,y,r*1.45,col,.32*cap(1-age*1.46));
  light(x,y,r*.51,white,cap(1-age*6));
  light(180,320,280,col,.13*cap(1-age*2.65));
  for(const [a,v,m,n] of sparks){
   const life=1.11+.68*m;if(age>life)continue;
   const rot=a+x,dx=cos(rot)*r*v,dy=sin(rot)*r*v;
   const alpha=cap((life-age)*2.35);
   ctx.fillStyle=m>.83?white:col;
   for(let i=0;i<(k===3?3:9);i++){
    let t=age-i*(.015+.008*n);if(t<0)break;
    const d=(1-Math.exp(-3.2*t))*(n<.2?.56:1);
    ctx.globalAlpha=alpha*(1-i/9)*(i===0?1:.83);
    const size=i===0&&n>.58?3:i<4?2:1;
    ctx.fillRect(round(x+dx*d),round(y+dy*d+31*t*t),size,size)
   }
  }
  ctx.globalAlpha=1
 }
 ctx.restore()
}
function streamers(t){
 for(const [x,y,r,a] of specks){
  const pos=(y+(t*(74+r*107)))%680-20;
  if(pos>t*202)continue;
  const col=hues[floor(a)];
  ctx.save();ctx.translate(x+14*sin(a+t*3),pos);ctx.rotate(t*(r*7)+a);
  box(0,0,1+2*absin(a+t*7),3+r*5,col);ctx.restore()
 }
}
function absin(x){return Math.abs(sin(x))}
function clock(){
 const t=time;
 if(t<26){
  if(t<20){
   const p=ease((t-18)/1.7),w=(1-p)*184;
   box(0,0,w,640,'#181138');box(360-w,0,w,640,'#181138');
   if(w>2){box(w-2,0,2,640,mint);box(360-w,0,2,640,mint)}
  }
  fade(ease((t-19.19)*3)*ease((22.4-t)*3),()=>message(['Justo a tiempo,','corazón de melocotón.'],97,31,gold));
  fade(ease((t-22.39)*3)*ease((25.99-t)*3),()=>message(['Ojalá te haya quedado','hermoso el peinado.'],97,31,white));
  const f=(t-21.55)/1.36;
  if(f>0&&f<1)for(let j=0;j<26;j++)fade((1-j/26)*sin(PI*f),()=>box(333-f*310+j*3,8+f*176-j*1.7,3,1.8,white));
  return
 }
 if(t<31){
  const n=floor(t),p=t-n;
  flash(.09,'#080422');
  for(let i=0;i<40;i++){
   const a=i/40*tau-PI*.5;
   const r=84+3*ease(p*6);
   box(178+r*cos(a),136+r*sin(a),4,4,i<40*(1-p)?gold:'#6355ac')
  }
  text(String(31-n),180,135,142+32*(1-ease(p*4)),white,'#9c367e');
  text('23:59:'+(n+29),180,259,28,gold);
 }
}
function message(lines,top,size=31,color=white){
 lines.forEach((s,i)=>text(s,180,top+i*size*1.06,size,color,'#170c43',320))
}
function memory(second){
 night();fade(.34,()=>streamers(time-37));
 const hold=second?time-47:time-43.35;
 const p=1-(1-cap(hold/.6))**3;
 const roll=second?1:-1;
 ctx.save();ctx.translate(180+roll*295*(1-p),342+50*(1-p)+4*sin(hold*2));
 ctx.rotate(roll*(.076+(1-p)*.21));
 box(-132,-144,270,313,'#0a051d');box(-135,-151,270,312,'#fff6e4');box(-126,-142,252,250,ink);
 ctx.save();ctx.beginPath();ctx.rect(-126,-142,252,250);ctx.clip();
 if(!second){
  light(0,-20,167,'#c5133d',.63);
  ctx.fillStyle='#ee4553';ctx.beginPath();ctx.arc(0,-32,86,0,tau);ctx.fill();
  for(let j=0;j<22;j++){const [x,y,s]=specks[j];twinkle(x-180,(y%250)-142,s*3,gold)}
  ctx.drawImage(images.bunny,-115,-126,230,230);
  box(47,51,52,46,'#ad1337');box(43,49,60,10,'#ed1532');box(68,48,9,49,gold);
  for(const d of [-1,1]){ctx.beginPath();ctx.ellipse(72+d*9,43,11,6,d*-.5,0,tau);ctx.strokeStyle=gold;ctx.lineWidth=4;ctx.stroke()}
 }else{
  ctx.drawImage(images.neon,-196,-142,444,250);box(-126,-142,252,250,'#160c5566');
  ctx.drawImage(images.duo,-123,-65,246,164);
  text('KAT vs LAG',0,-105,38,gold)
 }
 ctx.restore();
 text(second?'Dos contra el lag':'El cumple de Kit Kat',0,134,25,ink,null,247);
 ctx.restore()
}
function candy(x,y,s){
 ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.rotate(-.13);
 box(-39,-16,78,32,ink);box(-37,-14,74,28,'#df1035');
 for(const d of [-1,1]){
  box(d*32,-14,2,28,'#a70e2c');box(d*35,-12,1,24,'#ff8276')
 }
 box(-29,-13,58,2,'#ff655b');
 ctx.fillStyle=white;ctx.beginPath();ctx.ellipse(0,0,27,12,0,0,tau);ctx.fill();
 text('KitKat',0,0,20,'#b8142f',null);
 for(let d of [-1,1]){
  box(d*10-7,-25,14,10,gold);box(d*10-3,-22,6,4,'#a51d38')
 }
 box(-4,-21,8,8,'#ffab28');box(-3,-20,5,5,gold);ctx.restore()
}
function bolt(x,y,x2,y2,t){
 let px=x,py=y;
 for(let i=1;i<=9;i++){
  const a=x+(x2-x)*i/9+sin(i*12.1+t*28)*9,b=y+(y2-y)*i/9+cos(i*7+t*31)*7;
  ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(a,b);
  ctx.strokeStyle='#34cdff';ctx.lineWidth=6;ctx.stroke();ctx.strokeStyle=white;ctx.lineWidth=2;ctx.stroke();px=a;py=b
 }
}
function prank(t){
 box(0,0,W,H,'#08041e');
 if(t<2)return;
 if(t>=13.5){
  night();pet(180,137+5*sin(5*t),76);
  tag(22,211,316,243,gold);
  text('RESULTADO DE LA BROMA',180,248,23,gold);
  text('Amistad   +100',180,303,31,mint);
  if(t>=14)text('Confianza   −999',180,349,30,pink);
  if(t>=14.45){text('Estado de Crimson',180,395,20,white);text('¡EN PELIGRO!',180,426,31,gold)}
  if(t>=15.35)text('FIN  (ahora sí)',180,517,24,blue);
  flash(ease((t-16.35)/.65),'#08041e');return
 }
 const run=cap((t-11.17)/2.19),escape=cap((t-11.45)/1.87);
 const shock=t>=7.5&&t<8.24;
 const k=86+21*ease((t-6.7)/.78)+escape*332-106*sin(escape*PI)+(shock?sin(t*91)*4:0);
 const c=422-163*ease((t-2)/.56)+run*243-15*sin(run*PI);
 const floor=561;
 ctx.drawImage(images.street,-268-407*run,0,1138,640);box(0,0,W,H,'#1d063748');band(0,300);
 actor(k,floor-(shock?32+7*sin(t*51):0),4,false,1,t*21,escape>0?1:0,t>6.95&&t<7.5?.55:0);
 actor(c,floor-28*sin(PI*cap((t-10.4)/.54)),4,true,t>11.1?1:-1,t*23,t<2.57||run>0?1:0,t>=4.32&&t<7.5?.52:0);
 if(t<4.32)dialogue('Crimson',['Eu, Kat, me olvidé','de darte algo.'],true);
 else if(t<6.32){
  dialogue('Crimson',['Un KitKat para Kit Kat',''],true);
  pixels([' pp pp ','ppppppp','ppppppp',' ppppp ','  ppp  ','   p   '],{p:'#bb87ff'},180,193,3)
 }else if(t<7.5)dialogue('Kat',['Awww',''],false);
 if(t>=4.32&&t<7.53){
  const a=ease((t-4.32)/.44);
  candy(310-a*128,524-a*20,a*(1+.22*sin(PI*a)));
  if(t<6.35)for(let i=0;i<6;i++)twinkle(182+52*cos(i*1.047),504+36*sin(i*1.047),3+sin(t*9+i)*2,gold)
 }
 if(t>7.53&&t<8.1){
  const f=(t-7.53)*1.8;ctx.save();ctx.translate(179+215*f,504-137*sin(f*PI)+100*f);ctx.rotate(f*9);candy(0,0,1);ctx.restore()
 }
 if(shock){
  light(k,451,175,'#80ecff',.55);
  for(let j=0;j<5;j++){const a=j*tau/5+t;bolt(k+60*cos(a),450+106*sin(a),k+109*cos(a+.68),450+140*sin(a+.68),t)}
  text('¡BZZZZT!',182,171+sin(t*45)*4,55,gold)
 }
 if(t>8.21&&t<9.76){
  const f=(t-8.21)/1.55;
  for(let i=0;i<2;i++)fade((1-f)*.83,()=>{
   const x=k+(i?1:-1)*(21+f*25),y=348-f*83+i*13;
   for(let j=0;j<4;j++)box(x+12*cos(j*1.9),y+9*sin(j*1.9),12+f*9,12+f*9,'#d7c6e7')
  });
  text('...',180,162,57,white)
 }
 if(t>=9.76&&t<11.97)dialogue('Kat',['¡DUKIIIIII,','VERÁS!'],false);
 if(t>=10.27){
  const f=ease((t-10.27)/.38);
  ctx.save();ctx.translate(k+37,514);ctx.rotate(-.6+f*.87+.08*sin(t*17));box(-5,-112*f,10,112*f,'#3aa9ff');box(-3,-113*f,5,113*f,white);box(-16,-6,32,6,gold);box(-3,0,7,17,ink);ctx.restore()
 }
 const lift=cap((t-7.5)*2.4)-cap((t-10.55)*1.6);
 pet(179+sin(t*4)*7+cap((t-11.8)/1.55)*279-77*sin(PI*cap((t-11.8)/1.55)),291+sin(t*6)*9-351*lift-60*escape,56);
 if(t>11.5)for(let i=0;i<12;i++){
  const f=(t*2+i/12)%1;fade(1-f,()=>box(k-6-84*f,550-15*f-i%4*4,12,6,white))
 }
 flash(1-ease((t-2)/.19),ink)
}
function draw(t){
 time=t;ctx.save();ctx.imageSmoothingEnabled=false;
 if(t>=59)prank(t-59);
 else if(t<6){intro();flash((t-5.77)/.23)}
 else if(t<17.55){street();flash(1-(t-6)*3);const p=ease((t-17.02)/.53);box(0,0,p*181,640,'#181138');box(W-p*181,0,p*181,640,'#181138')}
 else if(t<38){
  roof();
  flash(.39*ease((t-25.6)/4.8),'#050522');
  clock();fireworks();designs();
  if(t>=31){flash(.45-(t-31)*1.6);fade(.28,()=>streamers(t-31))}
  if(t>34.42){
   fade(ease((t-34.42)*2.7),()=>{
    light(180,126,193,ink,.93);text('¡FELIZ',180,74,49,white,'#733366');
    text('2027!',180,143,104+7*(1-ease((t-34.42)*3)),gold,'#af395e');
    text('Kit Kat',180,213,48,white,'#b0326c')
   })
  }
  if(t>37.78)flash((t-37.78)*4.6)
 }
 else if(t<55.05){
  ctx.drawImage(images.selfie,0,0,W,H);
  if(t>=40.25&&t<43.35){
   night();fade(.25,()=>streamers(t-37));
   const p=ease((t-40.25)/.37);
   ctx.save();ctx.translate(180,315+390*(1-p));ctx.rotate(-.035);
   box(-163,-124,326,263,'#090521');box(-163,-128,326,260,'#fff5e4');
   ctx.imageSmoothingEnabled=true;ctx.drawImage(images.encuentro,-155,-120,310,174.375);
   text('Donde conocí a mi',0,77,25,ink,null,300);
   text('corazón de melón',0,106,30,'#ac3656',null,300);
   ctx.restore();
  }else if(t<43.35){
   fade(.65,fireworks);fade(.61,()=>streamers(t-37.1));band(0,190);
   text('¡Feliz año nuevo!',180,74,46,gold,'#a83362');
   text('Kat  +  Crimson  +  Mochi',180,119,24);
   flash(1-(t-38)*2.4)
  }else{
   if(t<51.55)memory(t>=47);else flash(1-(t-51.55)*3);band(0,194);
   for(const [x,y,r,a] of specks)if(y<166)fade(.5+.5*sin(a+time*3),()=>twinkle(x,y,r*2,gold));
   if(t<47)fade(ease((t-43.35)*4)*ease((47-t)*3),()=>message(['Gracias por hacer más','divertido mi 2026.'],70,32));
   else if(t<51.55)fade(ease((t-47)*4)*ease((51.55-t)*4),()=>message(['Ojalá te pasen cosas bonitas.','Quiero seguir disfrutando','contigo.'],52,28));
   else fade(ease((t-51.55)*4),()=>{text('Te quiero, Kat.',180,57,37,gold);text('rarw',160,94,28,white);dino(208,93);text('— Crimson',180,130,23,white)})
  }
 }
 else{
  night();
  pet(180,214+5*cos(time*5),93);
  const p=ease((t-55.05)*4.6);ctx.translate(0,round(220*(1-p)));
  tag(21,284,318,151,gold);
  text('LOGRO DESBLOQUEADO',180,318,22,gold);
  message(['Sobreviviste otro año','con ese internet.'],359,29);
  if(t>56.35)text('999 ms  ·  Perfectamente estable',180,478,21,mint);
  if(t>56.91)text('JAJAJA',180,512,22,pink);
  flash((t-58.05)/.75,'#08041e')
 }
 ctx.restore()
}
return draw
}
if(typeof module!=='undefined')module.exports=makeFilm;
