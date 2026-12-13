// Day: komorebi. Ochre hills, a still lake, an ink maple in autumn leaf and someone alone on a bench.

const c=document.getElementById('scene'),x=c.getContext('2d');const P=painter(x,20261213);
const ridge=(y0,amp,f,ph,yb)=>{const p=[];for(let X=0;X<=1440;X+=40)p.push([X,y0+Math.sin(X*f+ph)*amp+Math.sin(X*f*2.7+ph*2)*amp*.4]);p.push([1440,yb],[0,yb]);return p};
P.wash(ridge(430,26,.004,1,520),'#ddd0bb',{layers:30,alpha:.045,seg:40,spread:.5});
P.wash(ridge(468,16,.006,3,520),'#cbb89c',{layers:30,alpha:.05,seg:40,spread:.5});
P.wash([[0,505],[1440,505],[1440,585],[0,585]],'#d6cfc3',{layers:28,alpha:.05,seg:40,spread:.3});
for(let i=0;i<14;i++){const y=515+i*5,x0=P.R()*900;P.wash([[x0,y],[x0+200+P.R()*300,y-1],[x0+200+P.R()*300,y+2],[x0,y+3]],'#b8ada0',{layers:5,alpha:.07,seg:30,spread:.3})}
P.wash(ridge(588,8,.005,2,720),'#d8c09a',{layers:34,alpha:.05,seg:40,spread:.55});
P.wash(ridge(640,10,.004,5,700),'#b8915f',{layers:22,alpha:.035,seg:40,spread:.7});
const ink='#2a1f18';
// grass flicks
for(let i=0;i<40;i++){const X=P.R()*1440,Y=596+P.R()*40,h=8+P.R()*16;P.stroke([[X,Y],[X+P.g()*3,Y-h*.6],[X+P.g()*5,Y-h]],'#6e5038',1.4,.3)}
P.stroke(curve([[1350,700],[1330,600],[1290,500],[1240,430]]),ink,26,11);
P.stroke(curve([[1250,440],[1180,380],[1090,345],[980,330]]),ink,11,2.5);
P.stroke(curve([[1275,470],[1310,380],[1345,300],[1360,240]]),ink,10,2.5);
P.stroke(curve([[1150,370],[1090,310],[1040,290],[950,265]]),ink,5,1.2);
P.stroke(curve([[1330,320],[1290,270],[1240,245],[1190,230]]),ink,4.5,1.2);
const cols=[['#3a1d14',.035],['#6e2a1c',.04],['#9a3b26',.045],['#c2553a',.045],['#d9803f',.04],['#e6a24f',.045],['#f0c987',.045]];
for(const [col,a] of cols){for(let i=0;i<9;i++){const cx=930+P.R()*500,cy=160+P.R()*210;P.wash(P.blob(cx,cy,55+P.R()*85,38+P.R()*50),col,{layers:24,alpha:a,spread:.6})}}
drawBench(x,850,600,.9);drawFig(x,'sitter',838,596,.92,{shadow:false});

P.stroke(curve([[1240,430],[1190,380],[1120,350]]),ink,6,2);P.stroke(curve([[1290,420],[1320,350],[1340,300]]),ink,5,1.5);