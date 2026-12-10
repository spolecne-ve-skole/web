import AppKit

struct Page {
    let file: String
    let title: String
}

let pages = [
    Page(file: "index", title: "Změny v podpoře ano.\nOmezení podpory ne."),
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

for page in pages {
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

print("Vytvořeno \(pages.count) náhledových obrázků v web/images/sdileni.")
