// ---- pixel art: string maps -> canvases (plus mirrored + white-flash copies) ----
const PAL={k:'#0b0a0f',w:'#f4f1e8',b:'#b9b2a2',y:'#ffd400',o:'#c8862a',g:'#8a5a12',m:'#ff2bd6',c:'#00f0ff',r:'#ff2045',R:'#8a0f25',
 n:'#1e2a55',N:'#3a4f9a',d:'#24202e',D:'#4a4458',s:'#a9b3bd',S:'#5c6570',P:'#f8387f',p:'#7a2cff',G:'#48e070',E:'#1f8a45',e:'#ffffff',h:'#8a5a2b',H:'#4b2e16',
 u:'#f6d36b',t:'#0b9191',T:'#086f72',a:'#b10ac4',l:'#9be7ff',z:'#3b1537'};
const SPR={};
function mkc(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function sprite(name,rows){const h=rows.length,w=Math.max(...rows.map(r=>r.length));const c=mkc(w,h),g=c.getContext('2d');
 rows.forEach((r,y)=>{for(let x=0;x<r.length;x++){const ch=r[x];if(ch!='.'&&PAL[ch]){g.fillStyle=PAL[ch];g.fillRect(x,y,1,1)}}});return reg(name,c)}
// register a sprite canvas; k = native px per logical px (1 = legacy, HD = detailed). Mirrored / white-flash / RGB-split
// copies are created lazily the first time they're drawn (keeps startup fast with hundreds of animation frames).
function reg(name,c,k=1){const W=c.width,H=c.height;const tint=col=>{const t=mkc(W,H),g=t.getContext('2d');g.drawImage(c,0,0);g.globalCompositeOperation='source-in';g.fillStyle=col;g.fillRect(0,0,W,H);return t};
 let f,wh,whf,red,cyn;const o={c,w:W/k,h:H/k,k};const flipC=src=>{const t=mkc(W,H),g=t.getContext('2d');g.translate(W,0);g.scale(-1,1);g.drawImage(src,0,0);return t};
 Object.defineProperties(o,{f:{get(){return f||(f=flipC(c))}},whf:{get(){return whf||(whf=flipC(o.wh))}},
  wh:{get(){return wh||(wh=tint('#fff'))}},red:{get(){return red||(red=tint('#ff2bd6'))}},cyn:{get(){return cyn||(cyn=tint('#00f0ff'))}}});
 return SPR[name]=o}
// procedural sprite: draw with canvas ops, then hard-threshold alpha so edges stay pixel-crisp
function psprite(name,w,h,fn){const c=mkc(w,h),g=c.getContext('2d');fn(g);const d=g.getImageData(0,0,w,h),u=d.data;for(let i=3;i<u.length;i+=4)u[i]=u[i]<110?0:255;g.putImageData(d,0,0);return reg(name,c)}
// ---- item icons (12x12) ----
const ITEM_ART={
 crust:["..kkkkkkkk..",".khhhhhhhhk.","khhHHHHHHhhk","khHHkHHHHHhk","khHHHHHkHHhk","khHHHHHHHHhk","khHkHHHHHHhk","khHHHHHkHHhk","khHHHHHHHHhk","khhhhhhhhhhk",".kkkkkkkkkk.","............"],
 butter:["............","............","...kkkkkkk..","..kuuuuuuuk.",".kuuuuuuuuk.",".keuuuuuuok.",".kuuuuuuook.",".kooooooook.",".ksssssssssk","kSSSSSSSSSSk",".kkkkkkkkkk.","............"],
 lightbar:["............","kkkkkkkkkkkk","keeeeeeeeeek","klelelelelek","keeeeeeeeeek","kkkkkkkkkkkk",".l.l.l.l.l..","l.l.l.l.l.l.",".l.l.l.l.l..","l.l.l.l.l.l.","............","............"],
 shotgun:["..........y.","........yyy.","kkkkkkkkkk.y","kSSSSSSSSkyy","kssssssssk..","kkkkkkkkkk..",".khhk.......",".khhk.......","khhk........","kkk.........","...y..y.....","....y.......","......y....."].slice(0,12),
 acid:["....kkkk....","...kyyyyk...","..kyyyyyyk..","..kyykkyyk..","..kykyykyk..","..kyyyyyyk..","...kyyyyk...","....kyyk....",".....yy.....",".....y......","....y.y.....","............"],
 blankey:["kkkkkkkkkkk.","kyyyyyyyyyk.","kyuyyyyuyyk.","kyyyyyyyyyyk","kyyyuyyyyuyk","kyyyyyyyyyyk",".kyyyyyuyyyk",".kyuyyyyyyk.","..kyyyyyyyk.","..kkyyyykk..","....kkkk....","............"],
 rock:["............","....kkkk....","...kDDDDk...","..kDsDDDDk..",".kDsDDDDDDk.",".kDDDDDsDDk.",".kDDDDDDDDk.",".kSDDDDDDSk.","..kSSDDSSk..","...kkkkkk...","............","............"],
 glizzy:["............","............","..kkkkkkkk..",".kuuuuuuuuk.","khrrrrrrrrhk","krryrryrryrk","khrrrrrrrrhk",".kuuuuuuuuk.","..kkkkkkkk..","............","............","............"],
 bouncy:["............","....kkkk....","..kkmmmmkk..",".kmmeemmmmk.",".kmeemmmmmk.","kmmmmmmmmmmk","kmmmmmmmmmmk",".kmmmmmmmak.",".kammmmmaak.","..kkaaaakk..","....kkkk....","............"],
 halo:["............","..kkkkkkkk..",".kyyyyyyyyk.","kyykkkkkkyyk",".kyyyyyyyyk.","..kkkkkkkk..","............",".....kk.....","....kcck....","....kcck....",".....kk.....","............"],
 sneakers:["............","............","....kkk.....","...ksssk....","...kseesk...","..ksssssk...","..kssssssk..",".ksssssssskk","kssssssssssk","klllllllllk.","kkkkkkkkkkk.","............"],
 bighead:["...kkkkkk...","..kwwwwwwk..",".kwwwwwwwwk.","kwwkkwwkkwwk","kwwkkwwkkwwk","kwwwwwwwwwwk","kwwwwkkwwwwk",".kwkwkwkwkk.","..kwkwkwkk..","...kk..k....","....k.......","............"],
 goathorn:["............","kk..........","kok.........",".koh........","..koh.......","..kooh......","...kooh.....","...kooohk...","....koooohk.",".....kkkkkk.","............","............"],
 insider:["............","....kkkk....","...kyyyyk...","..kyykkyyk..","..kykeekyk..",".kyykeekyyk.",".kyyykkyyyk.","kyyyyyyyyyyk","kkkkkkkkkkkk","............","............","............"],
 coin:["...kkkkkk...","..kyyyyyyk..",".kyyokkoyyk.","kyyokyykoyyk","kyykykkykyyk","kyykykkykyyk","kyyokyykoyyk",".kyyokkoyyk.","..kyyyyyyk..","...krrrrk...","...kRkkRk...","............"],
 soda:["....kk......","....kk......","..kkkkkkk...","..kPPPPPk...","..kPeePPk...","..kPPPPPk...","..keeeeek...","..kPPPPPk...","..kPPPPPk...","..kPPPPPk...","...kkkkk....","............"],
 rgb:["............","..kk..kk....",".krrkkcck...",".krrkkcck...","..kk..kk....","....kk......","...kmmk.....","...kmmk.....","....kk......","............","............","............"],
 toaster:["............","..kkkkkkkk..",".kssssssssk.",".skkskkskks.",".kssssssssk.",".kssssssssk.",".ksSssssSsk.",".kssssssssk.",".kSSSSSSSSk.","..kk....kk..","............","............"],
 pat:["............","............","....kkkk....","...kuuuuk...","..kuuuuuuk..","..keuuuuok..","...kooook...","....kkkk....","............","............","............","............"],
 fools:["....kkkk....","...kyyyyk...","..kyoyyoyk..","..kyyyyyyk..","...kyyyyk...","....kkkk....","..kkkk......",".kyyyyk.....",".kyoyyk.....",".kyyyyk.....","..kkkk......","............"],
 heart:["............","..kk...kk...",".krrk.krrk..","krerrkrrrrk.","krrrrrrrrrk.","krrrrrrrrrk.",".krrrrrrrk..","..krrrrrk...","...krrrk....","....krk.....",".....k......","............"],
 dmgup:["......k.....",".....kyk....","....kyyyk...","...kyyyyyk..","..kkkyyykkk.","....kyyyk...","....kyyyk...","....kyyyk...","....kkkkk...","............","............","............"],
 purse:["............","....kkk.....","...kyyyk....","..kkkkkkk...",".khhhhhhhk..","khhhyyyhhhk.","khhyhhhyhhk.","khhhyyyhhhk.","khhhhhhhhhk.",".kkkkkkkkk..","............","............"],
 luck:["............","...kk..kk...","..kGGkkGGk..","..kGGGGGGk..","...kGGGGk...","..kGGkkGGk..","..kGGk.kGGk.","...kk.k.kk..",".....k......",".....k......","............","............"],
};
// (HD versions of every icon are built in 16-hd-misc.js via hdify)
