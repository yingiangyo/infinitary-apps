import CoreGraphics
import SwiftUI

/// Paints the tiger and a cub (tigerPath.ts). The masks are cut once and every frame only sets a transform and fills
/// them, so a frame builds no path and the motion costs only matrix work.
enum TigerPainter {
    static let geometry = CharacterCatalog.shared.tiger
    /// The first mate's masks, fine enough for a face 190 points across on a three-times screen.
    static let firstMasks = geometry.masks(longSide: 640)
    /// A cub's own drawing (tiger/cub.ts), and its masks, which are small on the screen.
    static let cub = CharacterCatalog.shared.cub
    private static let cubFace = TigerGeometry.path(cub.face)
    static let cubMasks = geometry.cubMasks(face: cubFace, longSide: 192)

    /// How wide the first mate's face is drawn, as a share of its canvas (TIGER_FACE_SHARE).
    static let faceShare = 0.62

    static let faceBounds = geometry.faceBounds
    private static let boxSize = geometry.box.size
    /// Where the face's base stands in the svg, the point the body pivots about.
    private static let base = CGPoint(x: faceBounds.midX, y: faceBounds.maxY)

    /// How many points one unit of the svg is, for a face `width` points across.
    static func unit(_ width: Double) -> Double { width / faceBounds.width }
    /// The tiger's whole square, which a body move's fractions are of.
    static func square(_ width: Double) -> Double { boxSize * unit(width) }

    struct Look {
        /// Where the face's middle stands, and its width.
        var cx, cy, width: Double
        var body = TigerBody.rest
        var eyes: (right: TigerEyeShape, left: TigerEyeShape)
        /// The face's fill, and the eyes' (the app background, so they read as cut out).
        var face, cut: PenColor
    }

    /// Where a point of the canvas goes when the body moves, about the middle of the face's base.
    static func movePoint(cx: Double, cy: Double, width: Double, body: TigerBody, x: Double, y: Double) -> CGPoint {
        let baseY = cy + faceBounds.height * unit(width) / 2
        let dx = (x - cx) * body.sx, dy = (y - baseY) * body.sy
        let cosine = cos(body.rot), sine = sin(body.rot)
        return CGPoint(x: cx + body.x * square(width) + dx * cosine - dy * sine, y: baseY + body.y * square(width) + dx * sine + dy * cosine)
    }

    /// Where each eye's middle falls on the canvas for a look, for what is drawn on the eyes.
    static func eyeSpots(_ look: Look) -> (right: CGPoint, left: CGPoint) {
        let unit = unit(look.width)
        func spot(_ at: CGPoint, _ eye: TigerEyeShape) -> CGPoint {
            movePoint(cx: look.cx, cy: look.cy, width: look.width, body: look.body,
                      x: look.cx + (at.x + eye.dx * boxSize - faceBounds.midX) * unit, y: look.cy + (at.y + eye.dy * boxSize - faceBounds.midY) * unit)
        }
        return (spot(geometry.rightEyeCenter, look.eyes.right), spot(geometry.leftEyeCenter, look.eyes.left))
    }

    /// The face in one colour and the eyes cut out of it in another, through the pen as it stands.
    static func draw(_ look: Look, masks: TigerGeometry.Masks, in pen: ScenePen) {
        var body = entered(look, pen)
        body.fill(masks.face, with: look.face)
        // The eyes are holes in the face, so they are the background at full strength however faded the face is.
        body.opacity = 1
        cut(masks.rightEye, geometry.rightEyeCenter, look.eyes.right, look.cut, in: body)
        cut(masks.leftEye, geometry.leftEyeCenter, look.eyes.left, look.cut, in: body)
    }

    /// The pen moved into the svg's own units for a look: its place, its body's turn and its size.
    private static func entered(_ look: Look, _ pen: ScenePen) -> ScenePen {
        let unit = unit(look.width), square = square(look.width)
        var body = pen
        body.translateBy(x: look.cx + look.body.x * square, y: look.cy + faceBounds.height * unit / 2 + look.body.y * square)
        body.rotate(by: look.body.rot)
        body.scaleBy(x: look.body.sx * unit, y: look.body.sy * unit)
        body.translateBy(x: -base.x, y: -base.y)
        return body
    }

    /// The two eyes alone in `color`, where the look has them: the eyes lit with no face round them.
    static func drawEyes(_ look: Look, color: PenColor, masks: TigerGeometry.Masks, in pen: ScenePen) {
        let body = entered(look, pen)
        cut(masks.rightEye, geometry.rightEyeCenter, look.eyes.right, color, in: body)
        cut(masks.leftEye, geometry.leftEyeCenter, look.eyes.left, color, in: body)
    }

    /// One piece of the face a supernova breaks it into (`drawTigerPiece` in tigerPath.ts): the wedge between the cuts
    /// at `from` and `to`, radians about the middle of the face, with no eyes.
    struct Piece: Sendable {
        let mask: PenMask
        /// The direction between its cuts, which it flies along.
        let mid: Double

        init(from: Double, to: Double, mid: Double) {
            let center = CGPoint(x: faceBounds.midX, y: faceBounds.midY), far = 2 * boxSize
            var wedge = Path()
            wedge.move(to: center)
            for angle in [from, mid, to] { wedge.addLine(to: CGPoint(x: center.x + cos(angle) * far, y: center.y + sin(angle) * far)) }
            wedge.closeSubpath()
            let cut = Path(geometry.facePath.cgPath.intersection(wedge.cgPath, using: .winding))
            let bounds = cut.boundingRect.insetBy(dx: -2, dy: -2)
            mask = PenMask(cut, bounds: bounds, longSide: max(8, Int((640 * max(bounds.width, bounds.height) / boxSize).rounded(.up))))
            self.mid = mid
        }
    }

    /// The first mate's pieces, cut once.
    static let pieces = CharacterSupernova.data.pieces.map { Piece(from: $0[0], to: $0[1], mid: $0[2]) }

    /// Paints a piece in the look's face colour, moved `out` points along its direction and turned by `turn` about a
    /// point `pivot` points along it.
    static func draw(_ piece: Piece, of look: Look, out: Double, turn: Double, pivot: Double, in pen: ScenePen) {
        let middle = movePoint(cx: look.cx, cy: look.cy, width: look.width, body: look.body, x: look.cx, y: look.cy)
        let ux = cos(piece.mid), uy = sin(piece.mid)
        let px = middle.x + ux * (out + pivot), py = middle.y + uy * (out + pivot)
        var moved = pen
        moved.translateBy(x: px, y: py)
        moved.rotate(by: turn)
        moved.translateBy(x: ux * out - px, y: uy * out - py)
        entered(look, moved).fill(piece.mask, with: look.face)
    }

    private static func cut(_ mask: PenMask, _ at: CGPoint, _ eye: TigerEyeShape, _ color: PenColor, in body: ScenePen) {
        var pen = body
        pen.translateBy(x: at.x + eye.dx * boxSize, y: at.y + eye.dy * boxSize)
        pen.scaleBy(x: eye.sx, y: eye.sy)
        pen.translateBy(x: -at.x, y: -at.y)
        pen.fill(mask, with: color)
    }

    private static let tiers = CharacterCatalog.shared.cubTiers

    /// The ring round each step's face, cut once in the svg's units: the face's outline stroked as far out as the ring
    /// reaches, which is a fixed width in points, so a bigger step's reach is fewer units.
    private static let cubRings: [PenMask] = tiers.steps.map { step in
        let reach = tiers.ring * faceBounds.width / (tiers.ringPer * tiers.width * step.size)
        let bounds = geometry.bounds.insetBy(dx: -reach - 1, dy: -reach - 1)
        let outline = cubFace.strokedPath(StrokeStyle(lineWidth: 2 * reach, lineJoin: .round))
        return PenMask(outline, bounds: bounds, longSide: Int((192 * bounds.width / geometry.bounds.width).rounded()))
    }

    /// A cub: the tiger's outline with its brow closed, small and still, its eyes large and narrowed as far as it is
    /// working (0 to 1), and its brow mark with one bar across it for each step of its slot. Its ring, at `ring` opacity, is painted
    /// first so the face covers its inner half; it keeps the cub apart from whatever it passes in front of.
    static func drawCub(x: Double, y: Double, width: Double, working: Double, face: PenColor, cut: PenColor, step: CubTiers.Step,
                        ring: Double, in pen: ScenePen) {
        let unit = unit(width), top = y + faceBounds.height * unit / 2
        if ring > 0 {
            var rim = pen
            rim.opacity = ring
            rim.translateBy(x: x, y: top)
            rim.scaleBy(unit)
            rim.translateBy(x: -base.x, y: -base.y)
            rim.fill(cubRings[step.rank], with: cut)
        }
        var eyes = TigerPose.eyes(lid: 0.32 * working, happy: 0, wink: 0, wide: 1, askew: 0, lookX: 0, lookY: 0)
        eyes.right.sx *= cub.eye; eyes.right.sy *= cub.eye
        eyes.left.sx *= cub.eye; eyes.left.sy *= cub.eye
        draw(Look(cx: x, cy: y, width: width, eyes: eyes, face: face, cut: cut), masks: cubMasks, in: pen)
        // Like the eyes, the mark is cut out: the background at full strength however faded the face is.
        var marks = pen
        marks.opacity = 1
        let origin = CGPoint(x: faceBounds.midX, y: faceBounds.midY)
        for outline in cub.outlines(step.stripes, middle: CGPoint(x: x, y: y), origin: origin, unit: unit, pixel: 1 / Double(pen.scale)) {
            marks.fill(outline, with: .color(cut))
        }
    }
}
