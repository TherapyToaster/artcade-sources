// ---- v0.7 Toaster Pit crossover items (Crypt-style HD=4 icons, F2P, not pay-to-win) ----
const XOVER_IDS=['rubberskull','smokedet','forkoutlet','breadlord'];
const XOVER_TAG='TOASTER PIT CROSSOVER';
Object.assign(ITEMS,{
 rubberskull:{name:'RUBBER SKULL',d:'SHOTS BOUNCE TO A SECOND FOE.  · '+XOVER_TAG,fx:P=>P.rubber=(P.rubber||0)+1,xover:1},
 smokedet:{name:'SMOKE DETECTOR',d:'WARNS OF TRAPS AND SECRETS. BEEPS NEAR TINTED ROCKS.  · '+XOVER_TAG,fx:P=>{P.smokeDet=(P.smokeDet||0)+1;if(typeof v7SmokeReveal==='function')v7SmokeReveal(P)},xover:1},
 forkoutlet:{name:'FORK IN THE OUTLET',d:'CHAIN LIGHTNING SHOTS. SMALL SELF-ZAP RISK.  · '+XOVER_TAG,fx:P=>{P.forkout=(P.forkout||0)+1;P.chain=(P.chain||0)+1},xover:1},
 breadlord:{name:'THE BREADLORD',d:'A CROWNED BREAD FAMILIAR. COUNTS TOWARD TOAST LORD.  · '+XOVER_TAG,fx:P=>{P.breadlord=(P.breadlord||0)+1},relic:55,xover:1}
});
BASE_POOL.push('rubberskull','smokedet','forkoutlet');
RELIC_SHOP.push('breadlord');

II('rubberskull',P=>{
 P.ell(12,13,8.2,8.6,'#cbbcd9');P.ell(12,11,6.5,5.2,'#e8e0f0');
 P.ell(8.5,11.2,2.2,2.4,'#0b0a0f');P.ell(15.5,11.2,2.2,2.4,'#0b0a0f');
 P.rect(7.2,10.2,2.6,2.6,'#3a2048');P.rect(14.2,10.2,2.6,2.6,'#3a2048');
 P.line(7,9.4,10,12.8,'#0b0a0f');P.line(10,9.4,7,12.8,'#0b0a0f');
 P.line(14,9.4,17,12.8,'#0b0a0f');P.line(17,9.4,14,12.8,'#0b0a0f');
 P.ell(12,16.2,2.4,1.4,'#f4f1e8');P.rect(11,15.6,2,1,'#0b0a0f');
 P.rect(6,20,3,2,'#cbbcd9');P.rect(15,20,3,2,'#cbbcd9');
 P.set(6,8,'#ffffff');P.set(16,7,'#ffffff');
});
II('smokedet',P=>{
 P.rect(10,1,4,4,'#5c6570');P.rect(11,1,2,4,'#c9ccd6');
 P.ell(12,13,9,8.2,'#8a9098');P.ell(12,13,7.4,6.8,'#d0d4d8');
 P.ell(12,13,4.6,4.2,'#5c6570');P.ell(12,13,3.2,3,'#ffd400');
 P.ell(11,12,1.1,1.1,'#fff7a0');P.rect(11,16,2,2,'#ff2045');
 P.rect(4,12,2,2,'#5c6570');P.rect(18,12,2,2,'#5c6570');
});
II('forkoutlet',P=>{
 P.box(4,14,16,8,'#e0a050',2);P.rect(5,15,14,6,'#ffd400');
 P.box(7,16,3,4,'#0b0a0f',1);P.box(14,16,3,4,'#0b0a0f',1);
 P.rect(6,3,2,13,'#c9ccd6');P.rect(16,3,2,13,'#c9ccd6');
 P.rect(5,2,4,3,'#e8ecf2');P.rect(15,2,4,3,'#e8ecf2');
 P.rect(10,6,4,2,'#00f0ff');P.set(8,8,'#9be7ff');P.set(16,9,'#9be7ff');
});
II('breadlord',P=>{
 P.box(5,10,14,11,'#e0a050',3);P.rect(6,12,12,8,'#f6d36b');
 P.box(6,7,12,5,'#c8862a',2);P.rect(8,8,8,2,'#ffd400');
 P.rect(9,5,2,3,'#ffd400');P.rect(13,5,2,3,'#ffd400');P.rect(11,3,2,3,'#fff7a0');
 P.ell(9,14,1.3,1.5,'#0b0a0f');P.ell(15,14,1.3,1.5,'#0b0a0f');
 P.rect(10,17,4,1,'#0b0a0f');P.rect(8,13,2,1,'#48e070');P.set(16,11,'#ffffff');
});
icon('fam_bread',20,20,P=>{
 P.box(3,7,14,11,'#e0a050',2);P.rect(4,9,12,8,'#f6d36b');
 P.box(4,5,12,4,'#c8862a',1);P.rect(8,3,4,3,'#ffd400');
 P.ell(7,11,1.2,1.2,'#0b0a0f');P.ell(13,11,1.2,1.2,'#0b0a0f');P.rect(8,14,4,1,'#0b0a0f');
});
