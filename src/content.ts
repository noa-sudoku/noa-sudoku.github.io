import type { Lang } from "./preferences"

export const RELEASE = "1.8.6"
export const STORE = "https://apple.co/4ed2g25"
export const SUPPORT = "iam@xoghks.com"
export const APP_ID = "6756256696"

export const copy = {
  ko: {
    nav: { home: "홈", features: "기능", privacy: "개인정보", support: "지원" },
    badge: { region: "kr", currency: "KRW", width: 266, alt: "App Store에서 다운로드" },
    preferences: "표시 설정",
    language: "언어",
    theme: "테마",
    light: "라이트",
    dark: "다크",
    heroTitle: "광고 없이 매일 한 판",
    heroBody: "오늘의 챌린지와 쉬움부터 마스터까지 다섯 난이도의 스도쿠를 무료로 즐겨보세요.",
    devicePreview: "기기별 화면 미리보기",
    swapPanels: "보드와 숫자패드 좌우 바꾸기",
    duoAlt: "펼친 iPhone Duo 왼쪽에 스도쿠 보드, 오른쪽에 숫자패드",
    duoSwappedAlt: "펼친 iPhone Duo 왼쪽에 숫자패드, 오른쪽에 스도쿠 보드",
    gameAlt: "숫자 3을 선택한 스도쿠 보드와 한 줄 숫자패드",
    homeAlt: "오늘의 챌린지와 이어하기가 있는 홈 화면",
    qrAlt: "Noa Sudoku App Store 다운로드 QR 코드",
    sizePreview: "보드 숫자 크기 미리보기",
    sizeLabels: ["작게","기본","크게"],
    menu: "메뉴",
    close: "닫기",
    primaryNavigation: "주요 탐색",
    sectionOverline: `${RELEASE}의 새 기능`,
    sectionTitle: "새 퍼즐 3,500개",
    sectionBody: "일반 게임의 다섯 난이도에 1,500개씩, 총 7,500개의 퍼즐을 준비했어요.",
    sectionMore: "전체 기능 보기",
    privacyOverline: "Privacy Policy / 개인정보 처리방침",
  },
  en: {
    nav: { home: "Home", features: "Features", privacy: "Privacy", support: "Support" },
    badge: { region: "us", currency: "USD", width: 245, alt: "Download on the App Store" },
    preferences: "Display settings",
    language: "Language",
    theme: "Theme",
    light: "Light",
    dark: "Dark",
    heroTitle: "Daily Sudoku, no ads",
    heroBody: "Play for free. Try the daily challenge or pick a level from Easy to Master.",
    devicePreview: "Device preview",
    swapPanels: "Swap the board and number pad",
    duoAlt: "Unfolded iPhone Duo with the Sudoku board on the left and number pad on the right",
    duoSwappedAlt: "Unfolded iPhone Duo with the number pad on the left and Sudoku board on the right",
    gameAlt: "Sudoku board with a 3 selected and a single row of number keys",
    homeAlt: "Home screen with the daily challenge and a game to resume",
    qrAlt: "QR code to download Noa Sudoku on the App Store",
    sizePreview: "Preview the board number size",
    sizeLabels: ["Small","Default","Large"],
    menu: "Menu",
    close: "Close",
    primaryNavigation: "Primary navigation",
    sectionOverline: `What’s new in ${RELEASE}`,
    sectionTitle: "3,500 new puzzles",
    sectionBody: "Regular games now include 7,500 puzzles, with 1,500 at each of five difficulty levels.",
    sectionMore: "Explore all features",
    privacyOverline: "Privacy Policy",
  },
  ja: {
    nav: { home: "ホーム", features: "機能", privacy: "プライバシー", support: "サポート" },
    badge: { region: "jp", currency: "JPY", width: 223, alt: "App Storeからダウンロード" },
    preferences: "表示設定",
    language: "言語",
    theme: "テーマ",
    light: "ライト",
    dark: "ダーク",
    heroTitle: "広告なしで、毎日一問",
    heroBody: "毎日変わるチャレンジや、「かんたん」から「マスター」まで5段階の数独を無料で楽しめます。",
    devicePreview: "デバイス別のプレビュー",
    swapPanels: "盤面と数字キーの左右を入れ替える",
    duoAlt: "開いたiPhone Duoの左側に数独の盤面、右側に数字キー",
    duoSwappedAlt: "開いたiPhone Duoの左側に数字キー、右側に数独の盤面",
    gameAlt: "3を選択した数独の盤面と横一列の数字キー",
    homeAlt: "デイリーチャレンジと中断したゲームを再開できるホーム画面",
    qrAlt: "App StoreでNoa SudokuをダウンロードするためのQRコード",
    sizePreview: "盤面の数字の大きさをプレビュー",
    sizeLabels: ["小","標準","大"],
    menu: "メニュー",
    close: "閉じる",
    primaryNavigation: "主要ナビゲーション",
    sectionOverline: `${RELEASE}の新機能`,
    sectionTitle: "新たに3,500問を追加",
    sectionBody: "通常のゲームでは、5段階の難易度にそれぞれ1,500問、合計7,500問のパズルを用意しました。",
    sectionMore: "すべての機能を見る",
    privacyOverline: "プライバシーポリシー",
  },
} as const

export const copyright = "© 2025 TaeHwan Kim. All rights reserved."

export const releaseHighlights = [
  {
    id: "number-size",
    ko: ["보드 숫자 크기 조절", "보드 숫자의 기본 크기를 키웠어요. 아래에서 비교한 뒤 앱 설정에서 원하는 크기를 고르세요."],
    en: ["Adjustable numbers", "The numbers are larger by default. Try each size here, then choose one in Settings."],
    ja: ["盤面の数字の大きさ", "標準の数字が少し大きくなりました。ここで見比べて、アプリの設定で好みの大きさを選べます。"]
  },
  {
    id: "records",
    ko: ["더 빨라진 기록 조회", "저장한 기록을 불러오고 통계를 계산하는 시간을 줄였어요."],
    en: ["Faster records and stats", "Your game history loads faster, and your stats take less time to calculate."],
    ja: ["記録の表示を高速化", "保存した記録の読み込みと統計の集計にかかる時間を短縮しました。"]
  },
  {
    id: "voiceover",
    ko: ["공유 카드 읽기 개선", "VoiceOver가 결과 카드를 읽을 때 문장부호가 반복되던 문제를 고쳤어요."],
    en: ["Clearer VoiceOver descriptions", "VoiceOver no longer repeats punctuation when reading a result card."],
    ja: ["共有カードの読み上げを改善", "VoiceOverで結果カードを読み上げるときに、句読点が重複する問題を修正しました。"]
  }
] satisfies Array<{ id: string } & Record<Lang, [string, string]>>;

export const featurePageContent = {
  ko: {
    overline: "Features / 기능 소개",
    title: "내게 맞는 스도쿠",
    body: "오늘의 챌린지는 매일 새로 열려요. 일반 게임에서는 원하는 난이도를 고르고, 잠시 멈춘 퍼즐은 홈에서 이어갈 수 있어요.",
    items: [
      ["광고 없는 플레이", "게임을 시작할 때도, 한 판을 마칠 때도 배너나 팝업 광고가 없어요."],
      ["난이도별 퍼즐", `${RELEASE}의 일반 게임에서는 쉬움부터 마스터까지 다섯 단계에 각각 1,500개씩, 총 7,500개의 퍼즐을 풀 수 있어요.`],
      ["기록과 캘린더", "날짜별로 푼 퍼즐을 돌아보고 난이도별 최고 기록을 확인하세요. 결과는 카드로 공유할 수 있어요."],
      ["메모와 힌트", "빈칸에 후보 숫자를 메모하고, 막히면 힌트를 써 보세요. 잘못 입력한 숫자는 뒤로가기로 되돌릴 수 있어요."],
      ["위젯과 알림", "홈 화면 위젯에서 오늘의 기록을 확인하고, 원하는 시간에 알림을 받으세요."],
      ["iCloud 동기화", "iCloud를 사용할 수 있으면 클리어 기록과 일부 통계를 내 Apple 계정으로 동기화할 수 있어요."],
    ],
  },
  en: {
    overline: "Features",
    title: "Sudoku at your own pace",
    body: "Try a new daily challenge, choose a level for a regular game, or resume an unfinished puzzle from Home.",
    items: [
      ["Ad-free play", "No banners or pop-up ads, from the first square to the final result."],
      ["Difficulty levels", `Version ${RELEASE} includes 7,500 puzzles in regular games, with 1,500 at each of five levels from Easy to Master.`],
      ["Records and calendar", "See what you solved on any given day, check your best result at each level, and share a result card."],
      ["Notes and hints", "Pencil in possible numbers, ask for a hint when you get stuck, or undo a move."],
      ["Widgets and reminders", "Check today’s progress on your Home Screen and set a reminder for a time that works for you."],
      ["iCloud sync", "When iCloud is available, your completed games and some stats can sync through your Apple Account."],
    ],
  },
  ja: {
    overline: "機能",
    title: "自分のペースで楽しむ数独",
    body: "毎日変わるデイリーチャレンジのほか、通常のゲームでは難易度を選べます。中断したパズルはホーム画面から再開できます。",
    items: [
      ["広告なしのプレイ", "ゲームの開始からクリアまで、バナー広告やポップアップ広告は表示されません。"],
      ["難易度別パズル", `バージョン${RELEASE}の通常のゲームでは、「かんたん」から「マスター」まで5段階の難易度に各1,500問、合計7,500問を用意しました。`],
      ["記録とカレンダー", "日付ごとに解いたパズルを振り返り、難易度別のベスト記録を確認できます。結果はカードで共有できます。"],
      ["メモとヒント", "空きマスに候補の数字をメモしたり、迷ったときにヒントを使ったりできます。入力を間違えたら一手戻せます。"],
      ["ウィジェットと通知", "ホーム画面のウィジェットで今日の記録を確認できます。リマインダーは好きな時刻に設定できます。"],
      ["iCloud同期", "iCloudを利用できる環境では、クリア記録と一部の統計がAppleアカウントのプライベートデータベースで同期される場合があります。"],
    ],
  },
} as const

export const supportContent = {
  ko: {
    overline: "Support / 지원",
    title: "도움이 필요하신가요?",
    body: "앱 사용 중 문제가 있거나 개인정보 처리방침 관련 문의가 있다면 아래 이메일로 보내 주세요.",
    contactTitle: "지원 요청",
    contactBody: "상황을 재현하는 방법, 화면 캡처, 앱 버전, 기기 모델, iOS 버전, 발생 화면을 함께 적어 주시면 확인이 빠릅니다.",
    emailLabel: "이메일 보내기",
    questions: [
      ["보드 숫자를 더 크게 볼 수 있나요?", `${RELEASE}부터 설정 → 화면 → 보드 숫자 크기에서 작게, 기본, 크게 중 하나를 고를 수 있어요. 옆에 있는 숫자 예시로 크기를 비교해 보세요.`],
      ["새 퍼즐이 추가되면 오늘의 챌린지도 바뀌나요?", "새 퍼즐 3,500개는 일반 게임에 추가됐어요. 챌린지의 날짜별 퍼즐과 기존 완료 기록은 그대로 유지돼요."],
      ["오늘의 챌린지 난이도는 어디서 바꾸나요?", "설정 → 플레이 → 데일리 챌린지 난이도에서 자동으로 맞추거나 원하는 난이도 범위를 고르세요."],
      ["iPhone Duo에서 보드와 숫자패드의 위치를 바꿀 수 있나요?", "보드와 숫자패드가 나란히 보일 때 양방향 화살표를 누르면 좌우가 바뀌어요. 거치 모드에서는 위쪽에 보드, 아래쪽에 숫자패드가 표시돼요."],
      ["Noa Sudoku는 무료인가요? 광고가 나오나요?", "iPhone과 iPad에서 무료로 내려받아 플레이할 수 있어요. 게임 중에도 결과 화면에도 광고가 없어요."],
      ["일반 스도쿠 퍼즐은 몇 개인가요?", `Noa Sudoku ${RELEASE}에서는 쉬움부터 마스터까지 5단계에 1,500개씩, 총 7,500개를 풀 수 있어요. 오늘의 챌린지는 별도예요.`],
      ["기록과 iCloud 데이터는 어떻게 저장되나요?", "기록은 기본적으로 사용자의 기기 안에 저장됩니다. iCloud / CloudKit을 사용하는 경우 데이터는 사용자의 Apple 계정에 연결된 개인 데이터베이스에 저장되며, 개발자는 사용자의 개인 iCloud 데이터에 접근할 수 없습니다."],
    ],
  },
  en: {
    overline: "Support",
    title: "Need help with Noa Sudoku?",
    body: "If something is not working or you have a privacy-related question, send an email and include the details below.",
    contactTitle: "Contact support",
    contactBody: "For faster troubleshooting, include how to reproduce the issue, a screenshot if useful, the app version, device model, iOS version, and where the issue happened.",
    emailLabel: "Send email",
    questions: [
      ["Can I make the numbers on the board bigger?", `In ${RELEASE}, go to Settings → Appearance → Board number size. Choose Small, Default, or Large and compare the preview digits next to the setting.`],
      ["Do the new puzzles change my daily challenge?", "The 3,500 new puzzles are for regular games. Daily challenges keep their original puzzles for each date, and your completed challenges stay on record."],
      ["Can I choose the difficulty of my daily challenge?", "Go to Settings → Gameplay → Daily challenge difficulty. Choose automatic matching or set a difficulty range."],
      ["Can I move the number pad on iPhone Duo?", "When the board and number pad are side by side, tap the swap arrows to switch sides. In tabletop mode, the board sits above the number pad."],
      ["Is Noa Sudoku free and ad-free?", "Yes. You can download and play Noa Sudoku for free on iPhone and iPad. There are no ads during a game or on the results screen."],
      ["How many Sudoku puzzles are there?", `Noa Sudoku ${RELEASE} has 7,500 regular puzzles, with 1,500 at each of five levels from Easy to Master. The daily challenge is separate.`],
      ["How are records and iCloud data stored?", "Records are primarily stored on your device. When iCloud / CloudKit is used, data is stored in the private database associated with your Apple account, and the developer cannot access your personal iCloud data."],
    ],
  },
  ja: {
    overline: "サポート",
    title: "Noa Sudokuでお困りですか？",
    body: "アプリの動作に問題がある場合やプライバシーに関する質問がある場合は、以下のメールアドレスまでご連絡ください。",
    contactTitle: "サポートに問い合わせる",
    contactBody: "すばやく確認できるよう、再現手順、必要に応じたスクリーンショット、アプリのバージョン、端末モデル、iOSバージョン、発生した画面を添えてください。",
    emailLabel: "メールを送る",
    questions: [
      ["盤面の数字を大きくできますか？", `バージョン${RELEASE}から、「設定」→「表示」→「盤面の数字の大きさ」で「小」「標準」「大」から選べます。横にある数字の見本で大きさを確認できます。`],
      ["問題が増えるとデイリーチャレンジも変わりますか？", "新しい3,500問は通常のゲームに追加されました。日付ごとのデイリーチャレンジの問題と、これまでのクリア記録はそのままです。"],
      ["デイリーチャレンジの難易度を変更できますか？", "「設定」→「プレイ」→「デイリーチャレンジの難易度」で、自動調整または好みの難易度の範囲を選べます。"],
      ["iPhone Duoで盤面と数字キーの位置を入れ替えられますか？", "盤面と数字キーが横に並んでいるときは、左右の矢印をタップして入れ替えられます。テーブルトップモードでは上に盤面、下に数字キーが表示されます。"],
      ["Noa Sudokuは無料ですか？広告は表示されますか？", "iPhoneとiPadで無料でダウンロードして遊べます。プレイ中も結果画面にも広告は表示されません。"],
      ["通常のゲームには何問ありますか？", `Noa Sudoku ${RELEASE}では「かんたん」から「マスター」までの5段階に各1,500問、合計7,500問があります。デイリーチャレンジは別に楽しめます。`],
      ["記録とiCloudデータはどのように保存されますか？", "記録は基本的に端末内に保存されます。iCloud / CloudKitを使用する場合、データはAppleアカウントに紐づくプライベートデータベースに保存され、開発者が個人のiCloudデータへアクセスすることはできません。"],
    ],
  },
} as const

export const policyContent = {
  ko: {
    title: "개인정보 처리방침",
    updated: "최종 업데이트: 2026-06-10",
    intro: ["Noa Sudoku(이하 \"본 앱\")는 회원가입을 요구하지 않으며, 이름·전화번호·주소·위치정보·광고 식별자와 같은 개인정보를 수집하지 않습니다."],
    sections: [
      { title: "1. 개인정보 수집 여부", content: [
        "본 앱은 사용자의 이름, 이메일 주소, 전화번호, 주소, 위치 정보, 광고 식별자 등 개인정보를 수집하지 않습니다.",
        "앱 사용 중 생성되는 퍼즐 진행 상태, 난이도, 기록, 통계, 알림 설정 등은 앱 기능 제공을 위해 사용자의 기기 안에 저장될 수 있으며, 개발자가 운영하는 별도 서버로 전송되지 않습니다.",
        "문의하기 기능을 사용하는 경우, 사용자가 직접 작성한 이메일 내용과 사용자가 전송을 선택한 경우 이메일 본문에 포함되는 앱 버전, 기기 모델, iOS 버전 등의 진단 정보가 이메일을 통해 개발자에게 전송될 수 있습니다.",
      ] },
      { title: "2. 데이터 저장", content: [
        "게임 데이터는 기본적으로 사용자의 기기 안에 저장됩니다.",
        "iCloud를 사용할 수 있는 환경에서는 클리어 기록 및 일부 통계 데이터가 사용자의 Apple 계정에 연결된 iCloud(CloudKit private database)를 통해 동기화될 수 있습니다.",
      ] },
      { title: "3. 제3자 제공 및 외부 서비스", content: [
        "본 앱은 광고 SDK, 외부 분석 도구, 소셜 로그인 SDK를 사용하지 않습니다.",
        "다만 앱 기능 제공을 위해 Apple이 제공하는 다음 서비스를 사용할 수 있습니다.",
        ["iCloud / CloudKit", "로컬 알림 기능", "App Store 리뷰 요청 기능", "메일 앱을 통한 문의 전송"],
        "본 앱은 이용자의 데이터를 광고 목적으로 제3자에게 판매하거나 제공하지 않습니다.",
        "iCloud / CloudKit에 저장되는 데이터는 사용자의 Apple 계정에 연결된 개인 데이터베이스에 저장되며, 개발자는 사용자의 개인 iCloud 데이터에 접근할 수 없습니다.",
      ] },
      { title: "4. 알림", content: [
        "본 앱은 사용자가 허용한 경우에만 로컬 알림을 보냅니다.",
        ["매일 리마인더 알림", "다시 풀어보기 알림"],
        "알림 권한은 언제든지 iOS 설정에서 변경할 수 있습니다.",
      ] },
      { title: "5. 아동의 개인정보", content: [
        "본 앱은 아동을 대상으로 개인정보를 수집하지 않습니다.",
      ] },
      { title: "6. 문의", content: [
        "개인정보 처리방침과 관련하여 문의사항이 있으시면 아래 연락처로 문의해 주세요.",
        { email: SUPPORT },
      ] },
    ],
  },
  en: {
    title: "Privacy Policy",
    updated: "Last updated: 2026-06-10",
    intro: ["Noa Sudoku (\"the App\") does not require account registration and does not collect common personal information such as your name, phone number, address, location data, or advertising identifiers."],
    sections: [
      { title: "1. Personal Information Collection", content: [
        "The App does not collect personal information such as your name, email address, phone number, address, location data, or advertising identifiers.",
        "Game data created while using the App, such as puzzle progress, difficulty, records, statistics, and notification settings, may be stored on your device to provide app features and is not sent to a developer-operated server.",
        "If you use the contact feature, the email content you choose to send, and diagnostic information such as app version, device model, and iOS version if you choose to send the prefilled email, may be sent to the developer by email.",
      ] },
      { title: "2. Data Storage", content: [
        "Game data is primarily stored on your device.",
        "When iCloud is available, clear records and related statistics may be synced through iCloud (CloudKit private database) associated with your Apple account.",
      ] },
      { title: "3. Third-Party Services", content: [
        "The App does not use advertising SDKs, third-party analytics SDKs, or social login services.",
        "However, the App may use Apple-provided services required for app features, including:",
        ["iCloud / CloudKit", "Local notifications", "App Store review prompts", "Email through the Mail app"],
        "The App does not sell your data or share it with third parties for advertising purposes.",
        "Data stored in iCloud / CloudKit is stored in the private database associated with your Apple account, and the developer cannot access your personal iCloud data.",
      ] },
      { title: "4. Notifications", content: [
        "The App only sends local notifications if you allow notification access.",
        "These may include:",
        ["Daily reminder notifications", "Return reminder notifications"],
        "You can change notification permissions at any time in your iOS Settings.",
      ] },
      { title: "5. Children's Privacy", content: [
        "The App does not knowingly collect personal information from children.",
      ] },
      { title: "6. Contact", content: [
        "If you have any questions about this Privacy Policy, please contact:",
        { email: SUPPORT },
      ] },
    ],
  },
  ja: {
    title: "プライバシーポリシー",
    updated: "最終更新日: 2026-06-10",
    intro: ["Noa Sudoku（以下「本アプリ」）は、アカウント登録を求めず、氏名、電話番号、住所、位置情報、広告識別子などの一般的な個人情報を収集しません。"],
    sections: [
      { title: "1. 個人情報の収集", content: [
        "本アプリは、氏名、メールアドレス、電話番号、住所、位置情報、広告識別子などの個人情報を収集しません。",
        "アプリの利用中に生成されるパズルの進行状況、難易度、記録、統計、通知設定などは、アプリ機能を提供するために端末内に保存される場合があり、開発者が運営するサーバーには送信されません。",
        "お問い合わせ機能を利用する場合、利用者が作成したメール本文、および利用者が送信を選択した場合に本文へ含まれるアプリバージョン、端末モデル、iOSバージョンなどの診断情報が、メールを通じて開発者へ送信される場合があります。",
      ] },
      { title: "2. データの保存", content: [
        "ゲームデータは基本的に利用者の端末内に保存されます。",
        "iCloudを利用できる環境では、クリア記録および一部の統計データが、利用者のAppleアカウントに関連付けられたiCloud（CloudKit private database）を通じて同期される場合があります。",
      ] },
      { title: "3. 第三者提供および外部サービス", content: [
        "本アプリは、広告SDK、外部分析ツール、ソーシャルログインSDKを使用しません。",
        "ただし、アプリ機能を提供するためにAppleが提供する以下のサービスを使用する場合があります。",
        ["iCloud / CloudKit", "ローカル通知", "App Storeレビュー依頼", "メールアプリによる問い合わせ送信"],
        "本アプリは、利用者のデータを広告目的で第三者へ販売または提供しません。",
        "iCloud / CloudKitに保存されるデータは、利用者のAppleアカウントに関連付けられたプライベートデータベースに保存され、開発者が利用者の個人iCloudデータへアクセスすることはできません。",
      ] },
      { title: "4. 通知", content: [
        "本アプリは、利用者が許可した場合にのみローカル通知を送信します。",
        "通知には以下が含まれる場合があります。",
        ["毎日のリマインダー通知", "再開リマインダー通知"],
        "通知の許可は、いつでもiOS設定から変更できます。",
      ] },
      { title: "5. 子どものプライバシー", content: [
        "本アプリは、子どもから個人情報を意図的に収集することはありません。",
      ] },
      { title: "6. お問い合わせ", content: [
        "本プライバシーポリシーについてご質問がある場合は、以下までお問い合わせください。",
        { email: SUPPORT },
      ] },
    ],
  },
} as const
