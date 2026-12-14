// Small ink figures, drawn as real silhouettes. Origin = feet (or seat) centre, ~64 units tall.
const FIG={
  // seen from behind, sitting on a bench, shoulders soft, hair tied back
  sitter:'M0 -63 C-5.5 -63 -8 -59 -8 -54.5 C-8 -50.5 -6 -47.5 -3.5 -46.5 L-3.6 -44.5 C-7 -43.8 -11 -42 -13.5 -39 C-15.5 -36.5 -15.8 -33 -15.6 -29 C-15.4 -23 -15.8 -16 -16.5 -11 C-16.8 -9 -15.5 -8 -13.5 -8 L13.5 -8 C15.5 -8 16.8 -9 16.5 -11 C15.8 -16 15.4 -23 15.6 -29 C15.8 -33 15.5 -36.5 13.5 -39 C11 -42 7 -43.8 3.6 -44.5 L3.5 -46.5 C6 -47.5 8 -50.5 8 -54.5 C8 -59 5.5 -63 0 -63 Z M4.5 -60.5 C8.5 -63 11.5 -59.5 9.8 -56.8 C8.8 -55.2 7 -55.6 6.5 -57.2 Z',

  // walking in a long coat, slight forward lean, one leg forward, wide straw hat
  walker:'M-1 -66 C-9 -66 -15 -63.5 -17 -62 C-12 -61.5 -8 -61 -6.5 -60 C-7 -57 -6 -53.5 -3.5 -52 L-4 -49.5 C-10 -48 -13 -43.5 -13.5 -37 L-15.5 -9 C-15.8 -6 -14 -5 -12 -5 L-10.5 0 L-6.5 0 L-6 -5 L2.5 -5 L6 0 L10.5 0 L8 -5.5 C11 -6 12.5 -7.5 12 -11 L9 -37 C8.5 -44 6 -48 1.5 -49.5 L1.8 -52 C4.5 -53.5 5.5 -57 5 -60 C7.5 -61 11 -61.5 15 -62 C12.5 -64 7 -66 -1 -66 Z',
  // standing, arm raised to hold a kite string, skirt
  flyer:'M0 -64 C-4.8 -64 -7 -60.5 -7 -56.5 C-7 -53 -5.2 -50.5 -3 -49.6 L-3.2 -47.5 C-8 -46.5 -11 -43 -11.5 -37.5 L-12 -27 C-12.2 -24.5 -10.5 -23.5 -9 -24 L-10.5 -6 C-10.8 -3 -9 -2 -7 -2 L-5 0 L-1.5 0 L-1 -2 L1.5 -2 L2 0 L5.5 0 L7 -2 C9 -2 10.8 -3 10.5 -6 L9 -26 L10 -38 L21 -58 C22 -60 20.5 -61.5 19 -60 L8.5 -45 C7 -46.5 5 -47.3 3.2 -47.5 L3 -49.6 C5.2 -50.5 7 -53 7 -56.5 C7 -60.5 4.8 -64 0 -64 Z',
  // kneeling, tying a kite
  kneeler:'M2 -44 C-2.5 -44 -5 -40.5 -5 -37 C-5 -34 -3.5 -31.8 -1.5 -31 L-2 -29 C-7.5 -28 -11 -24 -11.5 -18 L-12.5 -6 L-19 -5 C-21 -4.6 -21 -1 -19 -0.5 L14 0 C16 0 16.5 -3 14.5 -4 L8 -7 L9 -15 L17 -14 C19 -14 19 -17 17 -17.5 L8.5 -20 C8 -25 5.5 -28.5 4.5 -29 L4.6 -31 C6.6 -32 8.5 -34.5 8.5 -37.5 C8.5 -41 6 -44 2 -44 Z',
};
function drawFig(ctx,kind,x,y,s,{color='#221a14',flip=false,shadow=true,rim=null}={}){
  ctx.save();ctx.translate(x,y);ctx.scale(flip?-s:s,s);
  if(shadow){ctx.fillStyle='rgba(40,28,20,.18)';ctx.beginPath();ctx.ellipse(4,0,22,3.2,0,0,7);ctx.fill();}
  const p=new Path2D(FIG[kind]);ctx.fillStyle=color;ctx.fill(p);
  if(rim){ctx.clip(p);ctx.fillStyle=rim;ctx.globalAlpha=.55;ctx.fill(new Path2D('M8 -70 L30 -70 L30 4 L6 4 Z'));}
  ctx.restore();
}

// a park bench seen from behind: back rail, slats, iron legs
function drawBench(ctx,x,y,s,color='#221a14'){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.fillStyle=color;
 ctx.fillRect(-46,-30,92,3.2);ctx.fillRect(-46,-24,92,3.2);ctx.fillRect(-48,-8,96,3.5);
 ctx.beginPath();ctx.moveTo(-42,-31);ctx.lineTo(-39,-31);ctx.lineTo(-37,14);ctx.lineTo(-41,14);ctx.fill();
 ctx.beginPath();ctx.moveTo(42,-31);ctx.lineTo(39,-31);ctx.lineTo(37,14);ctx.lineTo(41,14);ctx.fill();
 ctx.beginPath();ctx.moveTo(-40,-6);ctx.quadraticCurveTo(-46,4,-48,14);ctx.lineTo(-45,14);ctx.quadraticCurveTo(-43,5,-37,-5);ctx.fill();
 ctx.beginPath();ctx.moveTo(40,-6);ctx.quadraticCurveTo(46,4,48,14);ctx.lineTo(45,14);ctx.quadraticCurveTo(43,5,37,-5);ctx.fill();
 ctx.fillStyle='rgba(40,28,20,.16)';ctx.beginPath();ctx.ellipse(4,15,58,4,0,0,7);ctx.fill();ctx.restore();}
