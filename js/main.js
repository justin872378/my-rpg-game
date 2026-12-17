// 게임 전체 실행, 카메라 스크롤, 골드 및 무기 상점 관리
const GameApp = {
  currentScreen: 'title-screen',
  selectedClass: 'blacksmith',
  gold: 300,
  ownedWeaponIds: [],
  equippedWeapon: null,
  isShopOpen: false,
  tick: 0,
  previewCanvases: {},

  init() {
    TitleEffect.init();
    BlacksmithSprites.init();
    this.buildClassCards();
    this.bindScreenButtons();
    this.handleCanvasResize();

    window.addEventListener('resize', () => this.handleCanvasResize());

    const gameCanvas = document.getElementById('game-canvas');
    PlayerController.init(gameCanvas, {
      onInteractNPC: () => this.toggleNPCDialogue(),
      onOpenWeaponShop: () => this.openWeaponShop()
    });

    this.loop();
  },

  handleCanvasResize() {
    const canvas = document.getElementById('game-canvas');
    if (!canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  },

  showScreen(screenId) {
    document.querySelectorAll('.screen').forEach((el) => el.classList.remove('active'));
    document.getElementById(screenId).classList.add('active');
    this.currentScreen = screenId;
    if (screenId === 'title-screen') {
      TitleEffect.resize();
    } else if (screenId === 'game-screen') {
      this.handleCanvasResize();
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
      this.closeWeaponShop();
      this.showScreen('class-screen');
    });

    document.getElementById('dialogue-box').addEventListener('click', () => {
      document.getElementById('dialogue-box').classList.add('hidden');
    });

    document.getElementById('btn-close-shop').addEventListener('click', () => {
      this.closeWeaponShop();
    });
  },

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
    this.gold = cls.startGold || 300;
    this.ownedWeaponIds = [];
    this.equippedWeapon = null;
    this.isShopOpen = false;
    document.getElementById('weapon-shop-modal').classList.add('hidden');

    document.getElementById('hud-class-name').textContent = cls.name;
    this.updateGoldHUD();
    this.updateWeaponHUD();
    this.updateLocationBanner();
    PlayerController.resetPosition();
    this.showScreen('game-screen');
  },

  addGold(amount) {
    this.gold += amount;
    this.updateGoldHUD();
  },

  updateGoldHUD() {
    document.getElementById('hud-gold').textContent = this.gold;
    const shopGold = document.getElementById('shop-gold-display');
    if (shopGold) shopGold.textContent = `${this.gold} G`;
  },

  updateWeaponHUD() {
    const cls = GAME_CLASSES[this.selectedClass];
    const infoEl = document.getElementById('hud-weapon-info');
    if (this.equippedWeapon) {
      infoEl.textContent = `무기: ${this.equippedWeapon.name} (+${this.equippedWeapon.bonusDamage} 공격력)`;
    } else {
      infoEl.textContent = cls.weaponText;
    }
  },

  updateLocationBanner() {
    const titleEl = document.getElementById('hud-location-title');
    const subEl = document.getElementById('hud-location-sub');
    if (VillageMap.isInsideHouse) {
      const h = VillageMap.houses.find((item) => item.id === VillageMap.currentHouseId);
      titleEl.textContent = `[실내] ${h ? h.name : '마을 주택'}`;
      subEl.textContent = '밖으로 나가려면 [G] 키를 누르세요';
    } else {
      titleEl.textContent = '[1번 마을] 시작의 들판 마을';
      subEl.textContent = '왕국 변경의 평화로운 초원 고향 • 집 문앞에서 [G] 입장';
    }
  },

  openWeaponShop() {
    this.isShopOpen = true;
    this.updateGoldHUD();
    document.getElementById('merchant-speech').textContent =
      '"어서 와, 모험가! 카운터 위에 진열된 무기들을 골라 봐. 속성 무기를 갖추면 약점 몬스터에게 큰 피해를 줄 수 있어!"';
    this.renderShopItems();
    document.getElementById('weapon-shop-modal').classList.remove('hidden');
  },

  closeWeaponShop() {
    this.isShopOpen = false;
    document.getElementById('weapon-shop-modal').classList.add('hidden');
  },

  renderShopItems() {
    const grid = document.getElementById('shop-items-grid');
    grid.innerHTML = '';

    SHOP_WEAPONS.forEach((weapon) => {
      const isEquipped = this.equippedWeapon && this.equippedWeapon.id === weapon.id;
      const isOwned = this.ownedWeaponIds.includes(weapon.id);
      const canAfford = this.gold >= weapon.price;

      const card = document.createElement('div');
      card.className = `shop-item-card ${isOwned ? 'owned' : ''}`;

      let btnText = `${weapon.price} G 구매`;
      let disabledAttr = !canAfford ? 'disabled' : '';
      if (isEquipped) {
        btnText = '장착 중';
        disabledAttr = 'disabled';
      } else if (isOwned) {
        btnText = '장착하기';
        disabledAttr = '';
      }

      card.innerHTML = `
        <div>
          <div class="shop-item-top">
            <span class="shop-item-name">${weapon.name}</span>
            <span class="shop-item-elem">${weapon.element}</span>
          </div>
          <p class="shop-item-desc" style="margin-top:8px;">${weapon.desc}</p>
          <small style="color:#86efac; display:block; margin-top:6px;">공격력 +${weapon.bonusDamage}</small>
        </div>
        <div class="shop-item-bottom">
          <span class="shop-price">${weapon.price} G</span>
          <button type="button" class="btn-buy-weapon" ${disabledAttr}>${btnText}</button>
        </div>
      `;

      const btn = card.querySelector('.btn-buy-weapon');
      btn.addEventListener('click', () => {
        if (isOwned) {
          this.equippedWeapon = weapon;
          this.updateWeaponHUD();
          document.getElementById('merchant-speech').textContent = `"${weapon.name}"을(를) 다시 장착했어!`;
          this.renderShopItems();
          return;
        }

        if (this.gold < weapon.price) return;
        this.gold -= weapon.price;
        this.ownedWeaponIds.push(weapon.id);
        this.equippedWeapon = weapon;
        this.updateGoldHUD();
        this.updateWeaponHUD();
        document.getElementById('merchant-speech').textContent =
          `"${weapon.name}" 구매 고마워! 이제 훈련장에서 위력을 시험해 봐!`;
        this.renderShopItems();
      });

      grid.appendChild(card);
    });
  },

  toggleNPCDialogue() {
    if (VillageMap.isInsideHouse || this.isShopOpen) return;

    const box = document.getElementById('dialogue-box');
    if (!box.classList.contains('hidden')) {
      box.classList.add('hidden');
      return;
    }

    const nearNPC = VillageMap.npcs.find(
      (npc) => Math.hypot(npc.x - PlayerController.x, npc.y - PlayerController.y) < 95
    );

    if (nearNPC) {
      document.getElementById('dialogue-speaker').textContent = nearNPC.name;
      document.getElementById('dialogue-text').textContent = nearNPC.text;
      box.classList.remove('hidden');
    }
  },

  loop() {
    this.tick++;

    if (this.currentScreen === 'title-screen') {
      TitleEffect.updateAndDraw(this.tick);
    }

    if (this.currentScreen === 'class-screen') {
      Object.keys(this.previewCanvases).forEach((classId) => {
        const cvs = this.previewCanvases[classId];
        const ctx = cvs.getContext('2d');
        ctx.clearRect(0, 0, cvs.width, cvs.height);
        CharacterRenderer.draw(ctx, classId, 80, 88, 'idle', 1, this.tick, 1.05);
      });
    }

    if (this.currentScreen === 'game-screen') {
      const canvas = document.getElementById('game-canvas');
      const ctx = canvas.getContext('2d');

      VillageMap.update();
      PlayerController.update();
      PlayerController.updateCamera(canvas.width, canvas.height);

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      VillageMap.draw(
        ctx,
        PlayerController.camX,
        PlayerController.camY,
        canvas.width,
        canvas.height,
        PlayerController.x,
        PlayerController.y
      );
      PlayerController.draw(ctx, this.tick);
    }

    requestAnimationFrame(() => this.loop());
  }
};

window.addEventListener('DOMContentLoaded', () => GameApp.init());