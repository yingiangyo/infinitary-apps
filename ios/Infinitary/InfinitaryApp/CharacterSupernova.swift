import SwiftUI

/// The supernova fidget of character/supernova.ts and crew/supernova.ts on the Mac: the tiger braces and trembles while
/// thin lines fall in toward it, goes dark for a beat, and breaks along straight cuts into pieces of itself, which fly
/// apart in a flash of straight rays and a shell of sparks. Its eyes stay where they were, lit, until the pieces fall
/// home, and the blast's front kicks each home crewmate out and lets it swing back to its seat.
/// The blast has no outline, ring or filled edge anywhere. The settings, the schedule and every spark, ray, falling
/// line and piece come generated from the desktop owner; the shapes are ported here.
enum CharacterSupernova {
    struct Data: Decodable, Sendable {
        let durationMs, flash, crewKickPx, reachPx, streakMs, kickMs, releaseMs: Double
        let schedule: [String: Double]
        /// How the tiger is sized and lit, and how its pieces fly (SN_TIGER).
        let tiger: [String: Double]
        /// The tiger is whole again from this share of the fidget on.
        let homeAt: Double
        /// Each spark: direction, share of the front, nearness, radius, alpha, bright (1), glints (1).
        let sparks: [[Double]]
        /// Each ray, the four spikes first: direction, length share, alpha.
        let rays: [[Double]]
        /// Each line of the build-up: direction, where on its fall it starts, speed.
        let infall: [[Double]]
        /// Each piece of the tiger: its two cuts, the direction between them, how far it flies in radii, how far it
        /// turns, its head start, and when it starts home among the pieces.
        let pieces: [[Double]]
    }
    static var data: Data { CharacterCatalog.shared.supernova }
    typealias RGB = CharacterPainter.RGB
    private static let white = RGB(255, 246, 230)
    private static func at(_ key: String) -> Double { data.schedule[key]! }
    private static func tiger(_ key: String) -> Double { data.tiger[key]! }
    private static func easeOut4(_ t: Double) -> Double { 1 - pow(1 - t, 4) }

    static func plays(_ pose: CharacterPose) -> Bool { pose.mode == .fidget && pose.variant == .supernova && !pose.still }

    // MARK: the curves

    /// How far the tiger has braced, 0..1, on a cubic curve.
    static func collapse(_ et: Double) -> Double { pow(clamp01((et - at("collapseAt")) / (at("holdAt") - at("collapseAt"))), 3) }
    /// How far the front has run, as a share of its reach: fast at once, slowing on a quartic, then a 2% drift.
    static func front(_ et: Double) -> Double {
        let bounce = at("bounceAt"), length = at("frontFor"), u = clamp01((et - bounce) / length)
        return 1 - pow(1 - u, 4) + 0.02 * clamp01((et - bounce - length) / 0.3)
    }
    /// When the front reaches `share` of its reach, as a fraction of the fidget.
    static func frontAt(_ share: Double) -> Double { at("bounceAt") + at("frontFor") * (1 - pow(1 - clamp01(share), 0.25)) }
    /// The blast's light: 1 until the sparks start to fade, 0 once they are gone.
    static func fade(_ et: Double) -> Double { et < at("bounceAt") ? 0 : 1 - easeInOut(clamp01((et - at("fadeAt")) / at("fadeFor"))) }
    /// The flash, brightest in its first frame.
    static func flash(_ et: Double) -> Double {
        let u = (et - at("bounceAt")) / at("flashFor")
        return u < 0 || u >= 1 ? 0 : pow(1 - u, 2) * data.flash
    }
    /// The dark, still beat before the break, 0..1.
    static func hush(_ et: Double) -> Double { et >= at("bounceAt") ? 0 : clamp01((et - at("holdAt") + 0.012) / 0.014) }
    /// The tiger's light: full, but for the dark beat before the break.
    static func light(_ et: Double) -> Double { 1 - tiger("hush") * hush(et) }
    /// The tiger is in pieces: from the break until the last piece is home.
    static func shattered(_ et: Double) -> Bool { et >= at("bounceAt") && et < data.homeAt }

    // MARK: the tiger

    /// The whole tiger's size: a small swell, the brace, and, once its pieces are home, the bump of its landing.
    /// Through the break it is the size its pieces have grown back to.
    static func scale(_ et: Double) -> Double {
        let bounce = at("bounceAt"), home = data.homeAt
        if et < bounce { return 1 + tiger("swell") * pulse(et, 0.03, 0.12) - tiger("brace") * collapse(et) }
        if et < home { return 1 - tiger("brace") * (1 - easeOut4(clamp01((et - bounce) / at("outFor")))) }
        return 1 + tiger("land") * pulse(et, home, 1 - home)
    }
    /// How far the braced tiger trembles this frame, in radii, each way.
    static func tremble(_ et: Double, seconds: Double) -> (x: Double, y: Double) {
        let k = et < at("bounceAt") ? collapse(et) * (1 - hush(et)) * tiger("tremble") : 0
        return (twinkle(seconds * 19) * k, twinkle(seconds * 17 + 5.7) * k)
    }
    /// Where piece `index` is: how far along its own direction, in radii, and how far it has turned.
    static func piece(_ index: Int, _ et: Double) -> (out: Double, turn: Double) {
        guard shattered(et) else { return (0, 0) }
        let piece = data.pieces[index], bounce = at("bounceAt"), far = piece[3], spin = piece[4], lag = piece[5], rank = piece[6]
        let flown = easeOut4(clamp01((et - bounce - lag) / at("outFor")))
        let drift = tiger("drift") * clamp01((et - bounce) / (at("returnAt") - bounce))
        let away = 1 - easeInOut(clamp01((et - at("returnAt") - tiger("stagger") * rank) / (at("returnFor") - tiger("stagger"))))
        let seconds = (et - bounce) * data.durationMs / 1000
        return (far * (flown + drift) * away, spin * (1 - exp(-seconds * 1.2)) * away)
    }

    /// The eyes: shut for the brace, then left behind, lit and wide, looking left, right and down. They shut as the
    /// last pieces cover them, so the whole tiger lands with its eyes closed and opens them.
    struct Eyes { var look = (x: 0.0, y: 0.1), lid = 0.0, wide = 1.0 }
    static func eyes(_ et: Double) -> Eyes {
        var eyes = Eyes(), lid: Double
        let bounce = at("bounceAt")
        if et < bounce {
            lid = easeInOut(clamp01((et - 0.07) / 0.1))
        } else {
            lid = 1 - easeOut4(clamp01((et - bounce - 0.05) / 0.05))
            eyes.wide = 1 + 0.3 * band(et, bounce + 0.05, 0.04, 0.62, 0.12)
            eyes.look = et < 0.46 ? (-0.85, -0.35) : et < 0.62 ? (0.85, 0.1) : et < at("returnAt") ? (0, 0.55) : (0, 0)
        }
        eyes.lid = max(lid, pulse(et, 0.925, 0.06))
        return eyes
    }

    // MARK: the light

    /// A light run toward white-hot; on a light background white would vanish, so it keeps its own ink.
    static func blaze(_ wire: RGB, background: RGB, _ k: Double) -> RGB {
        background.r + background.g + background.b > 380 ? wire : wire.mix(white, k)
    }
    private static func circle(_ x: Double, _ y: Double, _ r: Double) -> Path { Path(ellipseIn: CGRect(x: x - r, y: y - r, width: r * 2, height: r * 2)) }

    /// One hairline: the weight every line of the blast is drawn with, from the first mate's radius.
    private static func hairline(_ r: Double) -> Double { r * 0.0172 }

    /// How strongly the build-up's lines show, 0..1: they rise with the brace and stop for the dark beat.
    static func infall(_ et: Double) -> Double { band(et, 0.03, 0.05, at("holdAt") - 0.005, 0.02) }
    /// Line `index` of the build-up this frame: how far from the center its inner end is and how long it is, in radii,
    /// and its light.
    static func infall(_ index: Int, _ et: Double) -> (r: Double, length: Double, alpha: Double) {
        let line = data.infall[index], along = line[1] + (et - 0.03) * line[2], u = along - floor(along)
        return (2.6 - 1.7 * u * u, 0.3 * (0.3 + u), sin(.pi * u))
    }

    // MARK: the blast and the crew

    /// One supernova on the crew's stage this frame, as the Mac's SupernovaFrame.
    struct Frame {
        var et, t, release, coreR, heat: Double
    }
    static func frame(_ pose: CharacterPose, coreR: Double) -> Frame? {
        guard pose.mode == .fidget, pose.variant == .supernova else { return nil }
        return Frame(et: pose.progress, t: pose.milliseconds / 1000, release: 1, coreR: coreR, heat: pose.heat)
    }

    /// The crew's side (the Mac's CrewSupernova): a supernova cut short lets the crew go home over the release.
    struct Ride {
        private var last: Frame?
        private var cutAt: Double?
        mutating func resolve(_ frame: Frame?, now: Double) -> Frame? {
            if let frame { last = frame; cutAt = nil; return frame }
            guard var held = last, held.et < 1 else { last = nil; return nil }
            let at = cutAt ?? now
            cutAt = at
            held.release = 1 - easeInOut(clamp01((now - at) * 1000 / data.releaseMs))
            if held.release <= 0 { last = nil; cutAt = nil; return nil }
            held.t += now - at
            return held
        }
    }

    /// The peak of sin(pi x) e^(-2.4 x) on 0..1, so the swing's peak is the whole kick.
    private static let swingPeak = 0.394
    /// How far the front's kick has a crewmate `d` desktop pixels from the center out: zero before the front reaches
    /// it and once its swing has settled, so every crewmate ends on its own seat.
    static func kick(_ d: Double, _ f: Frame) -> Double {
        let reach = data.reachPx
        guard d < reach, data.crewKickPx > 0 else { return 0 }
        let x = (f.et - frontAt(d / reach)) * data.durationMs / data.kickMs
        guard x > 0, x < 2 else { return 0 }
        return data.crewKickPx * sin(.pi * x) * exp(-2.4 * x) / swingPeak * (1 - 0.5 * d / reach) * f.release
    }
    /// Light and kick one home crewmate after the orbit placed it: the flash brightens it at once, and the passing
    /// front pushes it straight out from the center and lets it swing back. The desktop's pixels are drawn at `scale`.
    static func kick(_ g: inout PhoneSceneMotion.Glyph, around center: CGPoint, f: Frame, scale: Double) {
        let dx = g.point.x - center.x, dy = g.point.y - center.y, distance = hypot(dx, dy)
        var lit = flash(f.et) * 0.7 * f.release
        let push = kick(distance / scale, f)
        if push != 0 && distance > 0 {
            g.point = CGPoint(x: g.point.x + dx / distance * push * scale, y: g.point.y + dy / distance * push * scale)
            lit = max(lit, push / data.crewKickPx)
        }
        g.flash = max(g.flash, min(1, lit))
    }

    /// The blast, under every crewmate and the first mate, in thin lines and no outline or ring anywhere: the lines that
    /// fall in as the tiger braces; the flash's disk, its rays and spikes; and the shell of sparks, each streaking while
    /// it is fast and, for the brightest, glinting once it slows. `scale` is the phone's share of the desktop's orbits.
    static func drawBlast(_ f: Frame, at center: CGPoint, scale: Double, palette: CharacterPainter.Palette, in context: inout ScenePen) {
        let et = f.et, bounce = at("bounceAt"), boost = palette.boost
        let cx = center.x, cy = center.y, hair = hairline(f.coreR), line = StrokeStyle(lineWidth: hair, lineCap: .round)
        let wire = palette.acc.mix(palette.hot, f.heat), background = palette.bg
        let falling = infall(et) * boost * f.release
        if falling > 0.01 {
            for index in data.infall.indices {
                let fall = infall(index, et), ux = cos(data.infall[index][0]), uy = sin(data.infall[index][0])
                let near = fall.r * f.coreR, far = (fall.r + fall.length) * f.coreR
                context.stroke(Path { $0.move(to: CGPoint(x: cx + ux * near, y: cy + uy * near)); $0.addLine(to: CGPoint(x: cx + ux * far, y: cy + uy * far)) },
                               with: .color(wire.color(min(1, 0.9 * falling * fall.alpha))), style: line)
            }
        }
        guard et >= bounce else { return }
        let reach = data.reachPx * scale, front = reach * Self.front(et)
        let fading = fade(et) * boost * f.release
        guard fading > 0.004 else { return }
        let bright = blaze(wire, background: background, 0.6), soft = blaze(wire, background: background, 0.25)
        let fa = flash(et) * f.release
        if fa > 0.01 {
            let fu = (et - bounce) / at("flashFor"), hot = blaze(wire, background: background, 0.9)
            context.fill(circle(cx, cy, f.coreR * 0.12 * (1 - 0.6 * clamp01(fu))), with: .color(hot.color(min(1, fa))))
            let rayMax = reach * 1.05
            for ray in data.rays {
                let alpha = min(1, fa * ray[2] * boost), ux = cos(ray[0]), uy = sin(ray[0]), length = rayMax * ray[1]
                let middle = CGPoint(x: cx + ux * length * 0.5, y: cy + uy * length * 0.5)
                context.stroke(Path { $0.move(to: center); $0.addLine(to: middle) }, with: .color(hot.color(alpha)), style: line)
                context.stroke(Path { $0.move(to: middle); $0.addLine(to: CGPoint(x: cx + ux * length, y: cy + uy * length)) },
                               with: .color(wire.color(alpha * 0.4)), style: line)
            }
        }
        let before = reach * Self.front(et - data.streakMs / data.durationMs)
        for (k, spark) in data.sparks.enumerated() {
            let r = front * spark[1], tail = (front - before) * spark[1]
            let alpha = min(1, fading * (0.7 + 0.3 * twinkle(f.t * 6 + Double(k) * 1.7)) * spark[4])
            let ux = cos(spark[0]), uy = sin(spark[0]), spot = CGPoint(x: cx + ux * r, y: cy + uy * r)
            let ink = spark[5] > 0 ? bright : soft
            if tail > 1.5 {
                context.stroke(Path { $0.move(to: spot); $0.addLine(to: CGPoint(x: spot.x - ux * tail, y: spot.y - uy * tail)) },
                               with: .color(ink.color(alpha * 0.45)), style: line)
            }
            context.fill(circle(spot.x, spot.y, spark[3]), with: .color(ink.color(alpha)))
            if spark[6] > 0 && tail < 2.5 {
                let arm = spark[3] * (2.4 + 1.6 * twinkle(f.t * 4 + Double(k)))
                context.stroke(Path { p in
                    p.move(to: CGPoint(x: spot.x - arm, y: spot.y)); p.addLine(to: CGPoint(x: spot.x + arm, y: spot.y))
                    p.move(to: CGPoint(x: spot.x, y: spot.y - arm)); p.addLine(to: CGPoint(x: spot.x, y: spot.y + arm))
                }, with: .color(bright.color(alpha * 0.6)), style: line)
            }
        }
    }
}
