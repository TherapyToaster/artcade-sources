// ---- v0.4 touch: SPECIAL button on the aim thumb's side (mirrored in left-handed mode), clear of ROLL / BLANK / sticks; cooldown ring ----
{const _lb=layoutButtons;layoutButtons=function(){_lb();const sb=$('tSpec');if(!sb)return;const[ax,ay]=idlePos('r'),s=SAVE.set.lefty?1:-1,big=Math.min(64,Math.max(52,CW*.06)),w=Math.max(44,big*.86|0);
 sb.style.width=sb.style.height=w+'px';const ry=ay-JR-big*.75;sb.style.left=(ax+s*big*1.95-w/2)+'px';sb.style.top=(ry+big*.15-w/2)+'px';specButtonTick(GS.run&&GS.run.P,true)}}
let SPEC_UI='';
function specButtonTick(P,force){const sb=$('tSpec');if(!sb)return;const S=P&&SPECIALS[P.hero];const p=S&&P.specCd>0?1-P.specCd/Math.round(S.cd*(P.specMul||1)):1;const key=(S?S.short:'SPECIAL')+'|'+(p*20|0);if(key==SPEC_UI&&!force)return;SPEC_UI=key;
 sb.textContent=S?S.short:'SPECIAL';sb.style.setProperty('--p',p.toFixed(2));sb.classList.toggle('dim',p<1)}
tAct('tSpec','spec');
