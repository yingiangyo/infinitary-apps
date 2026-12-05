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
        let et = p.progress, now = p.milliseconds, time = now / 1000
        let variant = p.mode == .fidget ? p.variant : nil
        let warp = CharacterWarp.pose(of: p)
        let nova = CharacterSupernova.body(of: p), novaEyes = nova.map { _ in CharacterSupernova.eyes(et) }
        let meteor = CharacterMeteors.body(of: p), meteorEyes = CharacterMeteors.eyes(of: p)
        let reply = p.mode.reply ? CharacterReply.frame(p.mode, et) : CharacterReply()
        // The sky fidgets share one envelope, the variant picking the figure.
        let sky = variant.map(isSky) == true ? CharacterSky.envelope(et) : 0
        let constellation = CharacterSky.constellation(variant)
        let saturn = variant == .saturn ? sky : 0, galaxy = variant == .galaxy ? sky : 0, algol = variant == .algol ? sky : 0
        let blackhole = variant == .blackhole ? CharacterSky.envelope(et) : 0
        // Algol's eclipse dims the whole character's light.
        let dim = algol > 0.001 ? CharacterSky.algolDim(algol, et) : 1

        // The face is the accent, lifted a little toward white while a light passes; the eyes are the app background.
        var meteorLit = 0.0
        if let variant, CharacterMeteors.isMeteor(variant) {
            let flights = variant == .storm ? CharacterMeteors.flights(et, rank: CharacterMeteors.stormRank, home: CharacterMeteors.stormHome) : []
            meteorLit = CharacterMeteors.lit(CharacterMeteors.lights(variant, et, flights: flights).lights, 0, 0)
        }
        let hush = meteor?.hush ?? 0
        let lightBackground = (bg.r + bg.g + bg.b) / 3 > 128
        let lift = lightBackground ? 0 : min(0.6, p.flicker * 0.5 + reply.glow * 0.25 + meteorLit * 0.4 + (nova.map { min(1, $0.glow - 1) * 0.15 } ?? 0))
        let face = acc.mix(whiteHot, max(0, lift)), glow = acc.mix(whiteHot, 0.2), dimmed = face.mix(bg, 0.5)
        let ink = CharacterSky.Ink(acc: face, dim: dimmed, bg: bg, size: s)
        let moves = TigerPose.moves

        // The tiger and where it has its sixteen points: through a supernova's collapse they stay home, for the figure draws them in.
        let faceWidth = s * TigerPainter.faceShare, radius = s * TigerStage.radiusShare * p.cur.scale * (warp?.scale ?? 1)
        let body = TigerStage.drawn(p, fall: TigerStage.fall(p))
        let home = nova != nil && et < CharacterSupernova.data.schedule["bounceAt"]! ? TigerStage.drawn(p) : body
        let look = p.still ? (x: 0.0, y: 0.0) : (x: p.eyeX, y: p.eyeY)
        let wide = p.cur.eyeScale * (novaEyes?.wide ?? 1) * (meteorEyes?.wide ?? 1)
        let eyeBlackhole = blackhole > 0.001 ? min(1, blackhole * 1.25) : 0
        var eyes = TigerPose.eyes(lid: max(p.lid, eyeBlackhole * 0.9, 0), happy: p.happy > 0.5 ? p.happy : 0, wink: p.wink, wide: wide,
                                  askew: p.mode == .confused ? band(et, 0.12, 0.12, 0.8, 0.14) : 0, lookX: look.x, lookY: look.y)

        // The points: each figure takes them somewhere, and a point away from the face is drawn as a dot where it is.
        var points = TigerPoints(at: [])
        let flight = p.cinch.map(CharacterCinch.motes)
        let figured = blackhole > 0.001 || constellation != nil || saturn > 0.001 || galaxy > 0.001 || variant == .sphere || nova != nil
            || meteor != nil || flight != nil
        var trails: [(point: CGPoint, angle: Double, k: Double)] = [], glints: [(point: CGPoint, q: Double)] = []
        if figured {
            points = TigerPoints(at: TigerStage.landings(c: c, faceWidth: faceWidth, body: home))
            CharacterBlackhole.place(blackhole, points: &points, c: c, r: radius, time: time)
            if let variant, let constellation { CharacterSky.place(variant, constellation, k: sky, points: &points, c: c, r: radius, time: time) }
            CharacterSky.place(saturn: saturn, points: &points, c: c, r: radius, time: time)
            CharacterSky.place(galaxy: galaxy, points: &points, c: c, r: radius, time: time)
            if variant == .sphere { CharacterWarp.place(sphere: et, points: &points, c: c, r: radius, time: time) }
            if nova != nil { trails = CharacterSupernova.place(nova: et, points: &points, c: c, r: radius, time: time) }
            if variant == .storm { glints = CharacterMeteors.place(storm: et, points: &points) }
            // In the hush each point twinkles as a star on the tiger, and a meteor's light lights it.
            if hush > 0.001 || meteorLit > 0.001 {
                for i in 0..<16 {
                    let star = hush * (0.5 + 0.5 * twinkle(time * 3.1 + Double(i) * 2.3))
                    points.white[i] = max(points.white[i], 0.55 * star, 0.8 * meteorLit)
                }
            }
        }
        // The tiger fades toward a ghost by how far its points have gone.
        let shown = (1 - (1 - moves.ghost) * min(1, points.away)) * (1 - 0.58 * hush) * dim

        // The figures that sit behind the tiger.
        CharacterBlackhole.drawUnder(blackhole, c: c, r: radius, ink: ink, in: &context)
        if nova != nil {
            CharacterSupernova.drawRemnant(et, c: c, r: radius, wire: face, background: bg, boost: 1, in: &context)
            CharacterSupernova.drawTrails(trails, r: radius, wire: face, background: bg, boost: 1, in: &context)
        }
        if variant == .sphere {
            CharacterWarp.drawSphere(et, c: c, r: radius, time: time, bright: face, background: bg, boost: 1, in: &context)
        }
        CharacterSky.drawSaturnUnder(k: saturn, c: c, r: radius, ink: ink, in: &context)
        CharacterSky.drawGalaxyUnder(k: galaxy, c: c, r: radius, time: time, ink: ink, in: &context)
        CharacterSky.drawAlgolUnder(k: algol, c: c, r: radius, ink: ink, in: &context)
        if let frame = p.cinch, p.cinchGate > 0.01 {
            CharacterCinch.drawUnder(frame, k: p.cinchK, gate: p.cinchGate, arrival: flight?.arrival ?? 0, still: p.still, c: c, r0: s * moves.cinchRingShare, size: s,
                                     dim: dimmed, bright: face, boost: 1, in: &context)
        }
        // The calm rings: the outer one round the tiger, behind it.
        let calm = p.calm.flatMap { p.calmGate > 0.01 ? $0 : nil }
        calm?.draw(ring: 0, gate: p.calmGate, color: face.color(1), c: c, size: s, in: &context)

        let tiger = TigerPainter.Look(cx: c, cy: c, width: faceWidth, body: body, eyes: eyes, face: face.color(shown), cut: bg.color(1))
        // Algol's pair are the tiger's own eyes, moved onto the orbit; the covered one shrinks as it fades.
        if algol > 0.001 {
            let spots = TigerPainter.eyeSpots(tiger), square = TigerPainter.square(faceWidth)
            func moved(_ eye: TigerEyeShape, side: Double, at spot: CGPoint) -> TigerEyeShape {
                let to = CharacterSky.algolEye(algol, side: side, base: spot, c: c, r: radius, et: et)
                let size = to.depth * (0.35 + 0.65 * to.alpha)
                return TigerEyeShape(sx: eye.sx * size, sy: eye.sy * size, dx: eye.dx + (to.point.x - spot.x) / square, dy: eye.dy + (to.point.y - spot.y) / square)
            }
            eyes = (right: moved(eyes.right, side: 1, at: spots.right), left: moved(eyes.left, side: -1, at: spots.left))
        }
        var drawn = tiger
        drawn.eyes = eyes
        TigerPainter.draw(drawn, masks: TigerPainter.firstMasks, in: context)

        // The points that are away: each a dot where it is, lit while it is a lit star.
        if figured {
            let unit = s / 280
            for i in 0..<16 {
                let gone = max(points.gone[i], points.storm[i]), lit = points.white[i]
                let visible = max(clamp01(gone * 3), clamp01(lit * 1.2)) * points.fade[i] * dim
                guard visible >= 0.02 else { continue }
                let dot = 2.8 * unit * points.scale[i] * (1 + 0.35 * lit), at = points.at[i]
                context.fill(circle(at.x, at.y, dot), with: .color(face.color(min(1, visible))))
                if lit > 0.05 {
                    context.stroke(circle(at.x, at.y, dot * 2), with: .color(face.color(min(1, 0.5 * lit * visible))), lineWidth: unit)
                }
            }
        }
        calm?.draw(ring: 1, gate: p.calmGate, color: bg.color(1), c: c, size: s, in: &context)

        // The figures that stand in front of it.
        if !glints.isEmpty { CharacterMeteors.drawGlints(glints, wire: face, background: bg, boost: 1, k: s / 280, in: &context) }
        if let constellation { CharacterSky.drawConstellation(constellation, k: sky, et: et, c: c, r: radius, ink: ink, in: &context) }
        CharacterSky.drawSaturnOver(k: saturn, c: c, r: radius, ink: ink, in: &context)
        if let frame = p.cinch, let flight, p.cinchGate > 0.01, !p.still {
            CharacterCinch.drawOver(frame, motes: flight.motes, k: p.cinchK, gate: p.cinchGate, c: c, r0: s * moves.cinchRingShare, size: s,
                                    corners: points.at, bright: face, in: &context)
        }
        if blackhole > 0.001 {
            // The black hole's two eye lights, caught in the disk: the far one rides up the lensed arc.
            CharacterBlackhole.drawOver(blackhole, points: points, c: c, r: radius, time: time, ink: ink, in: &context)
            let spots = TigerPainter.eyeSpots(tiger)
            for (side, spot) in [(1.0, spots.right), (-1.0, spots.left)] {
                let to = CharacterBlackhole.eye(blackhole, side: side, base: spot, c: c, r: radius, time: time)
                context.fill(circle(to.point.x, to.point.y, faceWidth * 0.045 * to.depth * eyeBlackhole), with: .color(face.color(1)))
            }
        }

        CharacterGarnish.draw(p, in: &context, c: c, r: s * garnishShare, size: s, color: glow.color(1),
                              eyes: TigerPainter.eyeSpots(tiger), eyeRadius: faceWidth * 0.05) { x, y in
            TigerPainter.movePoint(cx: c, cy: c, width: faceWidth, body: body, x: x, y: y)
        }
    }

    private static func isSky(_ variant: CharacterMachine.Fidget) -> Bool {
        variant == .orion || variant == .dipper || variant == .saturn || variant == .galaxy || variant == .algol
    }

    private static func circle(_ x: Double, _ y: Double, _ r: Double) -> Path { Path(ellipseIn: CGRect(x: x - r, y: y - r, width: r * 2, height: r * 2)) }
}
