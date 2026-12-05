import CoreGraphics
import Foundation

/// The body the first mate's tiger is drawn with (firstmatePainter.ts): the state's move, the poses the warps, the yawn,
/// the wish, the replies and the supernova lay over it, the retarget from the pose it was in, and the lean of its gaze.
/// A pure function of the pose, so the painter keeps no state and a pose built by hand draws the same.
enum TigerStage {
    /// How many squares of the tiger one canvas holds, which turns a length on the canvas into a fraction of the square.
    private static let canvasPerSquare = TigerPainter.faceBounds.width / (TigerPainter.faceShare * CharacterCatalog.shared.tiger.box.size)
    /// The first mate's radius, as a share of its canvas, which the warps and the wish are sized by.
    static let radiusShare = 0.27
    /// The face is this share of its square tall, half of it: how far its middle stands above its base.
    private static let faceHalfHeight = 0.5 * TigerPainter.faceBounds.height / CharacterCatalog.shared.tiger.box.size

    /// What the move and the poses laid over it ask for, before any retarget.
    static func moved(_ p: CharacterPose) -> TigerBody {
        let variant = p.mode == .fidget ? p.variant ?? .roll : nil
        let ms = p.progress * (CharacterMachine.length(p.mode, variant: variant) ?? 0) * 1000
        var body = TigerPose.move(p.mode, variant: variant, et: p.progress, ms: ms, seconds: p.milliseconds / 1000)
        let et = p.progress, radius = radiusShare * p.cur.scale * canvasPerSquare
        if variant == .yawn {
            let stretch = pulse(et, 0.12, 0.62)
            body.sy *= 1 + 0.16 * stretch
            body.sx *= 1 - 0.09 * stretch
        } else if let warp = CharacterWarp.pose(of: p) {
            body.rot += warp.rot
            body.sx *= warp.sx
            body.sy *= warp.sy
            if warp.jitter > 0.0005 {
                let seconds = p.milliseconds / 1000, reach = radius * warp.scale * warp.jitter
                body.x += twinkle(seconds * 14) * reach
                body.y += twinkle(seconds * 13) * reach
            }
        } else if let wish = CharacterMeteors.body(of: p)?.wish, wish > 0 {
            body.y += wish * radius * 0.07
        } else if p.mode.reply {
            let reply = CharacterReply.frame(p.mode, et)
            body.rot += reply.rot
            body.x += reply.tx * canvasPerSquare
            body.y += reply.ty * canvasPerSquare
            body.sx *= reply.sx
            body.sy *= reply.sy * (1 + 0.12 * reply.pitch)
        }
        body.rot += CharacterMeteors.turn(of: p)
        return body
    }

    /// How small the tiger is through the supernova: it braces before the break and grows back as it flies apart.
    /// 1 outside it.
    static func fall(_ p: CharacterPose) -> Double { CharacterSupernova.plays(p) ? CharacterSupernova.scale(p.progress) : 1 }

    /// How far the braced tiger trembles this frame, as fractions of the square. Nothing outside the supernova.
    static func tremble(_ p: CharacterPose) -> (x: Double, y: Double) {
        guard CharacterSupernova.plays(p) else { return (0, 0) }
        let by = CharacterSupernova.tremble(p.progress, seconds: p.milliseconds / 1000), radius = radiusShare * p.cur.scale * canvasPerSquare
        return (by.x * radius, by.y * radius)
    }

    /// The body as the stage last drew it, before the lean: the move, blended from where it started for a moment.
    static func shown(_ p: CharacterPose) -> TigerBody {
        let body = moved(p)
        return p.still || p.retarget >= 1 ? body : TigerPose.blend(p.moveFrom, body, p.retarget)
    }

    /// The body as drawn: the gaze leans the whole tiger a little toward where it looks, and the state sizes it.
    /// The supernova shrinks it about the middle of its face, not its base, and trembles it. Reduce Motion's still is
    /// the tiger at rest.
    static func drawn(_ p: CharacterPose) -> TigerBody {
        guard !p.still else { return .rest }
        let body = shown(p), lean = TigerPose.lean(lookX: p.eyeX, lookY: p.eyeY), fall = fall(p), tremble = tremble(p)
        let scale = (p.mode == .listening ? TigerPose.moves.listeningScale : 1) * p.cur.scale * CharacterCinch.body(p.cinchK).scale
        return TigerBody(x: body.x + lean.x + tremble.x, y: body.y + lean.y + (fall - 1) * faceHalfHeight * body.sy * scale + tremble.y, rot: body.rot + lean.rot,
                         sx: body.sx * scale * fall, sy: body.sy * scale * fall)
    }

    /// The tiger's sixteen points on a canvas whose middle is `c`, a face `faceWidth` across, moved with its `body`.
    static func landings(c: Double, faceWidth: Double, body: TigerBody) -> [CGPoint] {
        TigerPose.moves.landings.map { TigerPainter.movePoint(cx: c, cy: c, width: faceWidth, body: body, x: c + $0[0] * faceWidth, y: c + $0[1] * faceWidth) }
    }
}
