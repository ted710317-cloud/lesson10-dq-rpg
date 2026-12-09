/* ==========================================================================
   《過故人莊》× SFC 勇者鬥惡龍風格教育 RPG — 16-bit SNES 點陣色盤與矩陣資料
   檔案：d:\padlet\lesson10_dq_rpg\pixel_art.js
   說明：純資料模組（零 DOM 依賴），掛載至 window.PIXEL_ART / globalThis.PIXEL_ART
   結構：
     - PIXEL_ART.meta       尺寸與透明字元定義（'.' 與 ' ' 皆代表透明）
     - PIXEL_ART.palette    唐風山水田園 SNES 色盤（字元鍵 -> #RRGGBB）
     - PIXEL_ART.tiles      16x16 地圖磚塊矩陣（23 種場景磚：含第一關 19 種＋第二關江村 4 種）
     - PIXEL_ART.sprites    16x16 角色行走／NPC 精靈（meng 與 dufu 均含 4 向各 2 幀）
     - PIXEL_ART.monsters   戰鬥怪物立繪（第一關 5 隻＋第二關江村 3 隻）
   ========================================================================== */
(function (root) {
  'use strict';

  var PIXEL_ART = {
    meta: {
      tileSize: 16,
      transparentChars: ['.', ' '],
      spriteSizes: {
        tiles: { width: 16, height: 16 },
        meng: { width: 16, height: 16, framesPerDir: 2 },
        dufu: { width: 16, height: 16, framesPerDir: 2 },
        zhen: { width: 24, height: 24, framesPerDir: 2 },
        npcs: { width: 16, height: 16 },
        monsters: {
          slime: { width: 24, height: 24 },
          bat: { width: 24, height: 24 },
          farm_spirit: { width: 24, height: 24 },
          twin_golem: { width: 24, height: 24 },
          boss_chrysanthemum: { width: 32, height: 32 },
          jiang_slime: { width: 24, height: 24 },
          yan_ou_golem: { width: 24, height: 24 },
          boss_jiangcun: { width: 32, height: 32 }
        }
      }
    },

    palette: {
      /* 輪廓與宣紙白 */
      K: '#141018', /* 深墨黑輪廓 */
      k: '#2E2A36', /* 柔墨炭陰影 */
      W: '#FAF6EE', /* 宣紙米白 */
      w: '#D9D1C0', /* 宣紙淺灰影 */

      /* 盛唐竹林與草木綠 */
      l: '#A9DC6E', /* 陽光嫩葉高光 */
      g: '#6FB54F', /* 田園青草綠 */
      G: '#478738', /* 草地深綠 */
      d: '#2E6F5E', /* 竹林青綠 */
      D: '#1B493E', /* 濃蔭深竹綠 */

      /* 郭外青山、襄陽青石城磚與石碑灰 */
      b: '#95C2C7', /* 遠山雲嵐亮藍青 */
      m: '#4E858E', /* 青山中調 */
      M: '#2B5663', /* 山巒深青黛 */
      S: '#A3ACB2', /* 古碑／城磚亮石灰 */
      s: '#6A737B', /* 石碑／廣場石縫陰影灰 */
      q: '#84909A', /* 襄陽青石城磚亮灰藍 */
      Q: '#525D68', /* 襄陽青石城牆深陰影 */

      /* 泥土路徑、茅屋木紋與曬穀場 */
      T: '#E8CC88', /* 稻穀／茅草高光 */
      t: '#C59A50', /* 茅草陰影 */
      p: '#D9B67E', /* 鄉間土路／場圃亮黃褐 */
      P: '#AF8348', /* 木紋／泥土中調 */
      B: '#744B24', /* 深屋樑／樹幹褐 */

      /* 清溪水波 */
      u: '#E2F8FC', /* 水波反光白青 */
      c: '#64C2D1', /* 溪水亮青藍 */
      C: '#2D8BA1', /* 溪水中藍 */

      /* 重陽秋菊金與硃砂印紅 */
      Y: '#F5C63B', /* 秋菊亮金黃 */
      y: '#D99B26', /* 秋菊深金 */
      O: '#E0792B', /* 暖橘花蕊 */
      R: '#C94A38', /* 硃砂紅 */
      r: '#8E2B1E', /* 深緋紅 */

      /* 人物膚色、儒巾青衫與神怪紫 */
      f: '#F7CEAA', /* 人物暖膚色 */
      F: '#D79E74', /* 膚色陰影 */
      H: '#3D2A22', /* 髮絲／老翁／杜甫長鬚深褐 */
      a: '#489C8E', /* 孟浩然青衫亮色 */
      A: '#26635A', /* 青衫暗褶 */
      i: '#3E6A8F', /* 杜甫靛青布衫亮色 */
      I: '#2C4F6B', /* 杜甫沉穩靛青布衫 */
      j: '#1C3447', /* 杜甫靛青布衫暗褶 */
      e: '#E87D8B', /* 長夏荷花藕粉 */
      n: '#C85566', /* 荷花深粉陰影 */
      h: '#47A668', /* 夏荷翠綠荷葉 */
      z: '#2A7B5B', /* 荷葉深綠脈紋 */
      E: '#E4F3F5', /* 軒窗紙亮青白 */
      v: '#8B6FB0', /* 紫陌幽光 */
      V: '#543D75', /* 深紫陰影 */

      /* 朕老師勇者（短刺蝟髮影、反光運動墨鏡、螢光黃跑鞋） */
      X: '#241814', /* 刺蝟髮與運動短褲深黑 */
      J: '#2AF5B8', /* 反光運動墨鏡青翠高光 */
      U: '#19888E', /* 反光運動墨鏡深青框 */
      N: '#E6FC2B', /* 螢光黃跑鞋高光 */
      L: '#9EC216'  /* 螢光黃跑鞋陰影 */
    },

    /* ======================================================================
       16x16 地圖磚塊 (tiles)
       ====================================================================== */
    tiles: {
      /* 1. 青草地 */
      grass: [
        'gggggggggggggggg',
        'gglggggggggggggg',
        'gGgggggggglggggg',
        'ggggggggggGggggg',
        'gggglggggggggggg',
        'ggggGggggggggggg',
        'gggggggggggglggg',
        'ggGgggggggggGggg',
        'gggggggggggggggg',
        'gggggglggggggggg',
        'ggggggGggggggggg',
        'glgggggggggggggg',
        'gGggggggggglgggg',
        'gggggggggggGgggg',
        'ggggGggggggggggg',
        'gggggggggggggggg'
      ],

      /* 2. 遇敵草叢（DQ 經典深草叢） */
      tall_grass: [
        'gggggggggggggggg',
        'glgDgdlgglgDgdlG',
        'gDdDdDgGgDdDdDgG',
        'gDdddDgGgDdddDgG',
        'ggdDdgggggdDdggg',
        'gggggggggggggggg',
        'glgdgdglgDgdgdlG',
        'gDdDdDDgDdDdDDgG',
        'gDdddDDgDdddDDgG',
        'ggdDdggggdDdgggg',
        'glgggglggggglggg',
        'gDdgdgdDgDgdgdDg',
        'gDddDdDDgDddDdDg',
        'ggdDdDggggdDdDgg',
        'ggGgggggggGggggg',
        'gggggggggggggggg'
      ],

      /* 3. 合抱綠樹（綠樹村邊合） */
      tree: [
        '....KKKKKKKK....',
        '..KKllgggggdKK..',
        '.KlggggggggdDDK.',
        'KlggllggggddDDDK',
        'KggllggggdddDDDK',
        'KggggggdggggdDDK',
        'KgddggdDdgddDDDK',
        'KdDDddDDDddDDDDK',
        '.KDDDDDDDDDDDDK.',
        '..KKKKBBBBKKKK..',
        '.....KBBBBK.....',
        '.....KBPBBK.....',
        '....KKBPBBKK....',
        '...ggKBBBBKgg...',
        '..gGGKKKKKKGGg..',
        '..gggggggggggg..'
      ],

      /* 4. 郭外青山（青山郭外斜） */
      mountain: [
        '.......KK.......',
        '......KbbK......',
        '.....KbbmmK.....',
        '....KbbmmmMK....',
        '...KbbmmmmMMK...',
        '..KbbmKmmMMMmK..',
        '.KbbmmKmmMMMmMK.',
        'KbbmmmMmmmMMMmMK',
        'KbmKmmMmmmMmmmMK',
        'KmKKmMMMmmMmMMMK',
        'KmmMmMMmMMmMMMMK',
        'KmMMmMMmMMmMMMMK',
        'KMMmMMMmMMmMMMMK',
        'KdMMmMMdMMdMMMdK',
        'gDdDDDDdDDdDDDdG',
        'gggggggggggggggg'
      ],

      /* 5. 鄉間泥土石板路 */
      path: [
        'pppppppppppppppp',
        'pPppppppwppppPpp',
        'pppppppppppppppp',
        'pppPpppppppppppp',
        'pppppppPppPppppp',
        'pwppppppppppppwp',
        'pppppppppppppppp',
        'ppppPpppppPppppp',
        'pppppppppppppppp',
        'ppwppppppppppPpp',
        'ppppppPppppppppp',
        'pppppppppppppppp',
        'ppppppppppwppppp',
        'pPppPppppppppppp',
        'pppppppppppPpppp',
        'pppppppppppppppp'
      ],

      /* 6. 清溪水波 */
      water: [
        'CCCCCCCCCCCCCCCC',
        'CCccuuCCCCCCCCCC',
        'CCCCCCCCCCCCCCCC',
        'CCCCCCCCCCccuuCC',
        'CCCCCCCCCCCCCCCC',
        'CCCCuuccCCCCCCCC',
        'CCCCCCCCCCCCCCCC',
        'CCCCCCCCccuuCCCC',
        'CCCCCCCCCCCCCCCC',
        'CCuuccCCCCCCCCCC',
        'CCCCCCCCCCCCCCCC',
        'CCCCCCCCCCCCuucc',
        'CCCCCCCCCCCCCCCC',
        'CCCCCccuuCCCCCCC',
        'CCCCCCCCCCCCCCCC',
        'CCCCCCCCCCCCCCCC'
      ],

      /* 7. 鄉村木橋 */
      bridge: [
        'CCKKKKKKKKKKKKCC',
        'CCKBBBBBBBBBBKCC',
        'CCKpPpPpPpPpPKCC',
        'CCKpPpPpPpPpPKCC',
        'CCKBBBBBBBBBBKCC',
        'CCKpPpPpPpPpPKCC',
        'CCKpPpPpPpPpPKCC',
        'CCKpPpPpPpPpPKCC',
        'CCKpPpPpPpPpPKCC',
        'CCKpPpPpPpPpPKCC',
        'CCKpPpPpPpPpPKCC',
        'CCKBBBBBBBBBBKCC',
        'CCKpPpPpPpPpPKCC',
        'CCKpPpPpPpPpPKCC',
        'CCKBBBBBBBBBBKCC',
        'CCKKKKKKKKKKKKCC'
      ],

      /* 8. 桑麻農田（話桑麻） */
      field: [
        'BBBBBBBBBBBBBBBB',
        'BglgBglgBglgBglg',
        'PggGPggGPggGPggG',
        'BBBBBBBBBBBBBBBB',
        'BBBBBBBBBBBBBBBB',
        'BglgBglgBglgBglg',
        'PggGPggGPggGPggG',
        'BBBBBBBBBBBBBBBB',
        'BBBBBBBBBBBBBBBB',
        'BglgBglgBglgBglg',
        'PggGPggGPggGPggG',
        'BBBBBBBBBBBBBBBB',
        'BBBBBBBBBBBBBBBB',
        'BglgBglgBglgBglg',
        'PggGPggGPggGPggG',
        'BBBBBBBBBBBBBBBB'
      ],

      /* 9. 場圃曬穀場（開軒面場圃） */
      threshing: [
        'pppppppppppppppp',
        'ppTTtpppppppTTpp',
        'pTTtTppppppTTtTp',
        'ppPppppppppppppP',
        'ppppppppTTtppppp',
        'pppppppTTTtppppp',
        'ppptTppppppppppp',
        'ppppppppppTTpppp',
        'ppppTTtppTTtTppp',
        'pppTTtTppppPpppp',
        'ppppPppppppppppp',
        'pppppppppTTtpppp',
        'ppTTppppTTtTpppp',
        'pTTtTppppppppppp',
        'ppppppppppppPTpp',
        'pppppppppppppppp'
      ],

      /* 10. 茅屋白牆木柱 */
      wall: [
        'BBBBBBBBBBBBBBBB',
        'BPWWWWWWWWWWWWPB',
        'BPWWWWWWWWWWWWPB',
        'BPWWWWWWWWWWWWPB',
        'BPwwwwwwwwwwwwPB',
        'BBBBBBBBBBBBBBBB',
        'BPWWWWWWWWWWWWPB',
        'BPWWWWWWWWWWWWPB',
        'BPWWWWWWWWWWWWPB',
        'BPWWWWWWWWWWWWPB',
        'BPwwwwwwwwwwwwPB',
        'BBBBBBBBBBBBBBBB',
        'BPPPPPPPPPPPPPPB',
        'BPPPPPPPPPPPPPPB',
        'BBBBBBBBBBBBBBBB',
        'KKKKKKKKKKKKKKKK'
      ],

      /* 11. 農莊茅草屋頂 */
      roof: [
        'TTTTTTTTTTTTTTTT',
        'tTTtTTtTTtTTtTTt',
        'TTTTTTTTTTTTTTTT',
        'tttTTTTtttTTTTtt',
        'BBBBBBBBBBBBBBBB',
        'tTTtTTtTTtTTtTTt',
        'TTTTTTTTTTTTTTTT',
        'tTTtttTTTTtTTttt',
        'TTTTTTTTTTTTTTTT',
        'BBBBBBBBBBBBBBBB',
        'tTTtTTtTTtTTtTTt',
        'TTTTTTTTTTTTTTTT',
        'tttTTTTtttTTTTtt',
        'PPPPPPPPPPPPPPPP',
        'BBBBBBBBBBBBBBBB',
        'KKKKKKKKKKKKKKKK'
      ],

      /* 12. 農莊木門 */
      door: [
        'BBBBBBBBBBBBBBBB',
        'BPWWWWWWWWWWWWPB',
        'BPKKKBBBBBBKKKPB',
        'BPKBBBBBBBBBBKPB',
        'BPKBPPBBBBPPBKPB',
        'BPKBPPBBBBPPBKPB',
        'BPKBBBBBBBBBBKPB',
        'BPKBBBBBBByBBKPB',
        'BPKBBBBBBByBBKPB',
        'BPKBPPBBBBPPBKPB',
        'BPKBPPBBBBPPBKPB',
        'BPKBBBBBBBBBBKPB',
        'BPKBBBBBBBBBBKPB',
        'BPKBBBBBBBBBBKPB',
        'BPKKKKKKKKKKKKPB',
        'pppppppppppppppp'
      ],

      /* 13. 開軒木窗（推開窗戶望向田園） */
      window_xuan: [
        'BBBBBBBBBBBBBBBB',
        'BPWWWWWWWWWWWWPB',
        'BPKKKKKKKKKKKKPB',
        'BPKBEElggllEBKPB',
        'BPKBEEggddEEBKPB',
        'BPKBBBBBBBBBBKPB',
        'BPKBEgBBBBgEBKPB',
        'BPKBEgdPPdgEBKPB',
        'BPKBBBBBBBBBBKPB',
        'BPKBEETTTTTEBKPB',
        'BPKBEEppppEEBKPB',
        'BPKKKKKKKKKKKKPB',
        'BPPPPPPPPPPPPPPB',
        'BPwwwwwwwwwwwwPB',
        'BBBBBBBBBBBBBBBB',
        'KKKKKKKKKKKKKKKK'
      ],

      /* 14. 重陽金黃菊花叢（還來就菊花） */
      flower_chrys: [
        'gggggggggggggggg',
        'ggYYyggggggYYygg',
        'gYYOYyggggYYOYyg',
        'ggYYygglgggYYygg',
        'gggGggdDdgggGggg',
        'gggggggggggggggg',
        'gggggYYygggggggg',
        'glggYYOYyggglggg',
        'gGgggYYyggggGggg',
        'ggggggGggggggggg',
        'ggYYygggggYYyggg',
        'gYYOYygggYYOYygg',
        'ggYYygggggYYyggg',
        'gggGgggGgggGgggg',
        'gggggggggggggggg',
        'gggggggggggggggg'
      ],

      /* 15. 古詩石碑（郭外／線索碑） */
      stele: [
        'gggggggggggggggg',
        'ggggKKKKKKKKgggg',
        'gggKSSSSSSSSKggg',
        'ggKSSWWWWWWSSKgg',
        'ggKSWkkWWkkWSKgg',
        'ggKSSWWWWWWSSKgg',
        'ggKSWkkWWkkWSKgg',
        'ggKSSWWWWWWSSKgg',
        'ggKSWkkWWkkWSKgg',
        'ggKSSSSSSSSSSKgg',
        'ggKssssssssssKgg',
        'ggKKKKKKKKKKKKgg',
        'gKssssssssssssKg',
        'gKKKKKKKKKKKKKKg',
        'ggGGGGggggGGGGgg',
        'gggggggggggggggg'
      ],

      /* 16. 閃光調查線索點（透明底疊加用） */
      sparkle: [
        '................',
        '.......YY.......',
        '.......WW.......',
        '......YWWY......',
        '.......WW.......',
        '...y..YWWY..y...',
        '..Y..YWWWWY..Y..',
        '.YWWYWWWWWWYWWY.',
        '..Y..YWWWWY..Y..',
        '...y..YWWY..y...',
        '.......WW.......',
        '......YWWY......',
        '.......WW.......',
        '.......YY.......',
        '................',
        '................'
      ],

      /* 17. 襄陽城青石厚城牆與頂部城垛（正方形古城圍牆） */
      city_wall: [
        'KKKKKKkkKKKKKKkk',
        'KSSSSKkkKSSSSKkk',
        'KqqqqKkkKqqqqKkk',
        'KKKKKKKKKKKKKKKK',
        'SSSSSSSSSSSSSSSS',
        'QQQQQQQQQQQQQQQQ',
        'qqqQqqqqQqqqqQqq',
        'qqqQqqqqQqqqqQqq',
        'QQQQQQQQQQQQQQQQ',
        'qQqqqqQqqqqQqqqq',
        'qQqqqqQqqqqQqqqq',
        'QQQQQQQQQQQQQQQQ',
        'qqqQqqqqQqqqqQqq',
        'SSSQSSSSQSSSSQSS',
        'QQQQQQQQQQQQQQQQ',
        'KKKKKKKKKKKKKKKK'
      ],

      /* 18. 襄陽城門（朱漆門框＋金釘拱門＋通行青石道） */
      city_gate: [
        'KKKKKKkkKKKKKKkk',
        'KSSSSKkkKSSSSKkk',
        'KqqqqKkkKqqqqKkk',
        'KKKKRRRRRRRRKKKK',
        'KqqKRYyyyyyRKqqK',
        'KQQKRRRRRRRRKQQK',
        'KqqKKKKKKKKKKqqK',
        'KQQKrkSSSSkrKQQK',
        'KqqKRKwwwwKRKqqK',
        'KQQKRKwwwwKRKQQK',
        'KqqKRKwSSwKRKqqK',
        'KQQKRYwSSwYRKQQK',
        'KqqKRKwwwwKRKqqK',
        'KQQKRKwSSwKRKQQK',
        'KqqKRKwwwwKRKQQK',
        'KKKKSKwwwwKSKKKK'
      ],

      /* 19. 襄陽城內青石板廣場地磚 */
      plaza: [
        'sSSSSSSSsSSSSSSs',
        'SqqqqqqqSqqqqqqS',
        'SqqwqqqqSqqqqqqS',
        'SqqqqqqqSqqwqqqS',
        'SqqqqqqqSqqqqqqS',
        'SqqqqqqqSqqqqqqS',
        'SqqqqqqqSqqqqqqS',
        'ssssssssssssssss',
        'SSSSsSSSSSSSsSSS',
        'qqqqSqqqqqqqSqqq',
        'qqwqSqqqqqqqSqqq',
        'qqqqSqqwqqqqSqqq',
        'qqqqSqqqqqqqSqqq',
        'qqqqSqqqqqqqSqqq',
        'qqqqSqqqqqqqSqqq',
        'ssssssssssssssss'
      ],

      /* 20. 草堂茅草屋頂（杜甫成都草堂） */
      thatch_roof: [
        'DDDDDDDDDDDDDDDD',
        'dddddddddddddddd',
        'TTTTTTTTTTTTTTTT',
        'tTTtTTtTTtTTtTTt',
        'TTTTTTTTTTTTTTTT',
        'tPtTTtPtTTtPtTTt',
        'PPPPPPPPPPPPPPPP',
        'TTTTTTTTTTTTTTTT',
        'tTTtTTtTTtTTtTTt',
        'TTTtTTTTTTTtTTTT',
        'BBBBBBBBBBBBBBBB',
        'tTTtTTtTTtTTtTTt',
        'TTTTTTTTTTTTTTTT',
        'tttPPPPtttPPPPtt',
        'BBBBBBBBBBBBBBBB',
        'KKKKKKKKKKKKKKKK'
      ],

      /* 21. 屋簷雙燕竹窗（自去自來堂上燕） */
      swallow_eave: [
        'BBBBBBBBBBBBBBBB',
        'BPTTTTTTTTTTTTPB',
        'BPKWWKKKKKKWWKPB',
        'BPKKWKKKKKKWKKPB',
        'BPKBBBBBBBBBBKPB',
        'BPKBdEddddEdBKPB',
        'BPKBdEdWWdEdBKPB',
        'BPKBdEdWWdEdBKPB',
        'BPKBBBBBBBBBBKPB',
        'BPKBdEdKKdEdBKPB',
        'BPKBdEKWWKEdBKPB',
        'BPKBBBBBBBBBBKPB',
        'BPPPPPPPPPPPPPPB',
        'BPWWWWWWWWWWWWPB',
        'BBBBBBBBBBBBBBBB',
        'KKKKKKKKKKKKKKKK'
      ],

      /* 22. 庭院白紙棋局石桌（老妻畫紙為棋局） */
      chess_table: [
        'gggggggggggggggg',
        'ggglgggggggglggg',
        'gggKKKKKKKKKKggg',
        'ggKSSSSSSSSSSKgg',
        'ggKSWWWWWWWWsKgg',
        'ggKSWkkWWkkWsKgg',
        'ggKSWKWWWRKWsKgg',
        'ggKSWkkWWkkWsKgg',
        'ggKSWRWWWKKWsKgg',
        'ggKSWWWWWWWWsKgg',
        'ggKssssssssssKgg',
        'ggKKKKKKKKKKKKgg',
        'ggggKssKKssKgggg',
        'ggggKssKKssKgggg',
        'gggGGKKKKKKGGggg',
        'gggggggggggggggg'
      ],

      /* 23. 長夏荷葉清江水波（抱村流・相親相近水中鷗） */
      lotus_water: [
        'CCCCCCCCCCCCCCCC',
        'CCuuccCCCCCCCCCC',
        'CCCCCCCChhhCCCCC',
        'CCCCCCChlzhCCCCC',
        'CCeeCCChhhhCCCCC',
        'CenennCCzzCCCCCC',
        'CCeeCCCCCCCCCCuu',
        'CCCCCCCCCCCCCCCC',
        'CuuccCCCCCCCCCCC',
        'CCCCCCCCChhhhCCC',
        'CCCCCCCCChlzhCCC',
        'CCCCCCCCChhhhCCC',
        'CCCCCCCCCCzzCCCC',
        'CCCCccuuCCCCCCCC',
        'CCCCCCCCCCCCCCCC',
        'CCCCCCCCCCCCCCCC'
      ]
    },

    /* ======================================================================
       16x16 角色精靈 (sprites)
       ====================================================================== */
    sprites: {
      /* 主角：孟浩然（唐朝儒巾＋竹青衫＋腰配竹簡詩卷，4 向各 2 幀） */
      meng: {
        down: [
          [
            '.....KKKKKK.....',
            '....KKKKKKKK....',
            '....KKKyyKKK....',
            '....KffffffK....',
            '....KfKffKfK....',
            '....KffffffK....',
            '.....KFFFFK.....',
            '...KKaaaaaaKK...',
            '..KaaAAyyAAaaK..',
            '..KfaAaTTaAafK..',
            '..KKaAaBBaAaKK..',
            '....KaaAAaaK....',
            '....KaaKKaaK....',
            '....KBBKKBBK....',
            '....KKKKKKKK....',
            '................'
          ],
          [
            '.....KKKKKK.....',
            '....KKKKKKKK....',
            '....KKKyyKKK....',
            '....KffffffK....',
            '....KfKffKfK....',
            '....KffffffK....',
            '.....KFFFFK.....',
            '...KKaaaaaaKK...',
            '..KaaAAyyAAaaK..',
            '..KfaAaTTaAafK..',
            '..KKaAaBBaAaKK..',
            '....KaaAAaaK....',
            '...KaaK..KaaK...',
            '...KBBK..KBBK...',
            '...KKKK..KKKK...',
            '................'
          ]
        ],
        up: [
          [
            '.....KKKKKK.....',
            '....KKKKKKKK....',
            '....KKKKKKKK....',
            '....KKHHHHKK....',
            '....KHHHHHHK....',
            '....KHHHHHHK....',
            '.....KKKKKK.....',
            '...KKaaaaaaKK...',
            '..KaaAAAAAAaaK..',
            '..KaaATTTTAAaK..',
            '..KKaABBBBaaKK..',
            '....KaaaaaaK....',
            '....KaaKKaaK....',
            '....KBBKKBBK....',
            '....KKKKKKKK....',
            '................'
          ],
          [
            '.....KKKKKK.....',
            '....KKKKKKKK....',
            '....KKKKKKKK....',
            '....KKHHHHKK....',
            '....KHHHHHHK....',
            '....KHHHHHHK....',
            '.....KKKKKK.....',
            '...KKaaaaaaKK...',
            '..KaaAAAAAAaaK..',
            '..KaaATTTTAAaK..',
            '..KKaABBBBaaKK..',
            '....KaaaaaaK....',
            '...KaaK..KaaK...',
            '...KBBK..KBBK...',
            '...KKKK..KKKK...',
            '................'
          ]
        ],
        left: [
          [
            '.....KKKKKK.....',
            '....KKKKKKKK....',
            '....KKKyyKKK....',
            '....KffffHHK....',
            '....KfKffHHK....',
            '....KffffHHK....',
            '.....KFFFFK.....',
            '....KaaaaaaK....',
            '...KaaAAyTTaK...',
            '...KfaAABBBaK...',
            '....KKaaaaKK....',
            '.....KaaAaK.....',
            '.....KaaKaK.....',
            '.....KBBKBK.....',
            '.....KKKKKK.....',
            '................'
          ],
          [
            '.....KKKKKK.....',
            '....KKKKKKKK....',
            '....KKKyyKKK....',
            '....KffffHHK....',
            '....KfKffHHK....',
            '....KffffHHK....',
            '.....KFFFFK.....',
            '....KaaaaaaK....',
            '...KaaAAyTTaK...',
            '...KfaAABBBaK...',
            '....KKaaaaKK....',
            '.....KaaAaK.....',
            '....KaaK.KaK....',
            '....KBBK.KBK....',
            '....KKKK.KKK....',
            '................'
          ]
        ],
        right: [
          [
            '.....KKKKKK.....',
            '....KKKKKKKK....',
            '....KKKyyKKK....',
            '....KHHffffK....',
            '....KHHffKfK....',
            '....KHHffffK....',
            '.....KFFFFK.....',
            '....KaaaaaaK....',
            '...KaTTyAAaaK...',
            '...KaBBBAAafK...',
            '....KKaaaaKK....',
            '.....KaAaaK.....',
            '.....KaKaaK.....',
            '.....KBKBBK.....',
            '.....KKKKKK.....',
            '................'
          ],
          [
            '.....KKKKKK.....',
            '....KKKKKKKK....',
            '....KKKyyKKK....',
            '....KHHffffK....',
            '....KHHffKfK....',
            '....KHHffffK....',
            '.....KFFFFK.....',
            '....KaaaaaaK....',
            '...KaTTyAAaaK...',
            '...KaBBBAAafK...',
            '....KKaaaaKK....',
            '.....KaAaaK.....',
            '....KaK.KaaK....',
            '....KBK.KBBK....',
            '....KKK.KKKK....',
            '................'
          ]
        ]
      },

      /* 襄陽城門守衛 */
      npc_guard: [
        '.....KKKKKK.....',
        '....KSSSSSSK....',
        '....KSSRRSSK....',
        '....KffffffK....',
        '....KfKffKfK....',
        '....KffffffK....',
        '.....KFFFFK.....',
        '..KSSVVVVVVSSK..',
        '.KSSSVVyyVVSSSK.',
        '.KfSSVVVVVVSSfK.',
        '.KK.KVVVVVVK.KK.',
        '....KSSSSSSK....',
        '....KssKKssK....',
        '....KBBKKBBK....',
        '....KKKKKKKK....',
        '................'
      ],

      /* 青山牧童（戴斗笠小童） */
      npc_herdboy: [
        '....KKKKKKKK....',
        '..KKTTTTTTTTKK..',
        '.KTTTTttttTTTTK.',
        '..KKKKffffKKKK..',
        '....KfKffKfK....',
        '....KffffffK....',
        '.....KFFFFK.....',
        '...KKppppppKK...',
        '..KppPPyyPPppK..',
        '..KfppPPPPppfK..',
        '..KKpppBBppKK...',
        '....KppPPppK....',
        '....KppKKppK....',
        '....KBBKKBBK....',
        '....KKKKKKKK....',
        '................'
      ],

      /* 農家老翁（白眉慈祥農夫） */
      npc_farmer: [
        '.....KKKKKK.....',
        '....KPPPPPPK....',
        '....KWWWWWWK....',
        '....KffffffK....',
        '....KfKffKfK....',
        '....KfWWWWfK....',
        '.....KWWWWK.....',
        '...KKBBBBBBKK...',
        '..KBBPPyyPPBBK..',
        '..KfBPPPPPPBfK..',
        '..KKBPPBBPPBKK..',
        '....KBBBBBBK....',
        '....KBBKKBBK....',
        '....KppKKppK....',
        '....KKKKKKKK....',
        '................'
      ],

      /* 故人老友（微笑執酒壺） */
      npc_friend: [
        '.....KKKKKK.....',
        '....KHHHHHHK....',
        '....KHHyyHHK....',
        '....KffffffK....',
        '....KfKffKfK....',
        '....KfRffRfK....',
        '.....KFFFFK.....',
        '...KKPPPPPPKK...',
        '..KPPppyyppPPK..',
        '..KfPppppppPfK..',
        '..KKPppWWppPKK..',
        '....KPPPPPPK.K..',
        '....KppKKppK.yK.',
        '....KBBKKBBKyYK.',
        '....KKKKKKKKKKK.',
        '................'
      ],

      /* 第二大關主角：杜甫（高冠烏紗折角巾＋清癯面容長鬚＋靛青布衫＋竹杖，4 向各 2 幀） */
      dufu: {
        down: [
          [
            '....KKKKKKKK....',
            '....KSSKKSSK....',
            '....KKKKKKKK....',
            '.....KffffK.....',
            '.....KfKKfK.....',
            '.....KfHHfK.....',
            '.....KHHHHK.....',
            '...KKIIyyIIKKB..',
            '..KfiIIyyIIifB..',
            '..KfjIIjjIIjfB..',
            '...KKIIjjIIKKB..',
            '....KIIjjIIK.B..',
            '....KiiKKiiK.B..',
            '....KBBKKBBK.K..',
            '....KKKKKKKK....',
            '................'
          ],
          [
            '....KKKKKKKK....',
            '....KSSKKSSK....',
            '....KKKKKKKK....',
            '.....KffffK.....',
            '.....KfKKfK.....',
            '.....KfHHfK.....',
            '.....KHHHHK.....',
            '...KKIIyyIIKKB..',
            '..KfiIIyyIIifB..',
            '..KfjIIjjIIjfB..',
            '...KKIIjjIIKKB..',
            '....KIIjjIIK.B..',
            '...KiiK..KiiKB..',
            '...KBBK..KBBKK..',
            '...KKKK..KKKK...',
            '................'
          ]
        ],
        up: [
          [
            '....KKKKKKKK....',
            '....KSSKKSSK....',
            '....KKKKKKKK....',
            '.....KHHHHK.....',
            '.....KHHHHK.....',
            '.....KKKKKK.....',
            '.....KjjjjK.....',
            '...KKIIIIIIKKB..',
            '..KiiIIjjIIiiB..',
            '..KiiIIjjIIiiB..',
            '...KKIIjjIIKKB..',
            '....KIIjjIIK.B..',
            '....KiiKKiiK.B..',
            '....KBBKKBBK.K..',
            '....KKKKKKKK....',
            '................'
          ],
          [
            '....KKKKKKKK....',
            '....KSSKKSSK....',
            '....KKKKKKKK....',
            '.....KHHHHK.....',
            '.....KHHHHK.....',
            '.....KKKKKK.....',
            '.....KjjjjK.....',
            '...KKIIIIIIKKB..',
            '..KiiIIjjIIiiB..',
            '..KiiIIjjIIiiB..',
            '...KKIIjjIIKKB..',
            '....KIIjjIIK.B..',
            '...KiiK..KiiKB..',
            '...KBBK..KBBKK..',
            '...KKKK..KKKK...',
            '................'
          ]
        ],
        left: [
          [
            '....KKKKKKKK....',
            '....KSSKKKKK....',
            '....KKKKKKKK....',
            '.....KfffHHK....',
            '.....KfKfHHK....',
            '.....KHHfffK....',
            '.....KHHHHK.....',
            '...BKIIIIIIK....',
            '...BKfIIyyIK....',
            '...BKKIIjjIK....',
            '...B.KIIIIK.....',
            '...B.KIIjIK.....',
            '...B.KiiKiK.....',
            '...K.KBBKBK.....',
            '.....KKKKKK.....',
            '................'
          ],
          [
            '....KKKKKKKK....',
            '....KSSKKKKK....',
            '....KKKKKKKK....',
            '.....KfffHHK....',
            '.....KfKfHHK....',
            '.....KHHfffK....',
            '.....KHHHHK.....',
            '...BKIIIIIIK....',
            '...BKfIIyyIK....',
            '...BKKIIjjIK....',
            '...B.KIIIIK.....',
            '...B.KIIjIK.....',
            '...BKiK.KiK.....',
            '...KKBK.KBK.....',
            '....KKK.KKK.....',
            '................'
          ]
        ],
        right: [
          [
            '....KKKKKKKK....',
            '....KKKKKSSK....',
            '....KKKKKKKK....',
            '....KHHfffK.....',
            '....KHHfKfK.....',
            '....KfffHHK.....',
            '.....KHHHHK.....',
            '....KIIIIIIKB...',
            '....KIyyIIfKB...',
            '....KIjjIIKKB...',
            '.....KIIIIK.B...',
            '.....KIjIIK.B...',
            '.....KiKiiK.B...',
            '.....KBKBBK.K...',
            '.....KKKKKK.....',
            '................'
          ],
          [
            '....KKKKKKKK....',
            '....KKKKKSSK....',
            '....KKKKKKKK....',
            '....KHHfffK.....',
            '....KHHfKfK.....',
            '....KfffHHK.....',
            '.....KHHHHK.....',
            '....KIIIIIIKB...',
            '....KIyyIIfKB...',
            '....KIjjIIKKB...',
            '.....KIIIIK.B...',
            '.....KIjIIK.B...',
            '.....KiK.KiKB...',
            '.....KBK.KBKK...',
            '.....KKK.KKK....',
            '................'
          ]
        ]
      },

      /* 老妻（畫紙為棋局） */
      npc_wife: [
        '.....KKKKKK.....',
        '....KHHHHHHK....',
        '....KHHeeHHK....',
        '....KffffffK....',
        '....KfKffKfK....',
        '....KffffffK....',
        '.....KFFFFK.....',
        '...KKeeeeeeKK...',
        '..KeeWWWWWWeeK..',
        '..KfeWkkkkWefK..',
        '..KKeWWWWWWeeK..',
        '....KeenneeK....',
        '....KeeKKeeK....',
        '....KBBKKBBK....',
        '....KKKKKKKK....',
        '................'
      ],

      /* 稚子（敲針作釣鉤） */
      npc_child: [
        '.....KKKKKK.....',
        '....KHHHHHHK....',
        '.....KHHKKK.....',
        '.....KffffK.....',
        '.....KfKffK.....',
        '.....KfRRfK.....',
        '......KFFK......',
        '....KKCCCCKK..B.',
        '...KCCccccCCKBW.',
        '...KfCCCCCCfKW..',
        '....KKccccKK.W..',
        '.....KCCCCK..W..',
        '.....KcKKcK..y..',
        '.....KBKKBK.....',
        '.....KKKKKK.....',
        '................'
      ],

      /* 送祿米老友（帶米袋） */
      npc_supplier: [
        '.....KKKKKK.....',
        '....KHHHHHHK....',
        '....KHHyyHHK....',
        '....KffffffK....',
        '....KfKffKfK....',
        '....KffffffK....',
        '.....KFFFFK.....',
        '...KKPPPPPPKK...',
        '..KPPppyyppPPK..',
        '..KfPppppppKKK..',
        '..KKPppWWKTTTTK.',
        '....KPPPKTRWWWTK',
        '....KppKKTTTTTTK',
        '....KBBKKBKKKKKK',
        '....KKKKKKKK....',
        '................'
      ],

      /* 可選主角：朕老師（唐風詩意勇者 × 頭帶＋反光墨鏡＋竹青儒俠袍＋紅披風＋螢光黃跑鞋，24x24 4向各2幀） */
      zhen: {
        down: [
          [
            '.....KK..KK..KK..KK.....',
            '....KXXKKXXKKXXKKXXK....',
            '...KXHHHHHHHHHHHHHHXK...',
            '...KHHHHHHHHHHHHHHHHK...',
            '...KWWWWWWWWwWWWWWWWK...',
            '...KwWWWWwwWWWWwWWWWK...',
            '..KHKffffffffffffffKHK..',
            '..KfKUUccUKKKUUccUKKfK..',
            '..KfKUJJcUKfKUJJcUKKfK..',
            '...KKUUUUUKfKUUUUUKKK...',
            '....KffffffFfffffffK....',
            '.....KffffFFFFffffK.....',
            '....KKRRRKKKKKKRRRKK....',
            '...KRRKKTTaYYaTTKKRRK...',
            '..KRRKTTaaAYYAaaTTKRRK..',
            '..KRKffKaaBBBBaaKffKRK..',
            '..KRKffKaaAYYAaaKffKRK..',
            '..KK.KKKaaATTAaaKKK.KK..',
            '.....KaaaaATTAaaaaK.....',
            '.....KXXXK....KXXXK.....',
            '.....KWWwK....KWWwK.....',
            '....KNNNNK....KNNNNK....',
            '....KLLLLK....KKKKKK....',
            '....KKKKKK..............'
          ],
          [
            '.....KK..KK..KK..KK.....',
            '....KXXKKXXKKXXKKXXK....',
            '...KXHHHHHHHHHHHHHHXK...',
            '...KHHHHHHHHHHHHHHHHK...',
            '...KWWWWWWWWwWWWWWWWK...',
            '...KwWWWWwwWWWWwWWWWK...',
            '..KHKffffffffffffffKHK..',
            '..KfKUUccUKKKUUccUKKfK..',
            '..KfKUJJcUKfKUJJcUKKfK..',
            '...KKUUUUUKfKUUUUUKKK...',
            '....KffffffFfffffffK....',
            '.....KffffFFFFffffK.....',
            '....KKRRRKKKKKKRRRKK....',
            '...KRRKKTTaYYaTTKKRRK...',
            '..KRRKTTaaAYYAaaTTKRRK..',
            '..KRKfKaaaBBBBaaaKfKRK..',
            '..KRKfKaaaAYYAaaaKfKRK..',
            '..KK.KKKaaATTAaaKKK.KK..',
            '.....KaaaaATTAaaaaK.....',
            '.....KXXXK....KXXXK.....',
            '.....KWWwK....KWWwK.....',
            '....KNNNNK....KNNNNK....',
            '....KKKKKK....KLLLLK....',
            '..............KKKKKK....'
          ]
        ],
        up: [
          [
            '.....KK..KK..KK..KK.....',
            '....KXXKKXXKKXXKKXXK....',
            '...KXHHHHHHHHHHHHHHXK...',
            '...KHHHHHHHHHHHHHHHHK...',
            '...KWWWWWWWWwWWWWWWWK...',
            '...KwWWWWWKKKKWWWWWwK...',
            '...KHHHHHKWWWWKHHHHHK...',
            '...KHHHHHKwWWwKHHHHHK...',
            '...KHHHHHKWKKWKHHHHHK...',
            '....KHHHHK.KK.KHHHHK....',
            '.....KKKKKKKKKKKKKK.....',
            '....KKRRRRYKKYRRRRKK....',
            '...KRRRRRRRRRRRRRRRRK...',
            '..KRRrRRRRrRRrRRRRrRRK..',
            '..KRRrRRRRrRRrRRRRrRRK..',
            '..KRRrRRRrrRRrrRRRrRRK..',
            '..KRRrRRRrrRRrrRRRrRRK..',
            '..KRRrRRRrrRRrrRRRrRRK..',
            '...KrrRRRrrRRrrRRRrrK...',
            '...KKrrrrrKKKKrrrrrKK...',
            '.....KWWwK....KWWwK.....',
            '.....KNNNK....KNNNK.....',
            '.....KLLLK....KKKKK.....',
            '.....KKKKK..............'
          ],
          [
            '.....KK..KK..KK..KK.....',
            '....KXXKKXXKKXXKKXXK....',
            '...KXHHHHHHHHHHHHHHXK...',
            '...KHHHHHHHHHHHHHHHHK...',
            '...KWWWWWWWWwWWWWWWWK...',
            '...KwWWWWWKKKKWWWWWwK...',
            '...KHHHHHKWWWWKHHHHHK...',
            '...KHHHHHKwWWwKHHHHHK...',
            '...KHHHHHKWKKWKHHHHHK...',
            '....KHHHHK.KK.KHHHHK....',
            '.....KKKKKKKKKKKKKK.....',
            '....KKRRRRYKKYRRRRKK....',
            '...KRRRRRRRRRRRRRRRRK...',
            '..KRRrRRRRrRRrRRRRrRRK..',
            '..KRRrRRRRrRRrRRRRrRRK..',
            '..KRRrRRRrrRRrrRRRrRRK..',
            '..KRRrRRRrrRRrrRRRrRRK..',
            '..KRRrRRRrrRRrrRRRrRRK..',
            '...KrrRRRrrRRrrRRRrrK...',
            '...KKrrrrrKKKKrrrrrKK...',
            '.....KWWwK....KWWwK.....',
            '.....KNNNK....KNNNK.....',
            '.....KKKKK....KLLLK.....',
            '..............KKKKK.....'
          ]
        ],
        left: [
          [
            '.....KK..KK..KK..KK.....',
            '....KXXKKXXKKXXKKXXK....',
            '...KXHHHHHHHHHHHHHHXK...',
            '...KHHHHHHHHHHHHHHHHK...',
            '...KWWWWWWWWwWWWWWWWKK..',
            '...KwWWWWwwWWWWwWWWWKWWK',
            '...KffffffffHHHHHHHK.KK.',
            '..KUUccUKKffHHHHHHHK....',
            '..KUJJcUKfffWWfHHHHK....',
            '...KUUUUffffWWfHHHHK....',
            '....KffFffffKKHHHHK.....',
            '.....KffffffffKKKK......',
            '......KKTTTTTRRRRKK.....',
            '.....KaaTTaaRRRRRRRK....',
            '....KaaTTaaRRRRRRRRRK...',
            '....KaaBBaKRRRRRRRRrK...',
            '....KffYYaKRRRRRRRRrK...',
            '.....KKaaaKrrrrRRRRrK...',
            '......KaaaaK..KrrrrKK...',
            '......KXXXKK...KXXXK....',
            '......KWWwK.....KWWK....',
            '....KNNNNNK....KNNNK....',
            '....KLLLLLK....KLLLK....',
            '....KKKKKKK....KKKKK....'
          ],
          [
            '.....KK..KK..KK..KK.....',
            '....KXXKKXXKKXXKKXXK....',
            '...KXHHHHHHHHHHHHHHXK...',
            '...KHHHHHHHHHHHHHHHHK...',
            '...KWWWWWWWWwWWWWWWWKK..',
            '...KwWWWWwwWWWWwWWWWKWWK',
            '...KffffffffHHHHHHHK.KK.',
            '..KUUccUKKffHHHHHHHK....',
            '..KUJJcUKfffWWfHHHHK....',
            '...KUUUUffffWWfHHHHK....',
            '....KffFffffKKHHHHK.....',
            '.....KffffffffKKKK......',
            '......KKTTTTTRRRRKK.....',
            '.....KaaTTaaRRRRRRRK....',
            '....KaaTTaaRRRRRRRRRK...',
            '...KffaaBaKRRRRRRRRrK...',
            '...KKaaYYaKRRRRRRRRrK...',
            '.....KKaaaKrrrrRRRRrK...',
            '......KaaaaK..KrrrrKK...',
            '.....KXXXK......KXXXK...',
            '.....KWWwK......KWWwK...',
            '...KNNNNNK......KNNNK...',
            '...KLLLLLK......KLLLK...',
            '...KKKKKKK......KKKKK...'
          ]
        ],
        right: [
          [
            '.....KK..KK..KK..KK.....',
            '....KXXKKXXKKXXKKXXK....',
            '...KXHHHHHHHHHHHHHHXK...',
            '...KHHHHHHHHHHHHHHHHK...',
            '..KKWWWWWWWwWWWWWWWWK...',
            'KWWKWWWWwWWWWwwWWWWwK...',
            '.KK.KHHHHHHHffffffffK...',
            '....KHHHHHHHffKKUccUUK..',
            '....KHHHHfWWfffKUcJJUK..',
            '....KHHHHfWWffffUUUUK...',
            '.....KHHHHKKffffFffK....',
            '......KKKKffffffffK.....',
            '.....KKRRRRTTTTTKK......',
            '....KRRRRRRRaaTTaaK.....',
            '...KRRRRRRRRRaaTTaaK....',
            '...KrRRRRRRRRKaBBaaK....',
            '...KrRRRRRRRRKaYYffK....',
            '...KrRRRRrrrrKaaaKK.....',
            '...KKrrrrK..KaaaaK......',
            '....KXXXK...KKXXXK......',
            '....KWWK.....KwWWK......',
            '....KNNNK....KNNNNNK....',
            '....KLLLK....KLLLLLK....',
            '....KKKKK....KKKKKKK....'
          ],
          [
            '.....KK..KK..KK..KK.....',
            '....KXXKKXXKKXXKKXXK....',
            '...KXHHHHHHHHHHHHHHXK...',
            '...KHHHHHHHHHHHHHHHHK...',
            '..KKWWWWWWWwWWWWWWWWK...',
            'KWWKWWWWwWWWWwwWWWWwK...',
            '.KK.KHHHHHHHffffffffK...',
            '....KHHHHHHHffKKUccUUK..',
            '....KHHHHfWWfffKUcJJUK..',
            '....KHHHHfWWffffUUUUK...',
            '.....KHHHHKKffffFffK....',
            '......KKKKffffffffK.....',
            '.....KKRRRRTTTTTKK......',
            '....KRRRRRRRaaTTaaK.....',
            '...KRRRRRRRRRaaTTaaK....',
            '...KrRRRRRRRRKaBaaffK...',
            '...KrRRRRRRRRKaYYaaKK...',
            '...KrRRRRrrrrKaaaKK.....',
            '...KKrrrrK..KaaaaK......',
            '...KXXXK......KXXXK.....',
            '...KwWWK......KwWWK.....',
            '...KNNNK......KNNNNNK...',
            '...KLLLK......KLLLLLK...',
            '...KKKKK......KKKKKKK...'
          ]
        ]
      }
    },

    /* ======================================================================
       戰鬥怪物立繪 (monsters: 24x24 四隻精怪 + 32x32 菊花魔王)
       ====================================================================== */
    monsters: {
      /* 1. 詩體史萊姆 (24x24) — 戴儒帽的青綠軟泥怪 */
      slime: [
        '..........KKKK..........',
        '.........KyyyyK.........',
        '........KYYYYYYK........',
        '........KKKKKKKK........',
        '.........KaaaaK.........',
        '........KaaaaaaK........',
        '.......KaaWWaaaaK.......',
        '......KaaWWWaaaaaK......',
        '.....KaaaWWaaaaaaaK.....',
        '....KaaaaaaaaaaaaaaK....',
        '...KaaaaaKKaaKKaaaaaK...',
        '..KaaaaaaKWaaWKaaaaaaK..',
        '..KaaaaaaKKaaKKaaaaaaK..',
        '..KaaaaRRaaaaaaRRaaaaK..',
        '..KaaaaaaaKKKKaaaaaaaK..',
        '..KaaaaaaaaaaaaaaaaaaK..',
        '..KaaAAaaaaaaaaaaAAaaK..',
        '...KaaAAAAaaaaAAAAaaK...',
        '...KAAAaaaaaaaaaaAAAK...',
        '....KAAAAAAAAAAAAAAK....',
        '.....KKKKKKKKKKKKKK.....',
        '........................',
        '........................',
        '........................'
      ],

      /* 2. 斜音夜蝙蝠 (24x24) — 守護古音「斜 ㄒㄧㄚˊ」 */
      bat: [
        '........................',
        '........................',
        '...KK..............KK...',
        '..KVVKK..........KKVVK..',
        '.KVvvVVKK......KKVVvvVK.',
        'KVvvvVVVVKK..KKVVVVvvvVK',
        'KVvvVVVVVVKKKKVVVVVVvvVK',
        'KVVVVVVVVVvvvvVVVVVVVVVK',
        '.KVVVVvVvvYYYYvvVvVVVVK.',
        '.KVVvvVvvYRRRRRvvVvvVVK.',
        '..KVVvvVVvKKKKvVVvvVVK..',
        '..KVVVvvvWWWWWWvvvVVVK..',
        '...KKVVvvWKKKKWvvVVKK...',
        '....KKVVvvKKKKvvVVKK....',
        '......KKVvvvvvvVKK......',
        '.......KVVvvvvVVK.......',
        '.......KVVVyyVVVK.......',
        '........KVVKKVVK........',
        '........KVK..KVK........',
        '.........K....K.........',
        '........................',
        '........................',
        '........................',
        '........................'
      ],

      /* 3. 桑麻小妖 (24x24) — 頭戴草帽、手持稻穗的田園精靈 */
      farm_spirit: [
        '.........KKKKKK.........',
        '......KKKTTTTTTKKK......',
        '....KKTTTttttttTTTKK....',
        '...KTTttttttttttttTTK...',
        '....KKKKKKKKKKKKKKKK....',
        '......KggggggggggK......',
        '.....KggllggggllggK.....',
        '.....KgKKKggggKKKgK.....',
        '.....KgKWKggggKWKgK.....',
        '.....KgKKKggggKKKgK.....',
        '.....KgggRRggRRgggK.....',
        '......KggggKKggggK......',
        '....KKdggggggggggdKK....',
        '...KdddddGGGGGGdddddK...',
        '..KYyKdddGGGGGGdddKddK..',
        '..KYyKdddGGGGGGdddKddK..',
        '..KByKdddGGGGGGdddKddK..',
        '...KB.KddddddddddK.KK...',
        '......KdddKKKKdddK......',
        '......KGGK....KGGK......',
        '......KBBK....KBBK......',
        '......KKKK....KKKK......',
        '........................',
        '........................'
      ],

      /* 4. 對仗雙子魔偶 (24x24) — 左青右金對稱守門石偶 */
      twin_golem: [
        '........................',
        '..KKKKKK........KKKKKK..',
        '.KaaSSaaK......KyyssyyK.',
        '.KaSSSSaK......KysWWsyK.',
        '.KSSKKSSK.KKKK.KssKKssK.',
        '.KSKWWKSKKYYYYKKsKWWKssK',
        '.KSSKKSSK.KKKK.KssKKssK.',
        '.KaaaaaaK......KyyyyyyK.',
        'KaaaaaaaaK....KyyyyyyyyK',
        'KaSSaaSSaK....KysyssysyK',
        'KaSSaaSSaKKKKKKysyssysyK',
        'KaSSSSSSaKWWWWKysyssysyK',
        'KaaaaaaaaKKKKKKyyyyyyyyK',
        '.KaaSSaaK......KyyssyyK.',
        '.KaaSSaaK......KyyssyyK.',
        '.KSSSSSSK......KssssssK.',
        '.KSSKKSSK......KssKKssK.',
        '.KSSKKSSK......KssKKssK.',
        '.KBBKKBBK......KBBKKBBK.',
        '.KKKKKKKK......KKKKKKKK.',
        '........................',
        '........................',
        '........................',
        '........................'
      ],

      /* 5. 重陽菊花精大魔王 (32x32) — 壓軸 Boss */
      boss_chrysanthemum: [
        '............KKKKKKKK............',
        '.........KKKYYYYYYYYKKK.........',
        '.......KKYYyYYYYYYYYyYYKK.......',
        '.....KKYYyYYYYOYYOYYYYyYYKK.....',
        '....KYYyYYYOOYYYYYYOOYYYyYYK....',
        '...KYyYYYOYYYYYYYYYYYYOYYYyYK...',
        '..KYYyYYOYYKKKYYYYKKKYYOYYyYYK..',
        '..KYyYYYOYYKRRKYYKRRKYYOYYYyYK..',
        '.KYYyYYOYYYKKKKYYKKKKYYYOYYyYYK.',
        '.KYyYYYOYYYYYYYYYYYYYYYYOYYYyYK.',
        '.KYYyYYOYYYYYYKKKKYYYYYYOYYyYYK.',
        '.KYyYYYOYYYYYKRRRRKYYYYYOYYYyYK.',
        '..KYYyYYOYYYYKKKKKKYYYYOYYyYYK..',
        '..KKYYyYYOOYYYYYYYYYYOOYYyYYKK..',
        '....KKKYYyYYOOOOOOOOYYyYYKKK....',
        '......KKKKddddddddddddKKKK......',
        '....KKddddlllgggggglllddddKK....',
        '...KddllllRRRRRRRRRRRRllllddK...',
        '..KddlllRRRRYYYYYYYYRRRRlllddK..',
        '..KdlllRRRYYRRRRRRRRYYRRRllldK..',
        '..KKKKRRRRYYRRKKKKRRYYRRRRKKKK..',
        '....KRRRRRYYRKKKKKKRYYRRRRRK....',
        '...KrrrrRRYYRRRRRRRRYYRRrrrrK...',
        '..KrrrrrRRRRYYYYYYYYRRRRrrrrrK..',
        '..KYYrrrRRRRRRRRRRRRRRRRrrrYYK..',
        '..KYYKrrRRRRrrrrrrrrRRRRrrKYYK..',
        '...KK.KrrrrrKKKKKKKKrrrrrK.KK...',
        '......KrrrrK........KrrrrK......',
        '......KrrKK..........KKrrK......',
        '.....KYYK..............KYYK.....',
        '.....KKKK..............KKKK.....',
        '................................'
      ],

      /* 6. 七律水波史萊姆 (24x24) — 第二大關初階怪 */
      jiang_slime: [
        '..........KKKK..........',
        '.........KeeenK.........',
        '........KhhhhhhK........',
        '.......KhhzzzzhhK.......',
        '........KKKKKKKK........',
        '........KccccccK........',
        '.......KccuuccccK.......',
        '......KccuuucccccK......',
        '.....KccccccccccccK.....',
        '....KccccccccccccccK....',
        '...KcccccKKccKKcccccK...',
        '..KccccccKWccWKccccccK..',
        '..KccccccKKccKKccccccK..',
        '..KcccceecccccceeccccK..',
        '..KcccccccKKKKcccccccK..',
        '..KccccccccccccccccccK..',
        '..KccCCccccccccccCCccK..',
        '...KccCCCCccccCCCCccK...',
        '...KCCCccccccccccCCCK...',
        '....KCCCCCCCCCCCCCCK....',
        '...KuuuuuuuuuuuuuuuuK...',
        '....KKKKKKKKKKKKKKKK....',
        '........................',
        '........................'
      ],

      /* 7. 雙燕鷗影魔偶 (24x24) — 左燕右鷗對仗怪 */
      yan_ou_golem: [
        '........................',
        '..KKKKKK........KKKKKK..',
        '.KIIIIIIK......KWWWWWWK.',
        '.KIIWWIIK......KWWwwWWK.',
        '.KIWKKWIK.KKKK.KWWKKWWK.',
        '.KIKRRKIKKhhhhKKWKyKWwK.',
        '.KIIIIIIK.KKKK.KWWWWWWK.',
        'KIIWWWWIIK....KWWccccWWK',
        'KIWWKKWWIK....KWccWWccWK',
        '.KIIWWIIKKKKKKKWWccccWWK',
        '..KIIIIIIKuuuuKWWWWWWWWK',
        '..KIIjjIIKhhhhKWWwwwwWWK',
        '.KIIIIIIIIKKKKKWWWWWWWWK',
        '.KIIWWWWIK....KWWccccWWK',
        '..KIIIIIIK....KWWWWWWWWK',
        '..KIIKKIIK....KWWKKKKWWK',
        '..KIIKKIIK....KwwKKwwKK.',
        '..KjjKKjjK....KssKKssK..',
        '..KKKKKKKK....KKKKKKKK..',
        '........................',
        '........................',
        '........................',
        '........................',
        '........................'
      ],

      /* 8. 知足心魔 Boss (32x32) — 第二大關壓軸魔王 */
      boss_jiangcun: [
        '...........KKKKKKKKKK...........',
        '........KKKVVVVVVVVVVKKK........',
        '......KKVVvvMMMMMMMMvvVVKK......',
        '....KKVVvvMMbbbbbbbbMMvvVVKK....',
        '...KVVvvMMbbhhhhhhhhbbMMvvVVK...',
        '..KVVvvMbbhhzzzzzzzzhhbbMvvVVK..',
        '..KVVvMMbhhKKKKKKKKKKhhbMMvVVK..',
        '.KVVvMMbhKKVVVVVVVVVVKKhbMMvVVK.',
        '.KVVvMMbhKVVvvMMMMvvVVKhhbMMvVK.',
        '.KVVvMMbhKVvKKKMMKKKvVKhhbMMvVK.',
        '.KVVvMMbhKVvKRRMMRRKvVKhhbMMvVK.',
        '.KVVvMMbhKVvKKKMMKKKvVKhhbMMvVK.',
        '..KVVvMMbhKVVvvvvvvVVKhhbMMvVK..',
        '..KVVvMMbhKVVvKKKKvVVKhhbMMvVK..',
        '...KVVvMMbhKKKRRRRKKKhhbMMvVK...',
        '....KKVVvMMbhhhhhhhhbMMvVVKK....',
        '.....KKKKVMMbbbbbbbbMMVKKKK.....',
        '...KKIIIIIMMMMMMMMMMMMIIIIIKK...',
        '..KIIiiiCCMMMMMMMMMMMMCCiiiIIK..',
        '.KIIiiCCccMMMMMMMMMMMMccCCiiIIK.',
        '.KIIiiCCccMMKKKKKKKKMMccCCiiIIK.',
        '..KKIiCCccMKRRRRRRRRKMccCCiIKK..',
        '....KICCccMKRRYYYYRRKMccCCIK....',
        '...KjjCCccMKRRRRRRRRKMccCCjjK...',
        '..KjjjCCccMMKKKKKKKKMMccCCjjjK..',
        '..KjjjjCCcMMMMMMMMMMMMcCCjjjjK..',
        '...KKKKCCcMMMMMMMMMMMMcCCKKKK...',
        '......KjjK............KjjK......',
        '.....KjjK..............KjjK.....',
        '....KIIKK..............KKIIK....',
        '....KKKK................KKKK....',
        '................................'
      ]
    }
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = PIXEL_ART;
  }
  root.PIXEL_ART = PIXEL_ART;
})(typeof globalThis !== 'undefined' ? globalThis : window);
