// 게임 전체 실행 및 화면 전환 관리
const GameApp = {
  currentScreen: 'title-screen',
  selectedClass: 'blacksmith',
  tick: 0,
  previewCanvases: {},

  init() {
    TitleEffect.init();
    BlacksmithSprites.init();
    this.buildClassCards();
    this.bindScreenButtons();

    const gameCanvas = document.getElementById('game-canvas');
    PlayerController.init(gameCanvas, () => this.toggleNPCDialogue());

    this.loop();
  },

  showScreen(screenId) {
    document.querySelectorAll('.screen').forEach((el) => el.classList.remove('active'));
    document.getElementById(screenId).classList.add('active');
    this.currentScreen = screenId;
    if (screenId === 'title-screen') {
      TitleEffect.resize();
    }
  },

  bindScreenButtons() {
    document.getElementById('btn-start-game').addEventListener('click', () => {
      this.showScreen('class-screen');
    });

    document.getElementById('btn-back-title').addEventListener('click', () => {
      this.showScreen('title-screen');
    });

    document.getElementById('btn-enter-village').addEventListener('click', () => {
      this.enterVillage();
    });

    document.getElementById('btn-change-class').addEventListener('click', () => {
      this.showScreen('class-screen');
    });

    document.getElementById('dialogue-box').addEventListener('click', () => {
      document.getElementById('dialogue-box').classList.add('hidden');
    });
  },

  // 직업 선택 카드 4개 생성
  buildClassCards() {
    const container = document.getElementById('class-cards-container');
    container.innerHTML = '';

    Object.values(GAME_CLASSES).forEach((cls) => {
      const card = document.createElement('div');
      card.className = `class-card ${cls.id === this.selectedClass ? 'selected' : ''}`;
      card.dataset.classId = cls.id;

      card.innerHTML = `
        <div class="preview-box">
          <canvas width="160" height="140" id="preview-${cls.id}"></canvas>
        </div>
        <h3>${cls.name}</h3>
        <div class="class-role">${cls.role}</div>
        <div class="class-route">${cls.firstTown}</div>
        <p class="class-desc">${cls.description}</p>
      `;

      card.addEventListener('click', () => {
        this.selectedClass = cls.id;
        document.querySelectorAll('.class-card').forEach((c) => c.classList.remove('selected'));
        card.classList.add('selected');
      });

      container.appendChild(card);
      this.previewCanvases[cls.id] = card.querySelector('canvas');
    });
  },

  enterVillage() {
    const cls = GAME_CLASSES[this.selectedClass];
    document.getElementById('hud-class-name').textContent = cls.name;
    document.getElementById('hud-weapon-info').textContent = cls.weaponText;
    PlayerController.resetPosition();
    this.showScreen('game-screen');
  },

  toggleNPCDialogue() {
    const box = document.getElementById('dialogue-box');
    if (!box.classList.contains('hidden')) {
      box.classList.add('hidden');
      return;
    }

    const nearNPC = VillageMap.npcs.find(
      (npc) => Math.hypot(npc.x - PlayerController.x, npc.y - PlayerController.y) < 90
    );

    if (nearNPC) {
      document.getElementById('dialogue-speaker').textContent = nearNPC.name;
      document.getElementById('dialogue-text').textContent = nearNPC.text;
      box.classList.remove('hidden');
    }
  },

  loop() {
    this.tick++;

    // 타이틀 화면일 때: 오른쪽 상단 달 & 튀어 오르는 불꽃 애니메이션
    if (this.currentScreen === 'title-screen') {
      TitleEffect.updateAndDraw(this.tick);
    }

    // 직업 선택 화면일 때: 4개 카드의 캐릭터 대기 모션 애니메이션
    if (this.currentScreen === 'class-screen') {
      Object.keys(this.previewCanvases).forEach((classId) => {
        const cvs = this.previewCanvases[classId];
        const ctx = cvs.getContext('2d');
        ctx.clearRect(0, 0, cvs.width, cvs.height);
        CharacterRenderer.draw(ctx, classId, 80, 88, 'idle', 1, this.tick, 1.05);
      });
    }

    // 마을 인게임 화면일 때: 마을 & 플레이어 업데이트 및 그리기
    if (this.currentScreen === 'game-screen') {
      const canvas = document.getElementById('game-canvas');
      const ctx = canvas.getContext('2d');

      VillageMap.update();
      PlayerController.update();

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      VillageMap.draw(ctx);
      PlayerController.draw(ctx, this.tick);
    }

    requestAnimationFrame(() => this.loop());
  }
};

window.addEventListener('DOMContentLoaded', () => GameApp.init());