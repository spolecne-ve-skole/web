import AppKit

struct Page {
    let file: String
    let title: String
}

let pages = [
    Page(file: "index", title: "Kolik podpory zůstane ve vaší škole?"),
    Page(file: "proc-novela", title: "Proč novela?\nA proč takhle ne."),
    Page(file: "fakta", title: "Fakta a mýty"),
    Page(file: "deti", title: "My, děti."),
    Page(file: "pribehy", title: "Příběhy rodin"),
    Page(file: "petice", title: "Co chceme změnit"),
    Page(file: "o-nas", title: "Kdo jsme"),
]

let root = FileManager.default.currentDirectoryPath
let portraitPath = root + "/web/images/jan-amos-komensky-hero-900.webp"
let outputDir = root + "/web/images/sdileni"
try FileManager.default.createDirectory(atPath: outputDir, withIntermediateDirectories: true)

guard let portrait = NSImage(contentsOfFile: portraitPath) else {
    fputs("Nelze načíst portrét Komenského. Spusťte skript z kořene projektu.\n", stderr)
    exit(1)
}

let paper = NSColor(calibratedRed: 244/255, green: 246/255, blue: 250/255, alpha: 1)
let surface = NSColor.white
let ink = NSColor(calibratedRed: 31/255, green: 45/255, blue: 122/255, alpha: 1)
let text = NSColor(calibratedRed: 22/255, green: 26/255, blue: 44/255, alpha: 1)
let muted = NSColor(calibratedRed: 83/255, green: 90/255, blue: 114/255, alpha: 1)
let rule = NSColor(calibratedRed: 216/255, green: 221/255, blue: 232/255, alpha: 1)
let green = NSColor(calibratedRed: 24/255, green: 112/255, blue: 68/255, alpha: 1)
let red = NSColor(calibratedRed: 184/255, green: 16/255, blue: 43/255, alpha: 1)

func draw(_ value: String, in rect: NSRect, font: NSFont, color: NSColor, lineHeight: CGFloat = 1.08) {
    let paragraph = NSMutableParagraphStyle()
    paragraph.lineBreakMode = .byWordWrapping
    paragraph.minimumLineHeight = font.pointSize * lineHeight
    paragraph.maximumLineHeight = font.pointSize * lineHeight
    value.draw(in: rect, withAttributes: [
        .font: font,
        .foregroundColor: color,
        .paragraphStyle: paragraph,
    ])
}

func homepagePreview() throws {
    let size = NSSize(width: 1200, height: 630)
    let image = NSImage(size: size)
    image.lockFocus()
    paper.setFill()
    NSBezierPath(rect: NSRect(origin: .zero, size: size)).fill()

    // Notebook lines remain quiet behind the headline, including at feed size.
    rule.withAlphaComponent(0.55).setStroke()
    for y in stride(from: 76, through: 556, by: 40) {
        let line = NSBezierPath()
        line.move(to: NSPoint(x: 0, y: y))
        line.line(to: NSPoint(x: 1200, y: y))
        line.lineWidth = 1
        line.stroke()
    }
    red.withAlphaComponent(0.65).setStroke()
    let margin = NSBezierPath()
    margin.move(to: NSPoint(x: 36, y: 0))
    margin.line(to: NSPoint(x: 36, y: 630))
    margin.lineWidth = 2
    margin.stroke()

    draw("Společně ve škole", in: NSRect(x: 76, y: 527, width: 610, height: 45), font: NSFont(name: "Georgia-Bold", size: 29)!, color: ink)
    draw("Kolik podpory\nzůstane ve\nvaší škole?", in: NSRect(x: 72, y: 251, width: 685, height: 240), font: NSFont(name: "Georgia-Bold", size: 69)!, color: ink, lineHeight: 1.08)
    draw("Kalkulačka dopadů změn\nfinancování asistentů pedagoga", in: NSRect(x: 77, y: 139, width: 660, height: 77), font: NSFont(name: "Avenir-Medium", size: 25)!, color: text, lineHeight: 1.23)
    draw("spolecneveskole.cz", in: NSRect(x: 77, y: 61, width: 570, height: 36), font: NSFont(name: "Avenir-Heavy", size: 24)!, color: ink)

    // A symbolic search card: no invented school, values or calculated result.
    let cardRect = NSRect(x: 775, y: 109, width: 354, height: 383)
    let card = NSBezierPath(roundedRect: cardRect, xRadius: 16, yRadius: 16)
    surface.setFill()
    card.fill()
    rule.setStroke()
    card.lineWidth = 2
    card.stroke()
    draw("VAŠE ŠKOLA", in: NSRect(x: 803, y: 425, width: 300, height: 30), font: NSFont(name: "Avenir-Heavy", size: 19)!, color: muted)
    draw("?", in: NSRect(x: 805, y: 266, width: 210, height: 154), font: NSFont(name: "Georgia-Bold", size: 132)!, color: ink)
    draw("Kolik podpory jí zůstane?", in: NSRect(x: 804, y: 266, width: 303, height: 35), font: NSFont(name: "Avenir-Medium", size: 19)!, color: muted)
    let search = NSBezierPath(roundedRect: NSRect(x: 802, y: 203, width: 300, height: 48), xRadius: 7, yRadius: 7)
    paper.setFill()
    search.fill()
    rule.setStroke()
    search.lineWidth = 1
    search.stroke()
    draw("Obec nebo název školy", in: NSRect(x: 817, y: 211, width: 276, height: 29), font: NSFont(name: "Avenir-Medium", size: 19)!, color: muted)
    let button = NSBezierPath(roundedRect: NSRect(x: 802, y: 137, width: 300, height: 50), xRadius: 7, yRadius: 7)
    ink.setFill()
    button.fill()
    draw("Spočítat dopad  →", in: NSRect(x: 823, y: 146, width: 273, height: 32), font: NSFont(name: "Avenir-Heavy", size: 24)!, color: .white)

    image.unlockFocus()
    guard let tiff = image.tiffRepresentation,
          let bitmap = NSBitmapImageRep(data: tiff),
          let jpeg = bitmap.representation(using: .jpeg, properties: [.compressionFactor: 0.92]) else {
        throw NSError(domain: "OGPreview", code: 1)
    }
    try jpeg.write(to: URL(fileURLWithPath: outputDir + "/index-kalkulacka-v2.jpg"))
}

let selectedPages = CommandLine.arguments.contains("--only-index") ? pages.filter { $0.file == "index" } : pages
for page in selectedPages {
    if page.file == "index" {
        try homepagePreview()
        continue
    }
    let size = NSSize(width: 1200, height: 630)
    let image = NSImage(size: size)
    image.lockFocus()

    paper.setFill()
    NSBezierPath(rect: NSRect(origin: .zero, size: size)).fill()

    let card = NSBezierPath(roundedRect: NSRect(x: 36, y: 34, width: 1128, height: 562), xRadius: 18, yRadius: 18)
    surface.setFill()
    card.fill()
    rule.setStroke()
    card.lineWidth = 2
    card.stroke()

    portrait.draw(in: NSRect(x: 735, y: 35, width: 420, height: 525), from: .zero, operation: .sourceOver, fraction: 1)

    let divider = NSBezierPath()
    divider.move(to: NSPoint(x: 704, y: 83))
    divider.curve(to: NSPoint(x: 704, y: 548), controlPoint1: NSPoint(x: 688, y: 230), controlPoint2: NSPoint(x: 718, y: 395))
    red.setStroke()
    divider.lineWidth = 5
    divider.lineCapStyle = .round
    divider.stroke()

    draw("Společně ve škole", in: NSRect(x: 78, y: 509, width: 500, height: 50), font: NSFont(name: "Georgia-Bold", size: 31)!, color: ink)
    let underline = NSBezierPath()
    underline.move(to: NSPoint(x: 80, y: 505))
    underline.curve(to: NSPoint(x: 371, y: 503), controlPoint1: NSPoint(x: 170, y: 511), controlPoint2: NSPoint(x: 278, y: 496))
    green.setStroke()
    underline.lineWidth = 7
    underline.lineCapStyle = .round
    underline.stroke()

    let titleSize: CGFloat = page.file == "index" ? 55 : 66
    let titleFont = NSFont(name: "Georgia-Bold", size: titleSize)!
    let titleParagraph = NSMutableParagraphStyle()
    titleParagraph.lineBreakMode = .byWordWrapping
    titleParagraph.minimumLineHeight = titleSize * 1.12
    titleParagraph.maximumLineHeight = titleSize * 1.12
    let title = NSMutableAttributedString(string: page.title, attributes: [
        .font: titleFont,
        .foregroundColor: ink,
        .paragraphStyle: titleParagraph,
    ])
    if page.file == "index" {
        title.addAttribute(.foregroundColor, value: green, range: (page.title as NSString).range(of: "ano."))
        title.addAttribute(.foregroundColor, value: red, range: (page.title as NSString).range(of: "ne."))
    }
    title.draw(in: NSRect(x: 78, y: 215, width: 600, height: 245))
    draw("Asistenti pedagoga a podpora dětí ve škole", in: NSRect(x: 78, y: 112, width: 620, height: 42), font: NSFont(name: "Avenir-Medium", size: 23)!, color: muted)
    draw("spolecneveskole.cz", in: NSRect(x: 78, y: 70, width: 420, height: 34), font: NSFont(name: "Avenir-Heavy", size: 21)!, color: text)

    image.unlockFocus()
    guard let tiff = image.tiffRepresentation,
          let bitmap = NSBitmapImageRep(data: tiff),
          let jpeg = bitmap.representation(using: .jpeg, properties: [.compressionFactor: 0.9]) else {
        fputs("Nelze vytvořit obrázek pro \(page.file).\n", stderr)
        exit(1)
    }
    try jpeg.write(to: URL(fileURLWithPath: outputDir + "/" + page.file + ".jpg"))
}

print("Vytvořeno \(selectedPages.count) náhledových obrázků v web/images/sdileni.")
