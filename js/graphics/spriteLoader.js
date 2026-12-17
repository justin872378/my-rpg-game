// 6행 격자(4, 8, 8, 6, 5, 4 프레임) 대장장이 스프라이트 시트 로더
const BlacksmithSprites = {
  loaded: false,
  sheetSrc: 'assets/blacksmith/spritesheet.png',
  cols: 8,
  rowsConfig: [
    { key: 'idle',   count: 4 },
    { key: 'walk',   count: 8 },
    { key: 'run',    count: 8 },
    { key: 'attack', count: 6 },
    { key: 'jump',   count: 5 },
    { key: 'hurt',   count: 4 }
  ],
  frames: {
    idle: [],
    walk: [],
    run: [],
    attack: [],
    jump: [],
    hurt: []
  },

  init() {
    this.loaded = false;
    const img = new Image();
    img.src = this.sheetSrc;

    img.onload = () => {
      this.extractAll(img);
      this.loaded = true;
    };

    img.onerror = () => {
      this.loaded = false;
      console.warn('스프라이트 시트 로드 실패 — 경로를 확인하세요:', this.sheetSrc);
    };
  },

  removeOuterBackground(ctx, width, height) {
    const imgData = ctx.getImageData(0, 0, width, height);
    const data = imgData.data;
    const visited = new Uint8Array(width * height);
    const queue = [];

    const isBgPixel = (idx) => {
      const p = idx * 4;
      if (data[p + 3] === 0) return true;
      const r = data[p];
      const g = data[p + 1];
      const b = data[p + 2];
      // 외곽에서 이어지는 흰색/밝은 배경만 투명화
      return r >= 240 && g >= 240 && b >= 240;
    };

    const pushIfBg = (x, y) => {
      if (x < 0 || y < 0 || x >= width || y >= height) return;
      const idx = y * width + x;
      if (visited[idx]) return;
      if (isBgPixel(idx)) {
        visited[idx] = 1;
        queue.push(idx);
      }
    };

    for (let x = 0; x < width; x++) {
      pushIfBg(x, 0);
      pushIfBg(x, height - 1);
    }
    for (let y = 0; y < height; y++) {
      pushIfBg(0, y);
      pushIfBg(width - 1, y);
    }

    while (queue.length > 0) {
      const idx = queue.pop();
      const x = idx % width;
      const y = (idx - x) / width;
      data[idx * 4 + 3] = 0;

      pushIfBg(x + 1, y);
      pushIfBg(x - 1, y);
      pushIfBg(x, y + 1);
      pushIfBg(x, y - 1);
    }

    ctx.putImageData(imgData, 0, 0);
  },

  extractAll(img) {
    const rowCount = this.rowsConfig.length;
    const cellW = img.width / this.cols;
    const cellH = img.height / rowCount;
    const size = 128;

    this.rowsConfig.forEach((row, rowIndex) => {
      const list = [];

      for (let col = 0; col < row.count; col++) {
        const sx = Math.floor(col * cellW);
        const sy = Math.floor(rowIndex * cellH);
        const sw = Math.floor((col + 1) * cellW) - sx;
        const sh = Math.floor((rowIndex + 1) * cellH) - sy;

        const cellCanvas = document.createElement('canvas');
        cellCanvas.width = sw;
        cellCanvas.height = sh;
        const cctx = cellCanvas.getContext('2d');
        cctx.imageSmoothingEnabled = false;
        cctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);

        this.removeOuterBackground(cctx, sw, sh);
        const d = cctx.getImageData(0, 0, sw, sh).data;

        let minX = sw;
        let maxX = -1;
        let minY = sh;
        let maxY = -1;

        for (let y = 0; y < sh; y++) {
          for (let x = 0; x < sw; x++) {
            if (d[(y * sw + x) * 4 + 3] > 25) {
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;
            }
          }
        }

        const out = document.createElement('canvas');
        out.width = size;
        out.height = size;
        const octx = out.getContext('2d');
        octx.imageSmoothingEnabled = false;

        let footXRatio = 0.5;
        const footYRatio = 0.94;

        if (maxX >= minX && maxY >= minY) {
          const cw = maxX - minX + 1;
          const ch = maxY - minY + 1;
          // 캐릭터가 잘리지 않도록 여유를 두고 크기 맞춤
          const fit = Math.min((size - 16) / cw, (size - 16) / ch);
          const dw = Math.max(1, Math.round(cw * fit));
          const dh = Math.max(1, Math.round(ch * fit));

          const targetBottomY = Math.round(size * footYRatio);
          const dx = Math.round((size - dw) / 2);
          const dy = Math.max(4, targetBottomY - dh);

          octx.drawImage(cellCanvas, minX, minY, cw, ch, dx, dy, dw, dh);
          footXRatio = (dx + dw / 2) / size;
        }

        list.push({
          canvas: out,
          anchorX: footXRatio,
          anchorY: footYRatio
        });
      }

      this.frames[row.key] = list;
    });
  }
};