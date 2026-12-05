import SwiftUI
import XCTest
@testable import Infinitary
@testable import InfinitaryKit

/// The crew are cubs that read by strength (the captain's board verdict on the slots): one face for every crewmate, a
/// step bigger and one more pip under it for each slot, and a ring in the page's color round the face so a cub never
/// merges with the first mate or another cub. The numbers are the desktop's, read from the generated `cubTiers`; the
/// desktop's own tests (crewmate.test.ts) hold the same promises.
@MainActor final class PhoneCrewCubsTests: XCTestCase {
    private static let slots = ["low", "medium", "high", "premium"]
    private static let side = 360, middle = CGPoint(x: 180, y: 140)
    private static let paper = PenColor(red: 0.96, green: 0.95, blue: 0.93), ink = PenColor(red: 0.1, green: 0.4, blue: 0.7)

    /// What a test reads off a picture: its pixels, top row first.
    private struct Picture: Equatable {
        typealias Rgb = (r: Int, g: Int, b: Int)
        let side: Int
        let bytes: [UInt8]

        init(_ cg: CGContext) {
            side = cg.width
            var bytes = [UInt8](repeating: 0, count: cg.width * cg.height * 4)
            let data = cg.data!
            for row in 0..<cg.height {
                bytes.withUnsafeMutableBytes { $0.baseAddress!.advanced(by: row * cg.width * 4).copyMemory(from: data.advanced(by: row * cg.bytesPerRow), byteCount: cg.width * 4) }
            }
            self.bytes = bytes
        }

        func color(_ x: Int, _ y: Int) -> Rgb {
            let at = (y * side + x) * 4
            return (Int(bytes[at + 2]), Int(bytes[at + 1]), Int(bytes[at]))
        }
        private func distance(_ x: Int, _ y: Int, to other: PenColor) -> Int {
            let c = color(x, y)
            return max(abs(c.r - Int(other.red * 255)), abs(c.g - Int(other.green * 255)), abs(c.b - Int(other.blue * 255)))
        }
        func away(_ x: Int, _ y: Int, from other: PenColor, by gap: Int = 48) -> Bool { distance(x, y, to: other) > gap }
        /// Whether the pixel is nearer `one` than `other`, which an edge pixel half covered is not decided by.
        func nearer(_ x: Int, _ y: Int, to one: PenColor, than other: PenColor) -> Bool { distance(x, y, to: one) < distance(x, y, to: other) }
        /// The pixels that are not `background`, row by row.
        func painted(over background: PenColor, by gap: Int = 48) -> [Bool] {
            (0..<side * side).map { away($0 % side, $0 / side, from: background, by: gap) }
        }
    }

    /// The painted pieces of `mask` below `row`, each as the pixels it holds.
    private func pieces(of mask: [Bool], side: Int, below row: Int) -> [[Int]] {
        var seen = Set<Int>(), found: [[Int]] = []
        for start in (row + 1) * side..<side * side where mask[start] && !seen.contains(start) {
            var piece: [Int] = [], stack = [start]
            seen.insert(start)
            while let at = stack.popLast() {
                piece.append(at)
                for next in [at - 1, at + 1, at - side, at + side] where next >= (row + 1) * side && next < side * side && mask[next] && !seen.contains(next) {
                    if abs(next % side - at % side) > 1 { continue }
                    seen.insert(next); stack.append(next)
                }
            }
            found.append(piece)
        }
        return found
    }

    /// The widest the painted pixels reach across, on the rows from the top to `row`.
    private func reach(of mask: [Bool], side: Int, through row: Int) -> Int {
        let columns = (0...row).flatMap { y in (0..<side).filter { mask[y * side + $0] } }
        return (columns.max() ?? 0) - (columns.min() ?? 0)
    }

    /// Where the face's bottom stands for a cub `width` points across, which is centred on its point.
    private func faceBottom(_ width: Double) -> Int {
        Int((Self.middle.y + TigerPainter.faceBounds.height * TigerPainter.unit(width) / 2).rounded(.up))
    }

    /// A cub of `step` for a glyph of `glyph` points, drawn straight through the pen on `under`.
    private func cub(_ step: CubTiers.Step, glyph: Double = 100, working: Double = 0, ring: Double = 1, cut: PenColor = paper,
                     under: PenColor = paper, opacity: Double = 1) throws -> Picture {
        let cg = try XCTUnwrap(ScenePen.bitmap(width: Self.side, height: Self.side))
        cg.translateBy(x: 0, y: CGFloat(Self.side)); cg.scaleBy(x: 1, y: -1)
        cg.setFillColor(under.cg); cg.fill(CGRect(x: 0, y: 0, width: Self.side, height: Self.side))
        var pen = ScenePen(cg)
        pen.opacity = opacity
        let tiers = CharacterCatalog.shared.cubTiers
        TigerPainter.drawCub(x: Self.middle.x, y: Self.middle.y, width: glyph * tiers.width * step.size, working: working,
                             face: Self.ink, cut: cut, step: step, ring: ring, in: pen)
        return Picture(cg)
    }

    /// The width, in points, of a cub of `step` for a glyph of 100 points.
    private func width(_ step: CubTiers.Step) -> Double { 100 * CharacterCatalog.shared.cubTiers.width * step.size }

    func testEachStrongerSlotIsABiggerCubWithOneMorePip() throws {
        let tiers = CharacterCatalog.shared.cubTiers
        var widths: [Int] = [], pips: [Int] = []
        for slot in Self.slots {
            let step = tiers.step(slot), picture = try cub(step), mask = picture.painted(over: Self.paper)
            widths.append(reach(of: mask, side: picture.side, through: faceBottom(width(step))))
            pips.append(pieces(of: mask, side: picture.side, below: faceBottom(width(step)) + 2).count)
        }
        XCTAssertEqual(pips, [1, 2, 3, 4])
        for (narrow, wide) in zip(widths, widths.dropFirst()) { XCTAssertLessThan(narrow, wide, "each slot's cub is bigger than the last: \(widths)") }
    }

    func testAnUnknownSlotDrawsAsALowOne() throws {
        let tiers = CharacterCatalog.shared.cubTiers
        let low = try cub(tiers.step("low"))
        for slot in [nil, "ultra"] as [String?] { XCTAssertEqual(try cub(tiers.step(slot)), low, "\(slot ?? "no slot")") }
    }

    /// A cub that passes in front of something of its own color (the first mate's face, another cub) keeps its own shape:
    /// the ring round it is the page's color, reaches as far as the desktop's ring, and is under the face.
    func testTheRingKeepsACubFromMergingWithWhatItPassesInFrontOf() throws {
        let tiers = CharacterCatalog.shared.cubTiers
        for step in tiers.steps {
            let label = "the \(Self.slots[step.rank]) cub"
            // Its face alone on the page, the eyes filled in. The pips under it are not ringed, as on the desktop.
            let alone = try cub(step, ring: 0, cut: Self.ink), side = alone.side, ring = tiers.ring * 100 / tiers.ringPer
            let lastRow = faceBottom(width(step)) + Int(ring.rounded(.up)) + 2
            var silhouette = alone.painted(over: Self.paper)
            for pixel in (lastRow * side)..<side * side { silhouette[pixel] = false }
            let near = within(silhouette, side: side, ring - 1.5), far = within(silhouette, side: side, ring + 2)
            let over = try cub(step, under: Self.ink)
            for pixel in 0..<lastRow * side {
                let (x, y) = (pixel % side, pixel / side)
                if near[pixel] && !silhouette[pixel] {
                    XCTAssertTrue(over.nearer(x, y, to: Self.paper, than: Self.ink), "\(label): its ring is the page's color at \(x), \(y)")
                }
                if !far[pixel] {
                    XCTAssertTrue(over.nearer(x, y, to: Self.ink, than: Self.paper), "\(label): nothing of it, eyes included, lies outside its ring at \(x), \(y)")
                }
            }
        }
    }

    /// The pixels within `distance` of a painted pixel.
    private func within(_ mask: [Bool], side: Int, _ distance: Double) -> [Bool] {
        var near = mask
        let steps = Int(distance.rounded(.up))
        for pixel in 0..<mask.count where mask[pixel] {
            let (x, y) = (pixel % side, pixel / side)
            guard [x > 0 && !mask[pixel - 1], x < side - 1 && !mask[pixel + 1], y > 0 && !mask[pixel - side], y < side - 1 && !mask[pixel + side]].contains(true) else { continue }
            for dy in -steps...steps {
                for dx in -steps...steps where Double(dx * dx + dy * dy) <= distance * distance {
                    let (nx, ny) = (x + dx, y + dy)
                    if nx >= 0, nx < side, ny >= 0, ny < side { near[ny * side + nx] = true }
                }
            }
        }
        return near
    }

    /// On a page of its own color the ring cannot be seen, wherever it lies: it is under the face, not over it.
    func testTheRingLiesUnderTheFace() throws {
        for step in CharacterCatalog.shared.cubTiers.steps {
            let ringed = try cub(step), bare = try cub(step, ring: 0)
            XCTAssertEqual(ringed.bytes.count, bare.bytes.count)
            let worst = zip(ringed.bytes, bare.bytes).map { abs(Int($0) - Int($1)) }.max() ?? 0
            XCTAssertLessThanOrEqual(worst, 3, "the \(Self.slots[step.rank]) cub's face is not covered by its ring")
        }
    }

    /// `crew` crewmates on one computer, slots dealt round, every third one working.
    private func board(crew: Int) throws -> PhoneBoard {
        let tasks: [[String: Any]] = (0..<crew).map { i in
            let id = "crew-\(i)"
            return ["id": id, "key": id, "projectId": "p", "kind": "work", "title": id, "status": "active", "createdAt": Double(i),
                    "blockedBy": [String](), "activity": i % 3 == 0 ? "running" : "idle", "tier": Self.slots[i % Self.slots.count]]
        }
        let json: [String: Any] = ["seq": 1, "tasks": tasks, "projects": [["id": "p", "name": "Infinitary"]], "links": [[String: Any]]()]
        return try JSONDecoder().decode(PhoneBoard.self, from: JSONSerialization.data(withJSONObject: json))
    }

    /// The scene as it settles with a crowd round the first mate, in a theme.
    private func crowd(_ crew: Int, scheme: ColorScheme) throws -> UIImage {
        let roster = PhoneSceneRoster(board: try board(crew: crew), presence: [], homeName: "Mac", inReach: true, generation: 1)
        let frame = PhoneSceneMotion().frame(roster: roster, now: 0, settled: true), cache = CharacterPainter.Cache()
        let renderer = ImageRenderer(content: Canvas { context, _ in
            PhoneCrewPainter.draw(frame, roster: roster, now: 0, still: true, in: &context, palette: cache.palette(context.environment))
            var center = context; center.translateBy(x: roster.homeX - 140, y: roster.height / 2 - 140)
            CharacterPainter.draw(.still(.idle, at: 0), in: &center, size: CGSize(width: 280, height: 280), cache: cache)
        }.frame(width: roster.width, height: roster.height).background(PhoneTheme.background).environment(\.colorScheme, scheme))
        renderer.scale = 3
        return try XCTUnwrap(renderer.uiImage)
    }

    func testPicturesOfTheCrew() throws {
        for crew in [9, 30] {
            for scheme in [ColorScheme.light, .dark] {
                let attachment = XCTAttachment(image: try crowd(crew, scheme: scheme))
                attachment.name = "crew\(crew)-\(scheme == .dark ? "dark" : "light")"
                attachment.lifetime = .keepAlways; add(attachment)
            }
        }
    }
}
