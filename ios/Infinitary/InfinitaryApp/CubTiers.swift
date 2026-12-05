import Foundation

/// What a cub shows of the slot its crewmate runs on, from the desktop's one table (`CUB_TIERS` in crewmate.ts, read
/// through `cubTiers` in the generated scene data): a step in size and a row of pips under the face for each slot, the
/// pips' size and spacing, and the ring round the face.
struct CubTiers: Decodable, Sendable {
    struct Tier: Decodable, Sendable { let size: Double; let pips: Int }
    struct Pip: Decodable, Sendable { let radius, gap, below: Double }
    /// One slot's step, with its place from the weakest (0), which indexes what the painter cuts for each step.
    struct Step: Sendable { let rank: Int; let size: Double; let pips: Int }

    let low, medium, high, premium: Tier
    /// A pip's radius and the gap between pips, as shares of the face's width, and how far under the face they stand.
    let pip: Pip
    /// The ring round the face, in points, per `ringPer` points of glyph.
    let ring: Double
    /// The face's width as a share of the glyph's size (`CUB.width`) and the glyph size the ring is measured against
    /// (the 30 in `drawCrewmate`): `cubTiers` does not carry either yet, so each reads as the desktop's until it does.
    let width, ringPer: Double

    private enum CodingKeys: String, CodingKey { case low, medium, high, premium, pip, ring, width, ringPer }

    init(from decoder: Decoder) throws {
        let table = try decoder.container(keyedBy: CodingKeys.self)
        low = try table.decode(Tier.self, forKey: .low); medium = try table.decode(Tier.self, forKey: .medium)
        high = try table.decode(Tier.self, forKey: .high); premium = try table.decode(Tier.self, forKey: .premium)
        pip = try table.decode(Pip.self, forKey: .pip); ring = try table.decode(Double.self, forKey: .ring)
        width = try table.decodeIfPresent(Double.self, forKey: .width) ?? 1.15
        ringPer = try table.decodeIfPresent(Double.self, forKey: .ringPer) ?? 30
    }

    /// The four steps, weakest first.
    var steps: [Step] { ["low", "medium", "high", "premium"].map { step($0) } }

    /// A crewmate whose slot is unknown draws as a low one.
    func step(_ slot: String?) -> Step {
        switch slot {
        case "medium": Step(rank: 1, size: medium.size, pips: medium.pips)
        case "high": Step(rank: 2, size: high.size, pips: high.pips)
        case "premium": Step(rank: 3, size: premium.size, pips: premium.pips)
        default: Step(rank: 0, size: low.size, pips: low.pips)
        }
    }
}
