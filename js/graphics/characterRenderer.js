// 4가지 직업 캐릭터 렌더러
const CharacterRenderer = {
  draw(ctx, classId, x, y, state, facing, tick, scale = 1) {
    ctx.save();
    ctx.translate(x, y);

    // 바닥 그림자
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.beginPath();
    ctx.ellipse(0, 34 * scale, 22 * scale, 8 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    if (facing < 0) {
      ctx.scale(-1, 1);
    }
    ctx.scale(scale, scale);

    // 1. 대장장이: 전달받은 스프라이트 시트 우선 출력
    if (classId === 'blacksmith') {
      const list = BlacksmithSprites.frames[state] && BlacksmithSprites.frames[state].length > 0
        ? BlacksmithSprites.frames[state]
        : BlacksmithSprites.frames.idle;

      if (list && list.length > 0) {
        const speedDiv = state === 'attack' ? 5 : state === 'run' ? 5 : 8;
        const frameIdx = Math.floor(tick / speedDiv) % list.length;
        const sprite = list[frameIdx];
        ctx.drawImage(sprite, -58, -68, 116, 112);
        ctx.restore();
        return;
      }
    }

    // 2. 나머지 직업(및 대장장이 이미지 로딩 전 예비 도트)
    this.drawPixelCharacter(ctx, classId, state, tick);
    ctx.restore();
  },

  drawPixelCharacter(ctx, classId, state, tick) {
    const bob = state === 'idle' ? Math.sin(tick * 0.12) * 2 : Math.abs(Math.sin(tick * 0.25)) * -4;
    const swing = state === 'attack' ? Math.sin(tick * 0.5) * 1.1 : 0;

    ctx.translate(0, bob);

    // 다리
    const legOffset = (state === 'walk' || state === 'run') ? Math.sin(tick * 0.3) * 6 : 0;
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-10 + legOffset, 12, 8, 20);
    ctx.fillRect(2 - legOffset, 12, 8, 20);

    // 직업별 의상 색상
    const outfits = {
      blacksmith: { body: '#78350f', head: '#f1c27d', hair: '#18181b', accent: '#475569' },
      swordsman:  { body: '#1d4ed8', head: '#f1c27d', hair: '#94a3b8', accent: '#dc2626' },
      assassin:   { body: '#312e81', head: '#e2e8f0', hair: '#4c1d95', accent: '#9333ea' },
      mage:       { body: '#4338ca', head: '#fde68a', hair: '#f8fafc', accent: '#fbbf24' }
    };
    const style = outfits[classId] || outfits.swordsman;

    // 몸통
    ctx.fillStyle = style.body;
    ctx.fillRect(-13, -12, 26, 26);

    // 머리
    ctx.fillStyle = style.head;
    ctx.fillRect(-10, -30, 20, 18);

    // 모자 / 머리카락
    ctx.fillStyle = style.hair;
    if (classId === 'mage') {
      // 마법사 고깔모자
      ctx.beginPath();
      ctx.moveTo(-15, -28);
      ctx.lineTo(15, -28);
      ctx.lineTo(0, -50);
      ctx.closePath();
      ctx.fill();
    } else if (classId === 'assassin') {
      // 암살자 후드
      ctx.fillRect(-12, -33, 24, 12);
    } else {
      ctx.fillRect(-11, -33, 22, 8);
    }

    // 눈
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(3, -23, 3, 4);

    // 직업별 무기 그리기
    ctx.save();
    ctx.translate(10, 0);
    ctx.rotate(swing);

    if (classId === 'blacksmith') {
      ctx.fillStyle = '#78350f';
      ctx.fillRect(0, -3, 24, 5);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(18, -11, 14, 20);
    } else if (classId === 'swordsman') {
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(2, -4, 34, 5);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(0, -9, 4, 15);
    } else if (classId === 'assassin') {
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(2, -3, 20, 4);
      ctx.fillStyle = '#a855f7';
      ctx.fillRect(-4, 4, 18, 4);
    } else if (classId === 'mage') {
      ctx.fillStyle = '#92400e';
      ctx.fillRect(4, -22, 4, 42);
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(6, -25, 6, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
};