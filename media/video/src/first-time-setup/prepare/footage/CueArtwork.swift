import AppKit
import CoreText

struct Cue: Decodable {
    let text: String
    let keys: [String]
}

func draw(_ cue: Cue, to destination: URL) throws {
    let ink = NSColor(calibratedWhite: 0.17, alpha: 1)
    let label = NSAttributedString(string: cue.text, attributes: [
        .font: NSFont.systemFont(ofSize: 30, weight: .semibold),
        NSAttributedString.Key(kCTLanguageAttributeName as String): CommandLine.arguments[3],
        .foregroundColor: ink,
    ])
    let width = ceil(label.size().width) + 72
    let height: CGFloat = cue.keys.isEmpty ? 88 : 147
    let bitmap = NSBitmapImageRep(
        bitmapDataPlanes: nil, pixelsWide: Int(width), pixelsHigh: Int(height),
        bitsPerSample: 8, samplesPerPixel: 4, hasAlpha: true, isPlanar: false,
        colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0
    )!
    NSGraphicsContext.saveGraphicsState()
    defer { NSGraphicsContext.restoreGraphicsState() }
    NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: bitmap)
    let panel = NSBezierPath(
        roundedRect: NSRect(x: 12, y: 12, width: width - 24, height: height - 24),
        xRadius: 15, yRadius: 15
    )
    NSColor(calibratedRed: 0.985, green: 0.989, blue: 1, alpha: 0.99).setFill()
    let shadow = NSShadow()
    shadow.shadowBlurRadius = 8
    shadow.shadowColor = NSColor.orange.withAlphaComponent(0.35)
    shadow.set()
    panel.fill()
    shadow.shadowBlurRadius = 0
    shadow.shadowColor = .clear
    shadow.set()
    NSColor(calibratedRed: 0.91, green: 0.70, blue: 0.33, alpha: 1).setStroke()
    panel.lineWidth = 2
    panel.stroke()

    for (index, key) in cue.keys.enumerated() {
        let x = CGFloat(36 + index * 55)
        let keycap = NSBezierPath(
            roundedRect: NSRect(x: x, y: 23, width: 45, height: 43), xRadius: 8, yRadius: 8
        )
        NSColor(calibratedRed: 1, green: 0.91, blue: 0.72, alpha: 1).setFill()
        keycap.fill()
        let glyph = NSAttributedString(string: key, attributes: [
            .font: NSFont.systemFont(ofSize: 25, weight: .semibold), .foregroundColor: ink,
        ])
        glyph.draw(at: NSPoint(x: x + (45 - glyph.size().width) / 2, y: 27))
    }

    label.draw(at: NSPoint(x: 36, y: cue.keys.isEmpty ? (height - label.size().height) / 2 : 81))
    try bitmap.representation(using: .png, properties: [:])!.write(to: destination)
}

let source = URL(fileURLWithPath: CommandLine.arguments[1])
let directory = URL(fileURLWithPath: CommandLine.arguments[2], isDirectory: true)
let cues = try JSONDecoder().decode([String: Cue].self, from: Data(contentsOf: source))
for (name, cue) in cues {
    try draw(cue, to: directory.appendingPathComponent(name + ".png"))
}
