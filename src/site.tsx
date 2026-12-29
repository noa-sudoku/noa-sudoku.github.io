// Build-time only. Links, HTML metadata and the sitemap share the same route table.
import * as React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { APP_ID, copy, policyContent, RELEASE, STORE, supportContent } from "./content"
import { languages, type Lang } from "./preferences"

export const origin = "https://noa-sudoku.github.io"
export const pages = ["home", "features", "privacy", "support"] as const
export type Page = typeof pages[number]
export type Route = { page: Page; lang: Lang }

export function pathFor(page: Page, lang: Lang) {
  const prefix = lang === "ko" ? "/" : `/${lang}/`
  return page === "home" ? prefix : `${prefix}${page}/`
}

export const routes = languages.flatMap(lang => pages.map(page => ({ page, lang, path: pathFor(page, lang) })))

export function storeURL(lang: Lang) {
  return `https://apps.apple.com/${copy[lang].badge.region}/app/id${APP_ID}`
}

const titles = {
  ko: { home: "iPhone과 iPad용 광고 없는 무료 스도쿠", features: "데일리 챌린지와 스도쿠 기능", support: "지원 및 자주 묻는 질문" },
  en: { home: "Free, ad-free Sudoku for iPhone and iPad", features: "Daily challenges and game features", support: "Support and frequently asked questions" },
  ja: { home: "iPhone・iPadで遊べる広告なしの無料数独", features: "デイリーチャレンジと主な機能", support: "サポートとよくある質問" }
}

const descriptions: Record<Lang, Record<Page, string>> = {
  ko: {
    home: "Noa Sudoku는 iPhone과 iPad에서 광고 없이 즐기는 무료 스도쿠 앱입니다. 매일 새 챌린지를 풀거나 쉬움부터 마스터까지 다섯 난이도에서 골라보세요.",
    features: `Noa Sudoku ${RELEASE}의 일반 퍼즐 7,500개와 오늘의 챌린지를 살펴보세요. 메모와 힌트, 날짜별 기록, 위젯, iCloud 동기화도 지원합니다.`,
    support: "Noa Sudoku에서 보드 숫자를 키우는 방법, iPhone Duo 거치 모드와 좌우 전환, 챌린지 난이도 설정, 기록 저장 방법을 확인하고 지원팀에 문의하세요.",
    privacy: "Noa Sudoku의 개인정보 처리방침입니다. 게임 기록의 기기 저장과 iCloud 동기화, 알림 권한, 이메일 문의 시 전송되는 정보를 안내합니다."
  },
  en: {
    home: "Play Noa Sudoku for free on iPhone and iPad, without ads. Try a new daily challenge or pick one of five levels from Easy to Master.",
    features: `Explore 7,500 regular puzzles in Noa Sudoku ${RELEASE}, plus daily challenges, notes, hints, your game history, Home Screen widgets and iCloud sync.`,
    support: "Learn how to enlarge board numbers, swap panels on iPhone Duo, change daily challenge difficulty and save records in Noa Sudoku. Contact support by email.",
    privacy: "Read how Noa Sudoku stores game records on your device, syncs with iCloud, handles local notifications and uses information you send by email."
  },
  ja: {
    home: "Noa SudokuはiPhoneとiPadで広告なしで楽しめる無料の数独アプリです。毎日変わるデイリーチャレンジや、かんたんからマスターまで5段階の難易度で遊べます。",
    features: `Noa Sudoku ${RELEASE}の通常ゲーム全7,500問とデイリーチャレンジをご紹介。メモやヒント、日付別の記録、ウィジェット、iCloud同期にも対応しています。`,
    support: "Noa Sudokuの盤面の数字を大きくする方法、iPhone Duoでの左右の入れ替え、難易度の設定、記録の保存方法とお問い合わせ先をご案内します。",
    privacy: "Noa Sudokuのプライバシーポリシーです。端末での記録の保存、iCloud同期、通知の許可、お問い合わせ時に送信される情報について説明します。"
  }
}

const icon = origin + "/assets/app-icon.png"
const locales = { ko: "ko_KR", en: "en_US", ja: "ja_JP" }

export function renderHead({ page, lang }: Route) {
  const url = origin + pathFor(page, lang)
  const home = origin + pathFor("home", lang)
  const title = "Noa Sudoku · " + (page === "privacy" ? policyContent[lang].title : titles[lang][page])
  const description = descriptions[lang][page]
  const app = {
    "@type": "SoftwareApplication", "@id": origin + "/#app", name: "Noa Sudoku",
    url: home, image: icon, description: descriptions[lang].home, inLanguage: languages,
    operatingSystem: ["iOS", "iPadOS"], availableOnDevice: ["iPhone", "iPhone Duo", "iPad"],
    applicationCategory: "GameApplication", applicationSubCategory: "Sudoku",
    isAccessibleForFree: true, installUrl: storeURL(lang),
    offers: { "@type": "Offer", price: 0, priceCurrency: copy[lang].badge.currency, url: storeURL(lang) }
  }
  const schema = {
    "@context": "https://schema.org",
    "@type": page === "support" ? "FAQPage" : "WebPage",
    url, name: title, description, inLanguage: lang,
    isPartOf: { "@type": "WebSite", "@id": origin + "/#website", name: "Noa Sudoku", url: origin + "/" },
    about: page === "home" ? app : { "@id": app["@id"] },
    mainEntity: page === "support" ? supportContent[lang].questions.map(([name, text]) => ({
      "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text }
    })) : undefined
  }
  return renderToStaticMarkup(<>
    <title>{title}</title>
    <meta name="description" content={description}/>
    {page === "home" && lang === "ko" && <meta name="google-site-verification" content="9o3u0Gf5aZ7pZyK_S9ypMPsHnGHCYQSb3dgLUOmd3jE"/>}
    <meta name="apple-itunes-app" content={`app-id=${APP_ID}, app-argument=${STORE}`}/>
    <link rel="canonical" href={url}/>
    {languages.map(code => <link key={code} rel="alternate" hrefLang={code} href={origin + pathFor(page, code)}/>)}
    <link rel="alternate" hrefLang="x-default" href={origin + pathFor(page, "en")}/>
    <meta property="og:type" content="website"/>
    <meta property="og:site_name" content="Noa Sudoku"/>
    <meta property="og:locale" content={locales[lang]}/>
    {languages.filter(code => code !== lang).map(code => <meta key={code} property="og:locale:alternate" content={locales[code]}/>)}
    <meta property="og:url" content={url}/>
    <meta property="og:title" content={title}/>
    <meta property="og:description" content={description}/>
    <meta property="og:image" content={icon}/>
    <meta property="og:image:width" content="256"/>
    <meta property="og:image:height" content="256"/>
    <meta property="og:image:alt" content="Noa Sudoku"/>
    <meta name="twitter:card" content="summary"/>
    <meta name="twitter:title" content={title}/>
    <meta name="twitter:description" content={description}/>
    <meta name="twitter:image" content={icon}/>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(schema).replaceAll("<", "\\u003c")}}/>
  </>)
}
