import { useEffect, useMemo, useState, type ReactNode } from "react";

type Lang = "ko" | "en" | "ja";
type Theme = "light" | "dark";
type Page = "home" | "features" | "support" | "privacy";

const RELEASE = "1.8.6";
const SHORT_URL = "https://apple.co/4ed2g25";

// Original localized artwork from Apple's App Store Marketing Tools.
const appStoreBadge = {
  ko: { region: "kr", width: 266, alt: "App Store에서 다운로드" },
  en: { region: "us", width: 245, alt: "Download on the App Store" },
  ja: { region: "jp", width: 223, alt: "App Storeからダウンロード" }
} satisfies Record<Lang, { region: string; width: number; alt: string }>;

type CopyContent = {
  home: string;
  features: string;
  support: string;
  privacy: string;
  preferences: string;
  language: string;
  theme: string;
  light: string;
  dark: string;
  heroTitle: string;
  heroBody: string;
  devicePreview: string;
  swapPanels: string;
  duoAlt: string;
  duoSwappedAlt: string;
  gameAlt: string;
  homeAlt: string;
  qrAlt: string;
  sizePreview: string;
  sizeLabels: [string, string, string];
  menu: string;
  close: string;
  primaryNavigation: string;
  sectionOverline: string;
  sectionTitle: string;
  sectionBody: string;
  sectionMore: string;
  privacyOverline: string;
  copyright: string;
  pageTitles: Record<Page, string>;
};

type FeaturePageContent = {
  overline: string;
  title: string;
  body: string;
  items: Array<{ title: string; body: string }>;
};

type SupportContent = {
  overline: string;
  title: string;
  body: string;
  contactTitle: string;
  contactBody: string;
  emailLabel: string;
  questions: Array<{ q: string; a: string }>;
};

type PolicyContent = {
  title: string;
  updated: string;
  intro: string[];
  sections: Array<{
    title: string;
    paragraphs: string[];
    bullets?: string[];
    closing?: string | string[];
    email?: string;
  }>;
};

const copy: Record<Lang, CopyContent> = {
  ko: {
    home: "홈",
    features: "기능",
    support: "지원",
    privacy: "개인정보",
    preferences: "표시 설정",
    language: "언어",
    theme: "테마",
    light: "라이트",
    dark: "다크",
    heroTitle: "광고 없이 매일 한 판",
    heroBody:
      "오늘의 챌린지에 도전하거나 쉬움부터 마스터까지 원하는 난이도를 골라 시작하세요.",
    devicePreview: "기기별 화면 미리보기",
    swapPanels: "보드와 숫자패드 좌우 바꾸기",
    duoAlt: "펼친 iPhone Duo 왼쪽에 스도쿠 보드, 오른쪽에 숫자패드",
    duoSwappedAlt: "펼친 iPhone Duo 왼쪽에 숫자패드, 오른쪽에 스도쿠 보드",
    gameAlt: "숫자 3을 선택한 스도쿠 보드와 한 줄 숫자패드",
    homeAlt: "오늘의 챌린지와 이어하기가 있는 홈 화면",
    qrAlt: "Noa Sudoku App Store 다운로드 QR 코드",
    sizePreview: "보드 숫자 크기 미리보기",
    sizeLabels: ["작게", "기본", "크게"],
    menu: "메뉴",
    close: "닫기",
    primaryNavigation: "주요 탐색",
    sectionOverline: `${RELEASE}의 새 기능`,
    sectionTitle: "새 퍼즐 3,500개",
    sectionBody:
      "일반 게임의 다섯 난이도에 1,500개씩, 총 7,500개의 퍼즐을 준비했어요.",
    sectionMore: "전체 기능 보기",
    privacyOverline: "Privacy Policy / 개인정보 처리방침",
    copyright: "© 2025 TaeHwan Kim. All rights reserved.",
    pageTitles: {
      home: "Noa Sudoku",
      features: "Noa Sudoku 기능",
      support: "Noa Sudoku 지원",
      privacy: "Noa Sudoku 개인정보 처리방침"
    }
  },
  en: {
    home: "Home",
    features: "Features",
    support: "Support",
    privacy: "Privacy",
    preferences: "Display settings",
    language: "Language",
    theme: "Theme",
    light: "Light",
    dark: "Dark",
    heroTitle: "Daily Sudoku, no ads",
    heroBody:
      "Try the daily challenge or start a puzzle at your own pace, from Easy to Master.",
    devicePreview: "Device preview",
    swapPanels: "Swap the board and number pad",
    duoAlt: "Unfolded iPhone Duo with the Sudoku board on the left and number pad on the right",
    duoSwappedAlt: "Unfolded iPhone Duo with the number pad on the left and Sudoku board on the right",
    gameAlt: "Sudoku board with a 3 selected and a single row of number keys",
    homeAlt: "Home screen with the daily challenge and a game to resume",
    qrAlt: "QR code to download Noa Sudoku on the App Store",
    sizePreview: "Preview the board number size",
    sizeLabels: ["Small", "Default", "Large"],
    menu: "Menu",
    close: "Close",
    primaryNavigation: "Primary navigation",
    sectionOverline: `What’s new in ${RELEASE}`,
    sectionTitle: "3,500 new puzzles",
    sectionBody:
      "Regular games now include 7,500 puzzles, with 1,500 at each of five difficulty levels.",
    sectionMore: "Explore all features",
    privacyOverline: "Privacy Policy",
    copyright: "© 2025 TaeHwan Kim. All rights reserved.",
    pageTitles: {
      home: "Noa Sudoku",
      features: "Noa Sudoku Features",
      support: "Noa Sudoku Support",
      privacy: "Noa Sudoku Privacy Policy"
    }
  },
  ja: {
    home: "ホーム",
    features: "機能",
    support: "サポート",
    privacy: "プライバシー",
    preferences: "表示設定",
    language: "言語",
    theme: "テーマ",
    light: "ライト",
    dark: "ダーク",
    heroTitle: "広告なしで、毎日一問",
    heroBody:
      "デイリーチャレンジに挑戦したり、「かんたん」から「マスター」まで好きな難易度を選んで遊べます。",
    devicePreview: "デバイス別のプレビュー",
    swapPanels: "盤面と数字キーの左右を入れ替える",
    duoAlt: "開いたiPhone Duoの左側に数独の盤面、右側に数字キー",
    duoSwappedAlt: "開いたiPhone Duoの左側に数字キー、右側に数独の盤面",
    gameAlt: "3を選択した数独の盤面と横一列の数字キー",
    homeAlt: "デイリーチャレンジと中断したゲームを再開できるホーム画面",
    qrAlt: "App StoreでNoa SudokuをダウンロードするためのQRコード",
    sizePreview: "盤面の数字の大きさをプレビュー",
    sizeLabels: ["小", "標準", "大"],
    menu: "メニュー",
    close: "閉じる",
    primaryNavigation: "主要ナビゲーション",
    sectionOverline: `${RELEASE}の新機能`,
    sectionTitle: "新たに3,500問を追加",
    sectionBody:
      "通常のゲームでは、5段階の難易度にそれぞれ1,500問、合計7,500問のパズルを用意しました。",
    sectionMore: "すべての機能を見る",
    privacyOverline: "プライバシーポリシー",
    copyright: "© 2025 TaeHwan Kim. All rights reserved.",
    pageTitles: {
      home: "Noa Sudoku",
      features: "Noa Sudoku 機能",
      support: "Noa Sudoku サポート",
      privacy: "Noa Sudoku プライバシーポリシー"
    }
  }
};

const releaseHighlights = [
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

const featurePageContent: Record<Lang, FeaturePageContent> = {
  ko: {
    overline: "Features / 기능 소개",
    title: "내게 맞는 스도쿠",
    body: "오늘의 챌린지는 매일 새로 열려요. 일반 게임에서는 원하는 난이도를 고르고, 잠시 멈춘 퍼즐은 홈에서 이어갈 수 있어요.",
    items: [
      {
        title: "광고 없는 플레이",
        body: "게임을 시작할 때도, 한 판을 마칠 때도 배너나 팝업 광고가 없어요."
      },
      {
        title: "난이도별 퍼즐",
        body: `${RELEASE}의 일반 게임에서는 쉬움부터 마스터까지 다섯 단계에 각각 1,500개씩, 총 7,500개의 퍼즐을 풀 수 있어요.`
      },
      {
        title: "기록과 캘린더",
        body: "날짜별로 푼 퍼즐을 돌아보고 난이도별 최고 기록을 확인하세요. 결과는 카드로 공유할 수 있어요."
      },
      {
        title: "메모와 힌트",
        body: "빈칸에 후보 숫자를 메모하고, 막히면 힌트를 써 보세요. 잘못 입력한 숫자는 뒤로가기로 되돌릴 수 있어요."
      },
      {
        title: "위젯과 알림",
        body: "홈 화면 위젯에서 오늘의 기록을 확인하고, 원하는 시간에 알림을 받으세요."
      },
      {
        title: "iCloud 동기화",
        body: "iCloud를 사용할 수 있으면 클리어 기록과 일부 통계를 내 Apple 계정으로 동기화할 수 있어요."
      }
    ]
  },
  en: {
    overline: "Features",
    title: "Sudoku at your own pace",
    body: "Try a new daily challenge, choose a level for a regular game, or resume an unfinished puzzle from Home.",
    items: [
      {
        title: "Ad-free play",
        body: "No banners or pop-up ads, from the first square to the final result."
      },
      {
        title: "Difficulty levels",
        body: `Version ${RELEASE} includes 7,500 puzzles in regular games, with 1,500 at each of five levels from Easy to Master.`
      },
      {
        title: "Records and calendar",
        body: "See what you solved on any given day, check your best result at each level, and share a result card."
      },
      {
        title: "Notes and hints",
        body: "Pencil in possible numbers, ask for a hint when you get stuck, or undo a move."
      },
      {
        title: "Widgets and reminders",
        body: "Check today’s progress on your Home Screen and set a reminder for a time that works for you."
      },
      {
        title: "iCloud sync",
        body:
          "When iCloud is available, your completed games and some stats can sync through your Apple Account."
      }
    ]
  },
  ja: {
    overline: "機能",
    title: "自分のペースで楽しむ数独",
    body: "毎日変わるデイリーチャレンジのほか、通常のゲームでは難易度を選べます。中断したパズルはホーム画面から再開できます。",
    items: [
      {
        title: "広告なしのプレイ",
        body: "ゲームの開始からクリアまで、バナー広告やポップアップ広告は表示されません。"
      },
      {
        title: "難易度別パズル",
        body: `バージョン${RELEASE}の通常のゲームでは、「かんたん」から「マスター」まで5段階の難易度に各1,500問、合計7,500問を用意しました。`
      },
      {
        title: "記録とカレンダー",
        body: "日付ごとに解いたパズルを振り返り、難易度別のベスト記録を確認できます。結果はカードで共有できます。"
      },
      {
        title: "メモとヒント",
        body: "空きマスに候補の数字をメモしたり、迷ったときにヒントを使ったりできます。入力を間違えたら一手戻せます。"
      },
      {
        title: "ウィジェットと通知",
        body: "ホーム画面のウィジェットで今日の記録を確認できます。リマインダーは好きな時刻に設定できます。"
      },
      {
        title: "iCloud同期",
        body: "iCloudを利用できる環境では、クリア記録と一部の統計がAppleアカウントのプライベートデータベースで同期される場合があります。"
      }
    ]
  }
};

const supportContent: Record<Lang, SupportContent> = {
  ko: {
    overline: "Support / 지원",
    title: "도움이 필요하신가요?",
    body:
      "앱 사용 중 문제가 있거나 개인정보 처리방침 관련 문의가 있다면 아래 이메일로 보내 주세요.",
    contactTitle: "지원 요청",
    contactBody:
      "상황을 재현하는 방법, 화면 캡처, 앱 버전, 기기 모델, iOS 버전, 발생 화면을 함께 적어 주시면 확인이 빠릅니다.",
    emailLabel: "이메일 보내기",
    questions: [
      {
        q: "보드 숫자를 더 크게 볼 수 있나요?",
        a: `${RELEASE}부터 설정 → 화면 → 보드 숫자 크기에서 작게, 기본, 크게 중 하나를 고를 수 있어요. 옆에 있는 숫자 예시로 크기를 비교해 보세요.`
      },
      {
        q: "새 퍼즐이 추가되면 오늘의 챌린지도 바뀌나요?",
        a: "새 퍼즐 3,500개는 일반 게임에 추가됐어요. 챌린지의 날짜별 퍼즐과 기존 완료 기록은 그대로 유지돼요."
      },
      {
        q: "오늘의 챌린지 난이도는 어디서 바꾸나요?",
        a: "설정 → 플레이 → 데일리 챌린지 난이도에서 자동으로 맞추거나 원하는 난이도 범위를 고르세요."
      },
      {
        q: "iPhone Duo에서 보드와 숫자패드의 위치를 바꿀 수 있나요?",
        a: "보드와 숫자패드가 나란히 보일 때 양방향 화살표를 누르면 좌우가 바뀌어요. 거치 모드에서는 위쪽에 보드, 아래쪽에 숫자패드가 표시돼요."
      },
      {
        q: "광고가 있나요?",
        a: "아니요. Noa Sudoku는 광고 SDK, 배너, 팝업 광고를 사용하지 않습니다."
      },
      {
        q: "기록과 iCloud 데이터는 어떻게 저장되나요?",
        a: "기록은 기본적으로 사용자의 기기 안에 저장됩니다. iCloud / CloudKit을 사용하는 경우 데이터는 사용자의 Apple 계정에 연결된 개인 데이터베이스에 저장되며, 개발자는 사용자의 개인 iCloud 데이터에 접근할 수 없습니다."
      }
    ]
  },
  en: {
    overline: "Support",
    title: "Need help with Noa Sudoku?",
    body:
      "If something is not working or you have a privacy-related question, send an email and include the details below.",
    contactTitle: "Contact support",
    contactBody:
      "For faster troubleshooting, include how to reproduce the issue, a screenshot if useful, the app version, device model, iOS version, and where the issue happened.",
    emailLabel: "Send email",
    questions: [
      {
        q: "Can I make the numbers on the board bigger?",
        a: `In ${RELEASE}, go to Settings → Appearance → Board number size. Choose Small, Default, or Large and compare the preview digits next to the setting.`
      },
      {
        q: "Do the new puzzles change my daily challenge?",
        a: "The 3,500 new puzzles are for regular games. Daily challenges keep their original puzzles for each date, and your completed challenges stay on record."
      },
      {
        q: "Can I choose the difficulty of my daily challenge?",
        a: "Go to Settings → Gameplay → Daily challenge difficulty. Choose automatic matching or set a difficulty range."
      },
      {
        q: "Can I move the number pad on iPhone Duo?",
        a: "When the board and number pad are side by side, tap the swap arrows to switch sides. In tabletop mode, the board sits above the number pad."
      },
      {
        q: "Does Noa Sudoku include ads?",
        a: "No. Noa Sudoku does not use ad SDKs, banners, or popup ads."
      },
      {
        q: "How are records and iCloud data stored?",
        a: "Records are primarily stored on your device. When iCloud / CloudKit is used, data is stored in the private database associated with your Apple account, and the developer cannot access your personal iCloud data."
      }
    ]
  },
  ja: {
    overline: "サポート",
    title: "Noa Sudokuでお困りですか？",
    body:
      "アプリの動作に問題がある場合やプライバシーに関する質問がある場合は、以下のメールアドレスまでご連絡ください。",
    contactTitle: "サポートに問い合わせる",
    contactBody:
      "すばやく確認できるよう、再現手順、必要に応じたスクリーンショット、アプリのバージョン、端末モデル、iOSバージョン、発生した画面を添えてください。",
    emailLabel: "メールを送る",
    questions: [
      {
        q: "盤面の数字を大きくできますか？",
        a: `バージョン${RELEASE}から、「設定」→「表示」→「盤面の数字の大きさ」で「小」「標準」「大」から選べます。横にある数字の見本で大きさを確認できます。`
      },
      {
        q: "問題が増えるとデイリーチャレンジも変わりますか？",
        a: "新しい3,500問は通常のゲームに追加されました。日付ごとのデイリーチャレンジの問題と、これまでのクリア記録はそのままです。"
      },
      {
        q: "デイリーチャレンジの難易度を変更できますか？",
        a: "「設定」→「プレイ」→「デイリーチャレンジの難易度」で、自動調整または好みの難易度の範囲を選べます。"
      },
      {
        q: "iPhone Duoで盤面と数字キーの位置を入れ替えられますか？",
        a: "盤面と数字キーが横に並んでいるときは、左右の矢印をタップして入れ替えられます。テーブルトップモードでは上に盤面、下に数字キーが表示されます。"
      },
      {
        q: "Noa Sudokuに広告はありますか？",
        a: "いいえ。Noa Sudokuは広告SDK、バナー、ポップアップ広告を使用しません。"
      },
      {
        q: "記録とiCloudデータはどのように保存されますか？",
        a: "記録は基本的に端末内に保存されます。iCloud / CloudKitを使用する場合、データはAppleアカウントに紐づくプライベートデータベースに保存され、開発者が個人のiCloudデータへアクセスすることはできません。"
      }
    ]
  }
};

const policyContent: Record<Lang, PolicyContent> = {
  ko: {
    title: "개인정보 처리방침",
    updated: "최종 업데이트: 2026-06-10",
    intro: [
      'Noa Sudoku(이하 "본 앱")는 회원가입을 요구하지 않으며, 이름·전화번호·주소·위치정보·광고 식별자와 같은 개인정보를 수집하지 않습니다.'
    ],
    sections: [
      {
        title: "1. 개인정보 수집 여부",
        paragraphs: [
          "본 앱은 사용자의 이름, 이메일 주소, 전화번호, 주소, 위치 정보, 광고 식별자 등 개인정보를 수집하지 않습니다.",
          "앱 사용 중 생성되는 퍼즐 진행 상태, 난이도, 기록, 통계, 알림 설정 등은 앱 기능 제공을 위해 사용자의 기기 안에 저장될 수 있으며, 개발자가 운영하는 별도 서버로 전송되지 않습니다.",
          "문의하기 기능을 사용하는 경우, 사용자가 직접 작성한 이메일 내용과 사용자가 전송을 선택한 경우 이메일 본문에 포함되는 앱 버전, 기기 모델, iOS 버전 등의 진단 정보가 이메일을 통해 개발자에게 전송될 수 있습니다."
        ]
      },
      {
        title: "2. 데이터 저장",
        paragraphs: [
          "게임 데이터는 기본적으로 사용자의 기기 안에 저장됩니다.",
          "iCloud를 사용할 수 있는 환경에서는 클리어 기록 및 일부 통계 데이터가 사용자의 Apple 계정에 연결된 iCloud(CloudKit private database)를 통해 동기화될 수 있습니다."
        ]
      },
      {
        title: "3. 제3자 제공 및 외부 서비스",
        paragraphs: [
          "본 앱은 광고 SDK, 외부 분석 도구, 소셜 로그인 SDK를 사용하지 않습니다.",
          "다만 앱 기능 제공을 위해 Apple이 제공하는 다음 서비스를 사용할 수 있습니다."
        ],
        bullets: ["iCloud / CloudKit", "로컬 알림 기능", "App Store 리뷰 요청 기능", "메일 앱을 통한 문의 전송"],
        closing: [
          "본 앱은 이용자의 데이터를 광고 목적으로 제3자에게 판매하거나 제공하지 않습니다.",
          "iCloud / CloudKit에 저장되는 데이터는 사용자의 Apple 계정에 연결된 개인 데이터베이스에 저장되며, 개발자는 사용자의 개인 iCloud 데이터에 접근할 수 없습니다."
        ]
      },
      {
        title: "4. 알림",
        paragraphs: ["본 앱은 사용자가 허용한 경우에만 로컬 알림을 보냅니다."],
        bullets: ["매일 리마인더 알림", "다시 풀어보기 알림"],
        closing: "알림 권한은 언제든지 iOS 설정에서 변경할 수 있습니다."
      },
      {
        title: "5. 아동의 개인정보",
        paragraphs: ["본 앱은 아동을 대상으로 개인정보를 수집하지 않습니다."]
      },
      {
        title: "6. 문의",
        paragraphs: ["개인정보 처리방침과 관련하여 문의사항이 있으시면 아래 연락처로 문의해 주세요."],
        email: "iam@xoghks.com"
      }
    ]
  },
  en: {
    title: "Privacy Policy",
    updated: "Last updated: 2026-06-10",
    intro: [
      'Noa Sudoku ("the App") does not require account registration and does not collect common personal information such as your name, phone number, address, location data, or advertising identifiers.'
    ],
    sections: [
      {
        title: "1. Personal Information Collection",
        paragraphs: [
          "The App does not collect personal information such as your name, email address, phone number, address, location data, or advertising identifiers.",
          "Game data created while using the App, such as puzzle progress, difficulty, records, statistics, and notification settings, may be stored on your device to provide app features and is not sent to a developer-operated server.",
          "If you use the contact feature, the email content you choose to send, and diagnostic information such as app version, device model, and iOS version if you choose to send the prefilled email, may be sent to the developer by email."
        ]
      },
      {
        title: "2. Data Storage",
        paragraphs: [
          "Game data is primarily stored on your device.",
          "When iCloud is available, clear records and related statistics may be synced through iCloud (CloudKit private database) associated with your Apple account."
        ]
      },
      {
        title: "3. Third-Party Services",
        paragraphs: [
          "The App does not use advertising SDKs, third-party analytics SDKs, or social login services.",
          "However, the App may use Apple-provided services required for app features, including:"
        ],
        bullets: ["iCloud / CloudKit", "Local notifications", "App Store review prompts", "Email through the Mail app"],
        closing: [
          "The App does not sell your data or share it with third parties for advertising purposes.",
          "Data stored in iCloud / CloudKit is stored in the private database associated with your Apple account, and the developer cannot access your personal iCloud data."
        ]
      },
      {
        title: "4. Notifications",
        paragraphs: ["The App only sends local notifications if you allow notification access.", "These may include:"],
        bullets: ["Daily reminder notifications", "Return reminder notifications"],
        closing: "You can change notification permissions at any time in your iOS Settings."
      },
      {
        title: "5. Children's Privacy",
        paragraphs: ["The App does not knowingly collect personal information from children."]
      },
      {
        title: "6. Contact",
        paragraphs: ["If you have any questions about this Privacy Policy, please contact:"],
        email: "iam@xoghks.com"
      }
    ]
  },
  ja: {
    title: "プライバシーポリシー",
    updated: "最終更新日: 2026-06-10",
    intro: [
      "Noa Sudoku（以下「本アプリ」）は、アカウント登録を求めず、氏名、電話番号、住所、位置情報、広告識別子などの一般的な個人情報を収集しません。"
    ],
    sections: [
      {
        title: "1. 個人情報の収集",
        paragraphs: [
          "本アプリは、氏名、メールアドレス、電話番号、住所、位置情報、広告識別子などの個人情報を収集しません。",
          "アプリの利用中に生成されるパズルの進行状況、難易度、記録、統計、通知設定などは、アプリ機能を提供するために端末内に保存される場合があり、開発者が運営するサーバーには送信されません。",
          "お問い合わせ機能を利用する場合、利用者が作成したメール本文、および利用者が送信を選択した場合に本文へ含まれるアプリバージョン、端末モデル、iOSバージョンなどの診断情報が、メールを通じて開発者へ送信される場合があります。"
        ]
      },
      {
        title: "2. データの保存",
        paragraphs: [
          "ゲームデータは基本的に利用者の端末内に保存されます。",
          "iCloudを利用できる環境では、クリア記録および一部の統計データが、利用者のAppleアカウントに関連付けられたiCloud（CloudKit private database）を通じて同期される場合があります。"
        ]
      },
      {
        title: "3. 第三者提供および外部サービス",
        paragraphs: [
          "本アプリは、広告SDK、外部分析ツール、ソーシャルログインSDKを使用しません。",
          "ただし、アプリ機能を提供するためにAppleが提供する以下のサービスを使用する場合があります。"
        ],
        bullets: ["iCloud / CloudKit", "ローカル通知", "App Storeレビュー依頼", "メールアプリによる問い合わせ送信"],
        closing: [
          "本アプリは、利用者のデータを広告目的で第三者へ販売または提供しません。",
          "iCloud / CloudKitに保存されるデータは、利用者のAppleアカウントに関連付けられたプライベートデータベースに保存され、開発者が利用者の個人iCloudデータへアクセスすることはできません。"
        ]
      },
      {
        title: "4. 通知",
        paragraphs: ["本アプリは、利用者が許可した場合にのみローカル通知を送信します。", "通知には以下が含まれる場合があります。"],
        bullets: ["毎日のリマインダー通知", "再開リマインダー通知"],
        closing: "通知の許可は、いつでもiOS設定から変更できます。"
      },
      {
        title: "5. 子どものプライバシー",
        paragraphs: ["本アプリは、子どもから個人情報を意図的に収集することはありません。"]
      },
      {
        title: "6. お問い合わせ",
        paragraphs: ["本プライバシーポリシーについてご質問がある場合は、以下までお問い合わせください。"],
        email: "iam@xoghks.com"
      }
    ]
  }
};

function getInitialTheme(): Theme {
  const saved = window.localStorage.getItem("noa-theme");
  if (saved === "light" || saved === "dark") return saved;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function getInitialLang(): Lang {
  const saved = window.localStorage.getItem("noa-lang");
  if (saved === "ko" || saved === "en" || saved === "ja") return saved;
  const language = navigator.language.toLowerCase();
  if (language.startsWith("ko")) return "ko";
  if (language.startsWith("ja")) return "ja";
  return "en";
}

function getPage(): Page {
  const explicit = document.getElementById("root")?.dataset.page;
  if (explicit === "features" || explicit === "support" || explicit === "privacy") return explicit;
  if (window.location.pathname.startsWith("/features")) return "features";
  if (window.location.pathname.startsWith("/support")) return "support";
  return window.location.pathname.startsWith("/privacy") ? "privacy" : "home";
}

function App() {
  const [theme, setTheme] = useState<Theme>(getInitialTheme);
  const [lang, setLang] = useState<Lang>(getInitialLang);
  const page = useMemo(getPage, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    window.localStorage.setItem("noa-theme", theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = lang;
    window.localStorage.setItem("noa-lang", lang);
  }, [lang]);

  useEffect(() => {
    document.title = copy[lang].pageTitles[page];
  }, [lang, page]);

  return (
    <>
      <Header page={page} lang={lang} theme={theme} setLang={setLang} setTheme={setTheme} />
      <main>
        {page === "home" ? <HomePage lang={lang} theme={theme} /> : null}
        {page === "features" ? <FeaturesPage lang={lang} /> : null}
        {page === "support" ? <SupportPage lang={lang} /> : null}
        {page === "privacy" ? <PrivacyPage lang={lang} /> : null}
      </main>
      <Footer lang={lang} />
    </>
  );
}

function Header({
  page,
  lang,
  theme,
  setLang,
  setTheme
}: {
  page: Page;
  lang: Lang;
  theme: Theme;
  setLang: (lang: Lang) => void;
  setTheme: (theme: Theme) => void;
}) {
  const t = copy[lang];
  const [menuOpen, setMenuOpen] = useState(false);
  const navItems = [
    { href: "/", label: t.home, active: page === "home" },
    { href: "/features/", label: t.features, active: page === "features" },
    { href: "/privacy/", label: t.privacy, active: page === "privacy" },
    { href: "/support/", label: t.support, active: page === "support" }
  ];

  return (
    <header className={`site-header${menuOpen ? " is-open" : ""}`}>
      <a className="site-brand" href="/" aria-label={`Noa Sudoku ${t.home}`}>
        <img src={`/assets/app-icon${theme === "dark" ? "-dark" : ""}.png?v=${RELEASE}`} alt="" />
      </a>
      <button
        className="menu-button"
        type="button"
        aria-expanded={menuOpen}
        aria-controls="site-menu"
        onClick={() => setMenuOpen((open) => !open)}
      >
        <span>{menuOpen ? t.close : t.menu}</span>
        <i aria-hidden="true" />
      </button>
      <div className="site-menu" id="site-menu">
        <div className="menu-brand">Noa Sudoku</div>
        <nav className="page-tabs" aria-label={t.primaryNavigation}>
          {navItems.map((item) => (
            <a
              key={item.href}
              className={item.active ? "is-active" : undefined}
              href={item.href}
              aria-current={item.active ? "page" : undefined}
            >
              {item.label}
            </a>
          ))}
        </nav>
        <div className="preference-panel" aria-label={t.preferences}>
          <div className="language-switch" aria-label={t.language}>
            <button type="button" aria-pressed={lang === "ko"} onClick={() => setLang("ko")}>
              KO
            </button>
            <button type="button" aria-pressed={lang === "en"} onClick={() => setLang("en")}>
              EN
            </button>
            <button type="button" aria-pressed={lang === "ja"} onClick={() => setLang("ja")}>
              JA
            </button>
          </div>
          <button
            className={`theme-switch${theme === "dark" ? " is-dark" : ""}`}
            type="button"
            aria-label={t.theme}
            aria-pressed={theme === "dark"}
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          >
            <span>{theme === "dark" ? t.dark : t.light}</span>
            <ThemeIcon theme={theme} />
          </button>
        </div>
      </div>
    </header>
  );
}

function ThemeIcon({ theme }: { theme: Theme }) {
  if (theme === "dark") {
    return (
      <svg className="theme-icon" viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M20.2 15.1A8.2 8.2 0 0 1 8.9 3.8 8.7 8.7 0 1 0 20.2 15.1Z"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
        />
      </svg>
    );
  }

  return (
    <svg className="theme-icon" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" strokeWidth="2" />
      <path
        d="M12 2.8v2.1M12 19.1v2.1M4.9 4.9l1.5 1.5M17.6 17.6l1.5 1.5M2.8 12h2.1M19.1 12h2.1M4.9 19.1l1.5-1.5M17.6 6.4l1.5-1.5"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="2"
      />
    </svg>
  );
}

function HomePage({ lang, theme }: { lang: Lang; theme: Theme }) {
  const t = copy[lang];

  // A direct link can reach the page before React has rendered its anchor.
  useEffect(() => {
    if (window.location.hash === "#whats-new") {
      document.getElementById("whats-new")?.scrollIntoView({ behavior: "instant" });
    }
  }, []);

  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <p className="overline">iPhone · iPhone Duo · iPad</p>
          <h1>Noa Sudoku</h1>
          <p className="hero-title">{t.heroTitle}</p>
          <p className="hero-body">{t.heroBody}</p>
          <a className="release-link" href="#whats-new">
            {t.sectionOverline} <span aria-hidden="true">↓</span>
          </a>
        </div>
        <DeviceShowcase lang={lang} theme={theme} />
        <div className="hero-download">
          <AppStoreBadge lang={lang} theme={theme} />
          <a className="hero-qr" href={SHORT_URL} target="_blank" rel="noreferrer">
            <img src="/assets/download-qr.jpg" alt={t.qrAlt} />
          </a>
        </div>
      </section>

      <section className="section simple-section" id="whats-new" aria-labelledby="release-heading">
        <div className="section-copy">
          <p className="overline">{t.sectionOverline}</p>
          <h2 id="release-heading">{t.sectionTitle}</h2>
          <p>{t.sectionBody}</p>
          <a className="section-more" href="/features/">
            {t.sectionMore} <span aria-hidden="true">→</span>
          </a>
        </div>
        <div className="feature-list">
          {releaseHighlights.map((feature, index) => (
            <article key={feature.id}>
              <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
              <h3>{feature[lang][0]}</h3>
              <p>{feature[lang][1]}</p>
              {feature.id === "number-size" && <NumberSizePreview lang={lang} />}
            </article>
          ))}
        </div>
      </section>
    </>
  );
}

function NumberSizePreview({ lang }: { lang: Lang }) {
  const t = copy[lang];
  const [size, setSize] = useState(1);
  // Match the app’s 40-point sample cells and Small, Default, Large scale factors.
  const scale = [1, 1.15, 1.35][size];

  return (
    <div className="number-preview">
      <div className="number-cells" aria-hidden="true" style={{ fontSize: `${21.6 * scale}px` }}>
        <span>4</span>
        <span>7</span>
        <span>9</span>
      </div>
      <div className="segmented number-options" role="radiogroup" aria-label={t.sizePreview}>
        {t.sizeLabels.map((label, i) => (
          <label key={label}>
            <input type="radio" name="number-size" checked={i === size} onChange={() => setSize(i)} />
            <span>{label}</span>
          </label>
        ))}
      </div>
    </div>
  );
}

function AppStoreBadge({ lang, theme }: { lang: Lang; theme: Theme }) {
  const badge = appStoreBadge[lang];
  const color = theme === "dark" ? "white" : "black";
  const src = `/assets/app-store/${lang}-${badge.region}-${color}.svg`;
  const url = `https://apps.apple.com/${badge.region}/app/id6756256696?itscg=30200&itsct=apps_box_badge&mttnsubad=6756256696`;

  return (
    <a className="app-store-badge" href={url} target="_blank" rel="noreferrer">
      <img src={src} alt={badge.alt} width={badge.width} height="82" style={{ width: badge.width }} />
    </a>
  );
}

function DeviceShowcase({ lang, theme }: { lang: Lang; theme: Theme }) {
  const t = copy[lang];
  const [duo, setDuo] = useState(true);
  const [swapped, setSwapped] = useState(false);
  const suffix = `${lang}-${theme}.webp?v=${RELEASE}`;

  return (
    <div className="device-area">
      <div className="device-stage" aria-live="polite" aria-atomic="true">
        {duo ? (
          <div className="device-duo">
            <img
              className="device-screen"
              src={`/assets/duo${swapped ? "-swapped" : ""}-${suffix}`}
              alt={swapped ? t.duoSwappedAlt : t.duoAlt}
            />
            <img className="device-bezel" src="/assets/iphone-duo-inner-landscape.webp" alt="" />
          </div>
        ) : (
          <div className="phone-pair">
            <div className="device device-main">
              <img className="device-screen" src={`/assets/game-${suffix}`} alt={t.gameAlt} />
              <img className="device-bezel" src="/assets/iphone-15-pro-black-titanium-portrait.png" alt="" />
            </div>
            <div className="device device-secondary">
              <img className="device-screen" src={`/assets/home-${suffix}`} alt={t.homeAlt} />
              <img className="device-bezel" src="/assets/iphone-15-pro-blue-titanium-portrait.png" alt="" />
            </div>
          </div>
        )}
      </div>
      <div className="device-controls">
        <div className="segmented device-options" role="radiogroup" aria-label={t.devicePreview}>
          <label>
            <input type="radio" name="device" checked={!duo} onChange={() => setDuo(false)} />
            <span>iPhone</span>
          </label>
          <label>
            <input type="radio" name="device" checked={duo} onChange={() => setDuo(true)} />
            <span>iPhone Duo</span>
          </label>
        </div>
        {duo && (
          <button
            type="button"
            className="swap-panels"
            title={t.swapPanels}
            aria-label={t.swapPanels}
            aria-pressed={swapped}
            onClick={() => setSwapped((value) => !value)}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M20 7H4M9 2L4 7l5 5M4 17h16m-5-5 5 5-5 5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}

function renderPolicyText(text: string, lang: Lang): ReactNode {
  const phrases =
    lang === "ko"
      ? ["개인정보를 수집하지 않습니다", "수집하지 않습니다"]
      : lang === "ja"
        ? ["個人情報を収集しません", "収集しません", "意図的に収集することはありません"]
        : ["does not collect", "does not knowingly collect"];
  const phrase = phrases.find((candidate) => text.includes(candidate));

  if (!phrase) return text;

  const [before, after] = text.split(phrase);
  return (
    <>
      {before}
      <strong className="policy-emphasis">{phrase}</strong>
      {after}
    </>
  );
}

function FeaturesPage({ lang }: { lang: Lang }) {
  const content = featurePageContent[lang];

  return (
    <article className="document-page marketing-page">
      <header className="document-hero marketing-hero">
        <p className="overline">{content.overline}</p>
        <h1>{content.title}</h1>
        <p>{content.body}</p>
      </header>
      <div className="feature-showcase">
        {content.items.map((item, index) => (
          <section className={`feature-row feature-row-${index + 1}`} key={item.title}>
            <span>{String(index + 1).padStart(2, "0")}</span>
            <div>
              <h2>{item.title}</h2>
              <p>{item.body}</p>
            </div>
            <FeatureVisual index={index} lang={lang} />
          </section>
        ))}
      </div>
    </article>
  );
}

const featureVisuals = [
  { kind: "no-ads", file: "01-no-ads.png" },
  { kind: "difficulty", file: "02-difficulty.png" },
  { kind: "records", file: "03-records.png" },
  { kind: "help", file: "04-help.png" },
  { kind: "notification", file: "05-notification.png" },
  { kind: "icloud", file: "06-icloud.png" }
] as const;

function FeatureVisual({ index, lang }: { index: number; lang: Lang }) {
  const visual = featureVisuals[index] ?? featureVisuals[0];

  return (
    <div className={`feature-visual feature-visual-${visual.kind}`} aria-hidden="true">
      <img src={`/assets/feature-illustrations/${lang}/${visual.file}`} alt="" />
    </div>
  );
}

function SupportPage({ lang }: { lang: Lang }) {
  const content = supportContent[lang];

  return (
    <article className="document-page marketing-page support-page">
      <header className="document-hero marketing-hero">
        <p className="overline">{content.overline}</p>
        <h1>{content.title}</h1>
        <p>{content.body}</p>
      </header>
      <section className="support-contact">
        <div>
          <h2>{content.contactTitle}</h2>
          <p>{content.contactBody}</p>
        </div>
        <a href="mailto:iam@xoghks.com">{content.emailLabel}</a>
      </section>
      <div className="qa-list">
        {content.questions.map((item) => (
          <section className="qa-item" key={item.q}>
            <h2>{item.q}</h2>
            <p>{item.a}</p>
          </section>
        ))}
      </div>
    </article>
  );
}

function PrivacyPage({ lang }: { lang: Lang }) {
  const policy = policyContent[lang];
  const t = copy[lang];

  return (
    <article className="document-page">
      <header className="document-hero">
        <p className="overline">{t.privacyOverline}</p>
        <h1>{policy.title}</h1>
        <p>{policy.updated}</p>
        {policy.intro.map((paragraph) => (
          <p key={paragraph}>{renderPolicyText(paragraph, lang)}</p>
        ))}
      </header>
      <div className="policy-list">
        {policy.sections.map((section) => (
          <section className="policy-item" key={section.title}>
            <h2>{section.title}</h2>
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph}>{renderPolicyText(paragraph, lang)}</p>
            ))}
            {section.bullets ? (
              <ul>
                {section.bullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
            ) : null}
            {section.email ? (
              <p>
                email: <a href={`mailto:${section.email}`}>{section.email}</a>
              </p>
            ) : null}
            {Array.isArray(section.closing)
              ? section.closing.map((paragraph) => <p key={paragraph}>{paragraph}</p>)
              : section.closing
                ? <p>{section.closing}</p>
                : null}
          </section>
        ))}
      </div>
    </article>
  );
}

function Footer({ lang }: { lang: Lang }) {
  const t = copy[lang];
  return (
    <footer className="site-footer">
      <p>{t.copyright}</p>
    </footer>
  );
}

export default App;
