// ---- v0.7 data: Isaac-style room shapes, pit styles, keys/bombs, deals, curses, transformations ----
const V7_SHAPES={
 '1x1':{cells:[[0,0]],bw:1,bh:1},
 '2x1':{cells:[[0,0],[1,0]],bw:2,bh:1},
 '1x2':{cells:[[0,0],[0,1]],bw:1,bh:2},
 '2x2':{cells:[[0,0],[1,0],[0,1],[1,1]],bw:2,bh:2},
 L0:{cells:[[0,0],[1,0],[0,1]],bw:2,bh:2,miss:[1,1]},
 L1:{cells:[[0,0],[1,0],[1,1]],bw:2,bh:2,miss:[0,1]},
 L2:{cells:[[1,0],[0,1],[1,1]],bw:2,bh:2,miss:[0,0]},
 L3:{cells:[[0,0],[0,1],[1,1]],bw:2,bh:2,miss:[1,0]},
 closet:{cells:[[0,0]],bw:1,bh:1,closet:1}
};
const PIT_STYLES=['stone','void','grid','butter','coil','magma'];
const PIT_STYLE_FOR={1:['stone','stone','void'],2:['void','grid','void','stone'],3:['butter','stone','void'],4:['coil','magma','coil','grid']};
const TOAST_SET=['toaster','crust','butter'];
const V7_CURSES={
 static:{name:'CURSE OF THE STATIC',d:'THE MINIMAP IS GONE.'},
 crumbs:{name:'CURSE OF THE CRUMBS',d:'IT GOT DARKER IN HERE.'},
 quiet:{name:'CURSE OF THE QUIET',d:'SECRET WALLS GIVE WEAKER HINTS.'}
};
const BURNT_DEALS=[
 {id:'burnt-tooth',name:'BURNT TOOTH',d:'+1 DAMAGE. YOU TAKE +1 FROM HITS.',fx:P=>{P.dmg+=1;P.vuln=(P.vuln||0)+1}},
 {id:'burnt-speed',name:'SCORCHED SNEAKERS',d:'SPEED UP. MAX HP -1.',fx:P=>{P.spd+=.22;P.maxhp=Math.max(2,P.maxhp-1);if(P.hp>P.maxhp)P.hp=P.maxhp}},
 {id:'burnt-blank',name:'ASH BLANK',d:'+2 BLANKS. CURSE OF THE CRUMBS THIS FLOOR.',fx:P=>{P.blanks+=2;if(GS.run)GS.run.curse=GS.run.curse||'crumbs'}}
];
const GOLDEN_DEALS=[
 {id:'gold-crust',name:'GOLDEN CRUST',d:'+1 HEART CONTAINER.',fx:P=>{P.maxhp+=2;P.hp+=2}},
 {id:'gold-luck',name:'GILDED LUCK',d:'MORE PICKUPS. A LITTLE SLOWER.',fx:P=>{P.luck=(P.luck||0)+1;P.spd=Math.max(.8,P.spd-.08)}},
 {id:'gold-key',name:'MASTER SLICE',d:'+2 KEYS, +1 BOMB.',fx:P=>{P.keys=(P.keys||0)+2;P.bombs=(P.bombs||0)+1}}
];
const CRUMB_FX=[
 {id:'yum',name:'BUTTERED',d:'HEAL 1 HEART',fx:P=>{P.hp=Math.min(P.maxhp,P.hp+2)}},
 {id:'ouch',name:'BURNT',d:'TAKE A NIBBLE',fx:P=>{if(!P.god){P.hp=Math.max(1,P.hp-1);P.inv=40}}},
 {id:'zip',name:'SPEED CRUMB',d:'SPEED UP THIS FLOOR',fx:P=>{P.spd+=.2;P.v7zip=1}},
 {id:'jam',name:'SLOW JAM',d:'SLOWED FOR A WHILE',fx:P=>{P.slow=Math.max(P.slow||0,300)}},
 {id:'boom',name:'POPPED',d:'BOMBS +2',fx:P=>{P.bombs=(P.bombs||0)+2}},
 {id:'key',name:'LUCKY FLAKE',d:'KEYS +1',fx:P=>{P.keys=(P.keys||0)+1}},
 {id:'blank',name:'SOFT CRUMB',d:'BLANK +1',fx:P=>{P.blanks+=1}},
 {id:'glitch',name:'STATIC CRUMB',d:'A SHORT GLITCH BURST',fx:P=>{GS.glitch=Math.max(GS.glitch||0,24);GS.ca=Math.max(GS.ca||0,10)}}
];
Object.assign(ITEMS,{
 toastlord:{name:'TOAST LORD',d:'3 TOAST ITEMS: A VISIBLE ASCENSION.',sig:1},
 crumbpack:{name:'CRUMB SACK',d:'A MYSTERY CRUMB. IDENTIFY ON USE.',fx:P=>{P.crumbs=(P.crumbs||0)+1}}
});
if(typeof ITEM_ART!=='undefined'){
 ITEM_ART.toastlord=["....yyyy....","...yoyyoy...","..yyyyyyyy..",".kkkkkkkkkk.",".kssssssssk.",".skkskkskks.",".kssssssssk.",".ksSssssSsk.",".kSSSSSSSSk.","..kk....kk..","............","............"];
 ITEM_ART.crumbpack=["....kkkk....","...khhhhk...","..khHHHHHk..",".khHHkkHHhk.",".khHHHHHHhk.",".khHHkHHHhk.",".khHHHHHHhk.",".kkhhhhhkk..","..kkkkkkkk..","............","............","............"];
 if(typeof hdify==='function'){hdify('i_toastlord',ITEM_ART.toastlord);hdify('i_crumbpack',ITEM_ART.crumbpack)}
}

function Rsz(r){r=r||(GS.run&&GS.run.room)||(GS.hub&&GS.hub.room);const closet=r&&r.shape=='closet';
 const bw=(r&&r.bw)||1,bh=(r&&r.bh)||1;
 const gw=r&&r.gw||(closet?7:13*bw),gh=r&&r.gh||(closet?7:7*bh);
 return {r,gw,gh,n:gw*gh,pw:(gw+2)*TILE,ph:(gh+2)*TILE,rw:gw+2,rh:gh+2,bw,bh,closet:!!closet}}
function roomCells(r){if(r.cells&&r.cells.length)return r.cells;return[{gx:r.gx,gy:r.gy,ox:0,oy:0}]}
function roomHasCell(r,gx,gy){return roomCells(r).some(c=>c.gx==gx&&c.gy==gy)}
function gi(r,x,y){return y*((r&&r.gw)||13)+x}
function inFloor(r,x,y){const S=Rsz(r);return x>=0&&y>=0&&x<S.gw&&y<S.gh}
function cellOccupied(r,ox,oy){const sh=V7_SHAPES[r.shape||'1x1'];return sh.cells.some(([x,y])=>x==ox&&y==oy)}
function v7Sized(r){return!!(r&&((r.bw||1)>1||(r.bh||1)>1||(r.gw&&r.gw!==13)||(r.gh&&r.gh!==7)))}
function doorTiles(r){const S=Rsz(r),out=[],cells=roomCells(r),orig=cells.find(c=>c.orig)||cells[0]||{gx:r.gx,gy:r.gy,ox:0,oy:0};
 const ox=orig.ox||0,oy=orig.oy||0,midX=ox*13+6,midY=oy*7+3;
 const pos={n:[midX,0],s:[midX,S.gh-1],w:[0,midY],e:[S.gw-1,midY]};
 const useStd=!v7Sized(r);
 const doors=r._v7doors||r.doors||{},secrets=r._v7secret||r.secretDoors||{};
 for(const d in doors){const[x,y]=useStd?DOOR_TILE[d]:pos[d];out.push({d,x,y,to:doors[d],ox,oy,gx:orig.gx,gy:orig.gy})}
 for(const d in secrets){const[x,y]=useStd?DOOR_TILE[d]:pos[d];out.push({d,x,y,to:secrets[d],ox,oy,gx:orig.gx,gy:orig.gy,secret:1})}
 return out}
function doorTo(r,d){const doors=r._v7doors||r.doors,secrets=r._v7secret||r.secretDoors;if(doors&&doors[d]!=null)return doors[d];if(secrets&&secrets[d]!=null)return secrets[d];return null}
function doorTileAt(r,d,px){const list=doorTiles(r).filter(t=>t.d==d);if(!list.length){const t=DOOR_TILE[d];return t?{d,x:t[0],y:t[1],to:doorTo(r,d)}:null}
 if(px==null)return list[0];let best=list[0],bd=1e9;for(const t of list){const dlt=Math.abs((t.x+1)*TILE+8-px);if(dlt<bd){bd=dlt;best=t}}return best}
function v7Missing(r,ox,oy){const sh=V7_SHAPES[r.shape||'1x1'];if(!sh||!sh.miss)return false;return sh.miss[0]==ox&&sh.miss[1]==oy}
function v7MissingTile(r,fx,fy){if(!r||!v7Sized(r))return false;const ox=(fx/13)|0,oy=(fy/7)|0;if(fx<0||fy<0||fx>=((r.gw)||13)||fy>=((r.gh)||7))return true;return v7Missing(r,ox,oy)||!cellOccupied(r,ox,oy)}
function pitMask(r,x,y){const gw=(r&&r.gw)||13,gh=(r&&r.gh)||7,p=r&&r.pits;if(!p)return 0;const at=(xx,yy)=>xx>=0&&yy>=0&&xx<gw&&yy<gh&&!!v7PitVal(r,xx,yy);let m=0;if(at(x,y-1))m|=1;if(at(x+1,y))m|=2;if(at(x,y+1))m|=4;if(at(x-1,y))m|=8;if(at(x+1,y-1))m|=16;if(at(x+1,y+1))m|=32;if(at(x-1,y+1))m|=64;if(at(x-1,y-1))m|=128;return m}
function v7PitVal(r,x,y){const gw=(r&&r.gw)||13,p=r&&r.pits;if(!p||!inFloor(r,x,y))return 0;const v=p[y*gw+x];if(v===1)return 1;if(v===3){const br=r.bridges&&r.bridges.find(b=>b.i==y*gw+x);return br&&!br.on?1:0}return 0}
function pitStyleOf(r,floor){if(r&&r.pitStyle)return r.pitStyle;const pack=PIT_STYLE_FOR[Math.min(floor||1,4)]||PIT_STYLES;return pack[0]}
