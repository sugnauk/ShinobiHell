'use strict';
// SHINOBIDUNGEONS 0.8.23 - WAYFINDING. New players did not know where to go: the only pointer to the goal was a 3px
// red dot on the minimap, the same red as the foes, named once in a tip during the first second of play.
//  - an OBJECTIVE line under the stage name: FIND THE GUARDIAN -> ENTER THE GATE MARKED BOSS -> ENTER THE PORTAL
//  - a GUIDE ARROW that follows the corridors (a path search over the map, not a straight line through walls): a
//    chevron at your feet and a short trail of glowing steps, hidden while foes are close; and an edge marker when the
//    goal is far off screen
//  - the MINIMAP marks the guardian with a gold ring (no longer a foe-red dot) and draws the route to it
// Always on; Settings > GUIDE ARROW turns it off. Not in training or the boss rush, and quiet while a guardian is awake.
const WAY={path:[],t:0,key:'',changed:0,prev:null,goal:null};
const wayOn=()=>OPT().guide!==0&&mode==='play'&&R&&map&&P&&!R.training&&!map.train&&!R.rush&&!(P.dying>0);
function wayGoal(){
 // sealed in by an ambush: the way on opens when it is won
 if(typeof AMBX!=='undefined'&&AMBX.r)return {x:P.x,y:P.y,k:'ambush',col:'#ff7060',label:'',line:'SURVIVE THE AMBUSH - THE WALLS OPEN AFTER',noArrow:1};
 if(portal&&!portal.pending)return {x:portal.x,y:portal.y,k:'portal',col:'#8cf',label:'PORTAL',line:'ENTER THE PORTAL'+(TOUCH?'':' ('+keyName(KB.use)+')')};
 if(portal||!map.bossRoom||(boss&&boss.awake&&!boss.dead)||introT>0)return null;
 const ap=map.approach,br=map.bossRoom;
 if(!ap){const c=roomCenter(br);return {x:c.x,y:c.y,k:'boss',col:'#ffc040',label:'GUARDIAN',line:'FIND THE GUARDIAN - FOLLOW THE ARROW'};}
 const c=roomCenter(ap),seen=map.expl[((c.y/T)|0)*MW+((c.x/T)|0)];if(Math.hypot(P.x-c.x,P.y-c.y)<5*T)WAY.atGate=1;const near=WAY.atGate;
 // at the gate the arrow points on into the arena
 if(near){const b=roomCenter(br);return {x:b.x,y:b.y,k:'gate',col:'#ffc040',label:'GUARDIAN',line:'ENTER THE GATE MARKED BOSS'};}
 return {x:c.x,y:c.y,k:seen?'gate':'boss',col:'#ffc040',label:'GUARDIAN',line:seen?'ENTER THE GATE MARKED BOSS':'FIND THE GUARDIAN - FOLLOW THE ARROW'};}
// a breadth-first search over the floor tiles from you to the goal (140x116 tiles: cheap enough a few times a second)
WAY.prevA=null;
function wayPath(g){const N=MW*MH;if(!WAY.prevA||WAY.prevA.length!==N)WAY.prevA=new Int32Array(N);const prev=WAY.prevA;prev.fill(-1);
 const s=((P.y/T)|0)*MW+((P.x/T)|0),e=((g.y/T)|0)*MW+((g.x/T)|0);if(s<0||e<0||s>=N||e>=N)return [];
 const q=new Int32Array(N);let h=0,tl=0;q[tl++]=s;prev[s]=s;
 while(h<tl){const i=q[h++];if(i===e)break;const x=i%MW;for(const j of [i+1,i-1,i+MW,i-MW]){if(j<0||j>=N||prev[j]!==-1)continue;if((j===i+1&&x===MW-1)||(j===i-1&&x===0))continue;if(!map.t[j])continue;prev[j]=i;q[tl++]=j;}}
 if(prev[e]===-1)return [];const out=[];for(let i=e;i!==s;i=prev[i]){out.push(i);if(out.length>N)break;}out.reverse();return out;}
{const _u=update;update=function(dt){const r=_u.apply(this,arguments);if(!wayOn()){WAY.path=[];WAY.goal=null;return r;}
 const g=wayGoal();WAY.goal=g;const key=g?g.k+':'+g.line:'';if(key!==WAY.key){WAY.key=key;WAY.changed=time;WAY.t=0;}
 if(!g||g.noArrow){WAY.path=[];return r;}
 WAY.t-=dt;if(WAY.t<=0){WAY.t=.4;try{WAY.path=wayPath(g);}catch(_){WAY.path=[];}}
 return r;};}
{const _ld=loadDungeon;loadDungeon=function(){WAY.path=[];WAY.key='';WAY.t=0;WAY.goal=null;WAY.atGate=0;return _ld.apply(this,arguments);};}
const wayTile=i=>({x:(i%MW)*T+8,y:((i/MW)|0)*T+8});
const wayBusy=()=>enemies.some(e=>e.awake&&!e.dead&&!e.prop&&Math.hypot(e.x-P.x,e.y-P.y)<120);
// on the ground: glowing steps along the next stretch of the route, and a chevron at your feet pointing along it
{const _dg=drawGround;drawGround=function(){_dg.apply(this,arguments);const g=WAY.goal,p=WAY.path;if(!wayOn()||!g||!p.length||wayBusy())return;
 const col=g.col,ph=time*3;
 for(let k=2;k<Math.min(p.length,14);k+=2){const w=wayTile(p[k]),X=Math.round(sx(w.x,w.y)),Y=Math.round(sy(w.x,w.y)),a=.35+.45*Math.max(0,Math.sin(ph-k*.45));
  ctx.globalAlpha=a;ctx.fillStyle='#14101a';ctx.fillRect(X-3,Y-1,7,3);ctx.fillStyle=col;ctx.fillRect(X-2,Y,5,1);ctx.fillRect(X-1,Y-1,3,3);}
 const wp=wayTile(p[Math.min(6,p.length-1)]),PX=sx(P.x,P.y),PY=sy(P.x,P.y),dx=sx(wp.x,wp.y)-PX,dy=sy(wp.x,wp.y)-PY,l=Math.hypot(dx,dy);
 if(l>4){const ux=dx/l,uy=dy/l,bob=2*Math.sin(time*6),cx=PX+ux*(26+bob),cy=PY+uy*(26+bob)-2,nx=-uy,ny=ux;
  const tri=(s,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(cx+ux*6*s,cy+uy*6*s);ctx.lineTo(cx-ux*3*s+nx*5*s,cy-uy*3*s+ny*5*s);ctx.lineTo(cx-ux*1*s,cy-uy*1*s);ctx.lineTo(cx-ux*3*s-nx*5*s,cy-uy*3*s-ny*5*s);ctx.closePath();ctx.fill();};
  ctx.globalAlpha=.9;tri(1.75,'#14101a');ctx.globalAlpha=.8+.2*Math.sin(time*6);tri(1.35,col);}
 ctx.globalAlpha=1;};}
// the HUD: the objective line, and an edge marker when the guardian is far off screen
{const _h=drawHUD;drawHUD=function(){_h.apply(this,arguments);const g=WAY.goal;if(!wayOn()||!g||(typeof TIPHOLD!=='undefined'&&TIPHOLD))return;
 const fresh=time-WAY.changed<3,s=g.line,w=txtW(s)+10,x=Math.round((W-w)/2),y=13;
 ctx.fillStyle='rgba(8,6,12,.7)';ctx.fillRect(x,y-2,w,10);ctx.fillStyle=g.col;ctx.globalAlpha=fresh?1:.6;ctx.fillRect(x,y+7,w,1);ctx.globalAlpha=1;
 txt(s,x+5,y,fresh&&Math.floor(time*4)%2?'#fff':g.col);
 if(g.k==='portal'||g.noArrow)return; // the portal already has its own edge marker
 const [X,Y]=scenePoint(sx(g.x,g.y),sy(g.x,g.y)-10);if(X>=8&&X<=W-8&&Y>=8&&Y<=H-8)return;
 const a=Math.atan2(Y-H/2,X-W/2),ex=W/2+Math.cos(a)*Math.min(W/2-14,Math.abs((H/2-14)/(Math.sin(a)||1e-3))),ey=H/2+Math.sin(a)*Math.min(H/2-14,Math.abs((W/2-14)/(Math.cos(a)||1e-3)));
 // kept clear of the HUD: the top bars, the minimap corner and the health and ability bars along the bottom
 let cx=Math.round(clamp(ex,14,W-14)),cy=Math.round(clamp(ey,28,H-56));if(cx>W-80&&cy<84)cy=84;if(TOUCH&&cx>W-190&&cy>H-150)cy=H-150; // and clear of the touch buttonsconst bl=Math.floor(time*3)%2;
 ctx.fillStyle='#14101a';ctx.fillRect(cx-4,cy-4,9,9);ctx.fillStyle=bl?g.col:'#fff';ctx.fillRect(cx-3,cy-3,7,7);ctx.fillStyle='#14101a';ctx.fillRect(Math.round(cx+Math.cos(a)*2),Math.round(cy+Math.sin(a)*2),2,2);
 txt(g.label,clamp(cx-txtW(g.label)/2,2,W-txtW(g.label)-2),clamp(cy+7,2,H-8),g.col);};}
// the minimap: the guardian as a gold ring, and the route to it
{const _dm=drawMinimap;drawMinimap=function(){_dm.apply(this,arguments);if(OPT().guide===0||!map||map.train||R.fog===R.di)return;const L=minimapLayout();
 const br=map.bossRoom;if(br&&(boss||!portal)){const [qx,qy]=L.point(br.x+(br.w>>1),br.y+(br.h>>1)),k=.5+.5*Math.sin(time*5);
  ctx.fillStyle='rgba(255,192,64,'+(.15+.25*k)+')';ctx.fillRect(qx-4,qy-4,9,9);ctx.fillStyle='#14101a';ctx.fillRect(qx-3,qy-3,7,7);ctx.fillStyle=k>.5?'#ffd060':'#ff5030';ctx.fillRect(qx-2,qy-2,5,5);ctx.fillStyle='#14101a';ctx.fillRect(qx-1,qy-1,3,3);ctx.fillStyle='#ffe8a0';ctx.fillRect(qx,qy,1,1);}
 if(wayOn()&&WAY.goal&&WAY.path.length){ctx.fillStyle=WAY.goal.col;ctx.globalAlpha=.85;for(let k=0;k<WAY.path.length;k+=3){const i=WAY.path[k],[qx,qy]=L.point(i%MW,(i/MW)|0);ctx.fillRect(qx,qy,1,1);}ctx.globalAlpha=1;}};}
