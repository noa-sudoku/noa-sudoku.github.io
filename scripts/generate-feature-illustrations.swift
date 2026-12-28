import AppKit

let root = URL(fileURLWithPath: FileManager.default.currentDirectoryPath)
let source = CommandLine.arguments.dropFirst().first.map { URL(fileURLWithPath: $0) }
  ?? root.appendingPathComponent("scripts/feature-illustration-bases")
let output = root.appendingPathComponent("public/assets/feature-illustrations")
let outputSize = CGSize(width: 1600, height: 900)

enum Lang: String, CaseIterable { case ko, en, ja }
enum Feature: String, CaseIterable {
  case noAds = "01-no-ads"
  case difficulty = "02-difficulty"
  case records = "03-records"
  case help = "04-help"
  case notification = "05-notification"
  case icloud = "06-icloud"
}

struct Label {
  let lines: [String]
  let rect: CGRect
  let color: NSColor
  let size: CGFloat
  let alignment: NSTextAlignment
}

let red = NSColor(calibratedRed: 1.0, green: 0.08, blue: 0.05, alpha: 1)
let orange = NSColor(calibratedRed: 1.0, green: 0.43, blue: 0.0, alpha: 1)
let blue = NSColor(calibratedRed: 0.04, green: 0.42, blue: 1.0, alpha: 1)
let black = NSColor(calibratedWhite: 0.04, alpha: 1)

// Removing the white background depends only on the darkest channel and the
// channel being converted. Keep the original order of floating-point rounding.
struct Matte {
  let alpha: UInt8
  let channels: [UInt8]

  init(darkest: Int) {
    let distance = 255 - darkest
    let opacity = distance < 7 ? 0 : min(255, Double(distance) * 1.05)
    alpha = UInt8(opacity.rounded())
    let a = opacity / 255
    channels = (0...255).map { c in
      guard a > 0 else { return 0 }
      let value = (Double(c) - 255 * (1 - a)) / a
      return UInt8((min(255, max(0, value)) * a).rounded())
    }
  }
}

let mattes = (0...255).map(Matte.init)

func transparentBase(_ url: URL) -> NSImage? {
  guard let base = NSImage(contentsOf: url),
        let image = base.cgImage(forProposedRect: nil, context: nil, hints: nil),
        let context = CGContext(
          data: nil, width: image.width, height: image.height, bitsPerComponent: 8,
          bytesPerRow: image.width * 4, space: CGColorSpaceCreateDeviceRGB(),
          bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue
        ), let data = context.data else { return nil }

  context.draw(image, in: CGRect(x: 0, y: 0, width: image.width, height: image.height))
  let pixels = data.bindMemory(to: SIMD4<UInt8>.self, capacity: image.width * image.height)
  for i in 0..<(image.width * image.height) {
    let p = pixels[i]
    let m = mattes[Int(min(p.x, p.y, p.z))]
    pixels[i] = SIMD4(m.channels[Int(p.x)], m.channels[Int(p.y)], m.channels[Int(p.z)], m.alpha)
  }
  guard let transparent = context.makeImage() else { return nil }
  return NSImage(cgImage: transparent, size: outputSize)
}

let destinations = try Lang.allCases.map { lang in
  let dir = output.appendingPathComponent(lang.rawValue)
  try FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
  return (lang, dir)
}

// Decode and unmatte each original once. Release the image after the last locale.
for feature in Feature.allCases {
  try autoreleasepool {
    let url = source.appendingPathComponent("\(feature.rawValue)-base.png")
    guard let image = transparentBase(url) else {
      fputs("Could not load source image: \(url.path)\n", stderr)
      exit(1)
    }
    for (lang, dir) in destinations {
      guard let png = drawFeature(sourceImage: image, feature: feature, lang: lang) else {
        fputs("Could not draw feature: \(feature.rawValue) \(lang.rawValue)\n", stderr)
        exit(1)
      }
      try png.write(to: dir.appendingPathComponent("\(feature.rawValue).png"), options: .atomic)
    }
  }
}

print("Generated \(Feature.allCases.count * destinations.count) PNG feature illustrations in \(output.path)")

func drawFeature(sourceImage: NSImage, feature: Feature, lang: Lang) -> Data? {
  guard let rep = NSBitmapImageRep(
    bitmapDataPlanes: nil, pixelsWide: Int(outputSize.width), pixelsHigh: Int(outputSize.height),
    bitsPerSample: 8, samplesPerPixel: 4, hasAlpha: true, isPlanar: false,
    colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0
  ), let context = NSGraphicsContext(bitmapImageRep: rep) else { return nil }

  rep.size = outputSize
  NSGraphicsContext.saveGraphicsState()
  defer { NSGraphicsContext.restoreGraphicsState() }
  NSGraphicsContext.current = context
  context.imageInterpolation = .high
  let canvas = NSRect(origin: .zero, size: outputSize)
  NSColor.clear.setFill()
  canvas.fill()
  sourceImage.draw(in: canvas, from: .zero, operation: .sourceOver, fraction: 1)
  for label in labels(for: feature, lang: lang) { draw(label) }
  return rep.representation(using: .png, properties: [.compressionFactor: 0.92])
}

func draw(_ label: Label) {
  let paragraph = NSMutableParagraphStyle()
  paragraph.alignment = label.alignment
  paragraph.lineSpacing = -2
  let shadow = NSShadow()
  shadow.shadowColor = NSColor.clear
  shadow.shadowBlurRadius = 0
  let fill: [NSAttributedString.Key: Any] = [
    .font: preferredFont(size: label.size), .foregroundColor: label.color,
    .paragraphStyle: paragraph, .shadow: shadow
  ]
  var outline = fill
  outline[.strokeColor] = NSColor.white.withAlphaComponent(0.96)
  outline[.strokeWidth] = -8.0
  var rect = label.rect
  rect.origin.y = outputSize.height - rect.maxY
  let text = label.lines.joined(separator: "\n")
  text.draw(in: rect, withAttributes: outline)
  text.draw(in: rect, withAttributes: fill)
}

func preferredFont(size: CGFloat) -> NSFont {
  for name in ["Nanum Pen Script", "Comic Sans MS", "Chalkboard SE", "Apple SD Gothic Neo"] {
    if let font = NSFont(name: name, size: size) {
      return font
    }
  }
  return NSFont.systemFont(ofSize: size, weight: .semibold)
}

func labels(for feature: Feature, lang: Lang) -> [Label] {
  switch feature {
  case .noAds:
    return [
      Label(lines: text(lang, ko: ["광고", "없음"], en: ["no ads"], ja: ["広告", "なし"]), rect: CGRect(x: 102, y: 536, width: 160, height: 96), color: red, size: 47, alignment: .left),
      Label(lines: text(lang, ko: ["집중"], en: ["focus"], ja: ["集中"]), rect: CGRect(x: 554, y: 232, width: 170, height: 64), color: orange, size: 50, alignment: .center),
      Label(lines: text(lang, ko: ["조용한", "보드"], en: ["quiet", "board"], ja: ["静かな", "盤面"]), rect: CGRect(x: 1400, y: 322, width: 178, height: 112), color: blue, size: 43, alignment: .left)
    ]
  case .difficulty:
    let levelSize: CGFloat = lang == .ko ? 39 : 42
    return [
      Label(lines: text(lang, ko: ["하나", "고르기"], en: ["pick one"], ja: ["ひとつ", "選ぶ"]), rect: CGRect(x: 122, y: 506, width: 190, height: 100), color: orange, size: 44, alignment: .left),
      Label(lines: text(lang, ko: ["쉬움"], en: ["easy"], ja: ["かんたん"]), rect: CGRect(x: 492, y: 392, width: 140, height: 56), color: black, size: levelSize, alignment: .center),
      Label(lines: text(lang, ko: ["보통"], en: ["normal"], ja: ["ふつう"]), rect: CGRect(x: 710, y: 333, width: 180, height: 56), color: black, size: levelSize, alignment: .center),
      Label(lines: text(lang, ko: ["어려움"], en: ["hard"], ja: ["むずかしい"]), rect: CGRect(x: 978, y: 283, width: 150, height: 56), color: black, size: lang == .ja ? 35 : levelSize, alignment: .center),
      Label(lines: text(lang, ko: ["마스터"], en: ["master"], ja: ["マスター"]), rect: CGRect(x: 1262, y: 190, width: 170, height: 58), color: black, size: levelSize, alignment: .center),
      Label(lines: text(lang, ko: ["오늘의", "선택"], en: ["today's", "choice"], ja: ["今日の", "選択"]), rect: CGRect(x: 955, y: 672, width: 200, height: 110), color: blue, size: 39, alignment: .left)
    ]
  case .records:
    return [
      Label(lines: text(lang, ko: ["최고", "기록"], en: ["best"], ja: ["ベスト"]), rect: CGRect(x: 228, y: 344, width: 136, height: 92), color: orange, size: 42, alignment: .center),
      Label(lines: text(lang, ko: ["오늘"], en: ["today"], ja: ["今日"]), rect: CGRect(x: 1286, y: 316, width: 180, height: 64), color: red, size: 44, alignment: .left),
      Label(lines: text(lang, ko: ["저장됨"], en: ["saved"], ja: ["保存済み"]), rect: CGRect(x: 1082, y: 674, width: 210, height: 90), color: blue, size: 42, alignment: .left)
    ]
  case .help:
    return [
      Label(lines: text(lang, ko: ["힌트"], en: ["hint"], ja: ["ヒント"]), rect: CGRect(x: 966, y: 686, width: 150, height: 78), color: orange, size: 43, alignment: .center),
      Label(lines: text(lang, ko: ["되돌리기"], en: ["undo"], ja: ["元に戻す"]), rect: CGRect(x: 1052, y: 622, width: 175, height: 72), color: black, size: lang == .en ? 41 : 36, alignment: .left),
      Label(lines: text(lang, ko: ["메모"], en: ["notes"], ja: ["メモ"]), rect: CGRect(x: 1305, y: 612, width: 158, height: 76), color: blue, size: 40, alignment: .left),
      Label(lines: text(lang, ko: ["필요할 때만"], en: ["only when needed"], ja: ["必要なときだけ"]), rect: CGRect(x: 1135, y: 706, width: 330, height: 95), color: orange, size: lang == .ja ? 36 : 40, alignment: .left)
    ]
  case .notification:
    return [
      Label(lines: text(lang, ko: ["오늘"], en: ["today"], ja: ["今日"]), rect: CGRect(x: 154, y: 520, width: 150, height: 70), color: orange, size: 43, alignment: .left),
      Label(lines: text(lang, ko: ["가벼운", "알림"], en: ["gentle", "nudge"], ja: ["やさしい", "通知"]), rect: CGRect(x: 710, y: 336, width: 220, height: 120), color: orange, size: 40, alignment: .left),
      Label(lines: text(lang, ko: ["1문제"], en: ["1 puzzle"], ja: ["1問"]), rect: CGRect(x: 1225, y: 342, width: 140, height: 58), color: blue, size: 34, alignment: .center),
      Label(lines: text(lang, ko: ["오늘"], en: ["today"], ja: ["今日"]), rect: CGRect(x: 1284, y: 512, width: 135, height: 58), color: blue, size: 34, alignment: .left),
      Label(lines: text(lang, ko: ["위젯"], en: ["widget"], ja: ["ウィジェット"]), rect: CGRect(x: 1436, y: 400, width: 162, height: 82), color: blue, size: lang == .ja ? 32 : 39, alignment: .left)
    ]
  case .icloud:
    return [
      Label(lines: text(lang, ko: ["기록"], en: ["record"], ja: ["記録"]), rect: CGRect(x: 188, y: 372, width: 130, height: 64), color: black, size: 35, alignment: .center),
      Label(lines: text(lang, ko: ["기록"], en: ["record"], ja: ["記録"]), rect: CGRect(x: 710, y: 405, width: 158, height: 70), color: black, size: 31, alignment: .center),
      Label(lines: text(lang, ko: ["기록"], en: ["record"], ja: ["記録"]), rect: CGRect(x: 980, y: 425, width: 158, height: 70), color: black, size: 31, alignment: .center),
      Label(lines: text(lang, ko: ["기록"], en: ["record"], ja: ["記録"]), rect: CGRect(x: 1344, y: 368, width: 142, height: 66), color: black, size: 35, alignment: .center),
      Label(lines: text(lang, ko: ["비공개"], en: ["private"], ja: ["非公開"]), rect: CGRect(x: 840, y: 636, width: 210, height: 86), color: blue, size: 44, alignment: .left),
      Label(lines: text(lang, ko: ["동기화"], en: ["sync"], ja: ["同期"]), rect: CGRect(x: 1340, y: 702, width: 210, height: 84), color: red, size: 47, alignment: .left)
    ]
  }
}

func text(_ lang: Lang, ko: [String], en: [String], ja: [String]) -> [String] {
  switch lang {
  case .ko: return ko
  case .en: return en
  case .ja: return ja
  }
}
