import asyncio,sys,json
from playwright.async_api import async_playwright
URL='http://127.0.0.1:8931/index.html'
BOT=open('/workspace/crypt/tests/bot.js').read()
async def main(hero,seed,steps):
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader'])
    pg=await b.new_page(viewport={'width':1280,'height':720})
    await pg.goto(URL);await pg.wait_for_timeout(500);await pg.evaluate(BOT)
    await pg.evaluate(f"CR.startRun('{hero}',{seed})")
    await pg.evaluate(f"CR.step({steps})")
    st=await pg.evaluate("()=>{const r=CR.GS.run;return {room:r.room.id,kind:r.room.kind,cleared:r.room.cleared,P:[r.P.x|0,r.P.y|0],ents:r.ents.map(e=>[e.t,e.x|0,e.y|0,e.hp|0,e.dormant,e.st,e.alpha]),picks:r.picks.map(p=>[p.t,p.x|0,p.y|0,p.price]),doors:r.room.doors,sec:r.room.secretDoors,secOpen:r.room.secretOpen,crack:r.room.crack}}")
    print(json.dumps(st))
    await pg.screenshot(path='/workspace/crypt/shots/probe.png')
    await b.close()
asyncio.run(main(sys.argv[1],int(sys.argv[2]),int(sys.argv[3])))
