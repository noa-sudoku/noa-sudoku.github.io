// Vite runs this file at build time. The browser only receives HTML for this route.
import * as React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { APP_ID, copy, copyright, featurePageContent, policyContent, releaseHighlights, supportContent, RELEASE, STORE, SUPPORT } from "./content"
import { languages, type Lang } from "./preferences"
import { pages, pathFor, storeURL, type Route } from "./site"

type Localized = { lang: Lang }
const number = (i: number) => String(i + 1).padStart(2, "0")
const languageNames = { ko: "한국어", en: "English", ja: "日本語" }

function Header({ lang, page }: Route) {
  const t = copy[lang]
  const icon = `/assets/app-icon.png?v=${RELEASE}`
  return <header className="site-header">
    <a className="site-brand" href={pathFor("home", lang)} aria-label={`Noa Sudoku ${t.nav.home}`}>
      <img alt="" loading="lazy" src={icon} data-light={icon} data-dark={`/assets/app-icon-dark.png?v=${RELEASE}`}/>
    </a>
    <button className="menu-button" aria-expanded="false" aria-controls="site-menu">
      <span data-open={t.menu} data-close={t.close}>{t.menu}</span><i aria-hidden="true"/>
    </button>
    <div className="site-menu" id="site-menu">
      <div className="menu-brand">Noa Sudoku</div>
      <nav className="page-tabs" aria-label={t.primaryNavigation}>
        {pages.map(key => <a key={key} href={pathFor(key, lang)}
          aria-current={page === key ? "page" : undefined}>{t.nav[key]}</a>)}
      </nav>
      <div className="preference-panel" role="group" aria-label={t.preferences}>
        <div className="language-switch" role="group" aria-label={t.language}>
          {languages.map(key => <a key={key} lang={key} hrefLang={key} href={pathFor(page, key)}
            aria-label={languageNames[key]} aria-current={key === lang ? "true" : undefined}>{key.toUpperCase()}</a>)}
        </div>
        <button className="theme-switch" aria-label={t.theme}>
          <span data-light={t.light} data-dark={t.dark}/>
          <svg className="theme-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <g className="sun">
              <circle cx="12" cy="12" r="4.2"/>
              <path d="M12 2.8v2.1M12 19.1v2.1M4.9 4.9l1.5 1.5M17.6 17.6l1.5 1.5M2.8 12h2.1M19.1 12h2.1M4.9 19.1l1.5-1.5M17.6 6.4l1.5-1.5"/>
            </g>
            <path className="moon" d="M20.2 15.1A8.2 8.2 0 0 1 8.9 3.8 8.7 8.7 0 1 0 20.2 15.1Z" strokeLinejoin="round"/>
          </svg>
        </button>
      </div>
    </div>
  </header>
}

function Choices({ name, label, options }: { name: string; label: string; options: readonly string[] }) {
  return <div className={`segmented ${name === "device" ? "device" : "number"}-options`} role="radiogroup" aria-label={label}>
    {options.map((option, i) => <label key={option}>
      <input type="radio" name={name} value={i} defaultChecked={i === 1}/><span>{option}</span>
    </label>)}
  </div>
}

function Devices({ lang }: Localized) {
  const t = copy[lang]
  const screen = (kind: string) => `/assets/${kind}-${lang}-{theme}.webp?v=${RELEASE}`
  return <div className="device-area">
    <div className="device-stage" aria-live="polite" aria-atomic="true">
      <noscript><div className="device-duo">
        <img className="device-screen" src={screen("duo").replace("{theme}", "light")} alt={t.duoAlt}/>
        <img className="device-bezel" src="/assets/iphone-duo-inner-landscape.webp" alt=""/>
      </div></noscript>
    </div>
    <template className="duo">
      <div className="device-duo">
        <img className="device-screen" data-src={screen("duo")} data-swapped={screen("duo-swapped")}
          data-normal-alt={t.duoAlt} data-swapped-alt={t.duoSwappedAlt} alt={t.duoAlt}/>
        <img className="device-bezel" src="/assets/iphone-duo-inner-landscape.webp" alt=""/>
      </div>
      <button className="swap-panels" title={t.swapPanels} aria-label={t.swapPanels}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M20 7H4M9 2L4 7l5 5M4 17h16m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>
    </template>
    <template className="phones">
      <div className="phone-pair">
        {(["game", "home"] as const).map((kind,i) => <div key={kind} className={`device device-${i ? "secondary" : "main"}`}>
          <img className="device-screen" data-src={screen(kind)} alt={t[`${kind}Alt`]}/>
          <img className="device-bezel" loading="lazy" src={`/assets/iphone-15-pro-${i ? "blue" : "black"}-titanium-portrait.png`} alt=""/>
        </div>)}
      </div>
    </template>
    <div className="device-controls">
      <Choices name="device" label={t.devicePreview} options={["iPhone","iPhone Duo"]}/>
    </div>
  </div>
}

function Home({ lang }: Localized) {
  const t = copy[lang], { region, width, alt } = t.badge
  const store = `${storeURL(lang)}?itscg=30200&itsct=apps_box_badge&mttnsubad=${APP_ID}`
  const badge = `/assets/app-store/${lang}-${region}`
  return <>
    <section className="hero">
      <div className="hero-copy">
        <p className="overline">iPhone · iPhone Duo · iPad</p>
        <h1>Noa Sudoku</h1>
        <p className="hero-title">{t.heroTitle}</p><p className="hero-body">{t.heroBody}</p>
        <a className="release-link" href="#whats-new">{t.sectionOverline} <span aria-hidden="true">↓</span></a>
      </div>
      <Devices lang={lang}/>
      <div className="hero-download">
        <a className="app-store-badge" href={store} target="_blank" rel="noreferrer">
          <img alt={alt} width={width} height="82" style={{width}} loading="lazy"
            src={`${badge}-black.svg`} data-light={`${badge}-black.svg`} data-dark={`${badge}-white.svg`}/>
        </a>
        <a className="hero-qr" href={STORE} target="_blank" rel="noreferrer">
          <img src="/assets/download-qr.jpg" loading="lazy" alt={t.qrAlt}/>
        </a>
      </div>
    </section>
    <section className="section simple-section" id="whats-new" aria-labelledby="release-heading">
      <div className="section-copy">
        <p className="overline">{t.sectionOverline}</p><h2 id="release-heading">{t.sectionTitle}</h2>
        <p>{t.sectionBody}</p><a className="section-more" href={pathFor("features", lang)}>{t.sectionMore} <span aria-hidden="true">→</span></a>
      </div>
      <div className="feature-list">
        {releaseHighlights.map((item,i) => <article key={item.id}>
          <span aria-hidden="true">{number(i)}</span><h3>{item[lang][0]}</h3><p>{item[lang][1]}</p>
          {item.id === "number-size" && <div className="number-preview">
            <div className="number-cells" aria-hidden="true"><span>4</span><span>7</span><span>9</span></div>
            <Choices name="number-size" label={t.sizePreview} options={t.sizeLabels}/>
          </div>}
        </article>)}
      </div>
    </section>
  </>
}

const visuals = ["no-ads", "difficulty", "records", "help", "notification", "icloud"]
function Marketing({ lang, page }: Localized & { page: "features" | "support" }) {
  const t = page === "features" ? featurePageContent[lang] : supportContent[lang]
  return <article className="document-page marketing-page">
    <header className="document-hero marketing-hero">
      <p className="overline">{t.overline}</p><h1>{t.title}</h1><p>{t.body}</p>
    </header>
    {"items" in t ? <div className="feature-showcase">
      {t.items.map(([title,body],i) => <section className="feature-row" key={title}>
        <span>{number(i)}</span><div><h2>{title}</h2><p>{body}</p></div>
        <div className="feature-visual" aria-hidden="true">
          <img src={`/assets/feature-illustrations/${lang}/${number(i)}-${visuals[i]}.png`} loading="lazy" alt=""/>
        </div>
      </section>)}
    </div> : <>
      <section className="support-contact">
        <div><h2>{t.contactTitle}</h2><p>{t.contactBody}</p></div>
        <a href={`mailto:${SUPPORT}`}>{t.emailLabel}</a>
      </section>
      <div className="qa-list">
        {t.questions.map(([q,a]) => <section key={q} className="qa-item"><h2>{q}</h2><p>{a}</p></section>)}
      </div>
    </>}
  </article>
}

function paragraph(text: string) {
  const emphasis = /(개인정보를 수집하지 않습니다|수집하지 않습니다|個人情報を収集しません|収集しません|意図的に収集することはありません|does not (?:knowingly )?collect)/
  return text.split(emphasis).map((s,i) => i%2 ? <strong className="policy-emphasis" key={i}>{s}</strong> : s)
}

function Privacy({ lang }: Localized) {
  const policy = policyContent[lang]
  return <article className="document-page">
    <header className="document-hero">
      <p className="overline">{copy[lang].privacyOverline}</p>
      <h1>{policy.title}</h1><p>{policy.updated}</p>
      {policy.intro.map(p => <p key={p}>{paragraph(p)}</p>)}
    </header>
    <div className="policy-list">
      {policy.sections.map(({title,content}) => <section key={title} className="policy-item">
        <h2>{title}</h2>
        {content.map((part,i) => {
          if (typeof part === "string") return <p key={i}>{paragraph(part)}</p>
          if ("email" in part) return <p key={i}>email: <a href={`mailto:${part.email}`}>{part.email}</a></p>
          return <ul key={i}>{part.map(item => <li key={item}>{item}</li>)}</ul>
        })}
      </section>)}
    </div>
  </article>
}

export function renderPage({ page, lang }: Route) {
  const body = page === "home" ? <Home lang={lang}/> : page === "privacy" ? <Privacy lang={lang}/> : <Marketing lang={lang} page={page}/>
  return renderToStaticMarkup(<>
    <Header page={page} lang={lang}/>
    <main>{body}</main>
    <footer className="site-footer"><p>{copyright}</p></footer>
  </>)
}
