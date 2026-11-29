'use strict';
// SHINOBIDUNGEONS 0.8.23 - THE FIRST THREE GUARDIANS KEEP THE FIGHT MOVING. A probe of their fights (four heroes, stage
// gear) found where the "down time" went:
//   ITOHIME and LADY HOTARU spent about 60 seconds of an 80-175 second fight in their two invulnerable events (39s + 21s
//   after the survival multipliers), and were untouchable for 65-104 seconds of it;
//   KUSAKARI stood stalking without attacking for 14-22% of his fight.
// Their events are now short set pieces, and Kusakari strikes sooner after each attack. Health is re-tuned in
// 211-guardian-order.js (GORDER.TUNE) so each fight still lasts long enough.
const EARLY_PACE={
 'KUSAKARI, THE REED HUNTER':{gap:.6,events:[14]},
 'ITOHIME, THE WIRE WEAVER':{events:[14,12]},
 'LADY HOTARU':{events:[14,12]}};
for(const [n,c] of Object.entries(EARLY_PACE)){const K=BKIT[n];if(!K)continue;if(c.gap!=null)K.gap=c.gap;
 // the events in fight order (highest health threshold first), each set to its new length after every multiplier
 const L=[].concat(K.events||[],K.event?[K.event]:[],K.storm?[K.storm]:[]).sort((a,b)=>b.at-a.at);
 L.forEach((ev,i)=>{if(c.events[i]!=null)ev.dur=c.events[i];});delete K._evs;}
