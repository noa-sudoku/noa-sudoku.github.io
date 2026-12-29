import { test, before, after } from "node:test"
import { createRequire } from "node:module"
import assert from "node:assert/strict"
import { preview } from "vite"
import { RELEASE } from "../src/content.ts"

const { webkit } = createRequire(import.meta.url)(process.env.PW || "playwright")
const languages = ["ko", "en", "ja"]
const themes = ["light", "dark"]
const poses = [[382,580], [594,368], [385,571], [951,585], [951,537], [669,819], [669,867]]
let browser, server, origin
const home = lang => origin + (lang === "ko" ? "/" : "/" + lang + "/")

before(async () => {
  server = await preview({ preview: { host: "127.0.0.1", port: 0, open: false }, logLevel: "error" })
  origin = "http://127.0.0.1:" + server.httpServer.address().port
  browser = await webkit.launch()
})
after(async () => {
  await browser?.close()
  await server?.close()
})

async function open(t, locale, colorScheme, viewport = { width: 1280, height: 820 }, javaScriptEnabled = true) {
  const p = await browser.newPage({ locale, viewport, colorScheme, javaScriptEnabled, reducedMotion: "reduce", hasTouch: true })
  const errors = []
  p.setDefaultTimeout(8000)
  p.on("pageerror", error => errors.push(error.message))
  p.on("response", r => { if (r.status() >= 400) errors.push(r.url()) })
  // Keep CI independent of third-party fonts. Check fallback typography as well.
  await p.route("https://cdn.jsdelivr.net/**", route => route.fulfill({ contentType: "text/css", body: "" }))
  t.after(async () => { await p.close(); assert.deepEqual(errors, []) })
  return p
}

test("The first control works before a delayed font stylesheet arrives", async t => {
  const p = await open(t, "ko", "light", { width: 382, height: 580 })
  let release
  const blocked = new Promise(resolve => { release = resolve })
  const pattern = "https://cdn.jsdelivr.net/**"
  await p.route(pattern, async route => { await blocked; await route.fallback() })
  try {
    const requested = p.waitForRequest(pattern)
    await p.goto(origin, {waitUntil: "commit"})
    await requested
    const swap = p.locator(".swap-panels")
    await swap.tap()
    assert.equal(await swap.getAttribute("aria-pressed"), "true")
  } finally {
    release()
  }
  await p.waitForLoadState("load")
})

for (const failure of ["getter", "read", "write"]) {
  test("Denied " + failure + " still permits navigation and in-page changes", async t => {
    const p = await open(t, "ja-JP", "dark")
    await p.addInitScript(mode => {
      function deny() { throw new DOMException("Storage unavailable", "SecurityError") }
      if (mode === "getter") Object.defineProperty(window, "localStorage", { get: deny })
      else Storage.prototype[mode === "read" ? "getItem" : "setItem"] = deny
    }, failure)
    await p.goto(home("ja"))
    await p.locator("h1").waitFor()
    assert.equal(await p.locator("html").getAttribute("lang"), "ja")
    await p.locator(".theme-switch").click()
    await p.locator('.language-switch a[lang="en"]').click()
    await p.waitForURL(home("en"))
    assert.equal(await p.locator("html").getAttribute("data-theme"), "light")
    assert.equal(await p.locator("html").getAttribute("lang"), "en")
    await p.locator('.page-tabs [href="/en/support/"]').click()
    await p.locator('.support-contact a[href^="mailto:"]').waitFor()
  })
}

test("Drawer focus, dismissal, rotation and deep links", async t => {
  const p = await open(t, "ko", "light", { width: 382, height: 580 })
  await p.goto(origin + "/#whats-new")
  const heading = await p.locator("#release-heading").boundingBox()
  assert.ok(heading.y >= 0 && heading.y + heading.height < 580)
  const button = p.locator(".menu-button")
  for (const close of ["Escape", "tap", "rotate"]) {
    await button.tap()
    await p.locator(".site-menu").waitFor({ state: "visible" })
    assert.equal(await p.locator("main").evaluate(el => el.inert), true)
    await p.locator(".theme-switch").focus()
    await p.keyboard.press("Tab")
    assert.equal(await p.evaluate(() => !!document.activeElement.closest("main, footer")), false)
    if (close === "Escape") {
      await p.keyboard.press(close)
      assert.ok(await button.evaluate(el => document.activeElement === el))
    } else if (close === "rotate") await p.setViewportSize({ width: 1200, height: 800 })
    else await button.tap()
    await p.waitForFunction(() => !document.querySelector("main").inert)
    assert.equal(await button.getAttribute("aria-expanded"), "false")
    await p.setViewportSize({width: 382, height: 580})
    assert.equal(await p.locator(".site-menu").isVisible(), false)
  }
})

for (const start of languages) for (const scheme of themes) {
  test(`${start} ${scheme}: all sizes, languages, device choices and swap states`, async t => {
    const p = await open(t, start, scheme)
    const assets = []
    p.on("request", req => assets.push(new URL(req.url()).pathname))
    await p.goto(home(start))
    await p.locator(".device-duo").waitFor()
    assert.ok(!assets.some(url => /duo-swapped|iphone-15|\/(game|home)-/.test(url)))
    const check = async (lang, theme, kinds) => {
      const active = await p.evaluate(async () => {
        const images = [...document.querySelectorAll(".device-screen")]
        await Promise.all(images.map(i => i.decode()))
        return images.map(i => [i.getAttribute("src"), i.naturalWidth, i.naturalHeight, i.alt.length > 4])
      })
      const duo = kinds.length === 1
      assert.deepEqual(active, kinds.map(k => [`/assets/${k}-${lang}-${theme}.webp?v=${RELEASE}`,
        duo ? 2853 : 1178, duo ? 2007 : 2556, true]))
      assert.equal(await p.locator(".swap-panels").count(), Number(duo))
      if (duo) assert.equal(await p.locator(".swap-panels").getAttribute("aria-pressed"), String(kinds[0] === "duo-swapped"))
    }
    const device = name => p.getByRole("radio", {name, exact:true}).check()
    const swap = () => p.locator(".swap-panels").click()
    await check(start, scheme, ["duo"])
    const screen = p.locator(".device-screen")
    const originalAlt = await screen.getAttribute("alt")
    const originalSrc = await screen.getAttribute("src")
    await swap()
    await check(start, scheme, ["duo-swapped"])
    assert.notEqual(await screen.getAttribute("alt"), originalAlt)
    // In these 2853 × 2007 captures the entire board moves 932px, including its selection.
    const gridDifference = await screen.evaluate(async (swapped, src) => {
      const original = new Image()
      original.src = src
      await original.decode()
      const canvas = document.createElement("canvas")
      canvas.width = canvas.height = 1580
      const ctx = canvas.getContext("2d", {willReadFrequently: true})
      function grid(image, x) {
        ctx.drawImage(image, -x, -258)
        return ctx.getImageData(0, 0, 1580, 1580).data
      }
      const left = grid(original, 44), right = grid(swapped, 976)
      let edge = 0, inside = 0
      for (let i = 0; i < left.length; i++) {
        if (left[i] === right[i]) continue
        const x = (i >> 2) % 1580, y = Math.floor(i / (1580 * 4))
        if (x < 4 || y < 4 || x >= 1576 || y >= 1576) edge = Math.max(edge, Math.abs(left[i] - right[i]))
        else inside++
      }
      return {edge, inside}
    }, originalSrc)
    assert.equal(gridDifference.inside, 0, "Numbers or selection changed")
    assert.ok(gridDifference.edge <= 4, "Outer grid edge changed: " + gridDifference.edge)
    let theme = scheme
    for (const i of [2, 0, 1]) {
      await p.locator(".number-options input").nth(i).check()
      const lang = languages[(languages.indexOf(start) + i) % languages.length]
      await p.locator(`.language-switch [lang="${lang}"]`).click()
      await p.locator(".theme-switch").click()
      theme = theme === "light" ? "dark" : "light"
      await check(lang, theme, ["duo-swapped"])
      const digit = [20,23,27][i]
      const sizes = await p.locator(".number-cells span").evaluateAll(ns => ns.map(n => parseFloat(getComputedStyle(n).fontSize)))
      assert.deepEqual(sizes, [+(digit*1.08).toFixed(2), digit, +(digit*1.08).toFixed(2)])
      const stage = () => p.locator(".device-controls").evaluate(el => el.getBoundingClientRect().top + scrollY)
      const before = await stage()
      await device("iPhone")
      await check(lang, theme, ["game", "home"])
      assert.ok(Math.abs(before - await stage()) < 1)
      await device("iPhone Duo")
      await check(lang, theme, ["duo-swapped"])
      const store = new URL(await p.locator(".app-store-badge").getAttribute("href"))
      assert.equal(store.origin + store.pathname, `https://apps.apple.com/${({ko:"kr",ja:"jp",en:"us"})[lang]}/app/id6756256696`)
    }
    await swap()
    await check(languages[(languages.indexOf(start)+1)%3], theme, ["duo"])
  })
}

test("Cancelling a press never commits a swap. Keyboard activation still toggles it.", async t => {
  const p = await open(t, "en", "dark")
  const requests = []
  p.on("request", r => { if (r.url().includes("/duo-swapped-")) requests.push(r.url()) })
  await p.goto(home("en"))
  const button = p.locator(".swap-panels"), screen = p.locator(".device-screen")
  const original = await screen.getAttribute("src")
  const { x, y } = await button.boundingBox()
  await p.mouse.move(x + 20, y + 20)
  assert.deepEqual(requests, [])
  const pending = p.waitForRequest("**/duo-swapped-en-dark.webp?*")
  await p.mouse.down()
  await pending
  await p.mouse.move(10, 10)
  await p.mouse.up()
  assert.equal(await button.getAttribute("aria-pressed"), "false")
  assert.equal(await screen.getAttribute("src"), original)
  await button.press("Space")
  assert.equal(await button.getAttribute("aria-pressed"), "true")
  await screen.evaluate(im => im.decode())
  await button.press("Enter")
  assert.equal(await screen.getAttribute("src"), original)
})

test("Localized illustrations retain transparency, thin white outlines and readable contrast", async t => {
  const p = await open(t, "ko", "light")
  await p.goto(origin + "/features/")
  for (const lang of languages) {
    await p.locator(`.language-switch [lang="${lang}"]`).click()
    // At the largest width before the breakpoint, the 8% bleed uses the most margin.
    await p.setViewportSize({width: 640, height: 760})
    const pictures = await p.locator(".feature-row img").evaluateAll(async images => {
      const data = []
      for (const im of images) {
        im.scrollIntoView({block: "center", behavior: "instant"})
        await new Promise(done => requestAnimationFrame(done))
        if (!im.complete) await new Promise((done, fail) => {
          im.addEventListener("load", done, {once: true})
          im.addEventListener("error", fail, {once: true})
        })
        // Read the decoded source PNG independently of WebKit's composited layer.
        const response = await fetch(im.currentSrc)
        const bitmap = await createImageBitmap(await response.blob())
        const canvas = document.createElement("canvas")
        canvas.width = bitmap.width
        canvas.height = bitmap.height
        const ctx = canvas.getContext("2d", {willReadFrequently: true})
        ctx.drawImage(bitmap, 0, 0)
        bitmap.close()
        const pixels = ctx.getImageData(0,0,1600,900).data
        let clear = 0, white = 0, left = canvas.width, right = 0
        for (let j = 0; j < pixels.length; j += 4) {
          if (!pixels[j+3]) { clear++; continue }
          const x = (j / 4) % canvas.width
          left = Math.min(left, x)
          right = Math.max(right, x+1)
          if (pixels[j+3] > 155 && Math.min(pixels[j],pixels[j+1],pixels[j+2]) > 245) white++
        }
        const r = im.getBoundingClientRect()
        const visible = r.left + r.width*left/1600 >= 0 && r.left + r.width*right/1600 <= innerWidth
        canvas.width = 0
        data.push({src: im.src, size: [im.naturalWidth, im.naturalHeight], clear, white, visible})
      }
      return data
    })
    await p.setViewportSize({width: 1280, height: 820})
    assert.equal(pictures.length, 6)
    for (const [i, pic] of pictures.entries()) {
      assert.ok(pic.src.includes(`/feature-illustrations/${lang}/0${i+1}-`))
      assert.deepEqual(pic.size, [1600,900])
      assert.ok(pic.visible, "cropped illustration " + pic.src)
      assert.ok(pic.clear > 0.75 * 1600*900 && pic.clear < 0.98 * 1600*900, JSON.stringify(pic))
      assert.ok(pic.white > 100 && pic.white < 0.008 * 1600*900, pic.src)
    }
    for (const dark of [true, false]) {
      await p.locator(".theme-switch").click()
      assert.ok(await p.locator(".feature-row img").evaluateAll((imgs, d) =>
        imgs.every(im => getComputedStyle(im).filter.includes("invert") === d), dark))
    }
  }
})


// Exercise both sides of each CSS breakpoint plus a reproducible stream of
// nonstandard split windows. A short page may scroll but must not clip a side.
function viewports(seed) {
  const random = n => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed % n
  }
  const boundaries = [320, 559, 560, 640, 641, 759, 760, 960, 961, 1440]
  return [...poses, ...boundaries.map((w,i) => [w, [568,720,721,481,500,501][i%6]]),
    ...Array.from({length:12}, () => [320+random(851),320+random(701)])]
}

function layout({width:w, height:h, book, stand}) {
  const failures = []
  const all = selector => [...document.querySelectorAll(selector)]
  function check(ok, item) { if (!ok) failures.push(item) }
  const rect = el => el.getBoundingClientRect()
  check(document.documentElement.scrollWidth === w, "horizontal scroll")
  for (const element of all("main :is(h1,h2,h3,p,li,a,button,label,.feature-visual,.device-area),footer p")) {
    if (!element.getClientRects().length) continue
    const r = rect(element)
    const name = element.className || element.textContent.slice(0,24)
    check(r.left >= -.5 && r.right <= w+.5, "outside " + name)
    if (element.clientWidth && !element.matches(".feature-visual")) check(element.scrollWidth <= element.clientWidth+2, "overflow " + name)
    if (book) check(r.right <= w/2-7 || r.left >= w/2+7, "book crease " + name)
    if (document.documentElement.lang === "ja" && element.matches("h1,h2,h3,p,li,a,button")) {
      check(getComputedStyle(element).wordBreak === "normal", "Japanese wrap " + name)
    }
  }
  for (const list of all(".feature-list,.feature-showcase,.qa-list,.policy-list")) {
    const children = [...list.children]
    children.forEach((row,i) => check((parseFloat(getComputedStyle(row).borderBottomWidth)>0)
      === (i < children.length-1), "divider " + i))
  }
  for (const el of all(".feature-visual")) {
    const r = rect(el)
    check(Math.abs(r.width * 9/16 - r.height) < 1, "artwork ratio")
    if (w <= 640) {
      const image = rect(el.querySelector("img"))
      check(r.width >= w-25 && Math.abs(image.width - r.width*1.08) < 1, "artwork width")
    }
  }
  for (const el of all(".device-duo")) {
    const frame = rect(el), display = rect(el.querySelector(".device-screen"))
    const inset = frame.width * 120 / 3093
    const offsets = [display.left-frame.left, frame.right-display.right, display.top-frame.top, frame.bottom-display.bottom]
    check(offsets.every(value => Math.abs(value-inset) < .21), "display registration")
    const controls = rect(document.querySelector(".device-controls"))
    check(Math.abs(controls.left + controls.width/2 - (frame.left + frame.width/2)) < .5, "controls centered")
    check(controls.top >= frame.bottom, "controls overlap")
    if (stand) {
      const download = rect(document.querySelector(".hero-download"))
      check(download.bottom + scrollY < stand-7 && frame.top+scrollY > stand+7, "stand crease")
    }
    if (book || stand || (w===382 && h===580) || (w===594 && h===368)) {
      check(controls.bottom + scrollY <= h+1, "controls below viewport")
    }
  }
  return failures
}

for (const [i, lang] of languages.entries()) {
  test(`${lang}: margins, fold gaps, illustration scale and dividers across all routes`, async t => {
    const p = await open(t, lang, themes[i%2])
    const seed = Number(process.env.SEED || 20261229) + i
    const violations = []
    for (const route of ["/", "/features/", "/privacy/", "/support/"]) {
      await p.goto(home(lang) + route.slice(1))
      await p.locator("main h1").waitFor()
      for (const [width,height] of viewports(seed)) {
        await p.setViewportSize({width,height})
        const book = width === 951 && [537,585].includes(height)
        const stand = width === 669 && ({819:343.5,867:391.5})[height]
        const failures = await p.evaluate(layout,{width,height,book,stand})
        if (failures.length) violations.push({route,width,height,failures})
      }
    }
    t.diagnostic(`${4*viewports(seed).length} layouts, seed ${seed}`)
    assert.deepEqual(violations, [])
  })
}

test("Viewport and content width may differ by a scrollbar", async t => {
  const p = await open(t, "ja", "light")
  await p.goto(home("ja"))
  // Reserve the same gutter on runners whose system scrollbars normally overlay the page.
  for (const gutter of [0.5, 12, 17, 24]) {
    await p.locator("body").evaluate((el, n) => { el.style.width = `calc(100% - ${n}px)` }, gutter)
    for (const [width,height] of [[560,820], [571,420], [665,415], [951,585]]) {
      await p.setViewportSize({width,height})
      const dimensions = await p.locator(".hero").evaluate(hero => {
        const rect = cls => hero.querySelector(cls).getBoundingClientRect()
        const title = rect("h1"), preview = rect(".device-area")
        const columns = getComputedStyle(hero).gridTemplateColumns.split(" ").map(parseFloat)
        return { gap: preview.top-title.bottom, columns }
      })
      if (width-gutter < 560) assert.ok(dimensions.gap >= 0, "preview below the title")
      if (width-gutter >= 641) {
        const [a,b] = dimensions.columns
        assert.ok(Math.abs(a-b) < .1, JSON.stringify({width, gutter, a, b}))
      }
    }
  }
})

test("Static pages work without JavaScript, including compact navigation and store badges", async t => {
  for (const lang of languages) {
    const p = await open(t, "es", "light", {width: 382, height: 580}, false)
    for (const path of ["", "features/", "support/", "privacy/"]) {
      const url = home(lang) + path
      const response = await p.goto(url)
      assert.equal(response.status(), 200)
      assert.equal(p.url(), url)
      assert.equal(await p.locator("html").getAttribute("lang"), lang)
      assert.equal(await p.locator('link[rel="canonical"]').getAttribute("href"), url.replace(origin,"https://noa-sudoku.github.io"))
      assert.equal(await p.locator("main h1:visible").count(), 1)
      assert.ok((await p.locator("main").innerText()).length > 120)
      assert.equal(await p.locator(".page-tabs a:visible").count(), 4)
      assert.equal(await p.locator(".language-switch a:visible").count(), 3)
      assert.equal(await p.locator("button:visible").count(), 0)
      if (!path) {
        assert.ok(await p.locator(".app-store-badge img").evaluate(im => im.complete && im.naturalWidth > 0))
        assert.ok(await p.locator(".device-duo img.device-screen").evaluate(im => im.naturalWidth === 2853))
      }
      if (path === "support/") {
        const data = JSON.parse(await p.locator('script[type="application/ld+json"]').textContent())
        const visible = await p.locator(".qa-item").evaluateAll(rows => rows.map(r => [r.querySelector("h2").innerText,r.querySelector("p").innerText]))
        assert.deepEqual(data.mainEntity.map(q=>[q.name, q.acceptedAnswer.text]), visible)
      }
    }
    await p.locator(".page-tabs a").nth(1).click()
    assert.equal(p.url(), home(lang) + "features/")
    const next = languages[(languages.indexOf(lang)+1)%3]
    await p.locator(`.language-switch [lang="${next}"]`).click()
    assert.equal(p.url(), home(next) + "features/")
  }
})

test("Compact language links keep the current section and drawer, shared URLs win over storage", async t => {
  const p = await open(t, "ja-JP", "dark", {width: 320, height: 568})
  await p.goto(origin)
  const shortcut = await p.locator(".language-shortcut").boundingBox()
  const title = await p.locator("h1").boundingBox()
  assert.ok(shortcut.y + shortcut.height <= title.y)
  await p.setViewportSize({width: 382, height: 580})
  await p.goto(origin + "/#whats-new")
  assert.equal(await p.locator("html").getAttribute("lang"), "ko")
  await p.locator(".language-shortcut").tap()
  await p.waitForURL(home("ja") + "#whats-new")
  await p.locator(".menu-button").tap()
  await p.locator('.language-switch [lang="en"]').tap()
  await p.waitForURL(home("en") + "#whats-new")
  assert.ok(await p.locator(".site-menu").isVisible())
  assert.equal(await p.locator("main").evaluate(el => el.inert), true)
  await p.keyboard.press("Escape")
  await p.goto(home("ja") + "support/")
  assert.equal(await p.locator("html").getAttribute("lang"), "ja")
  assert.equal(await p.locator(".language-shortcut").getAttribute("lang"), "en")
  await p.locator(".language-shortcut").tap()
  await p.waitForURL(home("en") + "support/")
  await p.goBack()
  assert.equal(p.url(), home("ja") + "support/")
  assert.equal(await p.locator("html").getAttribute("lang"), "ja")
})

test("Every preview state and one-step action, then a reload and a route change", async t => {
  const p = await open(t, "ko", "light")
  const check = ({lang, theme, size, device, swapped}) => {
    const q = s => document.querySelector(s)
    const expected = device ? [swapped ? "duo-swapped" : "duo"] : ["game", "home"]
    const screens = [...document.querySelectorAll(".device-screen")]
    if (q('input[name="number-size"]:checked').value !== String(size)
      || q('input[name="device"]:checked').value !== String(device)
      || q('.language-switch [aria-current]').lang !== lang
      || q(".theme-switch").ariaPressed !== String(theme === "dark")
      || q(".swap-panels")?.ariaPressed !== (device ? String(swapped) : undefined)
      || document.documentElement.lang !== lang || document.documentElement.dataset.theme !== theme
      || screens.length !== expected.length
      || screens.some((im,i) => !im.src.includes(`/assets/${expected[i]}-${lang}-${theme}.webp`))) {
      throw Error(JSON.stringify({lang, theme, size, device, swapped}))
    }
  }
  const act = ([key, value]) => {
    const button = {theme: ".theme-switch", swapped: ".swap-panels",
      device: `input[name="device"][value="${value}"]`, size: `input[name="number-size"][value="${value}"]`}[key]
    document.querySelector(button).click()
  }
  const change = async (key, value) => {
    if (key !== "lang") return p.evaluate(act, [key, value])
    await p.locator(`.language-switch [lang="${value}"]`).click()
    await p.waitForURL(home(value))
  }
  let states = 0, transitions = 0
  for (const lang of languages) {
    await p.goto(home(lang))
    for (const theme of themes) for (const swapped of [false,true]) {
      for (const size of [2,1,0]) for (const device of [0,1]) {
        const state = {lang, theme, size, device, swapped}
        await p.evaluate(({theme,swapped,device,size}) => {
          const q = s => document.querySelector(s)
          q('input[name="device"][value="1"]').click()
          if (q(".swap-panels").ariaPressed !== String(swapped)) q(".swap-panels").click()
          if (document.documentElement.dataset.theme !== theme) q(".theme-switch").click()
          q(`input[name="number-size"][value="${size}"]`).click()
          q(`input[name="device"][value="${device}"]`).click()
        }, state)
        await p.evaluate(check, state)
        states++
        const next = {lang: languages, theme: [theme === "light" ? "dark" : "light"],
          size: [0,1,2], device: [0,1], swapped: device ? [!swapped] : []}
        for (const [key, values] of Object.entries(next)) for (const v of values) {
          await change(key, v)
          const changed = { ...state, [key]: v }
          await p.evaluate(check, changed)
          if (!changed.device) {
            await change("device", 1)
            await p.evaluate(check, {...changed, device:1})
            await change("device", 0)
          }
          await change(key, state[key])
          await p.evaluate(check, state)
          transitions++
        }
      }
    }
  }
  assert.deepEqual({states, transitions}, {states: 72, transitions: 684})
  await p.reload()
  await p.locator("h1").waitFor()
  assert.equal(await p.locator("html").getAttribute("lang"), "ja")
  assert.equal(await p.locator("html").getAttribute("data-theme"), "dark")
  await p.locator('.page-tabs [href="/ja/privacy/"]').click()
  await p.locator(".policy-list").waitFor()
  assert.equal(await p.locator("html").getAttribute("lang"), "ja")
  assert.equal(await p.locator("html").getAttribute("data-theme"), "dark")
})
