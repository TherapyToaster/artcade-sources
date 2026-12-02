// ---- v0.4.1 data: breakable obstacle HP (2-3 normal shots for every hero), furniture kinds, held-gun catalogue ----
// Hero shot damage: toasty 3.5, butter 5, glitch 2.4, pyrite 3. HP 7 => 2, 2, 3, 3 shots respectively.
const FURN_HP=7;
const OBSTACLE_KS=new Set(['crate','vend','screen','table','tomb','tv','urn','skulls','pillow','toaster']);
function isObstacle(p){return p&&(p.furn||OBSTACLE_KS.has(p.k))}
function furnKind(R,x,y,v,theme){const h=hash(R.seed+':'+((x+1)*TILE)+','+((y+1)*TILE))%100;
 if(v==1&&theme==3&&h<70)return'pillow';if(v==2&&theme==4&&h<60)return'toaster';
 if(v==1&&h<62)return'skulls';if(v==1)return'urn';if(v==2&&h<(theme==2?40:66))return'tomb';return'tv'}
Object.assign(PROPS,{crate:{hp:7,name:'CRATE'},vend:{hp:7,name:'VENDING MACHINE'},screen:{hp:7,name:'MONITOR'},table:{hp:7,name:'TABLE'}});
// held guns: sprite points right; gx,gy = grip in logical px from sprite top-left; mx,my = muzzle tip
const GUNS={
 toasty:{spr:'g_toasty',gx:2,gy:4.5,mx:11.5,my:3.5,name:'TOASTER BLASTER'},
 butter:{spr:'g_butter',gx:2,gy:5,mx:12,my:3.5,name:'BUTTER CANNON'},
 glitch:{spr:'g_glitch',gx:1.5,gy:3.5,mx:11,my:3,name:'GLITCH PISTOL'},
 pyrite:{spr:'g_pyrite',gx:2,gy:4,mx:11.5,my:3,name:'GOLD REVOLVER'},
 toastgun:{spr:'g_toastgun',gx:2.5,gy:5,mx:13,my:4,name:'TOAST CANNON'},
 beam:{spr:'g_beam',gx:2,gy:3.5,mx:13.5,my:3,name:'GLITCH RAY'},
 crumbler:{spr:'g_crumbler',gx:2.5,gy:5,mx:12.5,my:4,name:'CRUMB LAUNCHER'},
 bagel:{spr:'g_bagel',gx:2,gy:4.5,mx:11.5,my:4,name:'BAGEL BOOMERANG'}
};
function gunId(P){return P&&P.wpn&&GUNS[P.wpn]?P.wpn:(P&&P.hero&&GUNS[P.hero]?P.hero:'toasty')}
function gunOf(P){return GUNS[gunId(P)]}
