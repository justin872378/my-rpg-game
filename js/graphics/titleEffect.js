// 타이틀 화면 배경 연출 (이전 메인 페이지와 동일한 달 + 산 실루엣 + 용광로 빛 + 불씨 파티클)
const TitleEffect = {
  canvas: null,
  ctx: null,
  particles: [],

  init() {
    this.canvas = document.getElementById('title-canvas');
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');

    this.resize();
    this.createParticles(65);

    window.addEventListener('resize', () => this.resize());
  },

  resize() {
    if (!this.canvas) return;
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  },

  createParticles(count) {
    this.particles = [];
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: Math.random() * 1920,
        y: Math.random() * 1080,
        r: Math.random() * 2.4 + 0.8,
        vx: (Math.random() - 0.5) * 18,
        vy: -Math.random() * 26 - 8,
        alpha: Math.random() * 0.7 + 0.2
      });
    }
  },

  updateAndDraw() {
    if (!this.canvas || !this.ctx) return;
    const w = this.canvas.width;
    const h = this.canvas.height;
    const ctx = this.ctx;
    const dt = 1 / 60;

    // 1. 밤하늘 그라데이션
    const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
    skyGrad.addColorStop(0, '#090712');
    skyGrad.addColorStop(0.55, '#191229');
    skyGrad.addColorStop(1, '#2b1612');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, h);

    // 2. 오른쪽 상단 달 & 황금 후광
    ctx.fillStyle = '#fff5d6';
    ctx.shadowColor = '#f2b84b';
    ctx.shadowBlur = 45;
    ctx.beginPath();
    ctx.arc(w * 0.76, h * 0.24, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // 3. 원경 산맥 실루엣
    ctx.fillStyle = '#110d1c';
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, h * 0.68);
    ctx.lineTo(w * 0.22, h * 0.52);
    ctx.lineTo(w * 0.48, h * 0.64);
    ctx.lineTo(w * 0.75, h * 0.46);
    ctx.lineTo(w, h * 0.62);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    // 4. 하단 제련소 불빛 글로우
    const forgeGlow = ctx.createRadialGradient(w * 0.5, h * 0.85, 10, w * 0.5, h * 0.85, w * 0.45);
    forgeGlow.addColorStop(0, 'rgba(249, 115, 22, 0.26)');
    forgeGlow.addColorStop(1, 'rgba(249, 115, 22, 0)');
    ctx.fillStyle = forgeGlow;
    ctx.fillRect(0, 0, w, h);

    // 5. 피어오르는 불꽃 불씨 파티클
    this.particles.forEach((pt) => {
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;

      if (pt.y < -10) {
        pt.y = h + 10;
        pt.x = Math.random() * w;
      }

      ctx.fillStyle = `rgba(255, 200, 105, ${pt.alpha})`;
      ctx.beginPath();
      ctx.arc(pt.x % w, pt.y % h, pt.r, 0, Math.PI * 2);
      ctx.fill();
    });
  }
};