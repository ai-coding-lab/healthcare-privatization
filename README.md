# healthcare-privatization

国民皆保険が崩壊し「完全民営化」されたら、医療費と受診控えはどう変わるのか。47都道府県の全国マップと残酷な数値カウンターで可視化する YouTube ショート向け Web アプリ。

If Japan's universal health insurance collapsed into full privatization, how much would medical bills and "care avoidance" change? This vertical web app visualizes it across all 47 prefectures with a national map and brutal cost counters.

## 実行 / Run

```bash
docker compose up -d --build
# http://localhost:8888
```

## データ出典 / Data sources

- 1人当たり県民所得：内閣府「県民経済計算」(2020年度)
- 都道府県境界：`dataofjapan/land` (`japan.geojson`、mapshaper で簡略化)
- 医療費：米国の無保険時 平均的請求額（KFF / Healthcare Bluebook / USRDS 等）を **$1=¥150 換算した推定値**
- 受診控え率：上記所得を基にした **推定モデル**（条件付き）。断定値ではない。

## 構成 / Structure

```text
healthcare-privatization/
├── Dockerfile, docker-compose.yml, nginx.conf
├── doc/                      # 設計ドキュメント
└── src/
    ├── index.html            # 本体（Leaflet + HUD + タイムライン）
    └── data/
        ├── data.js           # 県民所得・4ケース・受診控えモデル
        └── japan.geojson     # 47都道府県境界（簡略化済み）
```

詳細な設計判断は [CONVERSATION.md](./CONVERSATION.md)、技術仕様は [doc/](./doc/) を参照。
