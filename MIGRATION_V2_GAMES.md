# V2から正式ゲーム用ディレクトリへの段階的移行

- `wani-tataki/index.html` は `Kussoon/kussoon.github.io:v2/wani-tataki-v31.html` 由来です。canonicalだけ正式公開先に変更しました。
- `coaster-3d/index.html` は `Kussoon/kussoon.github.io:v2/one-stroke-coaster-3d-v113.html` 由来です。既存の `noindex` は保持しました。
- `games/index.html` と `games/coaster/index.html` のリンクを正式なゲーム用URLに更新します。
- `Kussoon/kussoon.github.io` のサイトトップにも旧V2 URLへのリンクがあります。**本PRの反映後に**別途リンクを `/games/wani-tataki/` に切り替える必要があります。
- V2の元ファイルは本PRでは削除しません。正式動作とリンク移行を確認した後に削除してください。
