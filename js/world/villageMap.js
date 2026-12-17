// 1번 마을(시작의 들판 마을) 확장 맵(2600x1800), 조경, 집 출입문 및 내부 공간
const VillageMap = {
  width: 2600,
  height: 1800,
  isInsideHouse: false,
  currentHouseId: null,

  // 마을 집 목록 (door: 문앞 상호작용 좌표, isWeaponShop: 무기 상점 여부)
  houses: [
    {
      id: 'weapon_shop_house',
      name: '무기상 대장간 (무기 구매)',
      x: 520,
      y: 440,
      w: 240,
      h: 150,
      roofColor: '#991b1b',
      wallColor: '#e5d5bc',
      doorX: 640,
      doorY: 615,
      isWeaponShop: true
    },
    {
      id: 'mentor_house',
      name: '은퇴한 기사단장의 집',
      x: 1080,
      y: 410,
      w: 250,
      h: 155,
      roofColor: '#1e3a8a',
      wallColor: '#e8dec8',
      doorX: 1205,
      doorY: 590,
      isWeaponShop: false
    },
    {
      id: 'cottage_east',
      name: '초원 방앗간 주택',
      x: 1680,
      y: 480,
      w: 220,
      h: 145,
      roofColor: '#3f6212',
      wallColor: '#dfd3be',
      doorX: 1790,
      doorY: 650,
      isWeaponShop: false
    }
  ],

  trees: [
    { x: 240, y: 310, r: 42 }, { x: 360, y: 240, r: 36 }, { x: 930, y: 270, r: 44 },
    { x: 1460, y: 290, r: 40 }, { x: 2050, y: 340, r: 46 }, { x: 2260, y: 520, r: 38 },
    { x: 260, y: 1180, r: 44 }, { x: 780, y: 1320, r: 40 }, { x: 1520, y: 1280, r: 45 },
    { x: 2140, y: 1240, r: 42 }
  ],

  lamps: [
    { x: 470, y: 860 }, { x: 860, y: 860 }, { x: 1260, y: 860 },
    { x: 1660, y: 860 }, { x: 2040, y: 860 }
  ],

  dummies: [
    { x: 1740, y: 1040, name: '일반 훈련 허수아비 (+15G)', hp: 120, maxHp: 120, hitTimer: 0, isPlant: false, rewardGold: 15 },
    { x: 1900, y: 1150, name: '덩굴 허수아비 (불 약점 2배 / +25G)', hp: 150, maxHp: 150, hitTimer: 0, isPlant: true, rewardGold: 25 }
  ],

  npcs: [
    {
      x: 1120,
      y: 940,
      name: '은퇴한 기사단장 (스승)',
      color: '#f59e0b',
      text: '마을이 넓어졌구나! 북서쪽 붉은 지붕 [무기상 대장간] 문앞에서 [G]를 눌러 들어가 무기를 구해 보거라. 동쪽 훈련장에서 허수아비를 쓰러뜨리면 골드도 얻을 수 있다!'
    },
    {
      x: 640,
      y: 665,
      name: '무기상 안내원',
      color: '#ef4444',
      text: '이 건물은 무기상 대장간입니다. 문앞에서 [G] 키를 누르면 안으로 들어가 무기상과 거래할 수 있어요!'
    }
  ],

  floatingTexts: [],

  getNearbyDoor(px, py) {
    return this.houses.find((h) => Math.hypot(h.doorX - px, h.doorY - py) < 68) || null;
  },

  update() {
    this.dummies.forEach((d) => {
      if (d.hitTimer > 0) d.hitTimer--;
      if (d.hp <= 0) {
        d.hp = d.maxHp;
      }
    });

    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.y -= 0.9;
      ft.life--;
      if (ft.life <= 0) this.floatingTexts.splice(i, 1);
    }
  },

  addFloatingText(x, y, text, color = '#ffffff') {
    this.floatingTexts.push({ x, y, text, color, life: 52 });
  },

  draw(ctx, camX, camY, viewW, viewH, playerX, playerY) {
    ctx.save();
    ctx.translate(-camX, -camY);

    // 집 내부 모드일 때
    if (this.isInsideHouse) {
      this.drawInterior(ctx, viewW, viewH, camX, camY);
      ctx.restore();
      return;
    }

    // 1. 넓은 초원 바닥 및 격자 잔디 디테일
    ctx.fillStyle = '#2a4b2a';
    ctx.fillRect(0, 0, this.width, this.height);

    ctx.fillStyle = '#335932';
    for (let gx = 120; gx < this.width; gx += 220) {
      for (let gy = 140; gy < this.height; gy += 220) {
        ctx.beginPath();
        ctx.ellipse(gx, gy, 55, 28, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 2. 마을 메인 도로 및 중앙 분수 광장
    ctx.fillStyle = '#7d6448';
    ctx.fillRect(180, 880, 2240, 95);
    ctx.fillRect(1220, 560, 95, 920);

    // 중앙 분수 광장
    ctx.fillStyle = '#57534e';
    ctx.beginPath();
    ctx.ellipse(1267, 927, 130, 82, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.ellipse(1267, 927, 96, 56, 0, 0, Math.PI * 2);
    ctx.fill();

    // 3. 동쪽 훈련장 구역
    ctx.fillStyle = 'rgba(24, 20, 16, 0.25)';
    ctx.fillRect(1600, 920, 440, 360);
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 2;
    ctx.strokeRect(1600, 920, 440, 360);
    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('⚔️ 마을 훈련장 (좌클릭 공격 · 처치 시 골드 획득)', 1625, 948);

    // 4. 나무 & 가로등
    this.trees.forEach((t) => {
      ctx.fillStyle = 'rgba(0,0,0,0.32)';
      ctx.beginPath();
      ctx.ellipse(t.x, t.y + t.r * 0.75, t.r * 0.85, t.r * 0.32, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#5c3a21';
      ctx.fillRect(t.x - 7, t.y - 8, 14, t.r * 0.8);

      ctx.fillStyle = '#1f5128';
      ctx.beginPath();
      ctx.arc(t.x, t.y - 24, t.r, 0, Math.PI * 2);
      ctx.fill();
    });

    this.lamps.forEach((l) => {
      ctx.fillStyle = '#374151';
      ctx.fillRect(l.x - 3, l.y - 46, 6, 46);
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(l.x, l.y - 50, 7, 0, Math.PI * 2);
      ctx.fill();
    });

    // 5. 집들 및 [G] 입장 프롬프트
    const nearDoor = this.getNearbyDoor(playerX, playerY);
    this.houses.forEach((h) => {
      this.drawHouse(ctx, h, nearDoor && nearDoor.id === h.id);
    });

    // 6. NPC
    this.npcs.forEach((npc) => {
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.beginPath();
      ctx.ellipse(npc.x, npc.y + 28, 18, 7, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = npc.color;
      ctx.fillRect(npc.x - 13, npc.y - 22, 26, 48);

      ctx.fillStyle = '#fff';
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(npc.name, npc.x, npc.y - 32);
    });

    // 7. 훈련장 허수아비
    this.dummies.forEach((d) => {
      const shake = d.hitTimer > 0 ? (Math.random() - 0.5) * 9 : 0;
      ctx.save();
      ctx.translate(d.x + shake, d.y);

      ctx.fillStyle = '#78350f';
      ctx.fillRect(-4, -10, 8, 44);
      ctx.fillStyle = d.isPlant ? '#15803d' : '#d97706';
      ctx.fillRect(-18, -28, 36, 30);

      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(d.name, 0, -38);
      ctx.restore();
    });

    // 8. 플로팅 텍스트
    this.floatingTexts.forEach((ft) => {
      ctx.fillStyle = ft.color;
      ctx.font = 'bold 16px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(ft.text, ft.x, ft.y);
    });

    ctx.textAlign = 'left';
    ctx.restore();
  },

  drawHouse(ctx, h, isNear) {
    // 외벽
    ctx.fillStyle = h.wallColor;
    ctx.fillRect(h.x, h.y + 42, h.w, h.h - 42);

    // 지붕
    ctx.fillStyle = h.roofColor;
    ctx.beginPath();
    ctx.moveTo(h.x - 14, h.y + 46);
    ctx.lineTo(h.x + h.w / 2, h.y - 18);
    ctx.lineTo(h.x + h.w + 14, h.y + 46);
    ctx.closePath();
    ctx.fill();

    // 문
    ctx.fillStyle = '#451a03';
    ctx.fillRect(h.doorX - 18, h.doorY - 46, 36, 46);

    // 간판
    ctx.fillStyle = '#fef3c7';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(h.name, h.x + h.w / 2, h.y + 76);

    if (isNear) {
      ctx.fillStyle = '#fde047';
      ctx.fillRect(h.doorX - 56, h.doorY - 76, 112, 24);
      ctx.fillStyle = '#111827';
      ctx.font = 'bold 12px sans-serif';
      ctx.fillText('[G] 집 들어가기', h.doorX, h.doorY - 60);
    }
    ctx.textAlign = 'left';
  },

  drawInterior(ctx, viewW, viewH, camX, camY) {
    ctx.fillStyle = '#291d18';
    ctx.fillRect(camX, camY, viewW, viewH);

    // 실내 나무 마루
    ctx.fillStyle = '#4a3222';
    ctx.fillRect(320, 260, 760, 420);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 3;
    ctx.strokeRect(320, 260, 760, 420);

    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 18px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🏠 집 실내 — [G] 키를 누르면 마을 밖으로 나갑니다', 700, 300);
    ctx.textAlign = 'left';
  }
};