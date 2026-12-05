import Foundation
import SwiftUI

/// The first mate's calm listening (calm.ts, docs/renderer.md, "The character"), from the desktop's own numbers: while it
/// listens a frame of two broken hexagons stands still round the tiger, six corner brackets near the face and the
/// middles of six sides further out, about the middle of the face as it is filled. Only its light moves, in a slow
/// breath that rises from off to full in no less than `riseS` and falls in no less than `fallS`, so nothing flashes; the
/// sides breathe `lagS` after the corners, so the frame closes on the face and each breath travels outward.
struct CharacterCalm: Sendable, Equatable {
    static var tuning: [String: Double] { CharacterCatalog.shared.calm }
    static var riseS: Double { tuning["riseS"]! }
    static var fallS: Double { tuning["fallS"]! }
    static var breathS: Double { tuning["breathS"]! }
    static var breathMax: Double { tuning["breathMax"]! }
    static var lagS: Double { tuning["lagS"]! }
    /// The light of the one still picture Reduce Motion shows.
    static var still: Double { tuning["still"]! }
    /// How much stronger than the breath's light the hairline is drawn (RING_GAIN).
    static var gain: Double { tuning["ringGain"]! }

    /// The corners' light and the sides', each moved only at the fade rates.
    var ring = 0.0
    var side = 0.0
    /// When listening began, seconds on the scene's clock, for the slow breath's phase.
    var listenAt = 0.0
    var wasListening = false

    /// One frame's step of a light toward where it is going, bounded by the fade rates.
    static func fade(_ from: Double, toward target: Double, dt: Double) -> Double {
        from + max(-dt / fallS, min(dt / riseS, target - from))
    }

    /// The slow breath's light `since` seconds after listening began.
    static func breath(_ since: Double) -> Double {
        breathMax * (0.5 - 0.5 * cos(since / breathS * 2 * .pi))
    }

    mutating func step(listening: Bool, dt: Double, now: Double) {
        if listening && !wasListening { listenAt = now }
        wasListening = listening
        let since = now - listenAt
        ring = Self.fade(ring, toward: listening ? Self.breath(since) : 0, dt: dt)
        side = Self.fade(side, toward: listening ? Self.breath(max(0, since - Self.lagS)) : 0, dt: dt)
    }

    /// The frame's lines on a canvas `size` across whose middle is `c`: six corner brackets of three points each and six
    /// sides of two. `still` is the rest pose Reduce Motion shows. Every point stands on the screen's pixels, `pixel`
    /// points each, so the level lines are one crisp hairline `width` points wide.
    static func frame(c: Double, size: Double, still: Bool, pixel: Double, width: Double) -> (corners: [[CGPoint]], sides: [[CGPoint]]) {
        let t = tuning
        let cx = c + t[still ? "stillX" : "centerX"]! * size, cy = c + t[still ? "stillY" : "centerY"]! * size
        // A line an odd number of pixels wide stands on a pixel's middle, an even one on its edge.
        let shift = Int((width / pixel).rounded()) % 2 == 1 ? 0.5 : 0
        func snap(_ value: Double) -> Double { ((value / pixel - shift).rounded() + shift) * pixel }
        func on(_ point: CGPoint) -> CGPoint { CGPoint(x: snap(point.x), y: snap(point.y)) }
        func along(_ from: CGPoint, _ to: CGPoint, _ share: Double) -> CGPoint {
            CGPoint(x: from.x + (to.x - from.x) * share, y: from.y + (to.y - from.y) * share)
        }
        func hexagon(_ radius: Double) -> [CGPoint] {
            (0..<6).map { k in
                let angle = Double(k) / 6 * 2 * .pi
                return CGPoint(x: cx + cos(angle) * radius, y: cy + sin(angle) * radius)
            }
        }
        let inner = hexagon(t["corners"]! * size), outer = hexagon(t["sides"]! * size)
        let arm = t["arm"]!, trim = (1 - t["span"]!) / 2
        return (
            inner.indices.map { k in [on(along(inner[k], inner[(k + 5) % 6], arm)), on(inner[k]), on(along(inner[k], inner[(k + 1) % 6], arm))] },
            outer.indices.map { k in [on(along(outer[k], outer[(k + 1) % 6], trim)), on(along(outer[k], outer[(k + 1) % 6], 1 - trim))] }
        )
    }

    /// The hairline's width in points on a canvas `size` across: a whole number of the screen's pixels, never less than one.
    static func lineWidth(size: Double, pixel: Double) -> Double {
        max(1, (tuning["line"]! * size / 280 / pixel).rounded()) * pixel
    }

    /// The lit frame, behind the tiger: hairlines in `color`, as strong as the light and the listening state's `gate`
    /// make them. `still` is Reduce Motion's one picture.
    func draw(gate: Double, still: Bool, color: PenColor, c: Double, size: Double, in pen: inout ScenePen) {
        let corner = min(1, (still ? Self.still : ring) * gate * Self.gain)
        let sides = min(1, (still ? Self.still : side) * gate * Self.gain) * Self.tuning["sideShare"]!
        guard corner >= 0.02 || sides >= 0.02 else { return }
        let pixel = 1 / Double(pen.scale), width = Self.lineWidth(size: size, pixel: pixel)
        let frame = Self.frame(c: c, size: size, still: still, pixel: pixel, width: width)
        for (lines, light) in [(frame.corners, corner), (frame.sides, sides)] where light >= 0.02 {
            var path = Path()
            for line in lines { path.addLines(line) }
            pen.stroke(path, with: .color(color.opacity(light)), style: StrokeStyle(lineWidth: width, lineCap: .butt, lineJoin: .miter))
        }
    }
}
