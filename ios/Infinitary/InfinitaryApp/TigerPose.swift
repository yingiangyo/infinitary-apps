import Foundation

/// Where the tiger stands and how it is squashed, about the middle of its base, as fractions of its own square.
struct TigerBody: Equatable, Sendable {
    var x = 0.0, y = 0.0, rot = 0.0, sx = 1.0, sy = 1.0
    static let rest = TigerBody()
}

struct TigerEyeShape: Equatable, Sendable { var sx, sy, dx, dy: Double }

/// Every number the tiger's moves are made of, from the desktop owner (tigerPose.ts) through the generated scene data.
struct TigerMoves: Decodable, Sendable {
    struct Frame: Decodable, Sendable { let at, x, y, rot, sx, sy: Double }
    struct Breathe: Decodable, Sendable { let sx, sy: Double }
    struct Roll: Decodable, Sendable { let from, over: Double }
    struct Look: Decodable, Sendable { let gain, leanRad, slideX, slideY, eyeX, eyeY: Double }
    struct Eye: Decodable, Sendable { let lidGain, slit, happyClose, confusedScale, wideMin, wideMax: Double }
    let hop: [Frame]
    let hopMs: [String: Double]
    let wiggle: [Frame]
    let wiggleMs: Double
    let shuffle: [Frame]
    let shuffleMs: Double
    let shuffles: Set<String>
    let breatheS: Double
    let breathe: Breathe
    let scanS, scan: Double
    let ponderRad, confusedRad: Double
    let enterShare, exitShare, listeningScale, retargetMs: Double
    let roll: Roll
    let easeOut, easeInOut: [Double]
    let look: Look
    let eye: Eye
    let landings: [[Double]]
}

/// A css `cubic-bezier(x1, y1, x2, y2)` solved the way a browser solves it, so a curve here is the curve a stylesheet names.
struct CubicBezier: Sendable {
    private let ax, bx, cx, ay, by, cy: Double

    init(_ points: [Double]) {
        cx = 3 * points[0]; bx = 3 * (points[2] - points[0]) - cx; ax = 1 - cx - bx
        cy = 3 * points[1]; by = 3 * (points[3] - points[1]) - cy; ay = 1 - cy - by
    }

    private func sampleX(_ t: Double) -> Double { ((ax * t + bx) * t + cx) * t }
    private func sampleY(_ t: Double) -> Double { ((ay * t + by) * t + cy) * t }
    private func slopeX(_ t: Double) -> Double { (3 * ax * t + 2 * bx) * t + cx }

    func callAsFunction(_ progress: Double) -> Double {
        if progress <= 0 { return 0 }
        if progress >= 1 { return 1 }
        var t = progress
        for _ in 0..<8 {
            let error = sampleX(t) - progress
            if abs(error) < 1e-6 { return sampleY(t) }
            let slope = slopeX(t)
            if abs(slope) < 1e-6 { break }
            t -= error / slope
        }
        var low = 0.0, high = 1.0
        t = progress
        var step = 0
        while step < 40 && low < high {
            let x = sampleX(t)
            if abs(x - progress) < 1e-6 { break }
            if progress > x { low = t } else { high = t }
            t = (low + high) / 2
            step += 1
        }
        return sampleY(t)
    }
}

/// The tiger's body for a state and its eyes for a lid and a gaze: the Swift twin of tigerPose.ts, which a generated
/// trace replays to the desktop's digits. Entering a pose runs ease-out; a move between two poses on screen runs
/// ease-in-out; a loop is a cosine; a change of move retargets from the pose the tiger is in (`blend`), never restarts.
enum TigerPose {
    static let moves = CharacterCatalog.shared.tigerMoves
    static let easeOut = CubicBezier(moves.easeOut)
    static let easeInOut = CubicBezier(moves.easeInOut)

    /// What the body does at `et` through its emote, `ms` into it, and `seconds` on the stage's clock. The reply emotes,
    /// the warps and the other fidgets carry a pose of their own, laid over this by the painter, so for them this is rest.
    static func move(_ mode: CharacterMachine.Mode, variant: CharacterMachine.Fidget?, et: Double, ms: Double, seconds: Double) -> TigerBody {
        switch mode {
        case .idle:
            let breath = 0.5 - 0.5 * cos(2 * .pi * seconds / moves.breatheS)
            return TigerBody(sx: 1 + moves.breathe.sx * breath, sy: 1 - moves.breathe.sy * breath)
        case .working:
            return TigerBody(x: -moves.scan * cos(2 * .pi * seconds / moves.scanS))
        case .greet:
            return through(moves.hop, ms / moves.hopMs["greet"]!, easeOut)
        case .celebrate:
            let length = moves.hopMs["celebrate"]!
            var body = ms < 2 * length ? through(moves.hop, ms.truncatingRemainder(dividingBy: length) / length, easeOut) : .rest
            body.rot = through(moves.wiggle, ms / moves.wiggleMs, easeInOut).rot
            return body
        case .ponder:
            return TigerBody(rot: moves.ponderRad * envelope(et))
        case .confused:
            return TigerBody(rot: moves.confusedRad * envelope(et))
        case .fidget:
            if variant == .roll {
                return TigerBody(sx: cos(2 * .pi * easeInOut(clamp01((et - moves.roll.from) / moves.roll.over))))
            }
            guard let variant, moves.shuffles.contains(variant.rawValue) else { return .rest }
            let swing = through(moves.shuffle, ms.truncatingRemainder(dividingBy: moves.shuffleMs) / moves.shuffleMs, easeInOut)
            let fade = envelope(et)
            return TigerBody(x: swing.x * fade, rot: swing.rot * fade)
        default:
            return .rest
        }
    }

    /// The tiger part of the way from one pose to another, ease-out.
    static func blend(_ from: TigerBody, _ to: TigerBody, _ progress: Double) -> TigerBody {
        let k = easeOut(clamp01(progress))
        func mix(_ a: Double, _ b: Double) -> Double { a + (b - a) * k }
        return TigerBody(x: mix(from.x, to.x), y: mix(from.y, to.y), rot: mix(from.rot, to.rot), sx: mix(from.sx, to.sx), sy: mix(from.sy, to.sy))
    }

    /// The two eyes for a lid (0 open to 1 shut), happy arcs, a wink, a wide look, one eye smaller in confusion, and the gaze.
    static func eyes(lid: Double, happy: Double, wink: Double, wide: Double, askew: Double, lookX: Double, lookY: Double)
        -> (right: TigerEyeShape, left: TigerEyeShape) {
        let eye = moves.eye
        let closed = max(eye.lidGain * lid, eye.happyClose * happy)
        let open = max(eye.slit, 1 - closed)
        let wide = min(eye.wideMax, max(eye.wideMin, wide))
        let dx = lookX * moves.look.eyeX, dy = lookY * moves.look.eyeY
        let askew = 1 - (1 - eye.confusedScale) * askew
        return (TigerEyeShape(sx: wide * askew, sy: max(eye.slit, open * askew * wide), dx: dx, dy: dy),
                TigerEyeShape(sx: wide, sy: max(eye.slit, min(open, 1 - (1 - eye.slit) * wink) * wide), dx: dx, dy: dy))
    }

    /// The whole tiger's lean and slide for a gaze, added to the move it is making.
    static func lean(lookX: Double, lookY: Double) -> (x: Double, y: Double, rot: Double) {
        let look = moves.look
        return (lookX * look.slideX * look.gain, lookY * look.slideY * look.gain, lookX * look.leanRad * look.gain)
    }

    /// 0 to 1 and back: in over the first share of the emote and out over the last, each ease-out, the way out shorter.
    static func envelope(_ et: Double) -> Double {
        easeOut(clamp01(et / moves.enterShare)) * easeOut(clamp01((1 - et) / moves.exitShare))
    }

    private static func through(_ frames: [TigerMoves.Frame], _ progress: Double, _ ease: CubicBezier) -> TigerBody {
        let p = clamp01(progress)
        for i in 1..<frames.count {
            let to = frames[i]
            if p > to.at { continue }
            let from = frames[i - 1], k = ease((p - from.at) / (to.at - from.at))
            func mix(_ a: Double, _ b: Double) -> Double { a + (b - a) * k }
            return TigerBody(x: mix(from.x, to.x), y: mix(from.y, to.y), rot: mix(from.rot, to.rot), sx: mix(from.sx, to.sx), sy: mix(from.sy, to.sy))
        }
        return .rest
    }
}
