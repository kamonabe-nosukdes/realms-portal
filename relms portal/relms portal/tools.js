// ==================== 便利ツール ＆ 時計ドロワー（タイマー・ストップウォッチ・テンキー） ====================
const toolTemplates = {
  // 1. 計算系（3種）
  calc: `
    <h3>1. ネザーゲート座標計算機</h3>
    <div class="form-row">
      <select id="calcMode" onchange="calcNether()">
        <option value="toNether">現世 → ネザー (÷8)</option>
        <option value="toOverworld">ネザー → 現世 (×8)</option>
      </select>
      <input type="number" id="coordX" placeholder="X座標" oninput="calcNether()" />
      <input type="number" id="coordZ" placeholder="Z座標" oninput="calcNether()" />
    </div>
    <div class="result-box">
      <span id="netherResult">X: - / Z: -</span>
      <button class="btn-sub" onclick="copyText(document.getElementById('netherResult').innerText)">コピー</button>
    </div>
    <p class="note-small">※統合版は現世側128ブロック・ネザー側16ブロック以内に別ゲートがあると混線しやすいため、安全距離の目安にしてください。</p>

    <h3>2. ブロック・スタック＆シュルカー計算機</h3>
    <div class="form-row">
      <input type="number" id="blockCount" placeholder="必要ブロック数（例: 2500）" oninput="calcStacks()" />
      <select id="stackSize" onchange="calcStacks()">
        <option value="64">64個スタック</option>
        <option value="16">16個スタック</option>
      </select>
    </div>
    <div class="result-box">
      <span id="stackResult">0 スタック + 0 個（シュルカー約 0 箱 / LC約 0 箱）</span>
    </div>

    <h3>3. Realms専用・湧き範囲計算機（シミュレーション距離4チャンク）</h3>
    <div class="form-row">
      <input type="number" id="standY" placeholder="待機場所のY座標（例: 120）" oninput="calcSpawn()" />
    </div>
    <div class="result-box">
      <span id="spawnResult">待機Y座標を入力すると、湧き範囲（24〜44ブロック）を計算します</span>
    </div>
    <p class="note-small">※統合版Realmsはシミュレーション距離4固定のため、プレイヤーから半径24ブロック未満は湧かず、44ブロックを超えると即デスポーンします。</p>
  `,

  // 2. 装備エンチャント構成（運営指定）
  enchant: `
    <h3>装備のおすすめエンチャント構成</h3>
    <div class="table-wrap">
      <table>
        <thead>
          <tr><th>部位</th><th>おすすめエンチャント構成</th></tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>ヘルメット</strong></td>
            <td>爆発耐性Ⅳ・水中呼吸Ⅲ・水中採掘・耐久力Ⅲ・修繕</td>
          </tr>
          <tr>
            <td><strong>チェストプレート</strong></td>
            <td>ダメージ軽減Ⅳ・耐久力Ⅲ・棘の鎧Ⅲ・修繕</td>
          </tr>
          <tr>
            <td><strong>レギンス</strong></td>
            <td>火炎耐性Ⅳ・耐久力Ⅲ・修繕（今後：スニーク速度上昇Ⅲ）</td>
          </tr>
          <tr>
            <td><strong>ブーツ</strong></td>
            <td>落下耐性Ⅳ・ダメージ軽減Ⅳ・水中歩行Ⅲ・耐久力Ⅲ・修繕（今後：ソウルスピードⅢ）</td>
          </tr>
        </tbody>
      </table>
    </div>
  `,

  // 3. ポーション一覧
  potion: `
    <h3>ポーション醸造レシピ一覧（ベース：水入り瓶＋ネザーウォート＝奇妙なポーション）</h3>
    <div class="form-row">
      <input type="text" placeholder="効果名や材料で検索..." oninput="filterToolTable('potionTable', this.value)" />
    </div>
    <div class="table-wrap">
      <table id="potionTable">
        <thead>
          <tr><th>ポーション名</th><th>基本材料（奇妙なポーションに投入）</th><th>延長（赤石）</th><th>強化（グロウストーン）</th></tr>
        </thead>
        <tbody>
          <tr><td>治癒（即時回復）</td><td>きらめくスイカの薄切り</td><td>なし</td><td>回復量アップ（Ⅱ）</td></tr>
          <tr><td>再生</td><td>ガストの涙</td><td>1:30</td><td>0:22（Ⅱ）</td></tr>
          <tr><td>俊敏（スピード）</td><td>砂糖</td><td>8:00</td><td>1:30（Ⅱ）</td></tr>
          <tr><td>跳躍</td><td>ウサギの足</td><td>8:00</td><td>1:30（Ⅱ）</td></tr>
          <tr><td>力</td><td>ブレイズパウダー</td><td>8:00</td><td>1:30（Ⅱ）</td></tr>
          <tr><td>耐火</td><td>マグマクリーム</td><td>8:00</td><td>なし</td></tr>
          <tr><td>水中呼吸</td><td>フグ</td><td>8:00</td><td>なし</td></tr>
          <tr><td>暗視</td><td>金のニンジン</td><td>8:00</td><td>なし</td></tr>
          <tr><td>透明化</td><td>暗視＋発酵したクモの目</td><td>8:00</td><td>なし</td></tr>
          <tr><td>低速落下</td><td>ファントムの皮膜</td><td>4:00</td><td>なし</td></tr>
          <tr><td>亀のマスター</td><td>カメの甲羅</td><td>0:40</td><td>0:20（耐性Ⅳ・鈍足Ⅵ）</td></tr>
          <tr><td>毒</td><td>クモの目</td><td>1:30</td><td>0:21（Ⅱ）</td></tr>
          <tr><td>弱化</td><td>水入り瓶＋発酵したクモの目（ウォート不要）</td><td>4:00</td><td>なし</td></tr>
          <tr><td>鈍化</td><td>俊敏 or 跳躍＋発酵したクモの目</td><td>4:00</td><td>0:20（Ⅳ）</td></tr>
          <tr><td>負傷（ダメージ）</td><td>治癒 or 毒＋発酵したクモの目</td><td>なし</td><td>ダメージ量アップ（Ⅱ）</td></tr>
          <tr><td>腐敗（統合版限定）</td><td>ウィザーローズ</td><td>なし</td><td>衰弱Ⅱ効果</td></tr>
          <tr><td>虫食い / 滲出 / 織糸 / 蓄風</td><td>石 / スライムブロック / クモの巣 / ブリーズロッド</td><td>なし</td><td>なし</td></tr>
        </tbody>
      </table>
    </div>
  `,

  // 4. 村人の職業と取引
  villager: `
    <h3>村人の職業ブロック＆主な取引内容</h3>
    <div class="form-row">
      <input type="text" placeholder="職業名や欲しいアイテムで検索..." oninput="filterToolTable('villagerTable', this.value)" />
    </div>
    <div class="table-wrap">
      <table id="villagerTable">
        <thead>
          <tr><th>職業</th><th>職業ブロック</th><th>主な買取（エメラルド獲得）</th><th>主な販売（目玉アイテム）</th></tr>
        </thead>
        <tbody>
          <tr><td>司書</td><td>書見台</td><td>紙、本</td><td>各種エンチャント本、名札、ランタン、時計、コンパス</td></tr>
          <tr><td>農民</td><td>コンポスター</td><td>小麦、ニンジン、ジャガイモ、ビートルート、カボチャ、スイカ</td><td>パン、パンプキンパイ、金のニンジン、きらめくスイカ</td></tr>
          <tr><td>矢師</td><td>矢細工台</td><td>棒（32本→1エメ）、糸、火打石</td><td>矢、弓、クロスボウ、効果付きの矢</td></tr>
          <tr><td>防具鍛冶</td><td>溶鉱炉</td><td>石炭、鉄インゴット、溶岩入りバケツ</td><td>ダイヤ防具一式（エンチャ付き）、鎖防具</td></tr>
          <tr><td>武器鍛冶</td><td>砥石</td><td>石炭、鉄インゴット、火打石</td><td>ダイヤの剣、ダイヤの斧（エンチャ付き）</td></tr>
          <tr><td>道具鍛冶</td><td>鍛冶台</td><td>石炭、鉄インゴット、火打石</td><td>ダイヤのツルハシ・シャベル・クワ・斧</td></tr>
          <tr><td>聖職者</td><td>醸造台</td><td>腐った肉、金インゴット、ウサギの足</td><td>レッドストーン、ラピスラズリ、グロウストーン、エンダーパール、経験値の瓶</td></tr>
          <tr><td>製図家</td><td>製図台</td><td>紙、板ガラス</td><td>海洋探検家の地図、森林探検家の地図、トライアルチャンバーの地図、旗の模様</td></tr>
          <tr><td>石工</td><td>石切台</td><td>粘土玉、石、花崗岩、閃緑岩、安山岩</td><td>クォーツブロック、レンガ、彩釉テラコッタ各種</td></tr>
          <tr><td>羊飼い</td><td>機織り機</td><td>羊毛（白・茶・黒・灰）</td><td>全16色の羊毛・カーペット・ベッド・染料・絵画</td></tr>
          <tr><td>釣り人</td><td>樽</td><td>糸、石炭、生鱈、生鮭</td><td>焚き火、エンチャントされた釣竿、熱帯魚入りバケツ</td></tr>
          <tr><td>肉屋</td><td>燻製器</td><td>生豚肉、生鶏肉、生羊肉、スイートベリー</td><td>焼き豚、焼き鳥、ウサギシチュー</td></tr>
          <tr><td>革細工師</td><td>大釜</td><td>革、火打石、ウサギの皮</td><td>革防具各種、サドル（鞍）</td></tr>
        </tbody>
      </table>
    </div>
  `,

  // 5. 鍛冶型・複製素材
  smithing: `
    <h3>鍛冶型（ネザライト強化・防具装飾）入手場所＆複製アイテム</h3>
    <p class="note-small">複製レシピ：<strong>ダイヤモンド7個 ＋ 鍛冶型1個 ＋ 下記の複製素材1個</strong></p>
    <div class="form-row" style="margin-top:8px;">
      <input type="text" placeholder="鍛冶型名や場所・素材で検索..." oninput="filterToolTable('smithingTable', this.value)" />
    </div>
    <div class="table-wrap">
      <table id="smithingTable">
        <thead>
          <tr><th>鍛冶型名</th><th>主な入手場所</th><th>複製に使う素材ブロック</th></tr>
        </thead>
        <tbody>
          <tr><td>ネザライト強化</td><td>砦の遺跡（ピグリン要塞・宝物部屋）</td><td>ネザーラック</td></tr>
          <tr><td>監視者（Ward）</td><td>古代都市</td><td>深層岩の丸石</td></tr>
          <tr><td>静寂（Silence）</td><td>古代都市（超レア）</td><td>深層岩の丸石</td></tr>
          <tr><td>尖塔（Spire）</td><td>エンドシティ</td><td>プルプァブロック</td></tr>
          <tr><td>ブタ鼻（Snout）</td><td>砦の遺跡</td><td>ブラックストーン</td></tr>
          <tr><td>あばら模様（Rib）</td><td>ネザー要塞</td><td>ネザーラック</td></tr>
          <tr><td>目（Eye）</td><td>要塞（エンドポータルのある遺跡）</td><td>エンドストーン</td></tr>
          <tr><td>略奪者（Sentry）</td><td>ピリジャーの前哨基地</td><td>丸石</td></tr>
          <tr><td>砂丘（Dune）</td><td>砂漠のピラミッド</td><td>砂岩</td></tr>
          <tr><td>密林（Wild）</td><td>ジャングルの寺院</td><td>苔むした丸石</td></tr>
          <tr><td>海洋（Coast）</td><td>難破船</td><td>丸石</td></tr>
          <tr><td>潮流（Tide）</td><td>海底神殿（エルダーガーディアン）</td><td>プリズマリン</td></tr>
          <tr><td>ヴェックス（Vex）</td><td>森の洋館</td><td>丸石</td></tr>
          <tr><td>先駆者 / 牧者 / 職人 / 主人</td><td>旅路の遺跡（怪しげな砂利）</td><td>テラコッタ</td></tr>
          <tr><td>ボルト（Bolt）</td><td>トライアルチャンバー</td><td>銅ブロック（または酸化銅）</td></tr>
          <tr><td>フロー（Flow）</td><td>トライアルチャンバー（不吉な宝物庫）</td><td>ブリーズロッド</td></tr>
        </tbody>
      </table>
    </div>
  `,

  // 6. 鉱石の最適高度
  ores: `
    <h3>オーバーワールド（安い → 高価の順）</h3>
    <div class="table-wrap">
      <table>
        <thead>
          <tr><th>鉱石</th><th>生成範囲（Y座標）</th><th>一番出やすい最適高度</th><th>メモ</th></tr>
        </thead>
        <tbody>
          <tr><td>石炭</td><td>Y = 0 〜 320</td><td><strong>Y = 95</strong>（高い山はさらに多い）</td><td>Y=0以下には生成されない</td></tr>
          <tr><td>銅</td><td>Y = -16 〜 112</td><td><strong>Y = 48</strong></td><td>鍾乳洞バイオームだと大量に出る</td></tr>
          <tr><td>鉄</td><td>Y = -64 〜 320</td><td><strong>Y = 16</strong> または <strong>Y = 232（高い山）</strong></td><td>石だらけの山頂バイオームなら露出しやすい</td></tr>
          <tr><td>金</td><td>Y = -64 〜 32</td><td><strong>Y = -16</strong></td><td>メサ（荒野）なら Y=32〜256 でも大量生成</td></tr>
          <tr><td>ラピスラズリ</td><td>Y = -64 〜 64</td><td><strong>Y = 0</strong></td><td>空気（洞窟）に触れていると生成率が下がる</td></tr>
          <tr><td>レッドストーン</td><td>Y = -64 〜 15</td><td><strong>Y = -59</strong></td><td>ダイヤ掘りと同じ高さで一緒に集まる</td></tr>
          <tr><td>エメラルド</td><td>Y = -16 〜 320</td><td><strong>Y = 232（高い山）</strong></td><td>山岳系バイオーム限定（交易で集める方が早い）</td></tr>
          <tr><td>ダイヤモンド</td><td>Y = -64 〜 16</td><td><strong>Y = -58 〜 -59</strong></td><td>溶岩湖（Y=-54）の少し下が安全で効率的</td></tr>
        </tbody>
      </table>
    </div>

    <h3>ネザー（安い → 高価の順）</h3>
    <div class="table-wrap">
      <table>
        <thead>
          <tr><th>鉱石</th><th>生成範囲（Y座標）</th><th>一番出やすい最適高度</th><th>メモ</th></tr>
        </thead>
        <tbody>
          <tr><td>ネザークォーツ</td><td>Y = 10 〜 117</td><td><strong>全域で均一（Y = 15〜110）</strong></td><td>経験値稼ぎ・観察者やコンパレーター素材に必須</td></tr>
          <tr><td>ネザー金鉱石</td><td>Y = 10 〜 117</td><td><strong>Y = 15 前後</strong></td><td>幸運のツルハシで金塊が多く取れる</td></tr>
          <tr><td>古代の残骸（ネザライト）</td><td>Y = 8 〜 119</td><td><strong>Y = 15</strong></td><td>ベッド爆破やTNT採掘が定番</td></tr>
        </tbody>
      </table>
    </div>

    <h3>エンド</h3>
    <div class="table-wrap">
      <table>
        <thead>
          <tr><th>鉱石</th><th>生成範囲（Y座標）</th><th>一番出やすい最適高度</th><th>メモ</th></tr>
        </thead>
        <tbody>
          <tr><td>現在なし</td><td>-</td><td>-</td><td>-</td></tr>
        </tbody>
      </table>
    </div>

    <h3>次のアプデ用シフト枠</h3>
    <div class="table-wrap">
      <table>
        <thead>
          <tr><th>鉱石</th><th>生成範囲（Y座標）</th><th>一番出やすい最適高度</th><th>メモ</th></tr>
        </thead>
        <tbody>
          <tr><td>現在なし</td><td>-</td><td>-</td><td>-</td></tr>
        </tbody>
      </table>
    </div>
  `,

  // 7. 光源リスト（15〜1全網羅）
  lights: `
    <h3>光源リスト（明るさレベル 15 〜 1 全網羅・統合版）</h3>
    <div class="table-wrap">
      <table>
        <thead>
          <tr><th>明るさ</th><th>光源ブロック・アイテム（統合版）</th><th>水中設置</th><th>メモ</th></tr>
        </thead>
        <tbody>
          <tr><td><strong>15</strong></td><td>グロウストーン、シーランタン、シュルームライト、カエルライト（3色）、ランタン、ジャック・オ・ランタン、レッドストーンランプ（点灯）、ビーコン、コンジット、溶岩、焚き火、銅の電球（未酸化・点灯）、エンドゲートウェイ</td><td>シーランタン・コンジット・ランタン可</td><td>最大光量。敵の湧き潰し範囲が最も広い（半径7マス先まで明るさ8以上）</td></tr>
          <tr><td><strong>14</strong></td><td>松明、エンドロッド、洞窟のツタ（グロウベリー実り時）</td><td>不可（松明は流れる）</td><td>標準の松明</td></tr>
          <tr><td><strong>13</strong></td><td>かまど / 溶鉱炉 / 燻製器（燃焼中）</td><td>不可</td><td>精錬中のみ発光</td></tr>
          <tr><td><strong>12</strong></td><td>ろうそく（4本点灯）、風化した銅の電球（点灯）</td><td>不可</td><td>装飾用</td></tr>
          <tr><td><strong>11</strong></td><td>ネザーポータル</td><td>不可</td><td>ポータル面から発光</td></tr>
          <tr><td><strong>10</strong></td><td>魂の松明、魂のランタン、魂の焚き火</td><td>魂のランタン可</td><td><strong>氷や雪を溶かさない</strong>・ピグリン除け</td></tr>
          <tr><td><strong>9</strong></td><td>ろうそく（3本点灯）、錆びた銅の電球（点灯）</td><td>不可</td><td>装飾用</td></tr>
          <tr><td><strong>8</strong></td><td>（該当ブロックなし）</td><td>-</td><td>-</td></tr>
          <tr><td><strong>7</strong></td><td>レッドストーントーチ（点灯）、発光する額縁、ヒカリゴケ（1面）、エンダーチェスト、赤石鉱石（触れた時）</td><td>ヒカリゴケ可</td><td>洞窟内の自然湧き潰し（明るさ0防止）に便利</td></tr>
          <tr><td><strong>6</strong></td><td>ろうそく（2本点灯）、シーピクルス（水中2個）</td><td>シーピクルス可</td><td>水中個数で明るさ変化（3＋3×個数）</td></tr>
          <tr><td><strong>5</strong></td><td>（該当ブロックなし）</td><td>-</td><td>-</td></tr>
          <tr><td><strong>4</strong></td><td>酸化した銅の電球（点灯）</td><td>可</td><td>最も暗い銅の電球</td></tr>
          <tr><td><strong>3</strong></td><td>ろうそく（1本点灯）、シーピクルス（水中1個）、マグマブロック</td><td>シーピクルス可</td><td>マグマブロックは隣接光源を記憶する場合あり</td></tr>
          <tr><td><strong>2</strong></td><td>（該当ブロックなし）</td><td>-</td><td>-</td></tr>
          <tr><td><strong>1</strong></td><td>醸造台、ドラゴンの卵、スカルクセンサー（動作中）、ブラウンマッシュルーム、調律されたスカルクセンサー</td><td>一部可</td><td>キノコやドラゴンの卵もごくわずかに発光</td></tr>
        </tbody>
      </table>
    </div>
  `,

  // 8. コンパレーター出力強度＆全検知ブロック一覧
  comparator: `
    <h3>レッドストーンコンパレーター 信号強度（1〜15）一覧表</h3>
    <p class="note-small">計算式（強度2以上）：必要アイテム数 ＝ ceil（スロット数 × 最大スタック数 ÷ 14 × (目標強度 - 1)）</p>
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>出力強度</th>
            <th>ホッパー（5枠）<br>64個 / 16個 / 1個</th>
            <th>ドロッパー・ディスペンサー（9枠）<br>64個 / 16個 / 1個</th>
            <th>チェスト・樽・シュルカー（27枠）<br>64個 / 16個 / 1個</th>
            <th>ラージチェスト（54枠）<br>64個 / 16個 / 1個</th>
          </tr>
        </thead>
        <tbody>
          <tr><td><strong>強度 1</strong></td><td>1 / 1 / 1</td><td>1 / 1 / 1</td><td>1 / 1 / 1</td><td>1 / 1 / 1</td></tr>
          <tr><td><strong>強度 2</strong></td><td>23 / 6 / 1</td><td>42 / 11 / 1</td><td>1st+60 / 31 / 2</td><td>3st+55 / 62 / 4</td></tr>
          <tr><td><strong>強度 3</strong></td><td>46 / 12 / 1</td><td>1st+19 / 21 / 2</td><td>3st+55 / 62 / 4</td><td>7st+46 / 7st+12 / 8</td></tr>
          <tr><td><strong>強度 4</strong></td><td>1st+5 / 18 / 2</td><td>1st+60 / 31 / 2</td><td>5st+50 / 5st+13 / 6</td><td>11st+37 / 11st+10 / 12</td></tr>
          <tr><td><strong>強度 5</strong></td><td>1st+28 / 23 / 2</td><td>2st+38 / 42 / 3</td><td>7st+46 / 7st+12 / 8</td><td>15st+28 / 15st+8 / 16</td></tr>
          <tr><td><strong>強度 6</strong></td><td>1st+51 / 29 / 2</td><td>3st+15 / 52 / 4</td><td>9st+41 / 9st+11 / 10</td><td>19st+19 / 19st+6 / 20</td></tr>
          <tr><td><strong>強度 7</strong></td><td>2st+10 / 35 / 3</td><td>3st+56 / 3st+14 / 4</td><td>11st+37 / 11st+10 / 12</td><td>23st+10 / 23st+4 / 24</td></tr>
          <tr><td><strong>強度 8</strong></td><td>2st+32 / 40 / 3</td><td>4st+32 / 4st+8 / 5</td><td>13st+32 / 13st+8 / 14</td><td>27st+0 / 27st+0 / 27</td></tr>
          <tr><td><strong>強度 9</strong></td><td>2st+55 / 46 / 4</td><td>5st+10 / 5st+3 / 6</td><td>15st+28 / 15st+8 / 16</td><td>30st+55 / 30st+14 / 31</td></tr>
          <tr><td><strong>強度 10</strong></td><td>3st+14 / 52 / 4</td><td>5st+51 / 5st+13 / 6</td><td>17st+23 / 17st+7 / 18</td><td>34st+46 / 34st+12 / 35</td></tr>
          <tr><td><strong>強度 11</strong></td><td>3st+37 / 58 / 4</td><td>6st+28 / 6st+7 / 7</td><td>19st+19 / 19st+6 / 20</td><td>38st+37 / 38st+10 / 39</td></tr>
          <tr><td><strong>強度 12</strong></td><td>3st+60 / 3st+15 / 4</td><td>7st+5 / 7st+2 / 8</td><td>21st+14 / 21st+5 / 22</td><td>42st+28 / 42st+8 / 43</td></tr>
          <tr><td><strong>強度 13</strong></td><td>4st+19 / 4st+5 / 5</td><td>7st+46 / 7st+12 / 8</td><td>23st+10 / 23st+4 / 24</td><td>46st+19 / 46st+6 / 47</td></tr>
          <tr><td><strong>強度 14</strong></td><td>4st+42 / 4st+11 / 5</td><td>8st+23 / 8st+6 / 9</td><td>25st+5 / 25st+3 / 26</td><td>50st+10 / 50st+4 / 51</td></tr>
          <tr><td><strong>強度 15</strong></td><td>5st / 5st / 5（満タン）</td><td>9st / 9st / 9（満タン）</td><td>27st / 27st / 27（満タン）</td><td>54st / 54st / 54（満タン）</td></tr>
        </tbody>
      </table>
    </div>
    <p class="note-small">※「st」＝スタック（例：1st+60 ＝ 1スタック＋60個 ＝ 124個）</p>

    <h3>コンパレーターが検知できる全ブロック一覧</h3>
    <div class="table-wrap">
      <table>
        <thead>
          <tr><th>ブロック名</th><th>スロット数 / 段階</th><th>出力の仕組み</th></tr>
        </thead>
        <tbody>
          <tr><td>チェスト / トラップチェスト / 樽 / シュルカーボックス</td><td>27スロット</td><td>中身の埋まり具合に応じて 0〜15</td></tr>
          <tr><td>ラージチェスト / ラージトラップチェスト</td><td>54スロット</td><td>中身の埋まり具合に応じて 0〜15</td></tr>
          <tr><td>ホッパー / チェスト付きトロッコ / ホッパー付きトロッコ</td><td>5スロット</td><td>中身の埋まり具合に応じて 0〜15（トロッコはディテクターレール上）</td></tr>
          <tr><td>ドロッパー / ディスペンサー / 自動作業台（クラフター）</td><td>9スロット</td><td>クラフターは埋まっているスロット数（0〜9）をそのまま出力</td></tr>
          <tr><td>かまど / 溶鉱炉 / 燻製器</td><td>3スロット</td><td>材料・燃料・完成品の3枠の合計埋まり具合で 0〜15</td></tr>
          <tr><td>醸造台</td><td>5スロット</td><td>瓶3枠＋材料1枠＋ブレイズパウダー1枠の合計で 0〜15</td></tr>
          <tr><td>チゼルされた本棚</td><td>6スロット</td><td><strong>最後に本を出し入れしたスロット番号（1〜6）</strong>を出力</td></tr>
          <tr><td>飾り壺（Decorated Pot）</td><td>1スロット（最大64個）</td><td>中のアイテム数に応じて 0〜15（1個で強度1、64個で強度15）</td></tr>
          <tr><td>書見台（本と羽根ペン / 署名済みの本）</td><td>開いているページ</td><td>現在開いているページ割合に応じて 1〜15</td></tr>
          <tr><td>コンポスター</td><td>堆肥レベル 0〜8</td><td>空＝0、満タン（骨粉回収直前）＝8</td></tr>
          <tr><td>大釜（水・溶岩・粉雪・ポーション）</td><td>水量レベル</td><td>水・粉雪・ポーションは量に応じて 1〜3、溶岩は 3</td></tr>
          <tr><td>ミツバチの巣 / 養蜂箱</td><td>ハチミツレベル 0〜5</td><td>ハチミツの溜まり具合に応じて 0〜5（5でハサミ・瓶回収可能）</td></tr>
          <tr><td>額縁（通常の額縁・輝く額縁）</td><td>回転角度 8段階</td><td>アイテムなし＝0、あり＝1、回転させるごとに 2〜8</td></tr>
          <tr><td>ジュークボックス</td><td>レコードの種類</td><td>再生中のレコードIDに応じて 1〜15 を出力</td></tr>
          <tr><td>ケーキ</td><td>残り切れ数（7切れ）</td><td>丸ごと＝14、1切れ食べるごとに2ずつ減る（残り1切れ＝2）</td></tr>
          <tr><td>リスポーンアンカー</td><td>チャージ段階 0〜4</td><td>0＝0、1＝3、2＝7、3＝11、4（最大）＝15</td></tr>
          <tr><td>スカルクセンサー / 調律されたスカルクセンサー</td><td>振動の種類</td><td>検知した振動の周波数（1〜15）を出力</td></tr>
          <tr><td>銅の電球</td><td>点灯状態</td><td>消灯＝0、点灯＝15（酸化度に関わらず一定）</td></tr>
          <tr><td>エンドポータルフレーム</td><td>エンダーアイの有無</td><td>アイなし＝0、アイがはまっている＝15</td></tr>
        </tbody>
      </table>
    </div>
  `
};

// ツールタブ切り替え
function switchTool(key, btn) {
  document.querySelectorAll("#toolTabs button").forEach(b => b.classList.remove("active"));
  if (btn) btn.classList.add("active");
  const box = document.getElementById("toolContent");
  if (box) box.innerHTML = toolTemplates[key] || "";
}

// 計算機1：ネザーゲート座標
function calcNether() {
  const mode = document.getElementById("calcMode").value;
  const x = parseFloat(document.getElementById("coordX").value);
  const z = parseFloat(document.getElementById("coordZ").value);
  const out = document.getElementById("netherResult");
  if (isNaN(x) || isNaN(z)) { out.innerText = "X: - / Z: -"; return; }
  const f = mode === "toNether" ? 1 / 8 : 8;
  out.innerText = `X: ${Math.round(x * f)}, Z: ${Math.round(z * f)}`;
}

// 計算機2：スタック・シュルカー
function calcStacks() {
  const count = parseInt(document.getElementById("blockCount").value, 10);
  const size = parseInt(document.getElementById("stackSize").value, 10);
  const out = document.getElementById("stackResult");
  if (isNaN(count) || count < 0) {
    out.innerText = "0 スタック + 0 個（シュルカー約 0 箱 / LC約 0 箱）";
    return;
  }
  const stacks = Math.floor(count / size);
  const rem = count % size;
  const sb = (stacks / 27).toFixed(2);
  const lc = (stacks / 54).toFixed(2);
  out.innerText = `${stacks} スタック + ${rem} 個（シュルカー約 ${sb} 箱 / LC約 ${lc} 箱）`;
}

// 計算機3：Realms湧き範囲
function calcSpawn() {
  const y = parseFloat(document.getElementById("standY").value);
  const out = document.getElementById("spawnResult");
  if (isNaN(y)) {
    out.innerText = "待機Y座標を入力すると、湧き範囲（24〜44ブロック）を計算します";
    return;
  }
  out.innerText = `湧き範囲（真下・真上目安）：Y = ${y - 44} 〜 ${y - 24} および Y = ${y + 24} 〜 ${y + 44}（24マス以内は湧き停止、44マス超は即デスポーン）`;
}

// テーブル検索
function filterToolTable(tableId, query) {
  const q = query.toLowerCase();
  const rows = document.querySelectorAll(`#${tableId} tbody tr`);
  rows.forEach(tr => {
    tr.style.display = tr.innerText.toLowerCase().includes(q) ? "" : "none";
  });
}

// 初期表示（計算系）
const initToolBox = document.getElementById("toolContent");
if (initToolBox) initToolBox.innerHTML = toolTemplates.calc;

// ==================== 便利ツール：電卓を「計算系」タブ内に統合 ====================
toolTemplates.calc += `
  <h3>4. シンプル電卓（資材・座標計算の補助に）</h3>
  <div style="max-width:320px; margin:10px auto;">
    <div class="result-box" style="margin-bottom:10px; justify-content:space-between; align-items:center; min-height:48px;">
      <span id="calcScreen" style="font-size:1.4rem; font-weight:bold; word-break:break-all;">0</span>
      <button type="button" class="btn-sub" onclick="copyText(document.getElementById('calcScreen').innerText)">コピー</button>
    </div>
    <div style="display:grid; grid-template-columns:repeat(4, 1fr); gap:6px;">
      <button type="button" class="btn-del" style="padding:12px 0;" onclick="calcKey('C')">C</button>
      <button type="button" class="btn-sub" style="padding:12px 0;" onclick="calcKey('BS')">⌫</button>
      <button type="button" class="btn-sub" style="padding:12px 0;" onclick="calcKey('/')">÷</button>
      <button type="button" class="btn-sub" style="padding:12px 0;" onclick="calcKey('*')">×</button>

      <button type="button" class="btn-sub" style="padding:12px 0; font-size:1.1rem;" onclick="calcKey('7')">7</button>
      <button type="button" class="btn-sub" style="padding:12px 0; font-size:1.1rem;" onclick="calcKey('8')">8</button>
      <button type="button" class="btn-sub" style="padding:12px 0; font-size:1.1rem;" onclick="calcKey('9')">9</button>
      <button type="button" class="btn-sub" style="padding:12px 0;" onclick="calcKey('-')">−</button>

      <button type="button" class="btn-sub" style="padding:12px 0; font-size:1.1rem;" onclick="calcKey('4')">4</button>
      <button type="button" class="btn-sub" style="padding:12px 0; font-size:1.1rem;" onclick="calcKey('5')">5</button>
      <button type="button" class="btn-sub" style="padding:12px 0; font-size:1.1rem;" onclick="calcKey('6')">6</button>
      <button type="button" class="btn-sub" style="padding:12px 0;" onclick="calcKey('+')">＋</button>

      <button type="button" class="btn-sub" style="padding:12px 0; font-size:1.1rem;" onclick="calcKey('1')">1</button>
      <button type="button" class="btn-sub" style="padding:12px 0; font-size:1.1rem;" onclick="calcKey('2')">2</button>
      <button type="button" class="btn-sub" style="padding:12px 0; font-size:1.1rem;" onclick="calcKey('3')">3</button>
      <button type="button" class="btn-primary" style="grid-row:span 2; font-size:1.2rem;" onclick="calcKey('=')">＝</button>

      <button type="button" class="btn-sub" style="grid-column:span 2; padding:12px 0; font-size:1.1rem;" onclick="calcKey('0')">0</button>
      <button type="button" class="btn-sub" style="padding:12px 0; font-size:1.1rem;" onclick="calcKey('.')">.</button>
    </div>
  </div>
`;

let _calcExpr = "";

function formatCalcDisplay(expr) {
  if (!expr) return "0";
  return expr.replace(/\*/g, "×").replace(/\//g, "÷");
}

function calcKey(k) {
  const scr = document.getElementById("calcScreen");
  if (!scr) return;
  if (k === "C") {
    _calcExpr = "";
    scr.innerText = "0";
    return;
  }
  if (k === "BS") {
    _calcExpr = _calcExpr.slice(0, -1);
    scr.innerText = formatCalcDisplay(_calcExpr);
    return;
  }
  if (k === "=") {
    if (!_calcExpr) return;
    try {
      const safe = _calcExpr.replace(/[^0-9+\-*/.]/g, "");
      const ans = Function('"use strict";return (' + safe + ')')();
      if (!isFinite(ans)) throw new Error();
      _calcExpr = String(Math.round(ans * 100000000) / 100000000);
      scr.innerText = _calcExpr;
    } catch (e) {
      scr.innerText = "エラー";
      _calcExpr = "";
    }
    return;
  }
  if (["+", "-", "*", "/"].includes(k) && ["+", "-", "*", "/"].includes(_calcExpr.slice(-1))) {
    _calcExpr = _calcExpr.slice(0, -1) + k;
  } else {
    _calcExpr += k;
  }
  scr.innerText = formatCalcDisplay(_calcExpr);
}

// 初期表示の「計算系」画面にも電卓を即時反映
const _refreshCalcBox = document.getElementById("toolContent");
if (_refreshCalcBox) _refreshCalcBox.innerHTML = toolTemplates.calc;

// タブ表記を「計算系（4種）」に更新
document.querySelectorAll("#toolTabs button").forEach(btn => {
  if (btn.innerText.includes("3種")) btn.innerText = btn.innerText.replace("3種", "4種");
});

