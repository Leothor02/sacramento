()=>{
  const check=(v,k)=>{if(!v)throw Error(k)};
  const trails=codexSpells.filter(s=>s.prey);
  const stats={species:0,sites:0,techniques:0,crafted:0,gear:0,tonics:0};
  const allIcons=Object.values(TRAIL_SHEETS).flatMap(sheet=>sheet.split(" "));
  check(allIcons.length===57&&new Set(allIcons).size===57,'ilustrações');
  check([...Object.keys(TRAIL_FAUNA),...trailRecipes.map(a=>a[0])].every(id=>allIcons.includes(id)),'retratos');
  check(trails.every(s=>trailIcons[s.id]&&trailIcons["mat_"+s.prey]),'artes e materiais');
  check(toolRecipes.every(([id])=>trailIcons[id]),'ferramentas da oficina');
  const town=[SPAWN.x,SPAWN.y];
  const home=()=>{[player.x,player.y]=town;closeDialog();closeMenu()};
  const button=(key,id)=>document.querySelector('#dlgBody [data-'+key+'="'+id+'"]');
  home();
  check(playerInCity(),'Porto');
  check(trails.length===11&&new Set(trails.map(s=>s.schools[0])).size===11,'classes');
  let field;
  for(const key of Object.keys(TRAIL_FAUNA)){
    const info=MOB_TYPES[key],sites=HUNT_ZONES.filter(z=>z.types?.includes(key));
    check(sites.length&&sites.every(z=>z.biome===info.huntBiome && z.types.length<=z.n),'bioma '+key);
    stats.sites+=sites.length;
    let pack=spawnHunt(sites[0]),m=pack.find(v=>v.type===key);
    check(m&&m.loot===info.loot&&!m.unique&&!m.boss,'espécie '+key);
    let rig=monsterRig(m);
    check(rig.g.children.length&&rig.body&&rig.form71,'modelo '+key);
    player.x=m.x;player.y=m.y;
    check(!playerInCity(),'área segura '+key);
    field=[m.x,m.y];
    const was=trailCount(key);
    damageMonster(m,1e7,{noMiss:true});
    damageMonster(m,1e7,{noMiss:true});
    check(m.dead&&trailCount(key)===was+1,'contagem dupla '+key);
    stats.species++;
  }
  for(const s of trails){
    home();
    player.cls=s.schools[0];player.schools={};
    player.level=s.level;
    if(s.id==='trilha_ferreiro')check(trailCount(s.prey)===6&&spellReady(s),'mesma presa para duas escolas');
    else check(!spellReady(s),'falta caçada '+s.id);
    for(let n=trailCount(s.prey);n<s.need;n++)trackTrailKill({type:s.prey,zone:'world'});
    check(trailCount(s.prey)===s.need,'vitórias '+s.id);
    player.level=s.level-1;
    check(!spellReady(s),'nível '+s.id);
    player.level=s.level;let school=player.cls;
    player.cls=school==='mago'?'guerreiro':'mago';
    check(!spellReady(s),'escola '+s.id);
    player.cls=school;
    check(spellReady(s),'pronta '+s.id);
    openGrimoire();
    check(!button('spell',s.id).disabled&&!document.getElementById('dlgBody').textContent.includes("undefined"),'grimório '+s.id);
    button('spell',s.id).click();
    check(player.codexArt===s.id&&!dialogOpen,'preparar '+s.id);
    check(document.querySelector('#artButton .trailIcon.oficina'),'ícone da técnica');
    [player.x,player.y]=field;
    monsters=[];let m=spawnMonster('boar',player.x/TILE+.5,player.y/TILE,'world');
    target=m;m.hp=m.maxHp=s.effect==='eco'?1:50000;m.windup=.5;
    player.poisonT=10;player.mp=100;player.defendT=0;player.stamina=10;player.codexCd=0;
    castArt();
    check(player.codexCd===s.cd&&player.mp===100-s.mp+(s.effect==='eco'?10:0),'custo '+s.id);
    if(s.range)check(m.hp<m.maxHp,'impacto '+s.id);
    if(s.effect==='purga')check(!player.poisonT,'veneno');
    if(s.effect==='lento')check(m.slowT>=3,'lentidão');
    if(s.effect==='vigor')check(player.stamina===30,'vigor');
    if(s.effect==='guarda')check(player.defendT>=2,'guarda');
    if(s.effect==='ruptura')check(m.windup===0,'interrupção');
    let left=player.mp;castArt();check(left===player.mp,'recarga');
    stats.techniques++;
  }
  home();player.level=30;player.cls='guerreiro';player.codexCd=0;
  const st=d73state();st.first=true;
  check(trailRecipes.length===22,'receitas');
  for(const [id,mat,n] of trailRecipes){
    const item=D73_ITEM[id];player.loot[mat]=n-1;
    openGrimoire();document.querySelector('#dlgButtons button').click();
    check(button('scale',id)?.disabled,'sem material '+id);
    player.loot[mat]=n;player.level=item.nivel-1;workshop();
    check(button('scale',id)?.disabled,'abaixo do nível '+id);
    player.level=30;button('recipe-tab','ready').click();
    let before=st.owned[id]||0;
    button('scale',id).click();
    check(player.loot[mat]===0&&st.owned[id]===before+1&&!button('scale',id),'forja '+id);
    stats.crafted++;
    closeDialog();
    if(codexBrews[id]){
      player.brewCd=0;player.poisonT=3;player.hp=player.mp=player.stamina=2;
      openGrimoire();button('brew',id).click();
      check(st.owned[id]===before&&player.brewCd===10,'consumo '+id);
      if(id==='tonico_jade')check(player.hp>2&&!player.poisonT,'antídoto');
      if(id==='tonico_luar')check(player.mp>2&&player.stamina>2,'orvalho');
      if(id==='tonico_cadinho')check(player.codexBuff===id&&player.defendT>=4,'têmpera');
      stats.tonics++;
    }else{
      d73equipCatalog(id);
      let worn=item.cat==='arma'?player.weaponId===id:catalogArmor[id]?player.equipment[catalogArmor[id].slot]===id:
        catalogShields[id]?player.shieldId===id:player.form71Items.includes(id);
      check(worn&&FORM71_ITEM_BY_ID[id],'vestir '+id);
      let rig=playerRig();
      check(rig.g?.children?.length,'rig '+id);
      stats.gear++;
    }
  }
  return stats;
}
