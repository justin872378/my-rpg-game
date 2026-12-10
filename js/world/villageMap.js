// 1번 마을(시작의 들판 마을) 맵, 훈련장 허수아비, NPC 관리
const VillageMap = {
  dummies: [
    { x: 760, y: 270, name: '일반 훈련 허수아비', hp: 100, maxHp: 100, hitTimer: 0, isPlant: false },
    { x: 860, y: 390, name: '덩굴 허수아비 (불 약점 2배)', hp: 120, maxHp: 120, hitTimer: 0, isPlant: true }
  ],

  npcs: [
    {
      x: 360,
      y: 230,
      name: '은퇴한 기사단장 (스승)',
      color: '#f59e0b',
      text: '기사단의 습격에서 살아남았구나. 기본은 타이밍에 맞춘 [패링]과 적의 약점을 찌르는 것이다! 오른쪽 허수아비에서 무기를 시험해 보거라.'
    },
    {
      x: 560,
      y: 470,
      name: '마을 대장장이 할아버지',
      color: '#ef4444',
      text: '이 1번 마을에서 기초를 다진 뒤, 네 직업에 맞는 첫 정착 마을로 떠나게 될 게다. 든든한 동료는 중반 설산 전초기지쯤에서 만나게 될 테니 먼저 혼자 설 힘을 길러라!'
    }
  ],

  floatingTexts: [],

  update() {
    this.dummies.forEach((d) => {
      if (d.hitTimer > 0) d.hitTimer--;
      if (d.hp <= 0) {
        d.hp = d.maxHp; // 허수아비 자동 복구
      }
    });

    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.y -= 0.8;
      ft.life--;
      if (ft.life <= 0) this.floatingTexts.splice(i, 1);
    }
  },

  addDamageText(x, y, amount, isCritical = false) {
    this.floatingTexts.push({
      x,
      y,
      text: isCritical ? `약점! -${amount}` : `-${amount}`,
      color: isCritical ? '#fbbf24' : '#ffffff',
      life: 45
    });
  },

  draw(ctx) {
    // 1. 초원 바닥 타일 느낌
    ctx.fillStyle = '#2d4a2b';
    ctx.fillRect(0, 0, 1100, 620);

    // 흙길
    ctx.fillStyle = '#7c6348';
    ctx.fillRect(0, 290, 1100, 75);
    ctx.fillRect(480, 150, 70, 470);

    // 오른쪽 훈련장 구역 표시
    ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
    ctx.fillRect(680, 180, 340, 320);
    ctx.strokeStyle = '#a1805b';
    ctx.strokeRect(680, 180, 340, 320);

    ctx.fillStyle = '#fcd34d';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText('⚔️ 마을 훈련장 (좌클릭으로 공격 테스트)', 715, 205);

    // 2. 마을 집 건물 2채
    this.drawHouse(ctx, 110, 90, '불타다 남은 생가');
    this.drawHouse(ctx, 310, 410, '야전 대장간');

    // 3. NPC 그리기
    this.npcs.forEach((npc) => {
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.beginPath();
      ctx.ellipse(npc.x, npc.y + 26, 18, 7, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = npc.color;
      ctx.fillRect(npc.x - 12, npc.y - 20, 24, 44);

      ctx.fillStyle = '#fff';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(npc.name, npc.x, npc.y - 30);
    });

    // 4. 훈련장 허수아비 그리기
    this.dummies.forEach((d) => {
      const shake = d.hitTimer > 0 ? (Math.random() - 0.5) * 8 : 0;
      ctx.save();
      ctx.translate(d.x + shake, d.y);

      // 기둥 & 몸통
      ctx.fillStyle = '#78350f';
      ctx.fillRect(-4, -10, 8, 42);
      ctx.fillStyle = d.isPlant ? '#15803d' : '#d97706';
      ctx.fillRect(-16, -24, 32, 28);

      // 이름 & 체력바
      ctx.fillStyle = '#f8fafc';
      ctx.font = '12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(d.name, 0, -34);

      ctx.restore();
    });

    // 5. 데미지 숫자 팝업
    this.floatingTexts.forEach((ft) => {
      ctx.fillStyle = ft.color;
      ctx.font = 'bold 16px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(ft.text, ft.x, ft.y);
    });

    ctx.textAlign = 'left';
  },

  drawHouse(ctx, x, y, label) {
    ctx.fillStyle = '#5c4033';
    ctx.fillRect(x, y + 30, 140, 80);
    ctx.fillStyle = '#991b1b';
    ctx.beginPath();
    ctx.moveTo(x - 10, y + 30);
    ctx.lineTo(x + 70, y - 15);
    ctx.lineTo(x + 150, y + 30);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#fef3c7';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText(label, x + 22, y + 75);
  }
};