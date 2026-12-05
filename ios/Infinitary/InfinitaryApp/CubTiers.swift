import CoreGraphics
import Foundation
import SwiftUI

/// What a cub shows of the slot its crewmate runs on, from the desktop's one table (`CUB_TIERS` in crewmate.ts, read
/// through `cubTiers` in the generated scene data): a step in size and one more bar across its brow mark for each slot,
/// and the ring round the face.
struct CubTiers: Decodable, Sendable {
    struct Tier: Decodable, Sendable { let size: Double; let stripes: Int }
    /// One slot's step, with its place from the weakest (0), which indexes what the painter cuts for each step.
    struct Step: Sendable { let rank: Int; let size: Double; let stripes: Int }

    let low, medium, high, premium: Tier
    /// The ring round the face, in points, per `ringPer` points of glyph.
    let ring: Double
    /// The glyph size the ring is measured against, and the face's width as a share of the glyph's size.
    let ringPer, width: Double

    /// The four steps, weakest first.
    var steps: [Step] { ["low", "medium", "high", "premium"].map { step($0) } }

    /// A crewmate whose slot is unknown draws as a low one.
    func step(_ slot: String?) -> Step {
        switch slot {
        case "medium": Step(rank: 1, size: medium.size, stripes: medium.stripes)
        case "high": Step(rank: 2, size: high.size, stripes: high.stripes)
        case "premium": Step(rank: 3, size: premium.size, stripes: premium.stripes)
        default: Step(rank: 0, size: low.size, stripes: low.stripes)
        }
    }
}

/// The cub's own drawing (`cub` in the generated scene data, from tiger/cub.ts): the tiger's outline with its brow
/// closed and no nose, eyes `eye` times the tiger's own, and the brow mark drawn again from the tiger's own brushwork.
struct CubShape: Decodable, Sendable {
    /// The brow mark in the svg's units: the stroke about `x` from `top`, under the outline's `brow`, running `tail`
    /// past the slot's last bar to its point, and the four bars, of which a slot shows the first of each of its steps.
    /// Two bars keep at least `room` points of the face between them.
    struct Mark: Decodable, Sendable {
        /// Each point is how far it stands off the axis and how far down the stroke's length it is.
        struct Stroke: Decodable, Sendable { let width: Double; let points: [[Double]] }
        /// A bar sits at `y` and is `thick` where it crosses the stroke.
        struct Bar: Decodable, Sendable { let y, thick: Double; let points: [[Double]] }

        let x, brow, top, tail, room: Double
        let stroke: Stroke
        let bars: [Bar]
    }

    let face: [TigerGeometry.Segment]
    let eye: Double
    let mark: Mark

    /// The brow mark for a face `unit` points to the svg's unit whose middle is `middle`, where the svg's `origin` is
    /// the middle of the face's box: the stroke, then one outline for each of `count` bars. Each bar sits on a whole
    /// pixel of the screen, `pixel` points each, is never less than a pixel thick where it crosses the stroke and keeps
    /// `room` of the face above it; the stroke is never less than a pixel wide. A face too small to hold a bar carries none.
    func outlines(_ count: Int, middle: CGPoint, origin: CGPoint, unit: Double, pixel: Double) -> [Path] {
        let shown = mark.bars.prefix(max(0, count))
        guard !shown.isEmpty, mark.stroke.width * unit * 5 >= 3 * pixel else { return [] }
        func snap(_ value: Double) -> Double { (value / pixel).rounded() * pixel }
        func across(_ at: Double) -> Double { middle.x + (at - origin.x) * unit }
        func down(_ at: Double) -> Double { middle.y + (at - origin.y) * unit }
        func closed(_ points: [CGPoint]) -> Path {
            var path = Path()
            path.addLines(points)
            path.closeSubpath()
            return path
        }
        let top = max(snap(down(mark.top)), ((down(mark.brow) / pixel).rounded(.up) + 1) * pixel)
        var rows: [Double] = []
        for bar in shown {
            let at = snap(top + (bar.y - mark.top) * unit), tall = max(pixel, bar.thick * unit)
            if let above = rows.last {
                rows.append(max(at, above + ((tall + mark.room) / pixel).rounded(.up) * pixel))
            } else {
                rows.append(max(at, top + pixel))
            }
        }
        let foot = (rows.last ?? top) + max(2 * pixel, mark.tail * unit), wide = max(1, pixel / (mark.stroke.width * unit))
        let stem = closed(mark.stroke.points.map { CGPoint(x: across(mark.x) + $0[0] * unit * wide, y: top + $0[1] * (foot - top)) })
        return [stem] + zip(shown, rows).map { bar, row in
            let thick = max(1, pixel / (bar.thick * unit))
            return closed(bar.points.map { CGPoint(x: across($0[0]), y: row + ($0[1] - bar.y) * unit * thick) })
        }
    }
}
