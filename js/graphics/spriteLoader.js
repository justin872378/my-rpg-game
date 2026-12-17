// 6행 균등 격자 대장장이 스프라이트 시트 로더 (외곽 배경 투명화 + 발밑 기준점 정규화)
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
      console.warn('대장장이 스프라이트 시트를 불러오지 못했습니다:', this.sheetSrc);
    };
  },

  removeOuterBackground(ctx, width, height) {
    const imgData = ctx.getImageData(0, 0, width, height);
    const data = imgData.data;
    const visited = new Uint8Array(width * height);
    const queue = [];

    const isBgLike = (idx) => {
      const p = idx * 4;
      const a = data[p + 3];
      if (a === 0) return true;
      const r = data[p];
      const g = data[p + 1];
      const b = data[p + 2];
      // 외곽에서 이어지는 흰색/밝은 배경만 투명화 (캐릭터 내부 색상은 보존)
      return r >= 238 && g >= 238 && b >= 238;
    };

    const pushIfBg = (x, y) => {
      if (x < 0 || y < 0 || x >= width || y >= height) return;
      const idx = y * width + x;
      if (visited[idx]) return;
      if (isBgLike(idx)) {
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
    const size = 104;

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
            if (d[(y * sw + x) * 4 + 3] > 30) {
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

        if (maxX >= minX && maxY >= minY) {
          const cw = maxX - minX + 1;
          const ch = maxY - minY + 1;
          const fit = Math.min((size - 10) / sw, (size - 10) / sh);
          const dw = Math.max(1, Math.round(cw * fit));
          const dh = Math.max(1, Math.round(ch * fit));

          const centerOffset = ((minX + maxX) * 0.5 - sw * 0.5) * fit;
          const dx = Math.round(size / 2 - dw / 2 + centerOffset * 0.35);
          const dy = Math.round(size - 6 - dh);

          octx.drawImage(cellCanvas, minX, minY, cw, ch, dx, dy, dw, dh);
        }

        list.push({
          canvas: out,
          anchorX: 0.5,
          anchorY: 0.94
        });
      }

      this.frames[row.key] = list;
    });
  }
};