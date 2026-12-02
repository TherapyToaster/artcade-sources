// ---- v0.4.1 art: held guns (point right, grip on the left) + crack overlays for damaged props ----
// Painted at native px (HD=2); icon() outlines and registers at logical size = native/2.
const GI=(k,w,h,fn)=>icon('g_'+k,w,h,fn);
// MR. TOASTY — toaster blaster: silver toaster body, gold toast in the slot, barrel up front, navy grip
GI('toasty',24,12,P=>{
 P.box(1,6,5,6,'#1e2a55',1);P.rect(2,7,3,1,'#3a4f9a'); // grip
 P.box(5,2,13,9,'#c9ccd6',2);P.rect(6,3,11,1,'#f4f1e8');P.rect(6,9,11,1,'#7a8088');
 P.rect(8,1,8,3,'#e0a050');P.rect(9,1,6,2,'#ffd400');P.rect(10,1,2,1,'#fff2a8'); // toast popping out
 P.box(17,3,6,7,'#5c6570',1);P.rect(18,5,5,3,'#1a1a22');P.rect(20,6,3,1,'#ffb040'); // muzzle slot
 P.rect(7,5,2,2,'#ffd400'); // Toasty badge
});
// BUTTERED SKULL — chunky butter cannon: fat teal body, a stick of butter as the barrel
GI('butter',26,14,P=>{
 P.box(1,7,6,7,'#086f72',1);P.rect(2,8,4,2,'#0b9191');
 P.box(6,2,13,11,'#0b9191',3);P.rect(8,3,9,2,'#14b0b0');
 P.box(16,4,9,7,'#f6d36b',2);P.rect(17,5,7,1,'#fff6d8');P.rect(17,8,7,1,'#c8862a'); // butter stick barrel
 P.rect(23,6,3,3,'#fffbe8');P.set(24,7,'#ffd400');
 for(const x of[8,11,14])P.rect(x,7,1,3,'#f6d36b'); // drips
});
// GLITCH SKULL — slim RGB pistol, magenta/cyan split, glitchy pixels
GI('glitch',24,10,P=>{
 P.box(0,4,5,6,'#3b1a70',1);P.rect(1,5,3,1,'#7a2cff');
 P.box(4,2,12,7,'#7a2cff',2);P.rect(5,3,10,1,'#ff2bd6');P.rect(5,6,10,1,'#00f0ff');
 P.rect(15,3,8,5,'#1a1030');P.rect(16,4,7,3,'#00f0ff');P.set(22,5,'#ffffff');
 P.rect(8,1,3,1,'#ff2bd6');P.rect(18,2,2,1,'#00f0ff');P.set(20,8,'#ff2bd6');
});
// PYRITE — gold revolver with a green-gem cylinder and a curved grip
GI('pyrite',24,12,P=>{
 P.box(1,6,6,6,'#8a5a12',2);P.rect(2,7,4,2,'#c8862a');
 P.box(6,3,8,7,'#e0a82e',2);P.ell(10,6,3.4,3.4,'#c8862a'); // cylinder
 for(const a of[0,1,2,3,4]){const t=a*1.256;P.set(10+Math.cos(t)*2,6+Math.sin(t)*2,'#48e070')}
 P.box(13,4,10,5,'#e0a82e',1);P.rect(21,5,3,3,'#fff2a8');P.rect(14,2,3,3,'#c8862a'); // barrel + hammer
 P.set(22,6,'#48e070');
});
// TOAST CANNON pickup: longer grey cannon with a row of toast slices
GI('toastgun',28,14,P=>{
 P.box(1,7,6,7,'#6b4a20',1);
 P.box(6,4,16,8,'#5c6570',2);P.rect(7,5,14,2,'#9aa4b0');
 for(const x of[8,13,18])P.box(x,1,4,5,'#e0a050',1);
 P.box(21,5,6,6,'#3a3e4a',1);P.rect(23,7,4,2,'#ffb040');
});
// GLITCH RAY: long thin violet barrel, cyan emitter
GI('beam',28,10,P=>{
 P.box(1,4,5,6,'#3b1a70',1);
 P.box(5,3,14,5,'#7a2cff',2);P.rect(6,4,12,1,'#ff2bd6');
 P.rect(18,3,9,5,'#00f0ff');P.rect(24,4,4,3,'#ffffff');P.set(27,5,'#ff2bd6');
});
// CRUMB LAUNCHER: stubby orange grenade launcher
GI('crumbler',26,14,P=>{
 P.box(1,7,6,7,'#6b4a20',1);
 P.box(6,3,13,10,'#c8502a',3);P.ell(12,8,3,3,'#ffd400');
 P.box(17,5,8,6,'#5c6570',1);P.rect(22,7,3,2,'#ff8a00');
});
// BAGEL BOOMERANG: a bagel disc on a short gold launcher
GI('bagel',24,14,P=>{
 P.box(1,6,6,7,'#8a5a2b',1);
 P.box(6,5,8,6,'#c8862a',2);
 P.ell(17,7,6.5,6,'#d8a050');P.ell(17,7,2.4,2.2,'#000000',{flat:1});
 for(const[x,y]of[[14,4],[19,4],[21,8],[14,10]])P.set(x,y,'#f4f1e8');
});
// crack overlays (logical 16x16, painted native 32x32) — stage 1 hairline, stage 2 deep shatter
icon('crack1',32,32,P=>{P.line(8,4,14,16,'#0b0a0f');P.line(14,16,10,26,'#0b0a0f');P.line(14,16,22,20,'#0b0a0f');P.line(6,12,8,14,'#0b0a0f')});
icon('crack2',32,32,P=>{P.line(4,6,16,14,'#0b0a0f',2);P.line(16,14,12,28,'#0b0a0f',2);P.line(16,14,26,10,'#0b0a0f');P.line(16,14,28,22,'#0b0a0f');
 P.line(8,20,16,14,'#0b0a0f');P.rect(14,12,3,3,'#1a1420');P.line(20,6,22,12,'#0b0a0f')});
