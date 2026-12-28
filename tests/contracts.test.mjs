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

test("Every route ships all locales, usable metadata, policy contacts and matching assets", () => {
  for (const path of ["", "support/", "privacy/", "features/"]) {
    const html = readFileSync(`dist/${path}index.html`, "utf8")
    assert.match(html, /<title>Noa Sudoku/)
    assert.match(html, /<meta\s+name="description"\s+content="[^"]+"/)
    assert.match(html, /app-id=6756256696/)
    assert.doesNotMatch(html, /(?:undefined|<!--content-->|<!--meta-->)/)
    const icons = html.match(/<link [^>]*rel="(?:apple-touch-)?icon"[^>]*>/g) ?? []
    assert.ok(icons.some(tag => tag.includes("/favicon.ico")))
    for (const [rel, size] of [["icon", 32], ["apple-touch-icon", 180]]) {
      const tag = icons.find(link => link.includes(`rel="${rel}"`) && link.includes(`sizes="${size}x${size}"`))
      assert.ok(tag, `${path} missing ${size}px ${rel}`)
      const png = readFileSync("dist/" + tag.match(/href="\/([^"?]+)/)[1])
      assert.equal(png.toString("ascii", 1, 4), "PNG")
      assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [size, size])
    }
    for (const lang of langs) {
      assert.equal(html.split(`<template lang="${lang}"`).length, 2)
      assert.ok(html.includes(copy[lang].nav.home))
      if (!path) {
        assert.ok(html.includes(releaseHighlights[0][lang][0]))
        for (const value of [RELEASE, "7,500", "1,500", "3,500"]) assert.ok(html.includes(value))
      }
      if (path === "support/") assert.ok(html.includes(supportContent[lang].contactTitle))
      if (path === "privacy/") assert.ok(html.includes(policyContent[lang].title))
    }
    if (["support/", "privacy/"].includes(path)) assert.match(html, /href="mailto:iam@xoghks.com"/)
    for (const [, file] of html.matchAll(/(?:href|src|data-(?:swapped|light|dark))="\/([^"?#]+)(?:\?[^"]*)?"/g)) {
      for (const theme of themes) assert.ok(existsSync("dist/" + file.replace("{theme}", theme)), file)
    }
  }
})
