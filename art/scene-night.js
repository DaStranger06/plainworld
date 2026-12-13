// Night: a woven lantern under plum blossom, two walkers on the path, lit from the lantern side.
const c=document.getElementById('scene'),x=c.getContext('2d');const P=painter(x,1213);
// night washes: the dark is painted too, never flat
for(const [col,a] of [['#1d2a1c',.06],['#26361f',.05],['#33452a',.035]]){for(let i=0;i<6;i++){P.wash(P.blob(P.R()*1440,P.R()*720,300+P.R()*300,160+P.R()*160),col,{layers:20,alpha:a,spread:.6})}}
// distant hills, misty
const ridge=(y0,amp,f,ph,yb)=>{const p=[];for(let X=0;X<=1440;X+=40)p.push([X,y0+Math.sin(X*f+ph)*amp+Math.sin(X*f*2.7+ph*2)*amp*.4]);p.push([1440,yb],[0,yb]);return p};
P.wash(ridge(520,40,.003,2,720),'#2f3f2a',{layers:30,alpha:.05,seg:40,spread:.5});
P.wash(ridge(580,22,.005,4,720),'#141c12',{layers:30,alpha:.07,seg:40,spread:.5});
// plum branch from the top left, ink
const ink='#0b0e09';
P.stroke(curve([[-20,20],[57,45],[134,55],[222,85],[288,95]]),ink,10,2);
P.stroke(curve([[101,52],[134,20],[173,5]]),ink,5,1.2);
P.stroke(curve([[200,78],[228,115],[250,140]]),ink,4,1);
// blossoms: five-petal plum flowers in bone, a few in vermilion, with ink buds
const flower=(fx,fy,r,col)=>{x.fillStyle=col;for(let k=0;k<5;k++){const a=k/5*Math.PI*2+P.R();x.globalAlpha=.82;x.beginPath();x.ellipse(fx+Math.cos(a)*r*.62,fy+Math.sin(a)*r*.62,r*.55,r*.46,a,0,Math.PI*2);x.fill()}x.globalAlpha=1;x.fillStyle='#7a2a1c';for(let k=0;k<5;k++){const a=k/5*Math.PI*2;x.beginPath();x.arc(fx+Math.cos(a)*r*.28,fy+Math.sin(a)*r*.28,.9,0,7);x.fill()}x.fillStyle='#e9b04f';x.beginPath();x.arc(fx,fy,r*.18,0,7);x.fill()};
const twig=[[-20,20],[57,45],[134,55],[222,85],[288,95]],twigs=[curve(twig),curve([[101,52],[134,20],[173,5]]),curve([[200,78],[228,115],[250,140]])];
for(let i=0;i<26;i++){const tw=twigs[i%3],p=tw[Math.floor(P.R()*tw.length)];const r=5+P.R()*3.5;flower(p[0]+P.g()*14,p[1]+P.g()*12,r,P.R()<.22?'#c2553a':'#efe6d4')}
x.fillStyle='#0b0e09';for(let i=0;i<16;i++){const tw=twigs[i%3],p=tw[Math.floor(P.R()*tw.length)];x.beginPath();x.ellipse(p[0]+P.g()*8,p[1]+P.g()*8,2.6,3.6,P.R()*3,0,7);x.fill()}
// lantern: glow first, then the woven body
const lx=1130,ly=250;const gl=x.createRadialGradient(lx,ly,10,lx,ly,330);gl.addColorStop(0,'rgba(255,196,110,.55)');gl.addColorStop(.35,'rgba(238,160,80,.18)');gl.addColorStop(1,'rgba(238,160,80,0)');x.fillStyle=gl;x.fillRect(0,0,1440,720);
x.strokeStyle='#0b0e09';x.lineWidth=2;x.beginPath();x.moveTo(lx,0);x.lineTo(lx,ly-100);x.stroke();
// woven lantern: a lit paper body, curved ribs clipped to it, dark caps and a tassel
const body=new Path2D();body.ellipse(lx,ly,72,96,0,0,Math.PI*2);
const lg=x.createRadialGradient(lx-12,ly-18,8,lx,ly,100);lg.addColorStop(0,'#fff1c9');lg.addColorStop(.5,'#f6c777');lg.addColorStop(1,'#c98a3e');x.fillStyle=lg;x.fill(body);
x.save();x.clip(body);x.strokeStyle='rgba(110,66,24,.55)';x.lineWidth=1.4;
for(let k=-5;k<=5;k++){x.beginPath();x.ellipse(lx,ly,Math.abs(k)*14+1,96,0,0,Math.PI*2);x.stroke()}
x.lineWidth=1;for(let k=-6;k<=6;k++){x.beginPath();x.moveTo(lx-80,ly+k*15);x.quadraticCurveTo(lx,ly+k*15+(k*3),lx+80,ly+k*15);x.stroke()}
P.wash(P.blob(lx+30,ly+30,50,70,10),'#a8692a',{layers:10,alpha:.05,spread:.3});x.restore();
x.fillStyle='#0b0e09';x.beginPath();x.ellipse(lx,ly-94,30,8,0,0,Math.PI*2);x.fill();x.fillRect(lx-26,ly-102,52,8);
x.beginPath();x.ellipse(lx,ly+94,26,7,0,0,Math.PI*2);x.fill();x.fillRect(lx-22,ly+94,44,6);
x.strokeStyle='#b5432c';x.lineWidth=2.5;x.beginPath();x.moveTo(lx,ly+100);x.lineTo(lx,ly+128);x.stroke();
for(let k=-3;k<=3;k++){x.beginPath();x.moveTo(lx,ly+126);x.lineTo(lx+k*2.2,ly+160);x.stroke()}
// two small figures walking, lit from the lantern side
drawFig(x,'walker',890,650,1.05,{color:'#0b0e09',rim:'#f2b866'});drawFig(x,'walker',935,652,1.0,{color:'#e9e0cc',shadow:false});
