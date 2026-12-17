// 4가지 직업 캐릭터 렌더러
const CharacterRenderer = {
  draw(ctx, classId, x, y, state, facing, tick, scale = 1) {
    ctx.save();
    ctx.translate(x, y);

    const isBlacksmith =
      classId === 'blacksmith' &&
      BlacksmithSprites.frames[state] &&
      BlacksmithSprites.frames[state].length > 0;

    // 직업 체격 차이에 맞춘 발밑 그림자
    const shadowY = isBlacksmith ? 2 : 34 * scale;
    const shadowRx = isBlacksmith ? 26 * scale : 22 * scale;
    const shadowRy = isBlacksmith ? 9 * scale : 8 * scale;

    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.beginPath();
    ctx.ellipse(0, shadowY, shadowRx, shadowRy, 0, 0, Math.PI * 2);
    ctx.fill();

    if (facing < 0) {
      ctx.scale(-1, 1);
    }
    ctx.scale(scale, scale);

    // 1. 대장장이: 스프라이트 시트 프레임 출력 (큰 체격 비율 + 발밑 고정)
    if (classId === 'blacksmith') {
      const stateFrames =
        BlacksmithSprites.frames[state] && BlacksmithSprites.frames[state].length > 0
          ? BlacksmithSprites.frames[state]
          : BlacksmithSprites.frames.idle;

      if (stateFrames && stateFrames.length > 0) {
        let speedDiv = 18;
        if (state === 'walk') speedDiv = 9;
        else if (state === 'run') speedDiv = 6;
        else if (state === 'attack') speedDiv = 7;
        else if (state === 'jump') speedDiv = 9;
        else if (state === 'hurt') speedDiv = 10;

        const idx = Math.floor(tick / speedDiv) % stateFrames.length;
        const frame = stateFrames[idx];
        const sprite = frame.canvas || frame;

        const drawHeight = 104;
        const aspect = sprite.width / sprite.height;
        const drawWidth = drawHeight * aspect;

        const ax = typeof frame.anchorX === 'number' ? frame.anchorX : 0.5;
        const ay = typeof frame.anchorY === 'number' ? frame.anchorY : 0.94;

        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(
          sprite,
          -drawWidth * ax,
          -drawHeight * ay,
          drawWidth,
          drawHeight
        );
        ctx.restore();
        return;
      }
    }

    // 2. 기타 직업 및 시트 로딩 전 예비 도트 캐릭터
    this.drawPixelCharacter(ctx, classId, state, tick);
    ctx.restore();
  },

  drawPixelCharacter(ctx, classId, state, tick) {
    const bob = state === 'idle' ? Math.sin(tick * 0.12) * 2 : Math.abs(Math.sin(tick * 0.25)) * -4;
    const swing = state === 'attack' ? Math.sin(tick * 0.5) * 1.1 : 0;

    ctx.translate(0, bob);

    const legOffset = (state === 'walk' || state === 'run') ? Math.sin(tick * 0.3) * 6 : 0;
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-10 + legOffset, 12, 8, 20);
    ctx.fillRect(2 - legOffset, 12, 8, 20);

    const outfits = {
      blacksmith: { body: '#78350f', head: '#f1c27d', hair: '#18181b', accent: '#475569' },
      swordsman:  { body: '#1d4ed8', head: '#f1c27d', hair: '#94a3b8', accent: '#dc2626' },
      assassin:   { body: '#312e81', head: '#e2e8f0', hair: '#4c1d95', accent: '#9333ea' },
      mage:       { body: '#4338ca', head: '#fde68a', hair: '#f8fafc', accent: '#fbbf24' }
    };
    const style = outfits[classId] || outfits.swordsman;

    ctx.fillStyle = style.body;
    ctx.fillRect(-13, -12, 26, 26);

    ctx.fillStyle = style.head;
    ctx.fillRect(-10, -30, 20, 18);

    ctx.fillStyle = style.hair;
    if (classId === 'mage') {
      ctx.beginPath();
      ctx.moveTo(-15, -28);
      ctx.lineTo(15, -28);
      ctx.lineTo(0, -50);
      ctx.closePath();
      ctx.fill();
    } else if (classId === 'assassin') {
      ctx.fillRect(-12, -33, 24, 12);
    } else {
      ctx.fillRect(-11, -33, 22, 8);
    }

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(3, -23, 3, 4);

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