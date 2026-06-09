# 設計ドキュメント — healthcare-privatization

## 1. ディレクトリ構成

```text
healthcare-privatization/
├── CLAUDE 運用ファイル
│   ├── Dockerfile
│   ├── docker-compose.yml      # ポート 8888:80
│   ├── nginx.conf
│   └── .gitignore
├── README.md
├── CONVERSATION.md             # 意思決定ログ
├── doc/
│   └── architecture.md         # 本ファイル
└── src/
    ├── index.html              # 本体（Leaflet + HUD + タイムライン）
    └── data/
        ├── data.js             # 県民所得 / 4ケース / 受診控えモデル
        └── japan.geojson       # 47都道府県境界（mapshaper 簡略化）
```

## 2. 使用ライブラリ

| ライブラリ | バージョン | 用途 | 取得元 |
|------------|-----------|------|--------|
| Leaflet | 1.9.4 | 地図描画・GeoJSON レイヤ・色補間 | unpkg CDN |
| nginx | alpine | 静的配信 | Docker Hub |
| mapshaper | (ビルド時) | GeoJSON 簡略化（開発時のみ） | npm global |

> アプリ実行時の外部依存は Leaflet (CDN) のみ。地理・統計データはローカルにバンドル。

## 3. コンテナレベルのデータフロー

```mermaid
flowchart LR
    Browser[視聴者ブラウザ\n390x692] -->|HTTP GET| Nginx[nginx:alpine\n:8888 -> :80]
    Nginx -->|index.html| Browser
    Nginx -->|data/data.js| Browser
    Nginx -->|data/japan.geojson| Browser
    Browser -->|CDN| Leaflet[unpkg\nLeaflet 1.9.4]
```

## 4. モジュールレベルのデータフロー

```mermaid
flowchart TD
    subgraph data.js
        PREF[PREF\n県別所得（実データ）]
        CASES[CASES\n4ケース 3割/米国換算]
        FORGO[forgoRate / FORGO_AVG\n受診控え推定モデル]
    end

    subgraph index.html
        GEO[japan.geojson\nfetch -> L.geoJSON]
        STYLE[styleFor / colorFor\n受診控え -> 色]
        TL[requestAnimationFrame\nタイムライン制御]
        PRIVT[privT 進行\n青->赤 補間]
        HUD[HUD 更新\nカウンター/ゲージ/キャプション]
    end

    PREF --> FORGO
    FORGO --> PRIVT
    PREF --> STYLE
    GEO --> STYLE
    PRIVT --> STYLE
    STYLE -->|setStyle 毎フレーム| MAP[Leaflet レイヤ]
    TL --> PRIVT
    TL --> HUD
    CASES --> HUD
    FORGO --> HUD
```

## 5. タイムライン（演出フェーズ）

```mermaid
gantt
    dateFormat  X
    axisFormat  %Ss
    section 演出
    フック(完成形マップ+巨大テロップ+ドン)   :0, 3
    イントロビュー(何を試算するか)            :3, 4
    4ケース カウンター激増                     :7, 15
    マップ 青->赤 / 受診控えゲージ上昇          :22, 9
    健康格差サマリ(東京 vs 沖縄)               :31, 4
    エンゲージ(二択+いいね)                    :35, 6
```

## 6. 数値の前提（重要）

- 民営化後の金額は **米国平均の請求額を $1=¥150 換算した推定値**。断定ではない。
- 現行3割負担は窓口負担割合に基づく概算で、**高額療養費制度の上限は未適用**（最大ケースの提示）。

### 受診控え率モデル（実証データ基盤）

恣意的な係数を避け、以下の一次資料に校正した推定モデルを採用（`src/data/data.js`）。

- **① 価格弾力性**：RAND Health Insurance Experiment (Manning et al. 1987, AER) の医療需要価格弾力性 **ε ≈ −0.2**。自己負担 3割→全額 は実効価格 **約3.3倍** → 利用率 `3.3^(−0.2) ≈ 0.79`（全国で受診 **約21%減**）。
- **② 所得勾配**：米国 CDC NHIS / KFF「費用を理由に必要な医療を受けなかった成人の割合」の **低所得/高所得 ≈ 2.3〜2.5倍**。
- **採用式**：`受診控え率_i = A × (平均県民所得 / 県民所得_i)`（所得逆比）。所得 最大(東京)/最小(沖縄) 比 = **2.26倍** が②の米国実測勾配と1割未満で一致。係数 A は全国平均が **30%**（①21% と ②低所得層40-50% の中間、KFF広義設問にも整合）になるよう校正。
- **結果**：全国平均 30.0% ／ 東京 16.1% → 沖縄 36.4%（最悪上位：沖縄・宮崎・鳥取・鹿児島・長崎）。
- **色表現**：数値ラベルは実値（16〜36%）のまま、地図の塗りは実データ範囲を 0..1 に伸張してフル階調（青→赤）を使用（コントラスト最大化の常套手法）。
- 所得は実データ、受診控え率は上記研究に基づく **推定（条件付き）** として画面・出典に明示。
