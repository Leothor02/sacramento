()=>{
 const ok=(t,m)=>{if(!t)throw Error(m)};
 let stats={};
 const normal=DUNGEONS.filter(d=>!d.main),finals=[MAIN_DUNGEON,COLISEUM];
 ok(player.x/TILE===483&&player.y/TILE===1599.5&&PORTO.name==="Porto Horizon",'spawn point');
 ok(normal.length===11&&HUNT_ZONES.length===1549&&monsters.filter(m=>m.unique).length===0,'initial');
 ok(HUNT_ZONES.every((z,i)=>i===z.index&&huntSectors.get(huntSector(z.x,z.y)).includes(z)),'sectors');
 ok(Object.keys(MOB_TYPES).length===181&&Object.keys(D73_ITEM).length===1037&&codexSpells.length===64&&craftList().length===40,'catalog');
 ok(CITIES.every(c=>cityByName(c.legacyName)===c&&migrateCityNameText(c.name)===c.name),'city aliases');
 ok(sewerEntrances.every(d=>{player.x=d.x*TILE;player.y=d.y*TILE;return nearestInteract()?.kind==='sewer'}),'sewers');
 function at(d){player.x=(d.x+.5)*TILE;player.y=(d.y+.5)*TILE}
 function attempt(d){
  at(d);ok(canStand(player.x,player.y,11,'world',player),'invalid plaza '+d.id);
  ok(nearestInteract()?.data===d,'marker '+d.id+' '+nearestInteract()?.kind);
  doInteract();ok(!dialogOpen,'locked dialog');enterDungeon(d);ok(!dungeon,'locked enter');
  enterDungeonFloor(d,1,true,'down');ok(!dungeon,'locked floor');
 }
 finals.forEach(attempt);normal.slice(0,10).forEach(markDungeonCleared);
 markDungeonCleared(normal[0]);markDungeonCleared(COLISEUM);markDungeonCleared(sewerEntrances[0]);
 finals.forEach(attempt);
 ok(!mainPortalUnlocked(),'10');let last=normal[10];
 for(let i=1;i<=5;i++)enterDungeonFloor(last,i,i===1,"down");
 let guard=monsters.find(m=>m.boss&&m.zone===player.zone);
 player.x=guard.x;player.y=guard.y;damageMonster(guard,1e10,{noMiss:true});exitDungeon();
 ok(mainPortalUnlocked(),'11');
 stats.access=[normalDungeonsCleared(),normalDungeonTotal()];
 let origShow=showDialog, prompts=[];showDialog=(a,b,c,d)=>prompts.push(d);
 let total=0,paths=0,labels=new Set();
 let force=(x,y)=>{player.x=x*TILE;player.y=y*TILE;doInteract()};
 for(let def of finals){
  at(def);let orig=[player.x,player.y];doInteract();ok(prompts.length,'portal');prompts.pop()[0].fn();
  let bosses=0,draws=0,lvls=[];
  for(let i=1;i<=50;i++){
   let d=dungeon;
   ok(d?.def===def&&d.floor===i&&d.w>=4200&&d.h>=4200,'entry '+def.id+' '+i);
   ok(canStand(player.x,player.y,11,player.zone,player),'spawn');
   labels.add(d.themeName);
   for(let x=Math.min(d.upX,d.downX);x<=Math.max(d.upX,d.downX);x++)
     ok(canStand(x*TILE,d.upY*TILE,11,player.zone,player),'route x'+x);
   for(let y=Math.min(d.upY,d.downY);y<=Math.max(d.upY,d.downY);y++)
     ok(canStand(d.downX*TILE,y*TILE,11,player.zone,player),'route y'+y);
   let water=0,bridge=0,rock=0;
   for(let y=2070;y<2130;y++)for(let x=2070;x<2130;x++){
     let kind=realmTile(d,x,y);
     if(kind===1)rock++;if(kind===2)water++;if(kind===3)bridge++;
     ok(dungeonSolid(x,y)===(kind===1||kind===2||kind===5),'collider');
   }
   ok(water&&bridge&&rock,'channels '+i);paths++;
   if(i%10===0||i===1){
     buildDungeon3D();lightRealm(d);drawMinimap();draws++;
     let scene=R3.realmScene;
     player.x=4000*TILE;player.y=3910*TILE;streamRealmScene(d);updateRealmPacks(d);
     ok(scene.chunks.size<=25&&monsters.length<130,'bounded');
   }
   let boss=monsters.find(m=>m.boss&&m.zone===player.zone&&!m.dead);
   ok(!!boss===(def.ascending===true||!(i%10)),'boss '+i);
   if(boss){
    bosses++;if(i%10===0)lvls.push([boss.level,boss.maxHp,Math.round(boss.dmg)]);
    let gold=player.gold;force(d.chestX,d.chestY);force(d.downX,d.downY);
    ok(dungeon===d&&player.gold===gold,'locked exit');
    player.x=boss.x;player.y=boss.y;damageMonster(boss,1e10,{noMiss:true});
    ok(boss.dead&&d.bossDead,'kill '+i);
    gold=player.gold;force(d.chestX,d.chestY);let after=player.gold;
    ok(after>gold&&d.chestTaken,'reward');force(d.chestX,d.chestY);ok(player.gold===after,'duplicate');
   }
   if(i===11){
    force(d.upX,d.upY);ok(dungeon.floor===10&&dungeon.chestTaken&&dungeon.bossDead,'progress');
    force(dungeon.downX,dungeon.downY);
   }
   force(d.downX,d.downY);total++;
  }
  ok(dungeon.sanctuary,'final');stats[def.id]=[bosses,dungeon.themeName,lvls];
  buildDungeon3D();force(dungeon.upX,dungeon.upY);ok(!dungeon&&player.zone==='world'&&player.x===orig[0]&&player.y===orig[1],'exit');
 }
 stats.floors=[total,paths,labels.size];ok(labels.size===100,'variety');
 let types=EVENT_BOSSES.map(d=>d.type);
 WORLD_EVENT={types,start:100,end:200,seed:123};
 updateWorldEvent(99);ok(!monsters.some(m=>m.unique),'before');
 updateWorldEvent(100);let bosses=monsters.filter(m=>m.unique);ok(bosses.length===7,'event start');
 ok(bosses.every(m=>canStand(m.x,m.y,m.r,'world',m)),'boss walk');
 scheduleRespawn(bosses[0]);ok(!respawnQueue.includes(bosses[0]),'respawn boss');
 updateWorldEvent(180);ok(monsters.filter(m=>m.unique).length===7,'double event');
 updateWorldEvent(200);ok(!monsters.some(m=>m.unique),'end');
 WORLD_EVENT={types,start:220,end:400,seed:455};
 updateWorldEvent(221);let wave=monsters.filter(m=>m.unique);
 ok(wave.length===7&&wave.every((m,i)=>m.x!==bosses[i].x||m.y!==bosses[i].y),"different locations");
 WORLD_EVENT=null;updateWorldEvent(300);
 for(let d of finals){
   at(d);enterDungeon(d);buildDungeon3D();
   restoreWorldRespawn(makeWorldRespawn(SPAWN.x,SPAWN.y,PORTO.name));
   ok(!dungeon&&player.zone==="world"&&!R3.realmScene&&!monsters.some(m=>m.realm),"cleanup");
 }
 showDialog=origShow;stats.event=types.length;return stats
}
