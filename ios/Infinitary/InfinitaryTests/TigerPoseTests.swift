import XCTest
@testable import Infinitary

/// The tiger's moves, eyes and lean replay the desktop's own readings (tigerPose.ts through `PhoneTigerTraces`), so
/// the two apps move the same way; the retarget and the curves are checked against their definitions.
final class TigerPoseTests: XCTestCase {
    private struct Reading: Decodable {
        let state: String
        let variant: String?
        let et, ms, seconds: Double
        let body: [Double]
    }
    private struct Blend: Decodable { let from, to: [Double]; let progress: Double; let body: [Double] }
    private struct Eyes: Decodable {
        struct Input: Decodable { let lid, happy, wink, wide, askew, lookX, lookY: Double }
        let input: Input
        let right, left: [Double]
    }
    private struct Lean: Decodable { let lookX, lookY: Double; let lean: [Double] }
    private struct Traces: Decodable { let steady, emotes, fidgets: [Reading]; let blends: [Blend]; let eyes: [Eyes]; let leans: [Lean] }

    private let close = 1e-8
    private func traces() throws -> Traces {
        let url = try XCTUnwrap(Bundle(for: Self.self).url(forResource: "PhoneTigerTraces.generated", withExtension: "json"))
        return try JSONDecoder().decode(Traces.self, from: Data(contentsOf: url))
    }
    private func array(_ body: TigerBody) -> [Double] { [body.x, body.y, body.rot, body.sx, body.sy] }
    private func body(_ values: [Double]) -> TigerBody { TigerBody(x: values[0], y: values[1], rot: values[2], sx: values[3], sy: values[4]) }

    func testEveryStateAndFidgetMovesAsTheDesktopMoves() throws {
        let traces = try traces()
        let readings = traces.steady + traces.emotes + traces.fidgets
        XCTAssertEqual(readings.count, 15 + 40 + 160)
        for reading in readings {
            let mode = try XCTUnwrap(CharacterMachine.Mode(rawValue: reading.state))
            let variant = try reading.variant.map { try XCTUnwrap(CharacterMachine.Fidget(rawValue: $0)) }
            let mine = TigerPose.move(mode, variant: variant, et: reading.et, ms: reading.ms, seconds: reading.seconds)
            let label = "\(reading.state) \(reading.variant ?? "") at \(reading.et) / \(reading.seconds) s"
            for (index, pair) in zip(array(mine), reading.body).enumerated() {
                XCTAssertEqual(pair.0, pair.1, accuracy: close, "\(label) [\(index)]")
            }
        }
    }

    func testAChangeOfMoveBlendsFromWhereTheTigerIs() throws {
        for reading in try traces().blends {
            let mine = TigerPose.blend(body(reading.from), body(reading.to), reading.progress)
            for (a, b) in zip(array(mine), reading.body) { XCTAssertEqual(a, b, accuracy: close, "at \(reading.progress)") }
        }
        let from = TigerBody(x: 0.1, y: -0.2, rot: 0.3, sx: 1.1, sy: 0.9)
        XCTAssertEqual(TigerPose.blend(from, .rest, 0), from, "a blend that has not started stays where it was")
        XCTAssertEqual(TigerPose.blend(from, .rest, 1), .rest)
        XCTAssertEqual(TigerPose.blend(from, .rest, 2), .rest, "past the end it holds the target")
    }

    func testTheEyesCloseWidenAndLookAsTheDesktopsDo() throws {
        for reading in try traces().eyes {
            let input = reading.input
            let mine = TigerPose.eyes(lid: input.lid, happy: input.happy, wink: input.wink, wide: input.wide, askew: input.askew,
                                      lookX: input.lookX, lookY: input.lookY)
            for (shape, theirs) in [(mine.right, reading.right), (mine.left, reading.left)] {
                for (a, b) in zip([shape.sx, shape.sy, shape.dx, shape.dy], theirs) { XCTAssertEqual(a, b, accuracy: close, "\(input)") }
            }
        }
    }

    func testTheGazeLeansTheWholeTigerAsTheDesktopsDoes() throws {
        for reading in try traces().leans {
            let lean = TigerPose.lean(lookX: reading.lookX, lookY: reading.lookY)
            for (a, b) in zip([lean.x, lean.y, lean.rot], reading.lean) { XCTAssertEqual(a, b, accuracy: close) }
        }
    }

    func testTheCurvesAreTheBrowsersCubicBeziers() {
        for curve in [TigerPose.easeOut, TigerPose.easeInOut] {
            XCTAssertEqual(curve(0), 0)
            XCTAssertEqual(curve(1), 1)
            var last = 0.0
            for step in 1...100 {
                let value = curve(Double(step) / 100)
                XCTAssertGreaterThanOrEqual(value, last - 1e-9, "a curve never runs backwards")
                last = value
            }
        }
        XCTAssertGreaterThan(TigerPose.easeOut(0.1), 0.35, "an entering move is most of the way there early")
        XCTAssertLessThan(TigerPose.easeInOut(0.1), 0.05, "a move between two poses starts slowly")
        XCTAssertEqual(CubicBezier([0, 0, 1, 1])(0.37), 0.37, accuracy: 1e-5, "the linear curve is the identity")
    }

    func testAnEmoteComesInSlowerThanItGoesOut() {
        XCTAssertEqual(TigerPose.moves.enterShare, 0.18)
        XCTAssertEqual(TigerPose.moves.exitShare, 0.14)
        XCTAssertLessThan(TigerPose.moves.exitShare, TigerPose.moves.enterShare, "the way out is the shorter")
        XCTAssertEqual(TigerPose.envelope(0), 0)
        XCTAssertEqual(TigerPose.envelope(0.5), 1, accuracy: 1e-9)
        XCTAssertEqual(TigerPose.envelope(1), 0)
    }

    func testTheMovesCarryTheStatesNotTheReplies() {
        for mode in [CharacterMachine.Mode.listening, .nod, .salute, .tick, .tuck, .aww] {
            XCTAssertEqual(TigerPose.move(mode, variant: nil, et: 0.4, ms: 300, seconds: 2), .rest, "\(mode) lays its own pose over rest")
        }
        XCTAssertEqual(TigerPose.move(.fidget, variant: .supernova, et: 0.4, ms: 900, seconds: 2), .rest)
        XCTAssertEqual(TigerPose.move(.fidget, variant: nil, et: 0.4, ms: 900, seconds: 2), .rest)
    }
}
