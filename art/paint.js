// Quiet Wash painter: layered, deformed translucent polygons (watercolour), seeded.
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function painter(ctx,seed){
  const R=rng(seed), g=()=>{let u=0,v=0;while(!u)u=R();while(!v)v=R();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)};
  const deform=(pts,depth,vr)=>{if(!depth)return pts;const out=[];for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];const l=Math.hypot(b[0]-a[0],b[1]-a[1]);const v=(a[2]??vr);out.push(a);out.push([(a[0]+b[0])/2+g()*l*v*.5,(a[1]+b[1])/2+g()*l*v*.5,v*(0.6+R()*0.6)]);}return deform(out,depth-1,vr)};
  const blob=(cx,cy,rx,ry,n=10)=>{const p=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2;p.push([cx+Math.cos(a)*rx*(.8+R()*.4),cy+Math.sin(a)*ry*(.8+R()*.4),R()*.6+.2]);}return p};
  const fill=(pts)=>{ctx.beginPath();ctx.moveTo(pts[0][0],pts[0][1]);for(const p of pts)ctx.lineTo(p[0],p[1]);ctx.closePath();ctx.fill()};
  const resample=(pts,m)=>{const o=[];for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];const n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/m));for(let k=0;k<n;k++)o.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n,(a[2]??.4)]);}return o};
  return {R,g,blob,resample,
    wash(poly,color,{layers=36,alpha=.045,spread=.55,depth=3,seg=0}={}){if(seg)poly=resample(poly,seg);const base=deform(poly,seg?1:2,spread);ctx.fillStyle=color;ctx.globalAlpha=alpha;for(let i=0;i<layers;i++)fill(deform(base,depth,spread*.5));ctx.globalAlpha=1},
    stroke(path,color,w0,w1){ // tapering ink stroke with a slight tremble
      ctx.strokeStyle=color;ctx.lineCap='round';for(let k=0;k<3;k++){ctx.globalAlpha=.8;ctx.beginPath();for(let i=0;i<path.length;i++){const t=i/(path.length-1);const x=path[i][0]+g()*1.2,y=path[i][1]+g()*1.2;if(!i)ctx.moveTo(x,y);else{ctx.lineWidth=w0+(w1-w0)*t;ctx.lineTo(x,y);ctx.stroke();ctx.beginPath();ctx.moveTo(x,y);}}}ctx.globalAlpha=1},
  };
}
function curve(pts,steps=24){const out=[];for(let i=0;i<pts.length-1;i++){const p0=pts[Math.max(0,i-1)],p1=pts[i],p2=pts[i+1],p3=pts[Math.min(pts.length-1,i+2)];for(let s=0;s<steps;s++){const t=s/steps,t2=t*t,t3=t2*t;out.push([0,1].map(k=>.5*((2*p1[k])+(-p0[k]+p2[k])*t+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*t2+(-p0[k]+3*p1[k]-3*p2[k]+p3[k])*t3)));}}out.push(pts[pts.length-1]);return out}
