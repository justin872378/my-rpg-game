// 플레이어 WASD 이동, 카메라 중심 추적, G키 집 출입, 마우스 좌클릭 공격 컨트롤러
const PlayerController = {
  x: 1267,
  y: 950,
  facing: 1,
  state: 'idle',
  keys: {},
  attackTimer: 0,
  jumpTimer: 0,
  parryTimer: 0,
  camX: 0,
  camY: 0,

  init(canvas, callbacks) {
    this.callbacks = callbacks || {};

    window.addEventListener('keydown', (e) => {
      const key = e.key.toLowerCase();
      this.keys[key] = true;

      if (GameApp.currentScreen !== 'game-screen') return;

      if (e.code === 'Space' && this.jumpTimer <= 0) {
        this.jumpTimer = 24;
      }
      if (key === 'e') {
        this.parryTimer = 20;
      }
      if (key === 'g') {
        this.handleHouseDoorAction();
      }
      if (key === 'f' && this.callbacks.onInteractNPC) {
        this.callbacks.onInteractNPC();
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.key.toLowerCase()] = false;
    });

    canvas.addEventListener('mousedown', (e) => {
      if (GameApp.currentScreen !== 'game-screen') return;
      if (GameApp.isShopOpen) return;

      if (e.button === 0) {
        const rect = canvas.getBoundingClientRect();
        const clickWorldX = e.clientX - rect.left + this.camX;
        this.facing = clickWorldX >= this.x ? 1 : -1;
        this.triggerAttack();
      } else if (e.button === 2) {
        this.parryTimer = 20;
      }
    });

    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  },

  resetPosition() {
    VillageMap.isInsideHouse = false;
    VillageMap.currentHouseId = null;
    this.x = 1267;
    this.y = 950;
    this.state = 'idle';
  },

  // G키로 집 들어가기 / 무기상 상점 열기 / 집 나가기
  handleHouseDoorAction() {
    if (GameApp.isShopOpen) {
      GameApp.closeWeaponShop();
      return;
    }

    if (VillageMap.isInsideHouse) {
      const prevHouse = VillageMap.houses.find((h) => h.id === VillageMap.currentHouseId);
      VillageMap.isInsideHouse = false;
      VillageMap.currentHouseId = null;
      if (prevHouse) {
        this.x = prevHouse.doorX;
        this.y = prevHouse.doorY + 24;
      }
      GameApp.updateLocationBanner();
      return;
    }

    const doorHouse = VillageMap.getNearbyDoor(this.x, this.y);
    if (!doorHouse) return;

    VillageMap.isInsideHouse = true;
    VillageMap.currentHouseId = doorHouse.id;
    this.x = 700;
    this.y = 520;
    GameApp.updateLocationBanner();

    if (doorHouse.isWeaponShop && this.callbacks.onOpenWeaponShop) {
      this.callbacks.onOpenWeaponShop();
    }
  },

  updateCamera(viewW, viewH) {
    // 플레이어가 화면 중앙에 오도록 카메라 좌표 계산
    const targetCamX = this.x - viewW / 2;
    const targetCamY = this.y - viewH / 2;

    if (VillageMap.isInsideHouse) {
      this.camX = Math.max(0, Math.min(1400 - viewW, targetCamX));
      this.camY = Math.max(0, Math.min(900 - viewH, targetCamY));
      return;
    }

    this.camX = Math.max(0, Math.min(VillageMap.width - viewW, targetCamX));
    this.camY = Math.max(0, Math.min(VillageMap.height - viewH, targetCamY));
  },

  triggerAttack() {
    if (this.attackTimer > 0 || GameApp.isShopOpen) return;
    this.attackTimer = 18;

    const classData = GAME_CLASSES[GameApp.selectedClass];
    const bonusDmg = GameApp.equippedWeapon ? GameApp.equippedWeapon.bonusDamage : 0;
    const totalDmg = classData.attackDamage + bonusDmg;
    const totalRange = classData.attackRange + (GameApp.equippedWeapon ? 14 : 0);
    const hitX = this.x + this.facing * (totalRange * 0.6);

    VillageMap.dummies.forEach((dummy) => {
      const dist = Math.hypot(dummy.x - hitX, dummy.y - this.y);
      if (dist <= totalRange) {
        const hasFlameElem =
          classData.id === 'blacksmith' ||
          (GameApp.equippedWeapon && GameApp.equippedWeapon.id === 'flame_hammer_blade');
        const isBonus = dummy.isPlant && hasFlameElem;
        const dmg = isBonus ? totalDmg * 2 : totalDmg;

        dummy.hp -= dmg;
        dummy.hitTimer = 12;
        VillageMap.addFloatingText(
          dummy.x,
          dummy.y - 52,
          isBonus ? `약점! -${dmg}` : `-${dmg}`,
          isBonus ? '#fbbf24' : '#ffffff'
        );

        if (dummy.hp <= 0) {
          GameApp.addGold(dummy.rewardGold);
          VillageMap.addFloatingText(dummy.x, dummy.y - 76, `+${dummy.rewardGold} G`, '#fde047');
        }
      }
    });
  },

  update() {
    if (GameApp.isShopOpen) {
      this.state = 'idle';
      return;
    }

    const classData = GAME_CLASSES[GameApp.selectedClass];
    const isRunning = this.keys['shift'];
    const moveSpeed = isRunning ? classData.runSpeed : classData.speed;

    let dx = 0;
    let dy = 0;
    if (this.keys['w']) dy -= 1;
    if (this.keys['s']) dy += 1;
    if (this.keys['a']) dx -= 1;
    if (this.keys['d']) dx += 1;

    if (dx !== 0 || dy !== 0) {
      const len = Math.hypot(dx, dy);
      this.x += (dx / len) * moveSpeed;
      this.y += (dy / len) * moveSpeed;
      if (dx !== 0) this.facing = dx > 0 ? 1 : -1;
    }

    if (VillageMap.isInsideHouse) {
      this.x = Math.max(350, Math.min(1050, this.x));
      this.y = Math.max(330, Math.min(650, this.y));
    } else {
      this.x = Math.max(60, Math.min(VillageMap.width - 60, this.x));
      this.y = Math.max(180, Math.min(VillageMap.height - 60, this.y));
    }

    if (this.attackTimer > 0) {
      this.attackTimer--;
      this.state = 'attack';
    } else if (this.jumpTimer > 0) {
      this.jumpTimer--;
      this.state = 'jump';
    } else if (dx !== 0 || dy !== 0) {
      this.state = isRunning ? 'run' : 'walk';
    } else {
      this.state = 'idle';
    }

    if (this.parryTimer > 0) this.parryTimer--;
  },

  draw(ctx, tick) {
    ctx.save();
    ctx.translate(-this.camX, -this.camY);

    const jumpHeight = this.jumpTimer > 0 ? Math.sin((this.jumpTimer / 24) * Math.PI) * 38 : 0;
    CharacterRenderer.draw(
      ctx,
      GameApp.selectedClass,
      this.x,
      this.y - jumpHeight,
      this.state,
      this.facing,
      tick,
      1
    );

    if (this.attackTimer > 8) {
      const classData = GAME_CLASSES[GameApp.selectedClass];
      const effectColor = GameApp.equippedWeapon ? GameApp.equippedWeapon.color : classData.attackColor;
      ctx.save();
      ctx.strokeStyle = effectColor;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(this.x + this.facing * 25, this.y - 5, classData.attackRange * 0.65, -0.8, 0.8);
      ctx.stroke();
      ctx.restore();
    }

    if (this.parryTimer > 0) {
      ctx.save();
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(this.x, this.y, 44, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }
};