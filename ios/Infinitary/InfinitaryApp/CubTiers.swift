import CoreGraphics
import Foundation

/// What a cub shows of the slot its crewmate runs on, from the desktop's one table (`CUB_TIERS` in crewmate.ts, read
/// through `cubTiers` in the generated scene data): a step in size and one more stripe across its brow for each slot,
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
/// closed and no nose, eyes `eye` times the tiger's own, and the stripes cut across the brow.
struct CubShape: Decodable, Sendable {
    /// The stripes in the svg's units: bars `width` across and `height` tall, `gap` apart, stacked about (`x`, `y`).
    struct Stripe: Decodable, Sendable { let x, y, width, height, gap: Double }

    let face: [TigerGeometry.Segment]
    let eye: Double
    let stripe: Stripe

    /// The stripes' bars for a face `unit` points to the svg's unit whose middle is `middle`, where the svg's `origin`
    /// is the middle of the face's box. Each measure is a whole number of the screen's pixels, `pixel` points each and
    /// never less than one, so a bar has hard edges. A face too small to hold a bar and its gap carries none.
    func bars(_ count: Int, middle: CGPoint, origin: CGPoint, unit: Double, pixel: Double) -> [CGRect] {
        guard count >= 1, stripe.width * unit >= 3 * pixel else { return [] }
        func whole(_ value: Double, _ least: Double) -> Double { max(least, (value / pixel).rounded()) * pixel }
        func snap(_ value: Double) -> Double { (value / pixel).rounded() * pixel }
        let width = whole(stripe.width * unit, 2), height = whole(stripe.height * unit, 1), gap = whole(stripe.gap * unit, 1)
        let left = snap(middle.x + (stripe.x - origin.x) * unit - width / 2)
        let top = snap(middle.y + (stripe.y - origin.y) * unit - (Double(count) * height + Double(count - 1) * gap) / 2)
        return (0..<count).map { CGRect(x: left, y: top + Double($0) * (height + gap), width: width, height: height) }
    }
}
