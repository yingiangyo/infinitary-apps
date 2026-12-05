import SwiftUI

/// The pretend black hole (blackhole.ts, the captain's pick from the three-treatment review): a thin inclined accretion
/// disk whose far side is gravitationally lensed over the top of the shadow. The disk's ellipse and its lensed image are
/// the two rings, drawn as thin lines on the page. The tiger keeps its place in the middle: its sixteen points wind into
/// the disk, the line through them follows it as streamlines, and its two eyes are caught in it, the far one riding up the
/// lensed arc. Quanta escape the rim as a stylized Hawking cue. All of it runs on the scene's elapsed time.
enum CharacterBlackhole {
    /// The shadow's radius at full strength, in units of the character's radius R.
    private static let shadow = 0.5
    /// The inclination's flattening (minor over major of the disk's ellipse).
    private static let flattening = 0.3
    /// How high the far side is lifted, in shadow radii, and how far its x hugs in toward the shadow.
    private static let lift = 1.28, hug = 0.42
    /// The disk's inner edge in shadow radii, and its outer edge in R.
    private static let innerEdge = 1.18, outerEdge = 1.62
    /// How far an escaping quantum travels, in R.
    private static let quantaReach = 0.72

    static func shadowRadius(_ bh: Double, _ r: Double) -> Double { r * shadow * bh }

    /// A point of the inclined disk at radius `rho` and azimuth `phi` (0 at its right edge; the far side has `sin(phi) > 0`):
    /// the near side is a plain ellipse, the far side is lifted over the shadow by a term that grows with `sin(phi)` and is
    /// continuous through the disk's edges, so a curve crossing from near to far never jumps.
    private static func lensed(_ c: Double, _ rs: Double, _ rho: Double, _ phi: Double) -> CGPoint {
        let s = sin(phi), x = rho * cos(phi)
        if s <= 0 { return CGPoint(x: c + x, y: c - rho * flattening * s) }
        let flat = rho * flattening * s, rise = lift * rs * s
        return CGPoint(x: c + x * (1 - hug * s), y: c - hypot(flat, rise))
    }

    /// Point `i`'s slot on the disk: radius and azimuth, the rank running from the innermost out.
    private static func slot(_ i: Int, r: Double, time: Double) -> (rho: Double, phi: Double) {
        let u = Double(i) / 15, rs = r * shadow
        return (innerEdge * rs + (outerEdge * r - innerEdge * rs) * u, time * 2.2 * (1 + 0.35 * (1 - u)) + u * 2 * .pi * 1.2)
    }

    /// The points wound into the disk by the envelope `bh`, inner cell first, each swirling round the middle on its way so
    /// the wind-up reads as wrapping itself up. `gone` reports how far each has wound in.
    static func place(_ bh: Double, points: inout TigerPoints, c: Double, r: Double, time: Double) {
        guard bh > 0.001 else { return }
        for i in 0..<16 {
            let u = Double(i) / 15, wound = easeInOut(clamp01(bh * 1.6 - u * 0.6))
            points.gone[i] = wound
            guard wound > 0 else { continue }
            let from = points.at[i], turn = wound * 1.6, dx = from.x - c, dy = from.y - c
            let start = CGPoint(x: c + dx * cos(turn) - dy * sin(turn), y: c + dx * sin(turn) + dy * cos(turn))
            let (rho, phi) = slot(i, r: r, time: time), to = lensed(c, r * shadow, rho, phi)
            points.at[i] = CGPoint(x: start.x + (to.x - start.x) * wound, y: start.y + (to.y - start.y) * wound)
        }
    }

    /// Where an eye goes: caught in the disk just outside the innermost edge, the near leg in front of the shadow and the
    /// far leg riding up the lensed arc, and how big it reads there. Outside the fidget it stays where it was.
    static func eye(_ bh: Double, side: Double, base: CGPoint, c: Double, r: Double, time: Double) -> (point: CGPoint, depth: Double) {
        guard bh > 0.001 else { return (base, 1) }
        let phi = time * 1.35 + (side == 1 ? 0 : .pi), to = lensed(c, r * shadow, r * shadow * (innerEdge + 0.22), phi)
        let k = min(1, bh * 1.25)
        return (CGPoint(x: base.x + (to.x - base.x) * k, y: base.y + (to.y - base.y) * k), 1 + (sin(phi) > 0 ? -0.12 : 0.1) * bh)
    }

    private static func circle(_ x: Double, _ y: Double, _ r: Double) -> Path { Path(ellipseIn: CGRect(x: x - r, y: y - r, width: r * 2, height: r * 2)) }

    /// Behind the tiger: the shadow, the page swallowing whatever sits inside it, with a thin rim just outside, so the points
    /// and lines passing in front of it really are in front.
    static func drawUnder(_ bh: Double, c: Double, r: Double, ink: CharacterSky.Ink, in context: inout ScenePen) {
        let hr = shadowRadius(bh, r)
        guard hr > 0.5 else { return }
        context.fill(circle(c, c, hr), with: ink.line(ink.bg, 0.97 * min(1, bh * 1.5)))
        context.stroke(circle(c, c, hr * 1.06), with: ink.line(ink.acc, 0.8 * bh), lineWidth: ink.hair)
    }

    /// In front of the tiger: the disk's streamlines with their lensed far side, the secondary image under the shadow, the
    /// line through the wound points, and the escaping quanta. The eyes are drawn by the caller on top.
    static func drawOver(_ bh: Double, points: TigerPoints, c: Double, r: Double, time: Double, ink: CharacterSky.Ink, in context: inout ScenePen) {
        guard bh > 0.03 else { return }
        let rs = r * shadow, hr = shadowRadius(bh, r), inner = innerEdge * rs, outer = outerEdge * r
        let form = clamp01((bh - 0.2) / 0.8), round = StrokeStyle(lineWidth: ink.hair, lineCap: .round, lineJoin: .round)
        // Five rings from the inner edge out: each one closed curve, the near side below and the far side lifted over the
        // top, so the disk and its lensed image are literally the same ring.
        for k in 0..<5 {
            let t = Double(k) / 4, rho = inner + (outer - inner) * pow(t, 1.15)
            var ring = polyline(64) { lensed(c, hr, rho, $0 * 2 * .pi) }
            ring.closeSubpath()
            context.stroke(ring, with: ink.line(ink.acc, (0.7 - 0.3 * t) * form), style: round)
        }
        // The secondary image: the disk's underside seen below the shadow, a thin dim arc hugging the rim.
        for k in 0..<3 {
            let radius = hr * (1.12 + 0.07 * Double(k))
            context.stroke(CharacterSky.arc(CGPoint(x: c, y: c + hr * 0.04), radius * (1 + 0.25 * Double(k)), radius * 0.62, turn: 0, from: .pi * 0.2, to: .pi * 0.8),
                           with: ink.line(ink.dim, form * 0.5 * (1 - Double(k) * 0.25) * 1.6), style: round)
        }
        // The winding chain as streamlines of the disk: between consecutive points the path runs in disk coordinates and is
        // projected, so it follows the disk instead of cutting a chord across the shadow; while a pair is still winding in it
        // blends toward the straight line between the points, so the wire always meets its dots.
        for k in 0..<15 {
            let formed = min(points.gone[k], points.gone[k + 1])
            guard formed >= 0.25 else { continue }
            let u = Double(k) / 15, first = slot(k, r: r, time: time), next = slot(k + 1, r: r, time: time)
            var turn = (next.phi - first.phi).truncatingRemainder(dividingBy: 2 * .pi)
            if turn > .pi { turn -= 2 * .pi }
            if turn < -.pi { turn += 2 * .pi }
            let weight = clamp01((formed - 0.25) / 0.75), p = points.at[k], q = points.at[k + 1]
            context.stroke(polyline(10) { f in
                let straight = CGPoint(x: p.x + (q.x - p.x) * f, y: p.y + (q.y - p.y) * f)
                let disk = lensed(c, hr, first.rho + (next.rho - first.rho) * f, first.phi + turn * f)
                return CGPoint(x: straight.x + (disk.x - straight.x) * weight, y: straight.y + (disk.y - straight.y) * weight)
            }, with: ink.line(ink.acc, weight * (0.85 - u * 0.35) * 0.9), style: round)
        }
        drawQuanta(bh, hr: hr, c: c, r: r, time: time, ink: ink, in: &context)
    }

    /// The stylized Hawking cue: pairs appear at the rim, one quantum escapes outward with a short trail and fades, its
    /// partner falls in.
    private static func drawQuanta(_ bh: Double, hr: Double, c: Double, r: Double, time: Double, ink: CharacterSky.Ink, in context: inout ScenePen) {
        guard bh > 0.01, hr >= 0.5 else { return }
        let dot = max(0.8, ink.size * 0.0042)
        for k in 0..<12 {
            let speed = 0.55 * (0.7 + 0.3 * Double((k * 7) % 5) / 4), cycle = time * speed + Double(k) * 0.173
            let u = cycle.truncatingRemainder(dividingBy: 1), generation = cycle.rounded(.down)
            let angle = Double(k) * 2.399 + generation * 1.71 + Double(k % 3) * 0.2, ca = cos(angle), sa = sin(angle) * 0.9
            let out = easeOut(u), reach = hr * 1.08 + out * r * quantaReach, alpha = (1 - u) * (1 - u) * 0.85 * bh
            context.fill(circle(c + ca * reach, c + sa * reach, dot * (1 - u * 0.5)), with: ink.line(ink.acc, alpha))
            let behind = hr * 1.08 + easeOut(max(0, u - 0.06)) * r * quantaReach
            context.stroke(Path { $0.move(to: CGPoint(x: c + ca * behind, y: c + sa * behind)); $0.addLine(to: CGPoint(x: c + ca * reach, y: c + sa * reach)) },
                           with: ink.line(ink.acc, alpha * 0.35), lineWidth: ink.hair)
            if u < 0.32 {
                let v = u / 0.32, falling = hr * (1.06 - 0.32 * v)
                context.fill(circle(c + ca * falling, c + sa * falling, dot * 0.8), with: ink.line(ink.acc, (1 - v) * 0.6 * bh))
            }
        }
    }
}
