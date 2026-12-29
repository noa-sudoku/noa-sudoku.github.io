import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync, existsSync } from "node:fs"
import { initialLanguage, initialTheme, preference } from "../src/preferences.ts"
import { RELEASE, copy, releaseHighlights, supportContent, policyContent } from "../src/content.ts"

const langs = ["ko", "en", "ja"]
const themes = ["light", "dark"]
const invalid = [null, "", "JA", " en ", "ko-KR", "kot", "ja2", "constructor", "__proto__", "0", "☀", "dark\0"]

test("Valid saved settings win. Otherwise use a whole language subtag or fall back to English.", () => {
  for (const locale of [...langs, "es", "zh", "kok", "jam", ""]) {
    for (const suffix of ["", "-JP", "_kr", "-Latn-US", "-123"]) {
      for (const saved of [...invalid, ...themes, ...langs]) {
        const fallback = langs.includes(locale) ? locale : "en"
        const actual = initialLanguage(saved, locale.toUpperCase() + suffix)
        assert.equal(actual, langs.includes(saved) ? saved : fallback)
        assert.equal(initialLanguage(actual, "ja"), actual)
        for (const dark of [false, true]) {
          const value = initialTheme(saved, dark)
          assert.equal(value, themes.includes(saved) ? saved : dark ? "dark" : "light")
          assert.equal(initialTheme(value, !dark), value)
        }
      }
    }
  }
})

test("Storage denial, quota failures and normal round trips are independent", t => {
  const original = Object.getOwnPropertyDescriptor(globalThis, "localStorage")
  t.after(() => {
    if (original) Object.defineProperty(globalThis, "localStorage", original)
    else delete globalThis.localStorage
  })
  for (const failed of ["getter", "read", "write", "none"]) {
    const store = new Map()
    function check(stage) { if (failed === stage) throw new Error(stage) }
    Object.defineProperty(globalThis, "localStorage", { configurable: true, get() {
      check("getter")
      return {
        getItem(key) { check("read"); return store.get(key) ?? null },
        setItem(key, value) { check("write"); store.set(key, value) }
      }
    }})
    for (const lang of langs) for (const theme of themes) {
      preference("noa-lang", lang)
      preference("noa-theme", theme)
      assert.equal(preference("noa-lang"), failed === "none" ? lang : null)
      assert.equal(preference("noa-theme"), failed === "none" ? theme : null)
    }
  }
})

const origin = "https://noa-sudoku.github.io"
const paths = ["", "features/", "privacy/", "support/"]
const route = (lang, path) => (lang === "ko" ? "/" : "/" + lang + "/") + path
const load = (lang, path) => readFileSync("dist" + route(lang, path) + "index.html", "utf8")
const jsonLD = html => JSON.parse(html.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1])

test("Canonical paths, reciprocal language links, sitemap and crawler policy agree", () => {
  const sitemap = readFileSync("dist/sitemap.xml", "utf8")
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1])
  const robots = readFileSync("dist/robots.txt", "utf8")
  assert.match(robots, /^User-agent: \*\s+Allow: \/$/m)
  assert.doesNotMatch(robots, /^Disallow:\s*\//mi)
  assert.ok(robots.includes("Sitemap: " + origin + "/sitemap.xml"))
  const expected = [], titles = new Set(), descriptions = new Set()
  for (const path of paths) for (const lang of langs) {
    const url = origin + route(lang, path), html = load(lang, path)
    expected.push(url)
    const head = html.split("</head>")[0]
    assert.deepEqual([...head.matchAll(/<link rel="canonical" href="([^"]+)"/g)].map(m => m[1]), [url])
    const links = [...head.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/gi)]
    assert.equal(links.length, 4)
    for (const code of [...langs, "x-default"]) {
      assert.equal(links.find(m => m[1] === code)?.[2], origin + route(code === "x-default" ? "en" : code, path))
    }
    const title = head.match(/<title>(Noa Sudoku[^<]+)<\/title>/)[1]
    const desc = head.match(/<meta name="description" content="([^"]+)"/)[1]
    titles.add(title)
    descriptions.add(desc)
    for (const [key, value] of Object.entries({title, description: desc, url, image: origin + "/assets/app-icon.png"})) {
      assert.ok(head.includes(`property="og:${key}" content="${value}"`), url + " " + key)
    }
    assert.match(head, /name="twitter:card" content="summary"/)
    const schema = jsonLD(head)
    assert.equal(schema.url, url)
    assert.equal(schema.inLanguage, lang)
    assert.equal(schema.name, title)
    assert.equal(schema.description, desc)
  }
  assert.equal(titles.size, 12)
  assert.equal(descriptions.size, 12)
  assert.deepEqual(urls.sort(), expected.sort())
})

test("All localized pages have one live heading, usable links, policy contacts and matching assets", () => {
  for (const path of paths) for (const lang of langs) {
    const html = load(lang, path)
    assert.ok(html.includes(`<html lang="${lang}">`))
    assert.match(html, /app-id=6756256696/)
    assert.doesNotMatch(html, /(?:undefined|<!--content-->|<!--meta-->|__LANG__|<template lang=)/)
    const visible = html.split("<body>")[1].replace(/<template\b[^>]*>[\s\S]*?<\/template>/g, "")
    assert.equal((visible.match(/<h1\b/g) || []).length, 1)
    assert.ok(visible.includes(copy[lang].nav.home))
    for (const page of paths) assert.ok(visible.includes(`href="${route(lang, page)}"`))
    for (const code of langs) assert.ok(visible.toLowerCase().includes(`hreflang="${code}" href="${route(code, path)}"`))
    const icons = html.match(/<link [^>]*rel="(?:apple-touch-)?icon"[^>]*>/g) ?? []
    assert.ok(icons.some(tag => tag.includes("/favicon.ico")))
    for (const [rel, size] of [["icon", 32], ["apple-touch-icon", 180]]) {
      const tag = icons.find(link => link.includes(`rel="${rel}"`) && link.includes(`sizes="${size}x${size}"`))
      assert.ok(tag, `${path} missing ${size}px ${rel}`)
      const png = readFileSync("dist/" + tag.match(/href="\/([^"?]+)/)[1])
      assert.equal(png.toString("ascii", 1, 4), "PNG")
      assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [size, size])
    }
    if (!path) {
      assert.ok(visible.includes(releaseHighlights[0][lang][0]))
      for (const value of [RELEASE, "7,500", "1,500", "3,500"]) assert.ok(visible.includes(value))
      const app = jsonLD(html).about
      assert.equal(app["@type"], "SoftwareApplication")
      assert.deepEqual(app.operatingSystem, ["iOS", "iPadOS"])
      assert.equal(app.offers.price, 0)
      assert.equal(app.offers.priceCurrency, {ko:"KRW",en:"USD",ja:"JPY"}[lang])
      assert.equal(app.installUrl, `https://apps.apple.com/${copy[lang].badge.region}/app/id6756256696`)
      assert.ok(visible.includes(`href="${app.installUrl}?`))
      assert.ok(visible.includes(`src="/assets/app-store/${lang}-${copy[lang].badge.region}-black.svg"`))
    }
    if (path === "support/") {
      assert.ok(visible.includes(supportContent[lang].contactTitle))
      const schema = jsonLD(html)
      assert.equal(schema["@type"], "FAQPage")
      const questions = schema.mainEntity.map(q => [q.name, q.acceptedAnswer.text])
      assert.deepEqual(questions, supportContent[lang].questions)
      for (const [q, a] of questions) assert.ok(visible.includes(`<h2>${q}</h2><p>${a}</p>`))
    }
    if (path === "privacy/") assert.ok(visible.includes(policyContent[lang].title))
    if (["support/", "privacy/"].includes(path)) assert.match(visible, /href="mailto:iam@xoghks.com"/)
    for (const [, file] of html.matchAll(/(?:href|src|data-(?:swapped|light|dark))="\/([^"?#]+)(?:\?[^"]*)?"/g)) {
      for (const theme of themes) assert.ok(existsSync("dist/" + file.replace("{theme}", theme)), file)
    }
  }
})
