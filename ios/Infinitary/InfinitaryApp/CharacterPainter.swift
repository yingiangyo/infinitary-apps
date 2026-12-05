import InfinitaryKit
import SwiftUI

/// The Mac's drawFrame (firstmatePainter.ts) for the phone's states and emotes: the captain's tiger, its face in the
/// accent colour with the two eyes cut out of it in the app background, and what the scene lays behind and round it.
enum CharacterPainter {
    struct RGB: Sendable {
        var r, g, b: Double
        init(_ r: Double, _ g: Double, _ b: Double) { (self.r, self.g, self.b) = (r, g, b) }
        init(_ color: Color, in environment: EnvironmentValues) {
            let resolved = color.resolve(in: environment)
            self.init(Double(resolved.red) * 255, Double(resolved.green) * 255, Double(resolved.blue) * 255)
        }
        func mix(_ other: RGB, _ t: Double) -> RGB { RGB(r + (other.r - r) * t, g + (other.g - g) * t, b + (other.b - b) * t) }
        func color(_ opacity: Double) -> PenColor { PenColor(red: r / 255, green: g / 255, blue: b / 255, alpha: opacity) }
    }

    /// The face lifts toward this while a light passes over it.
    private static let whiteHot = RGB(255, 244, 224)
    /// How much of the tiger is left while the meteor storm has faded it.
    private static let stormGhost = 0.18
    /// The cinch's ring is sized by this share of the canvas, as the tesseract's radius once sized it.
    private static let cinchRingShare = 0.3
    /// The scene's garnish is sized by this share of the canvas.
    private static let garnishShare = 0.34

    /// The drawing owns this reusable input; theme resolution happens only on a theme change.
    final class Cache {
        fileprivate var colors: Palette?
        func palette(_ environment: EnvironmentValues) -> Palette {
            if colors?.scheme != environment.colorScheme || colors?.theme != environment.shownColorTheme { colors = Palette(environment) }
            return colors!
        }
    }
    /// Resolved once per theme on the main thread, so a render thread draws with plain values.
    struct Palette: Sendable {
        let scheme: ColorScheme
        /// The color theme it was resolved in, so a pick between two themes on one base resolves it again.
        let theme: PhoneDrawnTheme?
        let acc, dim, hot, bg: RGB
        let boost: Double
        /// The scene's selection outline and the open summary's corner brackets.
        let accent, muted: PenColor
        init(_ environment: EnvironmentValues) {
            scheme = environment.colorScheme
            theme = environment.shownColorTheme
            acc = RGB(PhoneTheme.wire, in: environment); dim = RGB(PhoneTheme.wireDim, in: environment)
            hot = RGB(PhoneTheme.wireHot, in: environment); bg = RGB(PhoneTheme.background, in: environment)
            boost = PhoneTheme.wireBoost(scheme)
            accent = PenColor(PhoneTheme.accent, in: environment); muted = PenColor(PhoneTheme.muted, in: environment)
        }
        init(_ scheme: ColorScheme, theme: PhoneColorTheme? = nil) {
            var environment = EnvironmentValues()
            environment.colorScheme = scheme
            environment.phoneColorTheme = theme?.rawValue
            self.init(environment)
        }
    }

    /// A SwiftUI Canvas draws through the same pen as the render thread, so the two never drift.
    static func draw(_ p: CharacterPose, in context: inout GraphicsContext, size: CGSize, cache: Cache = Cache()) {
        let palette = cache.palette(context.environment)
        #if DEBUG
        let source = context.environment.characterEvidenceSource
        #else
        let source = ""
        #endif
        context.withCGContext { cg in
            var pen = ScenePen(cg)
            draw(p, in: &pen, size: size, palette: palette, source: source)
        }
    }

    /// `source` names the drawing for the DEBUG frame sample (`characterEvidenceSource`).
    static func draw(_ p: CharacterPose, in context: inout ScenePen, size: CGSize, palette colors: Palette, source: String) {
        #if DEBUG
        let frameStarted = ProcessInfo.processInfo.systemUptime
        defer { CharacterFrameMetrics.shared.record(start: frameStarted, source: source, mode: p.mode.rawValue, heat: p.heat, clock: p.milliseconds) }
        #endif
        let s = min(size.width, size.height), c = s / 2
        context.translateBy(x: (size.width - s) / 2, y: (size.height - s) / 2)
        let acc = colors.acc, bg = colors.bg
        let et = p.progress, now = p.milliseconds
        let variant = p.mode == .fidget ? p.variant : nil
        let warp = CharacterWarp.pose(of: p)
        let nova = CharacterSupernova.body(of: p), novaEyes = nova.map { _ in CharacterSupernova.eyes(et) }
        let meteorEyes = CharacterMeteors.eyes(of: p)
        let reply = p.mode.reply ? CharacterReply.frame(p.mode, et) : CharacterReply()

        // The face is the accent, lifted a little toward white while a light passes; the eyes are the app background.
        var meteorLit = 0.0
        if let variant, CharacterMeteors.isMeteor(variant) {
            let flights = variant == .storm ? CharacterMeteors.flights(et, rank: CharacterMeteors.stormRank, home: CharacterMeteors.stormHome) : []
            meteorLit = CharacterMeteors.lit(CharacterMeteors.lights(variant, et, flights: flights).lights, 0, 0)
        }
        let lightBackground = (bg.r + bg.g + bg.b) / 3 > 128
        let lift = lightBackground ? 0 : min(0.6, p.flicker * 0.5 + reply.glow * 0.25 + meteorLit * 0.4 + (nova.map { min(1, $0.glow - 1) * 0.15 } ?? 0))
        let face = acc.mix(whiteHot, max(0, lift)), glow = acc.mix(whiteHot, 0.2)

        // The scene effects that sit behind the tiger.
        if warp != nil, variant == .sphere {
            CharacterWarp.drawSphere(et, c: c, r: s * TigerStage.radiusShare, time: now / 1000, bright: face, background: bg, boost: 1, in: &context)
        }
        if let frame = p.cinch, p.cinchGate > 0.01 {
            CharacterCinch.drawUnder(frame, k: p.cinchK, gate: p.cinchGate, still: p.still, c: c, r0: s * cinchRingShare, size: s,
                                     dim: acc, bright: face, boost: 1, in: &context)
        }
        if nova != nil {
            CharacterSupernova.drawRemnant(et, c: c, r: s * TigerStage.radiusShare, wire: face, background: bg, boost: 1, in: &context)
        }

        let faceWidth = s * TigerPainter.faceShare, body = TigerStage.drawn(p)
        let look = p.still ? (x: 0.0, y: 0.0) : (x: p.eyeX, y: p.eyeY)
        let wide = p.cur.eyeScale * (novaEyes?.wide ?? 1) * (meteorEyes?.wide ?? 1)
        let eyes = TigerPose.eyes(lid: max(p.lid, 0), happy: p.happy > 0.5 ? p.happy : 0, wink: p.wink, wide: wide,
                                  askew: p.mode == .confused ? band(et, 0.12, 0.12, 0.8, 0.14) : 0, lookX: look.x, lookY: look.y)
        let shown = variant == .storm ? stormGhost + (1 - stormGhost) * CharacterMeteors.presence(et, rank: CharacterMeteors.stormRank) : 1
        let tiger = TigerPainter.Look(cx: c, cy: c, width: faceWidth, body: body, eyes: eyes, face: face.color(shown), cut: bg.color(1))
        TigerPainter.draw(tiger, masks: TigerPainter.firstMasks, in: context)
        if variant == .storm {
            CharacterMeteors.drawGlints(et, c: c, wire: face, background: bg, boost: 1, k: s / 280, in: &context)
        }

        CharacterGarnish.draw(p, in: &context, c: c, r: s * garnishShare, size: s, color: glow.color(1),
                              eyes: TigerPainter.eyeSpots(tiger), eyeRadius: faceWidth * 0.05) { x, y in
            TigerPainter.movePoint(cx: c, cy: c, width: faceWidth, body: body, x: x, y: y)
        }
    }
}
