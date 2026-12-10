// 플레이어 WASD 이동, 점프, 마우스 좌클릭 공격 컨트롤러
const PlayerController = {
  x: 240,
  y: 325,
  facing: 1,
  state: 'idle',
  keys: {},
  attackTimer: 0,
  jumpTimer: 0,
  parryTimer: 0,

  init(canvas, onInteractNPC) {
    window.addEventListener('keydown', (e) => {
      const key = e.key.toLowerCase();
      this.keys[key] = true;

      if (e.code === 'Space' && this.jumpTimer <= 0) {
        this.jumpTimer = 24;
      }
      if (key === 'e') {
        this.parryTimer = 20;
      }
      if (key === 'f' && onInteractNPC) {
        onInteractNPC();
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.key.toLowerCase()] = false;
    });

    // 마우스 왼쪽 클릭 공격
    canvas.addEventListener('mousedown', (e) => {
      if (e.button === 0) {
        const rect = canvas.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        this.facing = clickX >= this.x ? 1 : -1;
        this.triggerAttack();
      } else if (e.button === 2) {
        this.parryTimer = 20;
      }
    });

    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  },

  resetPosition() {
    this.x = 240;
    this.y = 325;
    this.state = 'idle';
  },

  triggerAttack() {
    if (this.attackTimer > 0) return;
    this.attackTimer = 18;

    const classData = GAME_CLASSES[GameApp.selectedClass];
    const hitX = this.x + this.facing * (classData.attackRange * 0.6);

    VillageMap.dummies.forEach((dummy) => {
      const dist = Math.hypot(dummy.x - hitX, dummy.y - this.y);
      if (dist <= classData.attackRange) {
        const isBonus = dummy.isPlant && classData.id === 'blacksmith';
        const dmg = isBonus ? classData.attackDamage * 2 : classData.attackDamage;
        dummy.hp -= dmg;
        dummy.hitTimer = 12;
        VillageMap.addDamageText(dummy.x, dummy.y - 45, dmg, isBonus);
      }
    });
  },

  update() {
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

    // 화면 경계 제한
    this.x = Math.max(40, Math.min(1060, this.x));
    this.y = Math.max(150, Math.min(580, this.y));

    // 상태 결정 우선순위: 공격 > 점프 > 달리기 > 걷기 > 대기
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

    // 공격 휘두름 이펙트
    if (this.attackTimer > 8) {
      const classData = GAME_CLASSES[GameApp.selectedClass];
      ctx.save();
      ctx.strokeStyle = classData.attackColor;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(this.x + this.facing * 25, this.y - 5, classData.attackRange * 0.65, -0.8, 0.8);
      ctx.stroke();
      ctx.restore();
    }

    // 황금 패링 방어막 이펙트
    if (this.parryTimer > 0) {
      ctx.save();
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(this.x, this.y, 44, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }
};