import Foundation

/// The body the first mate's tiger is drawn with (firstmatePainter.ts): the state's move, the poses the warps, the yawn,
/// the wish, the replies and the supernova lay over it, the retarget from the pose it was in, and the lean of its gaze.
/// A pure function of the pose, so the painter keeps no state and a pose built by hand draws the same.
enum TigerStage {
    /// How many squares of the tiger one canvas holds, which turns a length on the canvas into a fraction of the square.
    private static let canvasPerSquare = TigerPainter.faceBounds.width / (TigerPainter.faceShare * CharacterCatalog.shared.tiger.box.size)
    /// The first mate's radius, as a share of its canvas, which the warps and the wish are sized by.
    static let radiusShare = 0.27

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
        if variant == .supernova {
            let fall = CharacterSupernova.scale(et)
            body.sx *= fall
            body.sy *= fall
        }
        return body
    }

    /// The body as the stage last drew it, before the lean: the move, blended from where it started for a moment.
    static func shown(_ p: CharacterPose) -> TigerBody {
        let body = moved(p)
        return p.still || p.retarget >= 1 ? body : TigerPose.blend(p.moveFrom, body, p.retarget)
    }

    /// The body as drawn: the gaze leans the whole tiger a little toward where it looks, and the state sizes it.
    /// Reduce Motion's still is the tiger at rest.
    static func drawn(_ p: CharacterPose) -> TigerBody {
        guard !p.still else { return .rest }
        let body = shown(p), lean = TigerPose.lean(lookX: p.eyeX, lookY: p.eyeY)
        let scale = (p.mode == .listening ? TigerPose.moves.listeningScale : 1) * p.cur.scale * CharacterCinch.body(p.cinchK).scale
        return TigerBody(x: body.x + lean.x, y: body.y + lean.y, rot: body.rot + lean.rot, sx: body.sx * scale, sy: body.sy * scale)
    }
}
