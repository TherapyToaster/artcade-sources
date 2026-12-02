import asyncio,sys,json
from playwright.async_api import async_playwright
URL='http://127.0.0.1:8931/index.html'
BOT=open('/workspace/crypt/tests/bot.js').read()
async def main(god,hero,seed,maxs=360):
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader'])
    pg=await b.new_page(viewport={'width':1280,'height':720});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(URL);await pg.wait_for_timeout(500);await pg.evaluate(BOT)
    await pg.evaluate(f"CR.startRun('{hero}',{seed});CR.GS.run.P.god={str(god).lower()}")
    out=[]
    for i in range(maxs):
      await pg.evaluate("CR.step(300)")
      st=await pg.evaluate("()=>{const r=CR.GS.run;return r?{mode:CR.GS.mode,floor:r.floor,room:r.room.id,kind:r.room.kind,hp:r.P.hp,gold:r.P.gold,kills:r.kills,items:r.P.order.length,visited:r.F.rooms.filter(x=>x.visited).length,n:r.F.rooms.length,over:r.over,boss:(r.ents.find(e=>e.boss)||{}).hp}:{mode:CR.GS.mode}}")
      out.append(st)
      if st['mode']!='play' and st['mode']!='pause':break
      key=(st.get('room'),st.get('kills'),int(st.get('boss') or 0),st.get('gold'),st.get('floor'))
      if len(out)>40 and not st.get('over') and all((o.get('room'),o.get('kills'),int(o.get('boss') or 0),o.get('gold'),o.get('floor'))==key for o in out[-40:]):
        d=await pg.evaluate("()=>{const r=CR.GS.run;return {P:[r.P.x|0,r.P.y|0],cleared:r.room.cleared,ents:r.ents.map(e=>[e.t,e.x|0,e.y|0,e.hp|0,e.dormant,e.st,e.alpha,e.wake]),picks:r.picks.map(p=>[p.t,p.x|0,p.y|0,p.price]),doors:r.room.doors,sec:r.room.secretDoors,secOpen:r.room.secretOpen,grid:Array.from(r.room.grid).join('')}}")
        print('STUCK',json.dumps(d));await pg.screenshot(path='/workspace/crypt/shots/stuck.png');break
    await pg.wait_for_timeout(1500)
    fin=await pg.evaluate("({mode:CR.GS.mode,save:CR.SAVE,last:CR.GS.lastRun})")
    await b.close();return out,fin,errs
if __name__=='__main__':
  god=sys.argv[1]=='god';hero=sys.argv[2];seed=int(sys.argv[3])
  out,fin,errs=asyncio.run(main(god,hero,seed))
  for s in out[::max(1,len(out)//25)]:print(s)
  print('LAST',out[-1]);print('FIN',json.dumps(fin)[:600]);print('ERRS',errs[:5])
