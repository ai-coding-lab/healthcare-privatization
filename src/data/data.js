// =====================================================================
//  healthcare-privatization — データ定義
// ---------------------------------------------------------------------
//  出典 / 前提（すべて doc/README に明記）:
//  1) 都道府県別「1人当たり県民所得」: 内閣府「県民経済計算」(2020年度)
//     概数(千円)。民営化後の「受診控え」推定の実データ基盤として使用。
//  2) 民営化後の医療費: 米国の無保険時 平均的請求額(推定)を $1=¥150 で換算。
//     出典系統: KFF / Healthcare Bluebook / USRDS 等の公開平均レンジの中央値。
//     ※ 断定ではなく「推定（米国平均ベース・条件付き）」として表示する。
//  3) 現行3割負担: 公的医療保険の窓口負担割合(原則3割)に基づく概算。
//     高額療養費制度による上限は単純化のため未適用（最大ケースを提示）。
// =====================================================================

// $1 = ¥150 換算前提
const USD_JPY = 150;

// --- 都道府県別 1人当たり県民所得（千円, 2020年度・概数）-----------------
// key = 都道府県コード(JIS, geojson の properties.id と一致)
const PREF = {
  1:  { name: '北海道', income: 2710 },
  2:  { name: '青森',   income: 2560 },
  3:  { name: '岩手',   income: 2680 },
  4:  { name: '宮城',   income: 2920 },
  5:  { name: '秋田',   income: 2610 },
  6:  { name: '山形',   income: 2720 },
  7:  { name: '福島',   income: 2920 },
  8:  { name: '茨城',   income: 3180 },
  9:  { name: '栃木',   income: 3330 },
  10: { name: '群馬',   income: 3090 },
  11: { name: '埼玉',   income: 2960 },
  12: { name: '千葉',   income: 3060 },
  13: { name: '東京',   income: 5410 },
  14: { name: '神奈川', income: 3200 },
  15: { name: '新潟',   income: 2860 },
  16: { name: '富山',   income: 3310 },
  17: { name: '石川',   income: 2990 },
  18: { name: '福井',   income: 3140 },
  19: { name: '山梨',   income: 3030 },
  20: { name: '長野',   income: 2950 },
  21: { name: '岐阜',   income: 2960 },
  22: { name: '静岡',   income: 3380 },
  23: { name: '愛知',   income: 3630 },
  24: { name: '三重',   income: 3160 },
  25: { name: '滋賀',   income: 3290 },
  26: { name: '京都',   income: 2990 },
  27: { name: '大阪',   income: 3050 },
  28: { name: '兵庫',   income: 2930 },
  29: { name: '奈良',   income: 2650 },
  30: { name: '和歌山', income: 2960 },
  31: { name: '鳥取',   income: 2470 },
  32: { name: '島根',   income: 2800 },
  33: { name: '岡山',   income: 2860 },
  34: { name: '広島',   income: 3090 },
  35: { name: '山口',   income: 3160 },
  36: { name: '徳島',   income: 3030 },
  37: { name: '香川',   income: 2950 },
  38: { name: '愛媛',   income: 2670 },
  39: { name: '高知',   income: 2560 },
  40: { name: '福岡',   income: 2790 },
  41: { name: '佐賀',   income: 2640 },
  42: { name: '長崎',   income: 2500 },
  43: { name: '熊本',   income: 2540 },
  44: { name: '大分',   income: 2650 },
  45: { name: '宮崎',   income: 2420 },
  46: { name: '鹿児島', income: 2490 },
  47: { name: '沖縄',   income: 2390 },
};

// --- 代表4ケース（高インパクト）-----------------------------------------
//  jp3   : 現行3割負担の窓口概算（円）
//  usUsd : 米国の無保険時 平均請求額（推定・USD）
//  us    : 上記を $1=¥150 で換算した「民営化後（推定全額）」（円）
//  unit  : 表示単位（1回 / 年間 等）
const CASES = [
  {
    key: 'appendix',
    label: '盲腸の手術',
    sub: '虫垂炎・入院込み',
    icon: '🏥',
    unit: '1回',
    jp3: 210000,                       // 総額~70万円の3割
    usUsd: 33000,                      // 米国平均請求 ~$33,000
    get us() { return this.usUsd * USD_JPY; }, // 495万円
  },
  {
    key: 'birth',
    label: '出産（正常分娩）',
    sub: '入院・分娩費',
    icon: '👶',
    unit: '1回',
    jp3: 80000,                        // 出産育児一時金控除後の自己負担イメージ
    usUsd: 15000,                      // 米国平均 ~$15,000
    get us() { return this.usUsd * USD_JPY; }, // 225万円
  },
  {
    key: 'cancer',
    label: 'がん治療',
    sub: '化学療法・年間',
    icon: '🎗️',
    unit: '年間',
    jp3: 600000,                       // 年間自己負担イメージ(3割・上限未適用)
    usUsd: 150000,                     // 米国年間 ~$150,000
    get us() { return this.usUsd * USD_JPY; }, // 2,250万円
  },
  {
    key: 'dialysis',
    label: '人工透析',
    sub: '維持透析・年間',
    icon: '🩸',
    unit: '年間',
    jp3: 480000,                       // 年間自己負担イメージ(3割相当)
    usUsd: 90000,                      // 米国年間 ~$90,000 (USRDS)
    get us() { return this.usUsd * USD_JPY; }, // 1,350万円
  },
];

// --- 受診控え 推定モデル（実証データ基盤）-------------------------------
//  完全民営化で全額自己負担になると、所得が低い地域ほど「お金が無くて
//  受診を諦める」割合が高まる。係数は恣意値ではなく実証研究に校正する。
//
//  ① 価格弾力性（RAND Health Insurance Experiment, Manning et al. 1987, AER）
//     医療需要の価格弾力性 ε ≈ -0.2。自己負担 3割→全額 は実効価格 約3.3倍 →
//     利用率 = 3.3^(-0.2) ≈ 0.79（全国で受診が 約21% 減る）。
//  ② 所得勾配（米国 CDC NHIS / KFF「費用を理由に必要な医療を受けなかった
//     成人の割合」）: 低所得層/高所得層 ≈ 2.3〜2.5倍。
//
//  → 県民所得(実データ)の逆比 forgo_i = A × (平均所得 / 所得_i) を採用。
//     所得 最大(東京)/最小(沖縄) 比 = 2.26 倍 で、②の米国実測勾配
//     (約2.3〜2.5倍) と 1割未満の誤差で一致する。
//     係数 A は全国平均が TARGET_AVG=0.30 になるよう校正
//     （①RANDの21% と ②米国低所得層の40-50% の中間。KFFの広義設問にも整合）。
//
//  ※ 所得=実データ。受診控え率は上記研究に基づく「推定（条件付き）」。
const FORGO_TARGET_AVG = 0.30;          // 全国平均 受診控え率（校正目標）
const FORGO_PRICE_RATIO = 1.00 / 0.30;  // 実効価格倍率（3割→全額 ≈ 3.3倍）
const FORGO_ELASTICITY = -0.2;          // RAND HIE の価格弾力性

const _incomes = Object.values(PREF).map(p => p.income);
const _meanInc = _incomes.reduce((a, b) => a + b, 0) / _incomes.length;
// A: 平均が TARGET になるよう解く  mean(A * meanInc/income) = TARGET
const _meanRatio = _incomes.reduce((a, inc) => a + _meanInc / inc, 0) / _incomes.length;
const FORGO_A = FORGO_TARGET_AVG / _meanRatio;

function forgoRate(income) {
  return FORGO_A * (_meanInc / income);   // 所得逆比（高所得=低い, 低所得=高い）
}

const _rates = _incomes.map(forgoRate);
const FORGO_AVG = _rates.reduce((a, r) => a + r, 0) / _rates.length; // ≈ 0.30
const FORGO_MIN = Math.min(..._rates);   // 東京 ≈ 0.16
const FORGO_MAX = Math.max(..._rates);   // 沖縄 ≈ 0.36

// 参考: ①弾力性のみで算出した全国ベースライン（出典表示用）
const FORGO_ELASTIC_BASE = 1 - Math.pow(FORGO_PRICE_RATIO, FORGO_ELASTICITY); // ≈ 0.21
