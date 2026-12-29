import { initialLanguage, initialTheme, preference, type Lang } from "./preferences"

const html = document.documentElement
const root = document.querySelector<HTMLElement>("#root")!
const find = <T extends HTMLElement = HTMLElement>(selector: string) => root.querySelector<T>(selector)!
const template = (selector: string) => document.querySelector<HTMLTemplateElement>(selector)!
const menuIsOpen = () => !!root.querySelector(".site-header.is-open")
const savedTheme = preference("noa-theme")
const savedLang = preference("noa-lang")
// A one-use fragment preserves the preview on real language links even when storage is disabled.
const transfer = location.hash.startsWith("#display=") ? new URLSearchParams(location.hash.slice(1)) : null
let theme = initialTheme(transfer?.get("display") ?? savedTheme, matchMedia("(prefers-color-scheme: dark)").matches)
let swapped = transfer?.has("swapped") ?? false

function screenURL(img: HTMLImageElement, reversed: boolean) {
  return (reversed ? img.dataset.swapped : img.dataset.src)!.replace("{theme}", theme)
}

function updateScreens() {
  const swap = root.querySelector(".swap-panels")
  swap?.setAttribute("aria-pressed", String(swapped))
  for (const img of root.querySelectorAll<HTMLImageElement>(".device-screen")) {
    const d = img.dataset
    if (swap) img.alt = (swapped ? d.swappedAlt : d.normalAlt)!
    img.src = screenURL(img, !!swap && swapped)
  }
}

function showDevice() {
  const duo = find<HTMLInputElement>('input[name="device"]:checked').value === "1"
  const content = template(duo ? ".duo" : ".phones").content.cloneNode(true) as DocumentFragment
  root.querySelector(".swap-panels")?.remove()
  const swap = content.querySelector("button")
  if (swap) {
    find(".device-controls").append(swap)
    // Decode during the press. Only a click commits the swap, including keyboard clicks.
    swap.onpointerdown = event => {
      if (!event.isPrimary || event.button !== 0) return
      const next = new Image()
      next.src = screenURL(find<HTMLImageElement>(".device-screen"), !swapped)
      void next.decode().catch(() => {}) // Normal image loading still works on click.
    }
    swap.onclick = () => { swapped = !swapped; updateScreens() }
  }
  find(".device-stage").replaceChildren(content)
  updateScreens()
}

function showTheme() {
  html.dataset.theme = theme
  const button = find(".theme-switch")
  button.setAttribute("aria-pressed", String(theme === "dark"))
  const text = find(".theme-switch span")
  text.textContent = text.dataset[theme]!
  for (const img of root.querySelectorAll<HTMLImageElement>("img[data-light]")) img.src = img.dataset[theme]!
  updateScreens()
}

function menu(open: boolean) {
  const button = find(".menu-button"), text = find(".menu-button span")
  find(".site-header").classList.toggle("is-open", open)
  button.setAttribute("aria-expanded", String(open))
  text.textContent = (open ? text.dataset.close : text.dataset.open)!
  find("main").inert = find("footer").inert = open
}

// A shared URL always opens in its own language. Offer the visitor's preferred
// language directly on compact screens where the regular links are in the menu.
const preferred = initialLanguage(savedLang, navigator.language)
const languages = find(".language-switch")
if (preferred !== html.lang) {
  const shortcut = find<HTMLAnchorElement>(`.language-switch [lang="${preferred}"]`).cloneNode(true) as HTMLAnchorElement
  shortcut.className = "language-shortcut"
  shortcut.textContent = shortcut.getAttribute("aria-label")
  find(".site-header").append(shortcut)
}
for (const link of root.querySelectorAll<HTMLAnchorElement>("a[hreflang]")) {
  link.onclick = event => {
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    preference("noa-lang", link.lang as Lang)
    if (link.lang === html.lang) {
      root.querySelector(".language-shortcut")?.remove()
      return
    }
    const state = new URLSearchParams({ display: theme })
    if (menuIsOpen()) state.set("menu", "1")
    if (swapped) state.set("swapped", "1")
    if (location.hash === "#whats-new") state.set("release", "1")
    for (const input of root.querySelectorAll<HTMLInputElement>("input:checked")) state.set(input.name, input.value)
    location.assign(link.href + "#" + state)
  }
}

if (transfer) {
  history.replaceState(null, "", location.pathname + location.search + (transfer.has("release") ? "#whats-new" : ""))
  for (const input of root.querySelectorAll<HTMLInputElement>("input[type=radio]")) {
    if (input.value === transfer.get(input.name)) input.checked = true
  }
}
showTheme()
if (root.querySelector(".device-area")) {
  find(".device-options").onchange = showDevice
  showDevice()
}
find(".menu-button").onclick = () => menu(!menuIsOpen())
find(".theme-switch").onclick = () => {
  theme = theme === "dark" ? "light" : "dark"
  showTheme()
  preference("noa-theme", theme)
}
if (transfer?.has("menu") && find(".menu-button").offsetWidth) menu(true)
if (transfer) languages.querySelector<HTMLElement>("[aria-current]")!.focus({ preventScroll: true })
if (!transfer && theme !== savedTheme) preference("noa-theme", theme)

const fonts = document.querySelector<HTMLLinkElement>("#fonts")!
const applyFonts = () => { fonts.media = "all" }
if (fonts.sheet) applyFonts()
else fonts.onload = applyFonts

document.addEventListener("keydown", event => {
  if (event.key !== "Escape" || !menuIsOpen()) return
  menu(false)
  find(".menu-button").focus()
})
// A mobile menu must not leave desktop content inert after rotation or resize.
new ResizeObserver(() => {
  if (menuIsOpen() && !find(".menu-button").offsetWidth) menu(false)
}).observe(root)
if (location.hash === "#whats-new") root.querySelector("#whats-new")?.scrollIntoView({ behavior: "instant" })
