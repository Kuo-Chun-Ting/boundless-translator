import AppKit
import CoreText

let title = NSAttributedString(string: CommandLine.arguments[1], attributes: [
    .font: NSFont.systemFont(ofSize: 84, weight: .semibold),
    NSAttributedString.Key(kCTLanguageAttributeName as String): CommandLine.arguments[3],
    .foregroundColor: NSColor(calibratedRed: 0.063, green: 0.16, blue: 0.36, alpha: 1),
])
let width = Int(ceil(title.size().width)) + 72
let height = 136
let bitmap = NSBitmapImageRep(
    bitmapDataPlanes: nil, pixelsWide: width, pixelsHigh: height,
    bitsPerSample: 8, samplesPerPixel: 4, hasAlpha: true, isPlanar: false,
    colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0
)!
NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: bitmap)
title.draw(at: NSPoint(x: 36, y: (CGFloat(height) - title.size().height) / 2))
let destination = URL(fileURLWithPath: CommandLine.arguments[2])
try bitmap.representation(using: .png, properties: [:])!.write(to: destination)
