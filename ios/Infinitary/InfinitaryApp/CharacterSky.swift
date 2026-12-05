import SwiftUI

/// The tiger's sixteen points (`TigerPose.moves.landings`) where its body has them this frame, which every figure takes
/// somewhere (firstmatePainter.ts): `gone` is how far a point has left the face for a figure, `storm` how far the storm
/// has taken it, and `scale`, `fade` and `white` how the dot that marks a point away is sized, dimmed and lit.
struct TigerPoints {
    var at: [CGPoint]
    var gone = [Double](repeating: 0, count: 16)
    var storm = [Double](repeating: 0, count: 16)
    var scale = [Double](repeating: 1, count: 16)
    var fade = [Double](repeating: 1, count: 16)
    var white = [Double](repeating: 0, count: 16)

    init(at: [CGPoint]) { self.at = at }

    /// How far the points have gone from the face on average, 0 to 1.
    var away: Double { max(gone.reduce(0, +), storm.reduce(0, +)) / 16 }
}

/// The sky fidgets, Orion, the Big Dipper, Saturn, a spiral galaxy and Algol (sky.ts, constellations.ts, saturn.ts,
/// galaxy.ts and algol.ts), drawn round the tiger. Each but Algol takes the tiger's points onto its figure by the one
/// envelope, leaves the face as it is, and draws its lines and solids behind or in front of it in the face's colour and
/// no other. Algol passes a dark disk in front of the tiger, whose eyes stay lit on it.
/// All motion runs on the scene's elapsed time, never frame counts.
enum CharacterSky {
    typealias RGB = CharacterPainter.RGB

    /// The wind-up, hold and unwind every sky fidget shares with the black hole.
    static func envelope(_ et: Double) -> Double { band(et, 0.05, 0.25, 0.8, 0.17) }

    /// The three groups the figures lay the points in: the outer six, the middle six and the inner four.
    static let rings = [Array(10..<16), Array(4..<10), Array(0..<4)]

    /// What a figure's lines are drawn with: the face's colour, the dimmer one for structure behind, the page's for
    /// solids, and the one hairline weight, 1.3 points on a canvas 280 across.
    struct Ink {
        let acc, dim, bg: RGB
        let size: Double
        var hair: Double { 1.3 * size / 280 }
        func line(_ color: RGB, _ alpha: Double) -> ScenePen.Shading { .color(color.color(max(0, min(1, alpha)))) }
    }

    private static func circle(_ x: Double, _ y: Double, _ r: Double) -> Path { Path(ellipseIn: CGRect(x: x - r, y: y - r, width: r * 2, height: r * 2)) }
    private static func tilted(_ x: Double, _ y: Double, _ tilt: Double, _ c: Double) -> CGPoint {
        CGPoint(x: c + x * cos(tilt) - y * sin(tilt), y: c + x * sin(tilt) + y * cos(tilt))
    }
    /// An arc of an ellipse turned by `turn`, from angle `from` to `to`, as canvas draws it.
    static func arc(_ center: CGPoint, _ rx: Double, _ ry: Double, turn: Double, from: Double, to: Double) -> Path {
        polyline(40) { u in
            let angle = from + (to - from) * u, x = cos(angle) * rx, y = sin(angle) * ry
            return CGPoint(x: center.x + x * cos(turn) - y * sin(turn), y: center.y + x * sin(turn) + y * cos(turn))
        }
    }

    // MARK: constellations

    /// Each point's place in a constellation's settling order, 0 first.
    private static let settling: [String: [Int]] = CharacterCatalog.shared.constellations.mapValues { con in
        var rank = [Int](repeating: 0, count: 16)
        for (place, point) in con.order.enumerated() { rank[point] = place }
        return rank
    }
    static func constellation(_ variant: CharacterMachine.Fidget?) -> CharacterCatalog.Constellation? {
        variant.flatMap { CharacterCatalog.shared.constellations[$0.rawValue] }
    }
    private static func star(_ con: CharacterCatalog.Constellation, _ index: Int, c: Double, r: Double) -> CGPoint {
        let star = con.stars[index]
        return CGPoint(x: c + (star.x * con.scale + con.offset[0]) * r, y: c + (star.y * con.scale + con.offset[1]) * r)
    }

    /// The points settling onto the figure's stars by the envelope `k`, staggered by rank, each on a small arc that
    /// alternates sides, and sized, twinkled and lit as its star is.
    static func place(_ variant: CharacterMachine.Fidget, _ con: CharacterCatalog.Constellation, k: Double, points: inout TigerPoints, c: Double, r: Double, time: Double) {
        guard k > 0.001, let rank = settling[variant.rawValue] else { return }
        for i in 0..<16 {
            let blend = easeInOut(clamp01(k * 1.6 - Double(rank[i]) / 15 * 0.6))
            points.gone[i] = blend
            guard blend > 0 else { continue }
            let slot = con.slots[i], star = con.stars[slot], to = Self.star(con, slot, c: c, r: r), from = points.at[i]
            let dx = to.x - from.x, dy = to.y - from.y, bulge = sin(blend * .pi) * 0.14 * (i & 1 == 1 ? 1 : -1)
            points.at[i] = CGPoint(x: from.x + dx * blend - dy * bulge, y: from.y + dy * blend + dx * bulge)
            points.scale[i] *= 1 + (max(0.55, 1.5 - 0.22 * star.mag) - 1) * blend
            points.fade[i] *= 1 + 0.18 * twinkle(time * 5 + Double(slot) * 2.3) * blend
            if star.white == true { points.white[i] = 0.85 * blend } else if star.nebula == true { points.white[i] = 0.35 * blend }
        }
    }

    /// The stick figure tracing itself line by line once the stars are placed, and a ring where a nebula sits.
    static func drawConstellation(_ con: CharacterCatalog.Constellation, k: Double, et: Double, c: Double, r: Double, ink: Ink, in context: inout ScenePen) {
        guard k > 0.02 else { return }
        let formed = clamp01((k - 0.85) / 0.15)
        guard formed > 0 else { return }
        for (index, edge) in con.lines.enumerated() {
            let grow = clamp01((et - 0.27 - Double(index) * 0.022) / 0.12) * formed
            guard grow > 0 else { continue }
            let a = star(con, edge[0], c: c, r: r), b = star(con, edge[1], c: c, r: r)
            context.stroke(Path { $0.move(to: a); $0.addLine(to: CGPoint(x: a.x + (b.x - a.x) * grow, y: a.y + (b.y - a.y) * grow)) },
                           with: ink.line(ink.acc, 0.62 * grow), style: StrokeStyle(lineWidth: ink.hair, lineCap: .round))
        }
        for (index, star) in con.stars.enumerated() where star.nebula == true {
            let at = Self.star(con, index, c: c, r: r)
            context.stroke(circle(at.x, at.y, r * 0.12), with: ink.line(ink.acc, 0.45 * formed), lineWidth: ink.hair)
        }
    }

    // MARK: Saturn

    private static var saturn: CharacterCatalog.Saturn { CharacterCatalog.shared.saturn }

    /// A point of the ring plane at radius `radius` (in R) and azimuth `angle`, on the canvas.
    static func saturnPoint(_ radius: Double, _ angle: Double, c: Double, r: Double) -> CGPoint {
        tilted(cos(angle) * radius * r, sin(angle) * radius * r * saturn.q, saturn.tilt, c)
    }

    /// The outer ring of points the A ring, the middle the B ring with the Cassini division between, and the inner four
    /// the globe's cloud belt. The far half of a ring passes behind the globe and a point there fades out.
    static func place(saturn k: Double, points: inout TigerPoints, c: Double, r: Double, time: Double) {
        guard k > 0.001 else { return }
        let data = saturn, e = easeInOut(clamp01(k))
        for (group, indices) in rings.enumerated() {
            let radius = group == 0 ? data.ringA : group == 1 ? data.ringB : data.globe * 0.97
            let speed = group == 0 ? data.spinA : group == 1 ? data.spinB : data.spinBelt
            for (slot, i) in indices.enumerated() {
                let angle = time * speed + (Double(slot) + (group == 1 ? 0.5 : 0)) / Double(indices.count) * 2 * .pi
                let to = saturnPoint(radius, angle, c: c, r: r), from = points.at[i]
                points.gone[i] = e
                points.at[i] = CGPoint(x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e)
                if sin(angle) < 0 && (group == 2 || hypot(to.x - c, to.y - c) < data.globe * r * 0.98) { points.fade[i] *= 1 - e * 0.92 }
            }
        }
    }

    private static func drawRings(near: Bool, e: Double, c: Double, r: Double, ink: Ink, in context: inout ScenePen) {
        for line in saturn.streamlines {
            context.stroke(polyline(40) { saturnPoint(line[0], (near ? .pi : 0) + $0 * .pi, c: c, r: r) },
                           with: ink.line(ink.acc, line[1] * e), lineWidth: ink.hair)
        }
    }

    /// Behind the tiger: the far half of the rings, then the globe, the page's colour swallowing them, with a rim and two
    /// cloud belts, so what stands in front of it really does.
    static func drawSaturnUnder(k: Double, c: Double, r: Double, ink: Ink, in context: inout ScenePen) {
        let e = easeInOut(clamp01(k))
        guard e > 0.01 else { return }
        drawRings(near: false, e: e, c: c, r: r, ink: ink, in: &context)
        let globe = saturn.globe * r
        context.fill(circle(c, c, globe), with: ink.line(ink.bg, 0.94 * e))
        context.stroke(circle(c, c, globe), with: ink.line(ink.acc, 0.8 * e), lineWidth: ink.hair)
        context.stroke(arc(CGPoint(x: c, y: c - globe * 0.38), globe * 0.92, globe * 0.16, turn: saturn.tilt, from: .pi * 1.1, to: .pi * 1.9),
                       with: ink.line(ink.dim, 0.5 * e), lineWidth: ink.hair)
        context.stroke(arc(CGPoint(x: c, y: c + globe * 0.42), globe * 0.9, globe * 0.16, turn: saturn.tilt, from: .pi * 0.1, to: .pi * 0.9),
                       with: ink.line(ink.dim, 0.5 * e), lineWidth: ink.hair)
    }

    /// In front of the tiger: the near half of the rings.
    static func drawSaturnOver(k: Double, c: Double, r: Double, ink: Ink, in context: inout ScenePen) {
        let e = easeInOut(clamp01(k))
        guard e > 0.01 else { return }
        drawRings(near: true, e: e, c: c, r: r, ink: ink, in: &context)
    }

    // MARK: the galaxy

    private static var galaxy: [String: Double] { CharacterCatalog.shared.galaxy }
    /// How far the galaxy half closes the tiger's eyes while it holds.
    static var galaxyLid: Double { galaxy["lid"]! }

    /// A point of arm `arm` (0 or 1, half a turn apart) at azimuth `angle` along the spiral, the disc turned by `spin`.
    static func galaxyPoint(arm: Int, _ angle: Double, spin: Double, c: Double, r: Double) -> CGPoint {
        let g = galaxy, radius = r * g["r0"]! * exp(g["pitch"]! * angle), a = angle + spin + Double(arm) * .pi
        return tilted(cos(a) * radius, sin(a) * radius * g["q"]!, g["tilt"]!, c)
    }

    /// The points swirling out onto the two arms by the envelope `k`, inner slots first, each swinging round the middle
    /// on its way.
    static func place(galaxy k: Double, points: inout TigerPoints, c: Double, r: Double, time: Double) {
        guard k > 0.001 else { return }
        let g = galaxy, spin = time * g["spin"]!
        for i in 0..<16 {
            let u = Double(i >> 1) / 7, blend = easeInOut(clamp01(k * 1.6 - u * 0.6))
            points.gone[i] = blend
            guard blend > 0 else { continue }
            let to = galaxyPoint(arm: i & 1, g["armStart"]! + Double(i >> 1) * g["armStep"]!, spin: spin, c: c, r: r)
            let turn = blend * 1.4, from = points.at[i], dx = from.x - c, dy = from.y - c
            let start = CGPoint(x: c + dx * cos(turn) - dy * sin(turn), y: c + dx * sin(turn) + dy * cos(turn))
            points.at[i] = CGPoint(x: start.x + (to.x - start.x) * blend, y: start.y + (to.y - start.y) * blend)
            points.scale[i] *= 1 + 0.25 * blend * (1 - u)
            points.fade[i] *= 1 + 0.15 * twinkle(time * 4 + Double(i)) * blend
        }
    }

    /// Behind the tiger: the bulge as a ring round the eyes, the two arms as thin lines, and field stars along them.
    static func drawGalaxyUnder(k: Double, c: Double, r: Double, time: Double, ink: Ink, in context: inout ScenePen) {
        let e = easeInOut(clamp01(k))
        guard e > 0.01 else { return }
        let g = galaxy, spin = time * g["spin"]!
        context.stroke(arc(CGPoint(x: c, y: c), r * 0.3, r * 0.24, turn: g["tilt"]!, from: 0, to: 2 * .pi),
                       with: ink.line(ink.acc, 0.45 * e), lineWidth: ink.hair)
        for arm in 0..<2 {
            context.stroke(polyline(60) { galaxyPoint(arm: arm, g["armFrom"]! + $0 * g["armSpan"]!, spin: spin, c: c, r: r) },
                           with: ink.line(ink.acc, 0.6 * e), style: StrokeStyle(lineWidth: ink.hair, lineCap: .round))
            // Field stars along the arm, each on its own fixed jitter, twinkling.
            for d in 0..<26 {
                let along = galaxyPoint(arm: arm, Double(d) * 0.14 + 0.1, spin: spin, c: c, r: r)
                let x = along.x + twinkle(Double(d) * 2.1 + Double(arm) * 9) * r * 0.07
                let y = along.y + twinkle(Double(d) * 3.3 + Double(arm) * 5) * r * 0.06
                context.fill(circle(x, y, max(0.7, ink.size * 0.0032)), with: ink.line(ink.acc, (0.25 + 0.2 * twinkle(time * 3 + Double(d))) * e))
            }
        }
    }

    // MARK: Algol

    /// Algol's dark companion (algol.ts): where it is and how big, whether it is in front of the tiger, where it is a
    /// disk, or behind it, where it is a dot the tiger hides, and how far it has come in.
    struct Companion { var point: CGPoint; var radius = 0.0, front = false, shown = 0.0 }
    /// The eyes through the eclipse: how lit they are on the disk, how far the right one's wink has shut it, and where
    /// they look, which is after the companion while it is out to one side.
    struct AlgolEyes { var lit = 0.0, wink = 0.0, look = (x: 0.0, y: 0.0) }

    private static let algol = CharacterCatalog.shared.algol
    private static func algol(_ key: String) -> Double { algol[key]! }

    /// How far round its orbit the companion is, 0 to 1: behind the tiger at both ends, in front of it at one half.
    static func algolTurn(_ et: Double) -> Double {
        let u = clamp01((et - algol("from")) / (algol("to") - algol("from")))
        return u + algol("linger") * sin(2 * .pi * u) / (2 * .pi)
    }
    /// How near the viewer the companion is: 1 at its nearest, 0 from the orbit's edge back.
    private static func algolNearness(_ turn: Double) -> Double { clamp01((0.15 - cos(turn * 2 * .pi)) / 1.15) }
    /// How much of the tiger the companion covers, 0 to 1.
    static func algolCover(_ et: Double) -> Double {
        let turn = algolTurn(et), off = abs(sin(turn * 2 * .pi)) * algol("reach")
        return clamp01(1 - off / algol("coverSpan")) * pow(algolNearness(turn), 2)
    }
    /// The tiger's light this frame, 1 at full: it drops as the companion covers it.
    static func algolDim(_ et: Double) -> Double { 1 - algol("dip") * easeInOut(algolCover(et)) }

    static func algolCompanion(_ et: Double, c: Double, r: Double) -> Companion {
        let turn = algolTurn(et), depth = -cos(turn * 2 * .pi), shown = band(et, 0.04, 0.1, 0.9, 0.08)
        let radius = r * shown * (algol("farRadius") + (algol("nearRadius") - algol("farRadius")) * pow(algolNearness(turn), algol("swell")))
        return Companion(point: CGPoint(x: c + sin(turn * 2 * .pi) * algol("reach") * r, y: c - (algol("rise") + algol("sag") * depth) * r),
                         radius: radius, front: depth > 0, shown: shown)
    }

    static func algolEyes(_ et: Double) -> AlgolEyes {
        let cover = algolCover(et), turn = algolTurn(et), at = algol("winkAt"), close = algol("winkClose")
        return AlgolEyes(lit: easeInOut(clamp01((cover - algol("eyesFrom")) / (algol("eyesTo") - algol("eyesFrom")))),
                         wink: band(et, at, close, at + close + algol("winkHold"), algol("winkOpen")),
                         look: (sin(turn * 2 * .pi) * 0.9 * (1 - cover), 0))
    }

    /// Behind the tiger: the companion on the far half of its orbit, a small dot.
    static func drawAlgolUnder(_ et: Double, c: Double, r: Double, ink: Ink, in context: inout ScenePen) {
        let companion = algolCompanion(et, c: c, r: r)
        guard !companion.front, companion.shown > 0.02 else { return }
        context.fill(circle(companion.point.x, companion.point.y, companion.radius), with: ink.line(ink.acc, companion.shown))
    }

    /// Over the tiger: the companion on the near half, a disk the colour of the page with a hairline rim. It is still a
    /// solid dot when it is small.
    static func drawAlgolOver(_ et: Double, c: Double, r: Double, ink: Ink, in context: inout ScenePen) {
        let companion = algolCompanion(et, c: c, r: r)
        guard companion.front, companion.shown > 0.02 else { return }
        let disk = circle(companion.point.x, companion.point.y, companion.radius)
        context.fill(disk, with: ink.line(ink.bg, 1))
        let solid = 1 - clamp01((companion.radius / r - algol("solidRadius")) / (algol("hollowRadius") - algol("solidRadius")))
        if solid > 0 { context.fill(disk, with: ink.line(ink.acc, solid * companion.shown)) }
        context.stroke(disk, with: ink.line(ink.acc, companion.shown), style: StrokeStyle(lineWidth: ink.hair))
    }
}
