'use strict';
// SHINOBIDUNGEONS 0.8.23 - PROLOGUE GUARDIAN PACING. Genjuro, Tatsuma and Kageyama spent about 55s of each fight in two
// invulnerable survival storms (24s at phase 2, 30s at phase 3) with half their storm volleys skipped for the prologue,
// so the fight went quiet for long stretches and ran 100-140s, past the 45-90s early-game window.
//  - the phase storms are cut to 9s and 11s
//  - storm volleys come faster, so a storm is busy rather than empty (the prologue still skips half of them)
//  - less wait between attacks in every phase, and Tatsuma and Kageyama, the longer two, have a little
//    less health (90% and 80%)
//  - a posture break stuns them for 2s instead of 3s (the prologue breaks their guard often, so the stuns added up)
const PROPACE={storm:[0,0,9,11],stT:.3,cd:[0,[.35,.75],[.35,.75],[.28,.6]],hp:[1,1,.9,.8]};
{const _mb=mkBoss;mkBoss=function(){const b=_mb.apply(this,arguments);const k=b&&b.pro&&R&&PROPACE.hp[R.pro]||1;if(k!==1){b.hp*=k;b.maxhp*=k;}return b;};}
{const _ue=updEnemy;updEnemy=function(e,dt){const r=_ue.apply(this,arguments);
 if(e&&e.boss&&e.pro&&e.t){const c=PROPACE.cd[e.phase||1];if(c&&e.t.cdMax>c[1])e.t=Object.assign({},e.t,{cdMin:c[0],cdMax:c[1]});}
 if(e&&e.boss&&e.pro&&!e.EV&&!e.ev&&e.storm>0){const cap=PROPACE.storm[e.phase]||0;
  if(cap&&e._stCut!==e.phase){e._stCut=e.phase;e.storm=Math.min(e.storm,cap);e.stormMax=cap;e.iv=Math.min(e.iv,cap);}
  if(e.stT>PROPACE.stT)e.stT=PROPACE.stT;}
 return r;};}
{const _cb=checkBreak;checkBreak=function(e){const s0=e&&e.stag;const r=_cb.apply(this,arguments);if(e&&e.boss&&e.pro&&!(s0>0)&&e.stag>2)e.stag=2;return r;};}
