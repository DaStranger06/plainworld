// Night: fireflies (jonaki) over a Bengal paddy field. The moon sits in a pond; date palms on the far bank.
// No lanterns: the fireflies are the only light. The home page draws live fireflies and swaying paddy over this (src/lib/fireflies.ts).
const c=document.getElementById('scene'),x=c.getContext('2d');const P=painter(x,4242);
const ridge=(y0,amp,f,ph,yb)=>{const p=[];for(let X=0;X<=1440;X+=40)p.push([X,y0+Math.sin(X*f+ph)*amp+Math.sin(X*f*2.7+ph*2)*amp*.4]);p.push([1440,yb],[0,yb]);return p};
const glow=(cx,cy,r,col)=>{const g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(cx-r,cy-r,r*2,r*2)};
const ink='#0b0907';

  // deep indigo-brown night over a paddy field; fireflies are the only light; the moon sits in the pond
  const sky=x.createLinearGradient(0,0,0,720);sky.addColorStop(0,'#14121c');sky.addColorStop(.55,'#22192a');sky.addColorStop(1,'#120f0c');x.fillStyle=sky;x.fillRect(0,0,1440,720);
  for(let i=0;i<5;i++)P.wash(P.blob(700+P.R()*700,120+P.R()*200,260,80),'#3a2838',{layers:4,alpha:.09,spread:.5});
  x.fillStyle='#efe3c4';x.beginPath();x.arc(1180,150,30,0,7);x.fill();glow(1180,150,120,'rgba(240,226,196,.18)');
  for(let i=0;i<120;i++){x.fillStyle=`rgba(240,230,210,${.2+P.R()*.5})`;x.fillRect(P.R()*1440,P.R()*330,1.2,1.2)}
  P.wash(ridge(430,16,.004,1,720),'#0f0d10',{layers:4,alpha:.5,seg:40,spread:.3});
  // tree line and date palms
  for(const [px,h] of [[820,170],[905,210],[1330,190]]){P.stroke(curve([[px,450],[px+6,450-h*.5],[px+2,450-h]]),ink,6,3);for(let k=0;k<9;k++){const a=-Math.PI/2+(k-4)*.4;P.stroke(curve([[px+2,450-h],[px+2+Math.cos(a)*30,450-h+Math.sin(a)*20-4],[px+2+Math.cos(a)*55,450-h+Math.sin(a)*30+18]]),ink,3,.6)}}
  // paddy field rows
  const fld=x.createLinearGradient(0,450,0,720);fld.addColorStop(0,'#1d1310');fld.addColorStop(1,'#120c09');x.fillStyle=fld;x.fillRect(0,450,1440,270);
  // low mist over the field, plum, catching the moon
  for(let i=0;i<6;i++)P.wash(P.blob(500+P.R()*940,455+P.R()*20,240,22),'#4a3040',{layers:3,alpha:.05,spread:.4});
  for(let i=0;i<260;i++){const X=P.R()*1440,Y=470+P.R()*240,h=8+P.R()*16;P.stroke([[X,Y],[X+2,Y-h*.6],[X+5,Y-h]],P.R()<.18&&X>700?'rgba(214,170,110,.55)':'rgba(74,48,32,.9)',1.2,.3)}
  // pond with the moon in it
  x.save();x.translate(1150,560);x.scale(1,.22);const pg=x.createRadialGradient(30,-40,10,0,0,190);pg.addColorStop(0,'#3a3040');pg.addColorStop(1,'#16121a');x.fillStyle=pg;x.beginPath();x.arc(0,0,190,0,7);x.fill();x.restore();
  glow(1180,556,60,'rgba(240,226,196,.18)');x.fillStyle='rgba(239,227,196,.8)';x.beginPath();x.ellipse(1180,554,16,4,0,0,7);x.fill();
  x.fillStyle='rgba(239,227,196,.35)';for(let k=0;k<5;k++)x.fillRect(1160+P.g()*6,562+k*5,40-k*7,1.2);
  // a few faint fireflies are painted in for pages without the live ones; the home page adds live ones
  for(let i=0;i<24;i++){const X=600+P.R()*840+P.g()*40,Y=360+P.R()*300;glow(X,Y,10+P.R()*10,'rgba(255,214,120,.22)');x.fillStyle='#fff0bf';x.beginPath();x.arc(X,Y,1.4+P.R(),0,7);x.fill()}
  drawFig(x,'sitter',1000,560,.9,{color:ink});

// paper grain
for(let i=0;i<6000;i++){x.fillStyle=P.R()<.5?'rgba(255,230,200,.025)':'rgba(0,0,0,.05)';x.fillRect(P.R()*1440,P.R()*720,1+P.R()*2,1)}
