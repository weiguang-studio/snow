/**
 * themes.js - 可复用主题配置引擎
 * 后续复刻跨年、情人节、生日、雨天等新网页产品，只需在此新增主题配置即可低成本复制
 */

window.SNOWGLOBE_THEMES = {
  hearth: {
    id: 'hearth',
    name: '壁炉暖金',
    tag: '经典圣诞夜',
    bgTop: '#0d111d',
    bgMid: '#181928',
    bgBottom: '#231920',
    ambientGlow: 'rgba(255, 198, 122, 0.22)',
    glassTint: 'rgba(255, 240, 220, 0.08)',
    glassRim: 'rgba(255, 226, 185, 0.45)',
    skyTop: '#10182b',
    skyBottom: '#292136',
    snowColor: '#fff9f0',
    groundTop: '#f5efe6',
    groundShadow: '#c9c0d3',
    treeColors: ['#1b4d3e', '#23624f', '#2d7a62'],
    ornamentColors: ['#ffd479', '#ff7b72', '#fff3cf', '#8ad6ff'],
    cabinWall: '#6f4837',
    cabinRoof: '#f3ece4',
    windowGlow: '#ffcf70',
    baseWoodTop: '#5b3827',
    baseWoodBottom: '#2f1b13',
    plaqueBg: '#d8b06c',
    plaqueText: '#3b2412',
    accent: '#f3c677',
    accentSoft: 'rgba(243, 198, 119, 0.18)',
    particleType: 'snow',
    starTint: '#ffe8b5'
  },
  aurora: {
    id: 'aurora',
    name: '极光蓝夜',
    tag: '静谧冬日雪',
    bgTop: '#07111e',
    bgMid: '#0d1e33',
    bgBottom: '#132a40',
    ambientGlow: 'rgba(122, 226, 255, 0.2)',
    glassTint: 'rgba(205, 242, 255, 0.08)',
    glassRim: 'rgba(186, 236, 255, 0.45)',
    skyTop: '#09182c',
    skyBottom: '#193b57',
    snowColor: '#f2fbff',
    groundTop: '#eaf5fc',
    groundShadow: '#adc6dc',
    treeColors: ['#134252', '#1c586b', '#277287'],
    ornamentColors: ['#9ef0ff', '#fff0b3', '#b8c4ff', '#ffffff'],
    cabinWall: '#3b4e66',
    cabinRoof: '#eaf5fc',
    windowGlow: '#ffe08a',
    baseWoodTop: '#2c3d52',
    baseWoodBottom: '#141e2b',
    plaqueBg: '#b8d7e8',
    plaqueText: '#142333',
    accent: '#8ee3f5',
    accentSoft: 'rgba(142, 227, 245, 0.16)',
    particleType: 'snow',
    starTint: '#ccf6ff'
  },
  blush: {
    id: 'blush',
    name: '初雪粉雾',
    tag: '温柔梦核风',
    bgTop: '#1a1220',
    bgMid: '#2a1b30',
    bgBottom: '#352236',
    ambientGlow: 'rgba(255, 186, 210, 0.22)',
    glassTint: 'rgba(255, 225, 238, 0.09)',
    glassRim: 'rgba(255, 214, 230, 0.46)',
    skyTop: '#23162b',
    skyBottom: '#442b47',
    snowColor: '#fff5f8',
    groundTop: '#faf0f4',
    groundShadow: '#d4b8c8',
    treeColors: ['#3d5c57', '#4f736d', '#668d86'],
    ornamentColors: ['#ffbfd3', '#ffe5a8', '#ffffff', '#e3c0ff'],
    cabinWall: '#7a5261',
    cabinRoof: '#faf0f4',
    windowGlow: '#ffe299',
    baseWoodTop: '#664352',
    baseWoodBottom: '#36212c',
    plaqueBg: '#e8c4c8',
    plaqueText: '#42232c',
    accent: '#f5b8cb',
    accentSoft: 'rgba(245, 184, 203, 0.18)',
    particleType: 'snow',
    starTint: '#ffe1ec'
  }
};

window.DEFAULT_SNOWGLOBE_DATA = {
  theme: 'hearth',
  toName: '远方的你',
  fromName: '林晚',
  plaqueText: 'WINTER · 2026',
  subtitle: '摇一摇，把今年没来得及说的话落成一场雪',
  letterTitle: '写给你的冬夜回信',
  letterBody: '这一年过得太快了，很多话攒在聊天框里删了又写。\n\n所以把这一年的亮晶晶装进了这颗水晶球里——\n无论你在哪座城市，有没有下雪，\n点开它的时候，窗灯永远为你亮着，雪永远为你慢慢落。\n\n圣诞快乐，愿我们明年依然在彼此的清单里。',
  memories: [
    {
      id: 'm1',
      tag: '01 · 暖意',
      title: '今年最想留住的一刻',
      date: '2026.11',
      note: '那天傍晚风有点冷，但一起走过的路灯亮得很温柔。后来每次天黑得早，我都会想起那个瞬间。',
      photo: ''
    },
    {
      id: 'm2',
      tag: '02 · 碎碎念',
      title: '其实偷偷夸过你很多次',
      date: '2026.12',
      note: '你可能不知道，很多我撑不下去的普通日子，都是因为你随口发来的一句废话才重新亮起来的。',
      photo: ''
    },
    {
      id: 'm3',
      tag: '03 · 约定',
      title: '明年要一起去完成的小事',
      date: 'NEXT YEAR',
      note: '去吃一顿不赶时间的火锅，拍一张不用修图的合照，在某个普通的周末毫无目的地压马路。',
      photo: ''
    },
    {
      id: 'm4',
      tag: '04 · 彩蛋',
      title: '一颗不会融化的雪球',
      date: '12.25',
      note: '如果今晚你那里没有下雪，就把手机举起来晃一晃吧，这颗球里的第一场雪，只为你一个人下。',
      photo: ''
    }
  ]
};
