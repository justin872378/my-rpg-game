// 대장장이 스프라이트 시트 로더 & 배경 자동 제거기
const BlacksmithSprites = {
  loaded: false,
  frames: {
    idle: [],
    walk: [],
    run: [],
    attack: [],
    jump: [],
    hurt: []
  },

  // 각 시트의 프레임 위치 (행, 열) 정보
  sheetConfig: {
    idle:   { src: 'assets/blacksmith/idle.jpg',   rows: 1, cols: 4, count: 4 },
    walk:   { src: 'assets/blacksmith/walk.jpg',   rows: 2, cols: 4, count: 8 },
    run:    { src: 'assets/blacksmith/run.jpg',    rows: 2, cols: 4, count: 7 },
    attack: { src: 'assets/blacksmith/attack.jpg', rows: 1, cols: 4, count: 4 },
    jump:   { src: 'assets/blacksmith/jump.jpg',   rows: 1, cols: 6, count: 6 },
    hurt:   { src: 'assets/blacksmith/hurt.jpg',   rows: 1, cols: 4, count: 4 }
  },

  init() {
    const keys = Object.keys(this.sheetConfig);
    let doneCount = 0;

    keys.forEach((state) => {
      const cfg = this.sheetConfig[state];
      const img = new Image();
      img.src = cfg.src;

      img.onload = () => {
        this.frames[state] = this.sliceAndCleanSheet(img, cfg.rows, cfg.cols, cfg.count);
        doneCount++;
        if (doneCount === keys.length) {
          this.loaded = true;
        }
      };

      img.onerror = () => {
        // 이미지가 아직 폴더에 없을 경우 오류 없이 건너뜀
        doneCount++;
      };
    });
  },

  // 시트를 칸별로 자르고 배경색을 투명화
  sliceAndCleanSheet(img, rows, cols, count) {
    const cellW = Math.floor(img.width / cols);
    const cellH = Math.floor(img.height / rows);
    const extracted = [];

    for (let i = 0; i < count; i++) {
      const r = Math.floor(i / cols);
      const c = i % cols;

      const offCanvas = document.createElement('canvas');
      offCanvas.width = cellW;
      offCanvas.height = cellH;
      const octx = offCanvas.getContext('2d');

      // 상단 라벨 영역을 살짝 피해서 복사
      const topCrop = r === 0 ? Math.floor(cellH * 0.08) : 0;
      octx.drawImage(
        img,
        c * cellW, r * cellH + topCrop, cellW, cellH - topCrop,
        0, topCrop, cellW, cellH - topCrop
      );

      // 어두운 배경 픽셀 투명화 처리
      const imgData = octx.getImageData(0, 0, cellW, cellH);
      const d = imgData.data;

      for (let p = 0; p < d.length; p += 4) {
        const red = d[p];
        const green = d[p + 1];
        const blue = d[p + 2];

        // 어두운 배경·그림자 톤 제거 (캐릭터 피부/앞치마/망치 외곽선은 유지)
        const brightness = (red + green + blue) / 3;
        const isDarkBackground = brightness < 58 && red < 85 && blue < 75;
        const isWatermark = red > 140 && green > 140 && blue > 140 && Math.abs(red - blue) < 12 && brightness < 175;

        if (isDarkBackground || isWatermark) {
          d[p + 3] = 0;
        }
      }

      octx.putImageData(imgData, 0, 0);
      extracted.push(offCanvas);
    }

    return extracted;
  }
};