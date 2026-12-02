// ---- v0.9 data: THE MIRROR FEED + six new mini-bosses (4 floor-pool, 2 mirror-exclusive) ----
// MINI_IDS stays the original 12 so VOID CRUMB and v0.5 tests stay fair for existing saves.
const MINI_IDS_CORE=MINI_IDS.slice();
const MINI_NEW={
 kettle:{name:'THE WHISTLING KETTLE',sub:'IT IS SO READY',hp:102,col:'#c8862a',intro:'STEAM UP.',die:'WHISTLE CRACKED.',r:14,pats:['steam','cone'],floors:[1,2]},
 notif:{name:'PUSH NOTIF',sub:'YOU HAVE 1 NEW SKULL',hp:110,col:'#ffd400',intro:'DON\'T SWIPE AWAY.',die:'CLEARED ALL.',r:13,pats:['banners','likes'],floors:[2,3]},
 modem:{name:'THE HANDSHAKE',sub:'CONNECTING…',hp:118,col:'#c0a878',intro:'SCREEEE.',die:'NO CARRIER.',r:15,pats:['dial','packets'],floors:[2,3,4]},
 snow:{name:'DEAD AIR',sub:'PLEASE STAND BY',hp:124,col:'#9be7ff',intro:'WE ARE EXPERIENCING STATIC.',die:'SIGN-OFF.',r:14,pats:['blizzard','needles'],floors:[3,4],fly:1},
 doppel:{name:'YOUR OWN STATIC',sub:'IT LEARNED YOUR BITS',hp:120,col:'#ff2bd6',intro:'A POOR COPY. STILL MEAN.',die:'UNFOLLOWED YOURSELF.',r:13,pats:['mime','echo'],mirror:1},
 buffer:{name:'THE BUFFERING WHEEL',sub:'LOADING FOREVER',hp:136,col:'#00f0ff',intro:'PLEASE WAIT.',die:'404: BOSS NOT FOUND.',r:16,pats:['spin','error'],mirror:1}
};
Object.assign(MINIS,MINI_NEW);
const MINI_IDS_NEW=Object.keys(MINI_NEW);
const MINI_IDS_ALL=MINI_IDS_CORE.concat(MINI_IDS_NEW);
// floor pools gain the non-mirror new ones; scream still forced on 3 or 4
MINI_POOL[1]=MINI_POOL[1].concat(['kettle']);
MINI_POOL[2]=MINI_POOL[2].concat(['kettle','notif','modem']);
MINI_POOL[3]=MINI_POOL[3].concat(['notif','modem','snow']);
MINI_POOL[4]=MINI_POOL[4].concat(['modem','snow']);
const MIRROR_MINIS=['doppel','buffer'];
const MIRROR_ITEMS=['mirrorshard','splitpreview','mutedstory'];
Object.assign(ITEMS,{
 mirrorshard:{name:'MIRROR SHARD',d:'THE FIRST HIT IN EACH ROOM IS REFLECTED. A PERMANENT CRACK IN THE FEED.',fx:P=>{P.mirrorWard=1;P.mirrorShard=1},relic:44,mirror:1},
 splitpreview:{name:'SPLIT PREVIEW',d:'EVERY SHOT LEAVES A DELAYED CYAN ECHO.',fx:P=>{P.splitPreview=(P.splitPreview||0)+1},relic:46,mirror:1},
 mutedstory:{name:'MUTED STORY',d:'NEARBY ENEMY SHOTS CRAWL. YOU MOVE A LITTLE FASTER IN THE STATIC.',fx:P=>{P.mutedStory=(P.mutedStory||0)+1;P.spd+=.12},relic:42,mirror:1}
});
SKINS.cyan={name:'CYAN STATIC',cost:0,d:'UNLOCKED BY DEFEATING EVERY MINI-BOSS, INCLUDING THE MIRROR FEED. COSMETIC ONLY.',unlock:'minis-all'};
const MIRROR_NAME='THE MIRROR FEED';
const MIRROR_SUB='A CRACKED COPY OF THIS FLOOR.';
const MIRROR_TIMER=55*60; // ~55s at 60 ticks/s
function v9MirrorFloorN(seed){return 2+(hash((seed||1)+':feed')&1)}
QUIPS.push('DO NOT TRUST YOUR REFLECTION.','IF THE FEED CRACKS, WALK IN.','STATIC IS JUST TOAST WITH WORSE RECEPTION.','MUTE YOUR OWN STORY SOMETIMES.');
