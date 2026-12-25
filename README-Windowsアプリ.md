# Windowsアプリ版

## ビルド
Node.js 22以降を用意し、リポジトリのルートで次を実行します。

```powershell
npm install
npm start
```

Windowsインストーラーの作成：

```powershell
npm run dist
```

## GitHub Actions
`experiment/windows-app-github-updater` ブランチへのpushでWindowsインストーラーをビルドし、ActionsのArtifactsに30日間保存します。
`v*` タグをpushすると、GitHub Releasesへインストーラーを公開します。公開リリースはアプリ内の更新確認・ダウンロード機能で利用します。

## アプリ内機能
- 「アプリ設定」から修理・故障完了時に開くフォルダを選択できます。
- 修理・故障の「完了」確認後、記録を履歴へ移動してから指定フォルダを開きます。
- 「更新確認」からGitHub Releasesを確認し、更新のダウンロードと再起動を行えます。
- フォルダ設定はElectronのユーザーデータ領域へ保存します。アプリ更新・再インストール時も同じユーザーデータ領域を維持します。
- 既存の帳簿データはChromiumのユーザーデータ領域に保存されます。アンインストール時にユーザーデータを削除するオプションは選択しないでください。

## 注意
GitHub Releasesから更新を取得するため、公開リリースが必要です。GitHub Actionsのタグ公開時にWindowsインストーラーと更新メタデータを発行します。
