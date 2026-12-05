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
/// closed and no nose, eyes `eye` times the tiger's own, and the brow mark drawn again in whole pixels.
struct CubShape: Decodable, Sendable {
    /// The brow mark in the svg's units: a stroke `stem` wide about `x` from `top`, at least a pixel under the outline's
    /// `brow`, down to `end` and `tail` more to its point, crossed `pitch` apart from `first` by bars `height` tall, as long as their place in `lengths` and coming
    /// to a point over the outer `taper` of their reach.
    struct Mark: Decodable, Sendable {
        let x, brow, top, stem, end, tail, first, pitch, height, taper: Double
        let lengths: [Double]
    }

    let face: [TigerGeometry.Segment]
    let eye: Double
    let mark: Mark

    /// The brow mark for a face `unit` points to the svg's unit whose middle is `middle`, where the svg's `origin` is
    /// the middle of the face's box: the stroke, then one outline for each of `count` bars. The stroke's width, a bar's
    /// height and reach and the room between two bars are each a whole number of the screen's pixels, `pixel` points
    /// each and never less than one. A face too small to hold a bar and its gap carries none.
    func outlines(_ count: Int, middle: CGPoint, origin: CGPoint, unit: Double, pixel: Double) -> [Path] {
        let bars = min(count, mark.lengths.count)
        guard bars >= 1, mark.lengths[0] * unit >= 3 * pixel else { return [] }
        func whole(_ value: Double, _ least: Double) -> Double { max(least, (value / pixel).rounded()) * pixel }
        func snap(_ value: Double) -> Double { (value / pixel).rounded() * pixel }
        func down(_ at: Double) -> Double { middle.y + (at - origin.y) * unit }
        func closed(_ points: [(Double, Double)]) -> Path {
            var path = Path()
            path.addLines(points.map { CGPoint(x: $0.0, y: $0.1) })
            path.closeSubpath()
            return path
        }
        let width = whole(mark.stem * unit, 1), left = snap(middle.x + (mark.x - origin.x) * unit - width / 2)
        let height = whole(mark.height * unit, 1), pitch = max(height + pixel, whole(mark.pitch * unit, 1))
        let top = max(snap(down(mark.top)), ((down(mark.brow) / pixel).rounded(.up) + 1) * pixel)
        let first = max(snap(down(mark.first) - height / 2), top + pixel)
        let end = max(snap(down(mark.end)), first + Double(bars - 1) * pitch + height)
        let stem = closed([(left, top), (left + width, top), (left + width, end), (left + width / 2, end + whole(mark.tail * unit, 1)), (left, end)])
        return [stem] + (0..<bars).map { index in
            let y = first + Double(index) * pitch, reach = whole(mark.lengths[index] / 2 * unit - width / 2, 1), flat = reach * (1 - mark.taper)
            return closed([(left - reach, y + height / 2), (left - flat, y), (left + width + flat, y), (left + width + reach, y + height / 2),
                           (left + width + flat, y + height), (left - flat, y + height)])
        }
    }
}
