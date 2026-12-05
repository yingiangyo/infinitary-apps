import XCTest
@testable import Infinitary

/// Algol plays on the phone as on the Mac: the dark companion's turn, how much of the tiger it covers, the tiger's
/// light, where the companion is and the eyes replay the desktop's own readings.
@MainActor final class PhoneAlgolTests: XCTestCase {
    private struct Reading: Decodable {
        let et, turn, cover, dim: Double
        let companion, eyes: [Double]
        let front: Bool
    }

    func testAlgolReplaysTheDesktopsReadings() throws {
        let url = try XCTUnwrap(Bundle(for: Self.self).url(forResource: "PhoneAlgolTraces.generated", withExtension: "json"))
        let readings = try JSONDecoder().decode([Reading].self, from: Data(contentsOf: url))
        XCTAssertFalse(readings.isEmpty)
        let c = 140.0, r = 75.6, close = 0.000001
        for reading in readings {
            let et = reading.et, label = "at \(et)"
            XCTAssertEqual(CharacterSky.algolTurn(et), reading.turn, accuracy: close, label)
            XCTAssertEqual(CharacterSky.algolCover(et), reading.cover, accuracy: close, label)
            XCTAssertEqual(CharacterSky.algolDim(et), reading.dim, accuracy: close, label)
            let companion = CharacterSky.algolCompanion(et, c: c, r: r), eyes = CharacterSky.algolEyes(et)
            for (mine, theirs) in zip([companion.point.x, companion.point.y, companion.radius, companion.shown], reading.companion) {
                XCTAssertEqual(mine, theirs, accuracy: close, "\(label) the companion")
            }
            XCTAssertEqual(companion.front, reading.front, "\(label) in front")
            for (mine, theirs) in zip([eyes.lit, eyes.wink, eyes.look.x, eyes.look.y], reading.eyes) {
                XCTAssertEqual(mine, theirs, accuracy: close, "\(label) the eyes")
            }
        }
    }

    /// algol.test.ts: the companion crosses in front of the tiger at the middle of the fidget, where the tiger is at
    /// its dimmest and its eyes are lit, and it is gone at both ends.
    func testTheCompanionEclipsesTheTigerAndLeaves() {
        let c = 140.0, r = 75.6
        for et in [0.0, 1.0] {
            XCTAssertEqual(CharacterSky.algolCompanion(et, c: c, r: r).shown, 0, "at \(et)")
            XCTAssertEqual(CharacterSky.algolEyes(et).lit, 0, "at \(et)")
            XCTAssertEqual(CharacterSky.algolDim(et), 1, "at \(et)")
        }
        let middle = CharacterSky.algolCompanion(0.5, c: c, r: r)
        XCTAssertTrue(middle.front)
        XCTAssertEqual(middle.point.x, c, accuracy: 0.000001)
        XCTAssertEqual(middle.radius, r * CharacterCatalog.shared.algol["nearRadius"]!, accuracy: 0.000001)
        XCTAssertEqual(CharacterSky.algolEyes(0.5).lit, 1, accuracy: 0.000001)
        XCTAssertEqual(CharacterSky.algolDim(0.5), 1 - CharacterCatalog.shared.algol["dip"]!, accuracy: 0.000001)
        XCTAssertGreaterThan(CharacterSky.algolEyes(0.55).wink, 0.9, "one eye winks at the middle of the eclipse")
    }
}
