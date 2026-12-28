#!/bin/sh
# Build the production script with a test-only oracle. Its output stays in a fresh directory.
set -eu
project=$(pwd)
scratch=$(mktemp -d "${TMPDIR:-/tmp}/noa-artwork.XXXXXXXX")
trap 'rm -rf "$scratch"' EXIT
cat scripts/generate-feature-illustrations.swift - > "$scratch/main.swift" <<'SWIFT'

// The old generator derived opacity from max(255-r, 255-g, 255-b).
// Every RGB input reduces to three (minimum, component) pairs. Exercise every pair.
var pairs = 0
for minimum in 0...255 {
  let distance = 255.0 - Double(minimum)
  let alpha = distance < 7 ? 0 : min(255, distance * 1.05)
  let a = alpha / 255
  let row = mattes[minimum]
  precondition(row.alpha == UInt8(round(alpha)))
  for component in minimum...255 {
    let linear = a == 0 ? 0 : (Double(component) - 255 * (1 - a)) / a
    let reference = UInt8(round(min(255, max(0, linear)) * a))
    precondition(row.channels[component] == reference && reference <= row.alpha)
    pairs += 1
  }
}
precondition(pairs == 32896)
print("Verified \(pairs) reachable channel pairs")

for (_, dir) in destinations {
  for feature in Feature.allCases {
    let path = dir.appendingPathComponent(feature.rawValue + ".png")
    let data = try Data(contentsOf: path)
    guard let image = NSBitmapImageRep(data: data) else { fatalError(path.path) }
    precondition(image.hasAlpha && image.pixelsWide == 1600 && image.pixelsHigh == 900)
  }
}
SWIFT
cd "$scratch"
xcrun swiftc -O main.swift -o verify
./verify "$project/scripts/feature-illustration-bases"
