import { initialLanguage, initialTheme, preference, type Lang } from "./preferences"

const html = document.documentElement
const root = document.querySelector<HTMLElement>("#root")!
const find = <T extends HTMLElement = HTMLElement>(selector: string) => root.querySelector<T>(selector)!
const template = (selector: string) => document.querySelector<HTMLTemplateElement>(selector)!
const menuIsOpen = () => !!root.querySelector(".site-header.is-open")
const savedTheme = preference("noa-theme")
const savedLang = preference("noa-lang")
let theme = initialTheme(savedTheme, matchMedia("(prefers-color-scheme: dark)").matches)
let swapped = false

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

function showLanguage(lang: Lang) {
  // Restore native radio state when replacing translated markup.
  const choices = [...root.querySelectorAll<HTMLInputElement>("input:checked")]
  const open = menuIsOpen()
  const localized = template(`template[lang="${lang}"]`)
  html.lang = lang
  document.title = localized.dataset.title!
  root.replaceChildren(localized.content.cloneNode(true))
  for (const input of choices) find<HTMLInputElement>(`input[name="${input.name}"][value="${input.value}"]`).checked = true
  showTheme()
  if (root.querySelector(".device-area")) {
    find(".device-options").onchange = showDevice
    showDevice()
  }
  menu(open)
  find(".menu-button").onclick = () => menu(!menuIsOpen())
  find(".theme-switch").onclick = () => {
    theme = theme === "dark" ? "light" : "dark"
    showTheme()
    preference("noa-theme", theme)
  }
  for (const button of root.querySelectorAll<HTMLButtonElement>(".language-switch button")) {
    button.onclick = () => {
      const selected = button.lang as Lang
      if (selected === lang) return
      showLanguage(selected)
      find('.language-switch [aria-pressed="true"]').focus({ preventScroll: true })
      preference("noa-lang", selected)
    }
  }
}

const lang = initialLanguage(savedLang, navigator.language)
showLanguage(lang)
if (lang !== savedLang) preference("noa-lang", lang)
if (theme !== savedTheme) preference("noa-theme", theme)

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
