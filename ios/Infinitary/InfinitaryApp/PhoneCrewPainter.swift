import SwiftUI

/// Native cubs share the desktop's tiger, its heat, the banked background-wait ring and the waiting-on-you beacon.
enum PhoneCrewPainter {
    static func circle(_ at: CGPoint, _ r: Double) -> Path {
        Path(ellipseIn: CGRect(x: at.x - r, y: at.y - r, width: r * 2, height: r * 2))
    }
    static func draw(_ frame: PhoneSceneMotion.Frame, roster: PhoneSceneRoster, now: Double, still: Bool,
                     in context: inout ScenePen, palette: CharacterPainter.Palette) {
        // As on the desktop, no orbit is outlined and another computer's group has no ring at its center.
        for (from, to, review) in frame.links {
            var path = Path(); path.move(to: from); path.addLine(to: to)
            let angle = atan2(to.y - from.y, to.x - from.x), at = CGPoint(x: to.x - cos(angle) * 20, y: to.y - sin(angle) * 20)
            path.move(to: CGPoint(x: at.x - cos(angle - 0.5) * 6, y: at.y - sin(angle - 0.5) * 6))
            path.addLine(to: at); path.addLine(to: CGPoint(x: at.x - cos(angle + 0.5) * 6, y: at.y - sin(angle + 0.5) * 6))
            context.stroke(path, with: .color((review ? palette.hot : palette.dim).color(0.5)), style: StrokeStyle(lineWidth: 1, dash: review ? [] : [3, 4]))
        }
        for mark in frame.marks { program(mark, in: &context, palette: palette) }
        // The hairline joining the fixed stars lies under them (INF-3634).
        if !frame.starJoins.isEmpty {
            let byID = Dictionary(frame.glyphs.map { ($0.task.id, $0) }, uniquingKeysWith: { first, _ in first })
            for join in frame.starJoins {
                if let from = byID[join.from], let to = byID[join.to] { starJoin(from, to, in: &context, palette: palette) }
            }
        }
        for glyph in frame.glyphs {
            streak(glyph, in: &context, palette: palette)
            draw(glyph, now: now, still: still, in: &context, palette: palette)
        }
        for (point, strength) in frame.packets {
            context.fill(circle(point, 5), with: .radialGradient(PenGradient(colors: [palette.acc.color(0.6 * strength), palette.acc.color(0)]), center: point, startRadius: 0, endRadius: 5))
            context.fill(circle(point, 2), with: .color(palette.acc.color(strength)))
        }
    }
    /// The gem's twelve corners on the unit sphere, in the order `gemWires` names them: the cyclic permutations of (0, ±1, ±φ).
    private static let icosahedron: [(x: Double, y: Double, z: Double)] = {
        let phi = (1 + 5.0.squareRoot()) / 2
        return [-1.0, 1.0].flatMap { a in
            [-1.0, 1.0].flatMap { b in
                [(0.0, a, b * phi), (a, b * phi, 0.0), (b * phi, 0.0, a)].map { x, y, z in
                    let length = (x * x + y * y + z * z).squareRoot()
                    return (x / length, y / length, z / length)
                }
            }
        }
    }()
    private static let whiteHot = CharacterPainter.RGB(255, 244, 224)

    /// A program as the desktop's drawConstellation draws it: the faint rings its running parts circle on, brighter in
    /// front of the mark, the mark, and the gem inside it, one wire for each share of the program finished.
    private static func program(_ mark: PhoneSceneMotion.Mark, in context: inout ScenePen, palette: CharacterPainter.Palette) {
        let tuning = CharacterCatalog.shared.program
        for line in mark.rings {
            for i in line.indices.dropFirst() {
                var path = Path(); path.move(to: line[i - 1].point); path.addLine(to: line[i].point)
                context.stroke(path, with: .color(palette.dim.color(line[i - 1].near ? tuning["ringLineNear"]! : tuning["ringLineFar"]!)), lineWidth: 1)
            }
        }
        context.stroke(circle(mark.point, tuning["rootMarkPx"]!), with: .color(palette.acc.color(0.8)), lineWidth: 1.2)
        guard mark.gem > 0 else { return }
        let px = tuning["gemPx"]!
        let (ca, sa, cb, sb) = (cos(mark.spin), sin(mark.spin), cos(mark.spin * 0.6), sin(mark.spin * 0.6))
        let at: [(CGPoint, Double)] = icosahedron.map { v in
            let x1 = v.x * ca - v.z * sa, z1 = v.x * sa + v.z * ca
            return (CGPoint(x: mark.point.x + x1 * px, y: mark.point.y + (v.y * cb - z1 * sb) * px), v.y * sb + z1 * cb)
        }
        let wires = CharacterCatalog.shared.gemWires
        let count = max(1, Int((Double(wires.count) * min(1, mark.gem)).rounded()))
        for wire in wires.prefix(count) {
            let (a, za) = at[wire[0]], (b, zb) = at[wire[1]]
            var path = Path(); path.move(to: a); path.addLine(to: b)
            context.stroke(path, with: .color(palette.acc.color(min(1, (0.34 + 0.1 * (za + zb)) * palette.boost))), lineWidth: 1)
        }
    }
    /// Keyboard browsing's accent outline round the selected crewmate's 44-point square, and the desktop's corner
    /// brackets round the crewmate whose summary is open (INF-1926), drawn with the frame they belong to.
    static func drawMarks(_ frame: PhoneSceneMotion.Frame, selection: String?, bracketed: (task: String, computer: String)?,
                          in context: inout ScenePen, palette: CharacterPainter.Palette) {
        guard selection != nil || bracketed != nil else { return }
        let glyphs = frame.glyphs.map { (id: $0.task.id, task: $0.task.id, computer: $0.group, point: $0.point, reach: $0.size / 2 + 4) }
        let marks = frame.marks.map { (id: $0.id, task: $0.task.id, computer: $0.computerID, point: $0.point, reach: CharacterCatalog.shared.program["rootMarkPx"]! + 4) }
        for target in glyphs + marks {
            let square = CGRect(x: target.point.x - 22, y: target.point.y - 22, width: 44, height: 44)
            if selection == target.id {
                context.stroke(Path(roundedRect: square, cornerRadius: PhoneTheme.controlRadius, style: .continuous),
                               with: .color(palette.accent), lineWidth: 1.5)
            }
            if let bracketed, bracketed.task == target.task, bracketed.computer == target.computer {
                context.stroke(PhoneCrewBrackets(reach: target.reach).path(in: square), with: .color(palette.muted), lineWidth: 1)
            }
        }
    }
    /// A fixed star's light: the crewmate's own, lifted toward white, as the desktop's starColor.
    private static func starColor(_ glyph: PhoneSceneMotion.Glyph, palette: CharacterPainter.Palette) -> CharacterPainter.RGB {
        let work = glyph.unknown ? 0 : glyph.work, wait = glyph.unknown ? 0 : glyph.wait
        return palette.acc.mix(palette.hot, max(work, wait * glyph.job)).mix(CharacterPainter.RGB(255, 244, 224), CharacterCatalog.shared.fixedStars.lift)
    }
    /// The hairline between two fixed stars (INF-3634), in the later star's light, leaving a gap round each solid.
    private static func starJoin(_ from: PhoneSceneMotion.Glyph, _ to: PhoneSceneMotion.Glyph, in context: inout ScenePen, palette: CharacterPainter.Palette) {
        let stars = CharacterCatalog.shared.fixedStars
        let dx = to.point.x - from.point.x, dy = to.point.y - from.point.y, length = hypot(dx, dy), gap = from.size * stars.joinGap
        guard length > gap * 2 else { return }
        let k = min(from.star, to.star) * min(from.alpha, to.alpha)
        guard k > 0.01 else { return }
        let path = Path {
            $0.move(to: CGPoint(x: from.point.x + dx / length * gap, y: from.point.y + dy / length * gap))
            $0.addLine(to: CGPoint(x: to.point.x - dx / length * gap, y: to.point.y - dy / length * gap))
        }
        context.stroke(path, with: .color(starColor(to, palette: palette).color(min(1, stars.joinLight * k * palette.boost))),
                       style: StrokeStyle(lineWidth: 1, lineCap: .round))
    }
    /// The glint of a fixed star (INF-3634), as the desktop's drawGlint: a glow one glyph across and four tapered rays,
    /// the long ones up and down, breathing with its twinkle, under the solid.
    private static func glint(_ glyph: PhoneSceneMotion.Glyph, at: CGPoint, in context: inout ScenePen, palette: CharacterPainter.Palette) {
        let on = glyph.star * glyph.alpha * glyph.unfold
        guard on > 0.01 else { return }
        let stars = CharacterCatalog.shared.fixedStars, tw = glyph.twinkle, color = starColor(glyph, palette: palette)
        let a = on * (stars.light + stars.twinkleLight * tw) * palette.boost
        let s = glyph.size, long = stars.rays * s * (1 + stars.twinkleLength * tw)
        context.fill(circle(at, s), with: .radialGradient(PenGradient(colors: [color.color(stars.glow * a), color.color(0)]), center: at, startRadius: 0, endRadius: s))
        let w = stars.rayWidth
        for (dx, dy, share) in [(0.0, -1.0, 1.0), (0, 1, 1), (-1, 0, stars.sideRay), (1, 0, stars.sideRay)] {
            let tip = CGPoint(x: at.x + dx * long * share, y: at.y + dy * long * share)
            let ray = PenGradient(stops: [.init(color: color.color(a), location: 0), .init(color: color.color(a * 0.5), location: 0.4),
                                          .init(color: color.color(0), location: 1)])
            let path = Path {
                $0.move(to: CGPoint(x: at.x - dy * w, y: at.y + dx * w))
                $0.addLine(to: tip)
                $0.addLine(to: CGPoint(x: at.x + dy * w, y: at.y - dx * w))
                $0.closeSubpath()
            }
            context.fill(path, with: .linearGradient(ray, startPoint: at, endPoint: tip))
        }
    }
    /// A warp rider's light trail (CharacterWarp.ride), in its own light lifted toward white, thinning and fading away from it.
    private static func streak(_ glyph: PhoneSceneMotion.Glyph, in context: inout ScenePen, palette: CharacterPainter.Palette) {
        let points = glyph.streak, segments = points.count - 1
        guard segments > 0, glyph.unfold > 0.01 else { return }
        let color = palette.acc.mix(palette.hot, glyph.unknown ? 0 : max(glyph.work, glyph.wait * glyph.job)).mix(CharacterPainter.RGB(255, 246, 230), 0.25)
        for i in 0..<segments {
            let fade = 1 - Double(i) / Double(segments)
            context.stroke(Path { $0.move(to: points[i]); $0.addLine(to: points[i + 1]) },
                           with: .color(color.color(min(1, 0.42 * fade * fade * glyph.alpha * glyph.unfold * palette.boost))),
                           style: StrokeStyle(lineWidth: max(0.6, glyph.size * 0.2 * fade), lineCap: .round))
        }
    }
    private static func draw(_ glyph: PhoneSceneMotion.Glyph, now: Double, still: Bool, in context: inout ScenePen, palette: CharacterPainter.Palette) {
        let work = glyph.unknown ? 0 : glyph.work
        // A background wait banks to idle strength; its wires stay ember only for local work, ice cyan for checks (INF-1777).
        let waits = CharacterCatalog.shared.wait, wait = glyph.unknown ? 0 : glyph.wait
        // A supernova's flash and kick or a passing meteor light it toward white, as the desktop's flash does.
        let light = palette.acc.mix(palette.hot, max(work, wait * glyph.job))
        let color = light.mix(CharacterPainter.RGB(255, 246, 230), min(1, glyph.flash * 0.5))
        let beacon = CharacterCatalog.shared.captain
        let working = 0.55 + 0.45 * work, banked = working + (waits["strength"]! - working) * wait
        let strength = (banked + (beacon["wire"]! - banked) * glyph.captain) * glyph.alpha * (glyph.unknown ? 0.45 : 1) * palette.boost
        let jitter = glyph.nudge * 3
        let at = CGPoint(x: glyph.point.x + twinkle(now * 14) * jitter, y: glyph.point.y + twinkle(now * 13) * jitter)
        glint(glyph, at: at, in: &context, palette: palette)
        // The beacon (INF-1543): the Waiting on you ring under a soft halo, breathing; a still frame holds mid light.
        let waiting = glyph.captain * glyph.alpha * glyph.unfold
        if waiting > 0.01 {
            let breath = still ? 0.5 : 0.5 - 0.5 * cos(2 * .pi * (now - glyph.captainSince) / (beacon["breathMs"]! / 1000))
            let haloR = glyph.size * beacon["haloReach"]!, haloA = beacon["halo"]! * (0.4 + 0.6 * breath) * waiting
            context.fill(circle(at, haloR), with: .radialGradient(PenGradient(colors: [palette.acc.color(haloA), palette.acc.color(0)]), center: at, startRadius: 0, endRadius: haloR))
            let ringR = glyph.size * beacon["ring"]! * (1 + beacon["swell"]! * (breath - 0.5))
            let light = (beacon["lo"]! + (beacon["hi"]! - beacon["lo"]!) * breath) * waiting * palette.boost
            context.stroke(circle(at, ringR), with: .color(palette.acc.color(min(1, light))), lineWidth: beacon["line"]!)
        }
        let spill = glyph.flicker * CharacterCatalog.shared.flicker["glowSpill"]!
        if work > 0 || spill > 0 {
            let halo = glyph.size * (0.95 + 0.2 * spill), alpha = (0.14 * work + 0.5 * spill) * glyph.alpha * glyph.unfold
            context.fill(circle(at, halo), with: .radialGradient(PenGradient(colors: [color.color(alpha), color.color(0)]), center: at, startRadius: 0, endRadius: halo))
        }
        if glyph.unfold < 1 { context.fill(circle(at, 2.8 * (1 - glyph.unfold)), with: .color(palette.acc.color(glyph.alpha))) }
        // The wait ring: dashed, never the beacon's full ring, with a brighter arc travelling round it; a still frame holds it whole.
        let ringK = wait * glyph.alpha * glyph.unfold
        if ringK > 0.01 && glyph.batch {
            let gate = CharacterCatalog.shared.batch
            let half = gate["arcDeg"]! * .pi / 360
            let turn = glyph.batchRunning && !still ? now * gate["turnRadPerS"]! : 0
            for center in [0.0, Double.pi] {
                var arc = Path()
                arc.addArc(center: at, radius: glyph.size * gate["ring"]!,
                           startAngle: .radians(center - half + turn), endAngle: .radians(center + half + turn), clockwise: false)
                context.stroke(arc, with: .color(palette.acc.color(min(1, gate["alpha"]! * ringK * palette.boost))),
                               style: StrokeStyle(lineWidth: gate["line"]!, lineCap: .round))
            }
        } else if ringK > 0.01 {
            let ringR = glyph.size * waits["ring"]!, dash = 2 * .pi * ringR / waits["dashes"]!
            context.stroke(circle(at, ringR), with: .color(palette.acc.color(min(1, (still ? 0.6 : 0.3) * ringK * palette.boost))),
                           style: StrokeStyle(lineWidth: 1, dash: [dash * waits["dashShare"]!, dash * (1 - waits["dashShare"]!)]))
            if !still {
                let arc = polyline(20) { t in
                    let angle = now * waits["arcRate"]! + t * waits["arc"]!
                    return CGPoint(x: at.x + cos(angle) * ringR, y: at.y + sin(angle) * ringR)
                }
                context.stroke(arc, with: .color(palette.acc.mix(CharacterPainter.RGB(255, 244, 224), 0.2).color(min(1, 0.9 * ringK))), style: StrokeStyle(lineWidth: 1.4, lineCap: .round))
            }
        }
        // The cub is the first mate's face, still: its strength and the depth cue fade the face, and a crewmate that is
        // working narrows its eyes the way the first mate does (a banked wait is idle, so its eyes stay open).
        guard glyph.unfold > 0.01 else { return }
        var pen = context
        pen.opacity *= min(1, strength)
        let face = light.mix(whiteHot, min(1, glyph.flash * 0.5 + glyph.flicker * 0.5 + spill * 0.4))
        let tiers = CharacterCatalog.shared.cubTiers, step = tiers.step(glyph.task.tier)
        TigerPainter.drawCub(x: at.x, y: at.y, width: glyph.size * tiers.width * step.size * glyph.unfold, working: max(0, work * (1 - wait)),
                             face: face.color(1), cut: palette.bg.color(1), step: step, ring: context.opacity * min(1, glyph.alpha * glyph.unfold), in: pen)
    }
}
