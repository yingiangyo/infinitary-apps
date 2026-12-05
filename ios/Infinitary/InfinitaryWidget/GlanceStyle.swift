import InfinitaryKit
import SwiftUI

/// The colors the widget draws with: the record's palette for the base iOS draws the widget in, or the app's built-in
/// Dark and Light when the record carries none.
struct GlanceColors {
    let background, surface, line, text, secondary, muted, accent, hot, wire, wireDim: Color

    init(_ colors: PhoneGlance.Colors?, dark: Bool) {
        let shipped = dark ? PhoneGlance.Colors.shipped.dark : PhoneGlance.Colors.shipped.light
        let palette = colors.map { dark ? $0.dark : $0.light } ?? shipped
        // A color the record holds but cannot be read, such as one a later app writes differently, takes the built-in one.
        func color(_ path: KeyPath<PhoneGlance.Palette, String>) -> Color {
            Self.color(palette[keyPath: path]) ?? Self.color(shipped[keyPath: path]) ?? .gray
        }
        background = color(\.background); surface = color(\.surface); line = color(\.line); text = color(\.text)
        secondary = color(\.secondary); muted = color(\.muted); accent = color(\.accent); hot = color(\.hot)
        wire = color(\.wire); wireDim = color(\.wireDim)
    }

    /// `#rrggbbaa` as the app writes it.
    static func color(_ hex: String) -> Color? {
        guard hex.count == 9, hex.first == "#", let value = UInt32(hex.dropFirst(), radix: 16) else { return nil }
        func part(_ shift: UInt32) -> Double { Double((value >> shift) & 0xff) / 255 }
        return Color(.sRGB, red: part(24), green: part(16), blue: part(8), opacity: part(0))
    }
}

extension EnvironmentValues {
    @Entry var glanceColors = GlanceColors(nil, dark: true)
    /// Whether taps on the glance open Infinitary. Check what's waiting turns it off: iOS draws nothing of an action's
    /// view that holds a `Link` or a `widgetURL`, so its medium view shows the same rows without them.
    @Entry var glanceOpens = true
}

/// A row that opens `url` from the widget and is a plain row where the glance opens nothing.
struct GlanceLink<Label: View>: View {
    let url: URL
    @ViewBuilder let label: Label
    @Environment(\.glanceOpens) private var opens

    var body: some View {
        if opens { Link(destination: url) { label } } else { label }
    }
}

/// The widget's tap target, left off where the glance opens nothing.
struct GlanceURL: ViewModifier {
    let url: URL
    @Environment(\.glanceOpens) private var opens

    func body(content: Content) -> some View {
        if opens { content.widgetURL(url) } else { content }
    }
}

/// The captain's tiger as the widget draws it: the face in one color with its eyes cut out, from the outline the
/// generator writes (`GlanceTigerData`), since the widget cannot read the app's scene data.
enum GlanceTiger {
    private static func path(_ numbers: [Double]) -> Path {
        var path = Path(), at = 0
        func point(_ offset: Int) -> CGPoint { CGPoint(x: numbers[at + offset], y: numbers[at + offset + 1]) }
        while at < numbers.count {
            let code = Int(numbers[at])
            at += 1
            switch code {
            case 0: path.move(to: point(0)); at += 2
            case 1: path.addLine(to: point(0)); at += 2
            case 2: path.addCurve(to: point(4), control1: point(0), control2: point(2)); at += 6
            default: path.closeSubpath()
            }
        }
        return path
    }

    private static let face = path(GlanceTigerData.face)
    private static let eyes = [path(GlanceTigerData.rightEye), path(GlanceTigerData.leftEye)]
    /// The cub as Home draws it (tiger/cub.ts): the outline with its brow closed and the eyes larger, about their own middles.
    private static let cubFace = path(GlanceTigerData.cubFace)
    private static let cubEyes = eyes.map { eye in
        let middle = CGPoint(x: eye.boundingRect.midX, y: eye.boundingRect.midY), larger = GlanceTigerData.cubEye
        return eye.applying(CGAffineTransform(translationX: middle.x, y: middle.y).scaledBy(x: larger, y: larger).translatedBy(x: -middle.x, y: -middle.y))
    }

    /// The face as wide as `width`, centered on `center`; a `cub` is the small drawing of it.
    static func draw(in context: GraphicsContext, at center: CGPoint, width: Double, color: Color, cub: Bool = false) {
        let bounds = GlanceTigerData.bounds
        let scale = width / bounds[2]
        let place = CGAffineTransform(translationX: center.x, y: center.y).scaledBy(x: scale, y: scale)
            .translatedBy(x: -(bounds[0] + bounds[2] / 2), y: -(bounds[1] + bounds[3] / 2))
        context.drawLayer { layer in
            layer.fill((cub ? cubFace : face).applying(place), with: .color(color))
            layer.blendMode = .destinationOut
            for eye in cub ? cubEyes : eyes { layer.fill(eye.applying(place), with: .color(.black)) }
        }
    }
}

/// The first mate as Home draws it at rest, the captain's tiger, still: a widget plays no motion. Each working task
/// stands beside it as one small cub, at most six, as the crew stands around the first mate on Home.
struct GlanceFirstMate: View {
    let working: Int
    @Environment(\.glanceColors) private var colors

    var body: some View {
        Canvas { context, size in
            let side = min(size.width, size.height)
            let center = CGPoint(x: size.width / 2, y: size.height / 2)
            GlanceTiger.draw(in: context, at: center, width: side * 0.5, color: colors.accent)
            let crew = min(working, 6)
            for n in 0..<crew {
                let angle = -Double.pi / 2 + Double(n) * 2 * .pi / 6 + .pi / 6
                let cub = CGPoint(x: center.x + cos(angle) * side * 0.44, y: center.y + sin(angle) * side * 0.4)
                GlanceTiger.draw(in: context, at: cub, width: max(12, side * 0.12), color: colors.hot, cub: true)
            }
        }
        .accessibilityLabel(PhoneMessages.phoneCharacterFirstMate())
    }
}
