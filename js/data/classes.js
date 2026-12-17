// 4가지 직업 데이터 및 상점 무기 목록 정의
const GAME_CLASSES = {
  blacksmith: {
    id: 'blacksmith',
    name: '대장장이',
    role: '무기 제작 & 상성 패링',
    firstTown: '우선 거점: 2번 붉은 광산 마을',
    weaponText: '무기: 단조 망치 (기본 강타)',
    description: '전장에서 무기와 속성을 벼려내며, 거대한 망치로 적의 방어를 부수는 전술가입니다.',
    speed: 3.4,
    runSpeed: 5.5,
    attackRange: 90,
    attackDamage: 35,
    attackColor: '#f59e0b',
    startGold: 300
  },
  swordsman: {
    id: 'swordsman',
    name: '검사',
    role: '자세 붕괴 & 발도술',
    firstTown: '우선 거점: 3번 진흙 늪지 요새',
    weaponText: '무기: 강철 장검 (정면 검기)',
    description: '연속 패링으로 검기를 모아 적의 자세를 무너뜨리고 정면 승부를 펼칩니다.',
    speed: 3.8,
    runSpeed: 6.0,
    attackRange: 98,
    attackDamage: 28,
    attackColor: '#38bdf8',
    startGold: 300
  },
  assassin: {
    id: 'assassin',
    name: '암살자',
    role: '연막탄·덫 & 배후 기습',
    firstTown: '우선 거점: 4번 안개 뒷골목 항구',
    weaponText: '무기: 쌍곡단검 (고속 연격)',
    description: '빠른 발걸음과 연막탄으로 적의 시야를 가리고 배후 급소를 노립니다.',
    speed: 4.5,
    runSpeed: 7.0,
    attackRange: 76,
    attackDamage: 22,
    attackColor: '#c084fc',
    startGold: 300
  },
  mage: {
    id: 'mage',
    name: '마법사',
    role: '마력 역류 & 속성 마법',
    firstTown: '우선 거점: 5번 설산 별빛 도서관',
    weaponText: '무기: 별빛 수정 지팡이 (원거리 마력탄)',
    description: '적의 공격을 튕겨내며 마력을 흡수해 강력한 원소 마법을 방출합니다.',
    speed: 3.6,
    runSpeed: 5.7,
    attackRange: 175,
    attackDamage: 30,
    attackColor: '#818cf8',
    startGold: 300
  }
};

// 던전앤드래곤 무기 상점 진열 무기 목록
const SHOP_WEAPONS = [
  {
    id: 'flame_hammer_blade',
    name: '열화의 단조 무기',
    element: '불 속성 (식물/나무 2배)',
    price: 120,
    bonusDamage: 12,
    color: '#ef4444',
    desc: '용광로의 화염을 머금은 무기입니다. 덩굴·식물 계열 표적에게 2배 피해를 줍니다.'
  },
  {
    id: 'storm_edge',
    name: '천둥의 각인 무기',
    element: '번개 속성',
    price: 160,
    bonusDamage: 18,
    color: '#38bdf8',
    desc: '벼락의 기운이 깃든 무기입니다. 빠른 타격과 강한 충격파를 남깁니다.'
  },
  {
    id: 'frost_relic',
    name: '서리심장 고대 무기',
    element: '얼음 속성',
    price: 220,
    bonusDamage: 26,
    color: '#67e8f9',
    desc: '설산의 냉기를 품은 상급 무기입니다. 묵직한 추가 공격력을 부여합니다.'
  }
];