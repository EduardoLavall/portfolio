/* Original high-density Memory Terminal scenery. No private game assets. */
(()=>{'use strict';
const hero=document.querySelector('.hero');if(!hero)return;
const canvas=document.createElement('canvas');canvas.className='pixel-world';canvas.setAttribute('aria-hidden','true');hero.prepend(canvas);
const g=canvas.getContext('2d');if(!g)return;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let w=0,h=0,dpr=1,frame=0,visible=true,seed=71,stars=[],routes=[],nodes=[];
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function box(x,y,a,b,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),a,b)}
function line(points,c,width=1){g.strokeStyle=c;g.lineWidth=width;g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(Math.round(x)+.5,Math.round(y)+.5):g.moveTo(Math.round(x)+.5,Math.round(y)+.5));g.stroke()}
function glow(x,y,r,c){const grad=g.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,c);grad.addColorStop(1,'#00000000');g.fillStyle=grad;g.fillRect(x-r,y-r,r*2,r*2)}
function size(){w=Math.max(1,hero.clientWidth);h=Math.max(1,hero.clientHeight);dpr=Math.min(2,window.devicePixelRatio||1,Math.sqrt(4800000/(w*h)));canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);g.setTransform(dpr,0,0,dpr,0,0);seed=71;stars=Array.from({length:Math.min(260,Math.round(w*h/3500))},()=>[rand()*w,rand()*h,rand(),rand()*6.28]);routes=[];nodes=[];for(let i=0;i<18;i++){const fromRight=i%2===0,side=fromRight?1:-1,x=fromRight?w:0,y=rand()*h,dx=(.05+rand()*.23)*w,dy=(rand()-.5)*h*.35,x1=x-side*dx,y2=Math.max(12,Math.min(h-12,y+dy)),x2=x1-side*(.025+rand()*.07)*w;const color=i%3===0?'#51466e':i%3===1?'#365d66':'#344858';routes.push({points:[[x,y],[x1,y],[x1-side*16,y2],[x2,y2]],color});nodes.push([x2,y2,color])}draw(0)}
function draw(t){g.clearRect(0,0,w,h);const bg=g.createLinearGradient(0,0,0,h);bg.addColorStop(0,'#080d20');bg.addColorStop(1,'#17283a');g.fillStyle=bg;g.fillRect(0,0,w,h);
const cx=w*.72,cy=h*.30,r=Math.min(w*.36,h*.53);glow(cx,cy,r*1.9,'#a58af13a');glow(w*.28,h*.30,r*1.1,'#ffd84d16');glow(w*.87,h*.75,r*1.35,'#56d4d21b');
for(let x=0;x<w;x+=32)line([[x,0],[x,h]],'#6f99b00b');for(let y=0;y<h;y+=32)line([[0,y],[w,y]],'#6f99b00b');
routes.forEach(q=>line(q.points,q.color+'70'));for(const [x,y,c]of nodes){box(x-3,y-3,6,6,c);box(x-1,y-1,2,2,'#a8bac9')}
g.save();g.translate(cx,cy);for(let i=0;i<4;i++){const a=r*(.5+i*.23),b=a*.62;g.strokeStyle=['#b58cff20','#b58cff32','#56d4d227','#f9e39b1a'][i];g.setLineDash(i%2?[5,12]:[]);g.beginPath();g.ellipse(0,0,a,b,-.17,0,Math.PI*2);g.stroke()}g.setLineDash([]);for(let i=0;i<36;i++){const a=i*Math.PI/18,r1=r*1.22;const x=Math.cos(a)*r1,y=Math.sin(a)*r1*.62;box(x,y,i%3===0?4:2,2,i%3===0?'#b58cff75':'#a8bac950')}g.restore();
for(const [x,y,p,ph] of stars){const alpha=.27+.20*Math.sin(t*.001+ph);g.globalAlpha=p>.89?alpha+.22:alpha;box(x,y,p>.89?3:2,p>.89?3:2,p>.57?'#b58cff':'#f9e39b')}g.globalAlpha=1;
for(let i=0;i<routes.length;i+=3){const q=routes[i],a=q.points[0],b=q.points[1],v=(t*.00018+i*.21)%1;box(a[0]+(b[0]-a[0])*v,a[1]-1,5,3,i%2?'#b58cff90':'#f9e39b90')}
}
function tick(t){frame=0;if(!visible||reduced.matches||document.hidden)return;draw(t);frame=requestAnimationFrame(tick)}
function start(){if(!frame&&visible&&!reduced.matches&&!document.hidden)frame=requestAnimationFrame(tick)}
size();if('ResizeObserver'in window)new ResizeObserver(size).observe(hero);else window.addEventListener('resize',size);if('IntersectionObserver'in window)new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible)start();else if(frame){cancelAnimationFrame(frame);frame=0}}).observe(hero);
document.addEventListener('visibilitychange',start);reduced.addEventListener?.('change',()=>{if(reduced.matches){cancelAnimationFrame(frame);frame=0;draw(0)}else start()});start();
const paths=[...document.querySelectorAll('.paths .path')];if(paths.length===2)document.addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.repeat||/INPUT|TEXTAREA|SELECT|BUTTON/.test(e.target.tagName)||e.target.isContentEditable)return;const n=Number(e.key);if(n===1||n===2){e.preventDefault();paths[n-1].click()}else if((e.key==='ArrowLeft'||e.key==='ArrowRight')&&paths.includes(document.activeElement)){e.preventDefault();paths[e.key==='ArrowLeft'?0:1].focus()}});
})();