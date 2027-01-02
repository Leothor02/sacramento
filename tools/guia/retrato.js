() => {
  const scene = new THREE.Scene(),
    camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.01, 300),
    r = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      preserveDrawingBuffer: true,
    });
  const canvas = document.createElement("canvas"),
    ctx = canvas.getContext("2d");
  canvas.width = 384;
  canvas.height = 288;
  r.setSize(512, 384);
  r.outputColorSpace = THREE.SRGBColorSpace;
  r.toneMapping = THREE.ACESFilmicToneMapping;
  r.toneMappingExposure = 1.02;
  scene.add(new THREE.HemisphereLight(0xfff6ed, 0x888aac, 1.6));
  function light(c, p, x, y, z) {
    let l = new THREE.DirectionalLight(c, p);
    l.position.set(x, y, z);
    scene.add(l);
  }
  light(0xffe0b9, 3.4, 4, 6, 4);
  light(0x96c5ff, 2.3, -3, 3, -2);
  light(0xffc47a, 4, 1, 3, -5);
  R3.quality = 1;
  window.generatePortrait = (kind, i) => {
    let raw, ob;
    if (kind === "mount") {
      let rig = { g: new THREE.Group() };
      inFlight = () => true;
      showBroom(rig);
      ob = rig.g;
      ob.rotation.x = -Math.PI / 2;
      ob.rotation.z = -0.82;
    }
    if (kind === "gear") ob = itemMesh71(FORM71_I[i]);
    if (kind === "beast") {
      let c = FORM71_C[i];
      raw = creatureRig71(c, c.cor);
      ob = raw.g;
    }
    if (kind === "extra") {
      let m = spawnMonster(i, 0, 0, "world");
      raw = monsterRig(m);
      ob = raw.g;
      monsters.pop();
    }
    if (kind === "people") {
      raw = npcRig(npcs[i]);
      ob = raw.g;
    }
    if (kind === "race") {
      charLook.race = i;
      charLook.acc = defaultAcc(i);
      charLook.sex = ["elfo", "fada", "ninja", "vampiro", "heroi"].includes(i)
        ? "feminino"
        : "masculino";
      raw = humanoidRig({
        look: resolveLook(),
        race: i,
        scale: 1.12,
        detail: "hero",
        outfit: outfitVisuals(startingOutfit("guerreiro"), i),
        color: "#735454",
      });
      ob = raw.g;
    }
    let group = new THREE.Group();
    group.add(ob);
    scene.add(group);
    let item = kind === "gear",
      person = kind === "people" || kind === "race";
    let long =
      item && FORM71_I[i].slot === "mao_principal" && FORM71_I[i].comp > 40;
    group.rotation.order = "ZXY";
    group.rotation.y = item ? -0.42 : -0.64;
    group.rotation.x = item ? 0.12 : 0.15;
    if (long) group.rotation.z = -0.86;
    group.updateMatrixWorld(true);
    let a = new THREE.Box3().setFromObject(group, true),
      sz = a.getSize(new THREE.Vector3()),
      mid = a.getCenter(new THREE.Vector3());
    if (a.isEmpty() || !Number.isFinite(sz.x + sz.y) || !sz.length()) {
      scene.remove(group);
      throw Error("bounds");
    }
    if (person) {
      let ratio = kind === "race" ? 0.86 : 0.54;
      mid.y += sz.y * (1 - ratio) * 0.45;
      sz.y *= ratio;
      sz.x = Math.min(sz.x, sz.y * 1.18);
    }
    let d = Math.max(sz.y, 0.75 * sz.x) * 0.55;
    camera.left = (-d * 4) / 3;
    camera.right = -camera.left;
    camera.top = d;
    camera.bottom = -d;
    camera.position.copy(mid);
    camera.position.z += 60;
    camera.updateProjectionMatrix();
    r.render(scene, camera);
    ctx.clearRect(0, 0, 384, 288);
    ctx.drawImage(r.domElement, 0, 0, 384, 288);
    let pixels = ctx.getImageData(0, 0, 384, 288).data,
      area = 0;
    for (let j = 3; j < pixels.length; j += 4) if (pixels[j] > 0) area++;
    let result = [area, canvas.toDataURL("image/webp", 0.89).split(",")[1]];
    scene.remove(group);
    group.traverse((o) => {
      if (o.isMesh) {
        o.geometry.dispose();
        if (Array.isArray(o.material)) o.material.forEach((m) => m.dispose());
        else o.material.dispose();
      }
    });
    return result;
  };
};
