# Noa Sudoku Website

Official website for Noa Sudoku. [한국어](https://noa-sudoku.github.io/) · [English](https://noa-sudoku.github.io/en/) · [日本語](https://noa-sudoku.github.io/ja/)

- Website: https://noa-sudoku.github.io/
- App Store: https://apple.co/4ed2g25
- Privacy Policy: https://noa-sudoku.github.io/privacy/
- Support: https://noa-sudoku.github.io/support/

## 한국어

Noa Sudoku 공식 웹사이트입니다.

Noa Sudoku는 광고 없이 스도쿠에만 집중할 수 있도록 만든 iPhone, iPad용 스도쿠 앱입니다. 배너, 팝업, 복잡한 장식 없이 퍼즐을 풀고 기록을 가볍게 남기는 경험에 맞춰 설계했습니다.

### [1.8.6의 새 기능](https://noa-sudoku.github.io/#whats-new)

일반 게임에 새 퍼즐 3,500개를 추가해 다섯 난이도에 1,500개씩, 총 7,500개를 담았습니다. 데일리 챌린지의 날짜별 퍼즐과 기존 완료 기록은 유지됩니다.

보드 숫자의 기본 크기를 키웠습니다. 설정에서 작게, 기본, 크게 중 하나를 고를 수 있습니다. 기록 조회와 통계 계산이 빨라졌고, 결과 카드의 VoiceOver 설명에서 중복 문장부호를 제거했습니다.

### 앱 소개

- 광고 없는 플레이
- 쉬움부터 마스터까지 다섯 난이도와 데일리 챌린지
- 날짜별 기록과 난이도별 최고 기록 확인
- 메모, 힌트, 뒤로가기
- iPhone Duo에서 거치 모드와 보드·숫자패드 좌우 전환 지원
- 홈 화면 위젯과 로컬 알림 지원
- iCloud를 사용할 수 있는 환경에서 일부 기록 동기화 지원

### 지원 언어

- 한국어
- English
- 日本語

### 주요 페이지

- 홈: 앱 소개와 App Store 다운로드 링크
- 기능: 광고 없는 플레이, 난이도별 퍼즐, 기록, 힌트, 위젯, iCloud 동기화 소개
- 개인정보 처리방침: 앱의 데이터 수집, 저장, iCloud 사용, 알림, 문의 정보
- 지원: 문의 이메일과 자주 묻는 질문

## English

This is the official website for Noa Sudoku.

Noa Sudoku is an ad-free Sudoku app for iPhone and iPad. The site provides the app overview, feature introduction, support page, and privacy policy without adding extra marketing noise.

### [What’s new in 1.8.6](https://noa-sudoku.github.io/en/#whats-new)

With 3,500 new puzzles, regular games now offer 7,500 puzzles across five levels, 1,500 per level. The daily challenge keeps its existing puzzles and completion history.

Board numbers are larger by default. Choose Small, Default or Large in Settings. Records and stats load faster, and VoiceOver no longer repeats punctuation on result cards.

### App Overview

- Ad-free play
- Daily challenges and five difficulty levels from Easy to Master
- Daily records and best records by difficulty
- Notes, hints and undo
- Tabletop mode and swappable side-by-side panels on iPhone Duo
- Home Screen widgets and local notifications
- Partial record sync when iCloud is available

### Supported Languages

- Korean
- English
- Japanese

### Main Pages

- Home: app overview and App Store download link
- Features: ad-free play, difficulty levels, records, hints, widgets, and iCloud sync
- Privacy Policy: data collection, storage, iCloud usage, notifications, and contact information
- Support: support email and frequently asked questions

## 日本語

Noa Sudoku公式Webサイトです。

Noa Sudokuは、広告なしで数独に集中できるiPhone、iPad向けの数独アプリです。このサイトでは、アプリ紹介、機能紹介、サポート、プライバシーポリシーを提供します。

### [1.8.6の新機能](https://noa-sudoku.github.io/ja/#whats-new)

通常のゲームに3,500問を追加し、5段階の難易度に各1,500問、合計7,500問を用意しました。デイリーチャレンジの日付ごとの問題とクリア記録はそのままです。

盤面の数字の標準サイズが大きくなり、設定で「小」「標準」「大」を選べます。記録の読み込みと統計の集計を高速化し、結果カードのVoiceOver用の説明で句読点の重複を修正しました。

### アプリ紹介

- 広告なしのプレイ
- 「かんたん」から「マスター」までの5段階とデイリーチャレンジ
- 日付別の記録と難易度別のベスト記録を確認
- メモ、ヒント、元に戻す
- iPhone Duoのテーブルトップモードと、盤面と数字キーの左右入れ替え
- ホーム画面ウィジェットとローカル通知に対応
- iCloudを利用できる環境で一部の記録同期に対応

### 対応言語

- 韓国語
- 英語
- 日本語

### 主なページ

- ホーム: アプリ紹介とApp Storeダウンロードリンク
- 機能: 広告なしのプレイ、難易度別パズル、記録、ヒント、ウィジェット、iCloud同期
- プライバシーポリシー: データ収集、保存、iCloud利用、通知、問い合わせ情報
- サポート: 問い合わせメールとよくある質問

## Updating the website

Keep the release highlights, feature descriptions, support answers and home page metadata in sync with the app. The home page opens with an unfolded iPhone Duo. The swap button switches between two captures of the same puzzle. Choosing iPhone shows the original game and home screens.

For each language and appearance, keep both Duo layouts in [public/assets](public/assets) as `duo-{language}-{theme}.webp` and `duo-swapped-{language}-{theme}.webp`. The 2853 × 2007 captures fit the 3093 × 2247 landscape frame without cropping.

The download buttons use the original localized badges from [Apple’s marketing resources](https://developer.apple.com/app-store/marketing/guidelines/).

On iPhone Duo, the website places the introduction and preview on opposite sides of the fold. The CSS uses [viewport segments](https://webkit.org/blog/18486/webkit-features-for-safari-27-1/) when available and adapts to window size when they are unavailable. Keep vertical sizing tied to the small viewport. Safari’s vertical segment coordinates change as the page scrolls.

Check the closed display in both orientations, a narrow split window, book and tabletop poses, and both full-screen orientations. Switch the board and keypad, then rotate and fold without reloading. With Safari’s tab strip visible, follow the release link and confirm the number size controls stay reachable.

### Search and language links

Vite renders four pages per language into plain HTML. The original URLs serve Korean. Prefix any path with `/en` or `/ja` for English or Japanese. Use the translated URL when sharing support and privacy links. The language menu always links to the equivalent page. On compact screens, a shortcut offers the preferred language when it differs from the URL.

[Site metadata and routes](src/site.tsx) supply each canonical URL, reciprocal language links, localized link previews and JSON-LD. The [build](vite.config.ts) generates [sitemap.xml](https://noa-sudoku.github.io/sitemap.xml) from those routes. Keep [robots.txt](public/robots.txt) aligned with the production origin. Edit [support answers](src/content.ts) once for both visible text and structured data. Check storefront pricing before changing the free offer. Keep release-specific features separate from current App Store availability.

### Verification

Use Node 24 with `npm ci`, `npm run build`, `npm test` and `npm run preview` to check all 12 URLs. Check that navigation, the main text and download links still work with JavaScript disabled. Test the [release link](https://noa-sudoku.github.io/#whats-new) on a fresh visit, then try both devices, swap the Duo panels and check number sizes, language and both themes. Merging to `main` runs the [Pages workflow](.github/workflows/deploy-pages.yml). See the [verification guide](docs/codex-handoffs/2026-12-29-website-contracts.md#building-and-testing) for the WebKit, Z3 and macOS checks.

## Illustration Credits

Feature illustrations were custom generated for Noa Sudoku using the visual direction of Ian Xiaohei Illustrations by Ian.

- Repository: https://github.com/helloianneo/ian-xiaohei-illustrations
- Author: Ian / https://github.com/helloianneo

## Copyright

© 2025 TaeHwan Kim. All rights reserved.
