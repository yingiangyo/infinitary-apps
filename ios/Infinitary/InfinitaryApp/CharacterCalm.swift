import Foundation
import SwiftUI

/// The first mate's calm listening (calm.ts, docs/renderer.md, "The character"), from the desktop's own numbers: while it
/// listens two thin hexagons stand still in the app icon's pose round the tiger and only their light moves, in a slow
/// breath that rises from off to full in no less than `riseS` and falls in no less than `fallS`, so nothing flashes.
struct CharacterCalm: Sendable, Equatable {
    static var tuning: [String: Double] { CharacterCatalog.shared.calm }
    static var riseS: Double { tuning["riseS"]! }
    static var fallS: Double { tuning["fallS"]! }
    static var breathS: Double { tuning["breathS"]! }
    static var breathMax: Double { tuning["breathMax"]! }
    /// The rings' rest angles (outer, inner): outer point up, inner flat side up.
    static var rest: [Double] { [tuning["restOuter"]!, tuning["restInner"]!] }
    /// How far out each ring stands, as a share of the canvas (CALM_RING_RADIUS in firstmatePainter.ts), and how much
    /// stronger than the breath's light the thin line is drawn (RING_GAIN in calm.ts); the numbers are read from the
    /// generated data once it carries them.
    static var radius: [Double] { [tuning["ringOuter"] ?? 0.4, tuning["ringInner"] ?? 0.248] }
    static var gain: Double { tuning["ringGain"] ?? 2.4 }
    /// The inner ring takes this share of the outer ring's light.
    private static let innerShare = 0.85

    /// The rings' own light, moved only at the fade rates.
    var ring = 0.0
    /// When listening began, seconds on the scene's clock, for the slow breath's phase.
    var listenAt = 0.0
    var wasListening = false

    /// One frame's step of a light toward where it is going, bounded by the fade rates.
    static func fade(_ from: Double, toward target: Double, dt: Double) -> Double {
        from + max(-dt / fallS, min(dt / riseS, target - from))
    }

    /// The slow breath's ring light `since` seconds after listening began.
    static func breath(_ since: Double) -> Double {
        breathMax * (0.5 - 0.5 * cos(since / breathS * 2 * .pi))
    }

    mutating func step(listening: Bool, dt: Double, now: Double) {
        if listening && !wasListening { listenAt = now }
        wasListening = listening
        ring = Self.fade(ring, toward: listening ? Self.breath(now - listenAt) : 0, dt: dt)
    }

    /// The light on ring `ring` (0 outer, 1 inner).
    func light(ring index: Int) -> Double { ring * (index == 0 ? 1 : Self.innerShare) }

    /// The tiger's points each ring stands on (the outer six, then the middle six), which lay it out in order.
    private static let groups = [Array(10..<16), Array(4..<10)]

    /// Ring `index`'s corners on a canvas `size` across, whose middle is `c`.
    static func corners(ring index: Int, c: Double, size: Double) -> [CGPoint] {
        let group = groups[index], radius = radius[index] * size
        return group.indices.map { k in
            let angle = rest[index] + Double(k) / Double(group.count) * 2 * .pi - .pi / 2
            return CGPoint(x: c + cos(angle) * radius, y: c + sin(angle) * radius)
        }
    }

    /// One lit ring: a thin closed line through its corners, as strong as the ring's light and the listening state's
    /// `gate` make it. The outer ring is drawn in the face's colour behind the tiger, the inner in the page's over it.
    func draw(ring index: Int, gate: Double, color: PenColor, c: Double, size: Double, in pen: inout ScenePen) {
        let light = min(1, light(ring: index) * gate * Self.gain)
        guard light >= 0.02 else { return }
        let corners = Self.corners(ring: index, c: c, size: size)
        var path = Path()
        path.move(to: corners[0])
        for corner in corners.dropFirst() { path.addLine(to: corner) }
        path.closeSubpath()
        pen.stroke(path, with: .color(color.opacity(light)), style: StrokeStyle(lineWidth: 1.3 * size / 280, lineJoin: .round))
    }
}
