import CoreGraphics
import SwiftUI

/// The captain's tiger, read from the desktop's one svg (`tiger` in `PhoneSceneData.generated.json`): a filled outline
/// with holes and an eye either side, in the svg's own units inside the square `box`.
struct TigerGeometry: Decodable, Sendable {
    struct Box: Decodable, Sendable { let x, y, size: Double }
    struct Point: Decodable, Sendable { let x, y: Double }

    enum Segment: Decodable, Sendable {
        case move(x: Double, y: Double)
        case line(x: Double, y: Double)
        case curve(x1: Double, y1: Double, x2: Double, y2: Double, x: Double, y: Double)
        case close

        init(from decoder: Decoder) throws {
            var container = try decoder.unkeyedContainer()
            let command = try container.decode(String.self)
            switch command {
            case "M": self = .move(x: try container.decode(Double.self), y: try container.decode(Double.self))
            case "L": self = .line(x: try container.decode(Double.self), y: try container.decode(Double.self))
            case "C":
                self = .curve(x1: try container.decode(Double.self), y1: try container.decode(Double.self),
                              x2: try container.decode(Double.self), y2: try container.decode(Double.self),
                              x: try container.decode(Double.self), y: try container.decode(Double.self))
            case "Z": self = .close
            default: throw DecodingError.dataCorruptedError(in: container, debugDescription: "Unknown tiger segment \(command)") // i18n-exempt: a fault in the bundled drawing, not shown
            }
        }
    }

    struct Eye: Decodable, Sendable { let segments: [Segment]; let center: Point }

    struct Frame: Decodable, Sendable { let x, y, width, height: Double }

    let box: Box
    let face: [Segment]
    let right: Eye
    let left: Eye
    private let outline: Frame

    private enum CodingKeys: String, CodingKey { case box, face, right, left, outline = "bounds" }

    /// The face's own extent inside the box: the face's width and the body's pivot are measured by it.
    var faceBounds: CGRect { CGRect(x: outline.x, y: outline.y, width: outline.width, height: outline.height) }

    /// The square every path sits in, which a mask takes as its bounds.
    var bounds: CGRect { CGRect(x: box.x, y: box.y, width: box.size, height: box.size) }
    var facePath: Path { Self.path(face) }
    var rightEyePath: Path { Self.path(right.segments) }
    var leftEyePath: Path { Self.path(left.segments) }
    var rightEyeCenter: CGPoint { CGPoint(x: right.center.x, y: right.center.y) }
    var leftEyeCenter: CGPoint { CGPoint(x: left.center.x, y: left.center.y) }

    struct Masks {
        let face, rightEye, leftEye: PenMask
    }

    /// A cub's masks: its own outline (`CubShape.face`) with the tiger's eyes.
    func cubMasks(face: Path, longSide: Int) -> Masks {
        Masks(face: PenMask(face, bounds: bounds, longSide: longSide),
              rightEye: PenMask(rightEyePath, bounds: bounds, longSide: longSide),
              leftEye: PenMask(leftEyePath, bounds: bounds, longSide: longSide))
    }

    /// Each path cut into a mask over `bounds`, `longSide` pixels across.
    func masks(longSide: Int) -> Masks {
        Masks(face: PenMask(facePath, bounds: bounds, longSide: longSide),
              rightEye: PenMask(rightEyePath, bounds: bounds, longSide: longSide),
              leftEye: PenMask(leftEyePath, bounds: bounds, longSide: longSide))
    }

    static func path(_ segments: [Segment]) -> Path {
        Path { path in
            for segment in segments {
                switch segment {
                case .move(let x, let y): path.move(to: CGPoint(x: x, y: y))
                case .line(let x, let y): path.addLine(to: CGPoint(x: x, y: y))
                case .curve(let x1, let y1, let x2, let y2, let x, let y):
                    path.addCurve(to: CGPoint(x: x, y: y), control1: CGPoint(x: x1, y: y1), control2: CGPoint(x: x2, y: y2))
                case .close: path.closeSubpath()
                }
            }
        }
    }
}
