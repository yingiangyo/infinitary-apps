import SwiftUI
import XCTest
@testable import Infinitary

/// The tiger the first mate becomes, read from the desktop's one svg through the generated scene data.
final class TigerGeometryTests: XCTestCase {
    private let tiger = CharacterCatalog.shared.tiger

    func testTheTigerDecodesWithItsBoxFaceAndEyes() {
        XCTAssertEqual(tiger.bounds, CGRect(x: 76, y: 84, width: 446, height: 446))
        for (name, segments) in [("face", tiger.face), ("right eye", tiger.right.segments), ("left eye", tiger.left.segments)] {
            guard case .move = segments.first, case .close = segments.last else { return XCTFail("\(name) runs from a move to a close") }
            XCTAssertGreaterThan(segments.count, 3, name)
        }
        XCTAssertEqual(tiger.face.filter { if case .close = $0 { true } else { false } }.count, 2, "the face is an outline with one hole")
        for center in [tiger.rightEyeCenter, tiger.leftEyeCenter] {
            XCTAssertTrue(tiger.bounds.contains(center))
        }
        XCTAssertGreaterThan(tiger.rightEyeCenter.x, tiger.leftEyeCenter.x)
    }

    func testEveryPathSitsInsideTheBox() {
        for path in [tiger.facePath, tiger.rightEyePath, tiger.leftEyePath] {
            XCTAssertTrue(tiger.bounds.contains(path.boundingRect))
        }
        XCTAssertTrue(tiger.facePath.boundingRect.contains(tiger.rightEyePath.boundingRect), "the eye is on the face")
    }

    func testTheMasksFillTheOutlineAndLeaveItsHole() throws {
        let long = tiger.masks(longSide: 128)
        XCTAssertEqual(max(long.face.levels[0].width, long.face.levels[0].height), 128)
        XCTAssertEqual(long.face.bounds, tiger.bounds)
        let hole = try XCTUnwrap(tiger.face.holeCenter)
        let level = long.face.levels[0]
        func coverage(_ point: CGPoint) -> UInt8 {
            let x = Int((point.x - tiger.bounds.minX) / tiger.bounds.width * CGFloat(level.width))
            let y = Int((point.y - tiger.bounds.minY) / tiger.bounds.height * CGFloat(level.height))
            return level.bytes[y * level.width + x]
        }
        XCTAssertEqual(coverage(hole), 0, "a hole stays a hole")
        XCTAssertEqual(coverage(CGPoint(x: tiger.bounds.minX + 2, y: tiger.bounds.minY + 2)), 0)
        XCTAssertGreaterThan(level.bytes.filter { $0 == 255 }.count, 100, "the face is solid somewhere")
    }
}

private extension Array where Element == TigerGeometry.Segment {
    /// The middle of the second subpath's points, which sits inside the hole the first leaves.
    var holeCenter: CGPoint? {
        guard let second = firstIndex(where: { if case .close = $0 { true } else { false } }).map({ $0 + 1 }) else { return nil }
        var points: [CGPoint] = []
        for segment in self[second...] {
            switch segment {
            case .move(let x, let y), .line(let x, let y), .curve(_, _, _, _, let x, let y): points.append(CGPoint(x: x, y: y))
            case .close: break
            }
        }
        guard !points.isEmpty else { return nil }
        return CGPoint(x: points.map(\.x).reduce(0, +) / CGFloat(points.count), y: points.map(\.y).reduce(0, +) / CGFloat(points.count))
    }
}
