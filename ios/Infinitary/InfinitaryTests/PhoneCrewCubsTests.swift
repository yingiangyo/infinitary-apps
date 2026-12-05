import SwiftUI
import XCTest
@testable import Infinitary
@testable import InfinitaryKit

/// The crew are cubs that read by strength (the captain's board verdict on the slots): one face for every crewmate, a
/// step bigger and one more bar across its brow mark for each slot, and a ring in the page's color round the face so a cub never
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

    /// The bars across a cub's brow mark, which stands between its eyes. Row by row, the mark's cut through the face's
    /// middle is as narrow as the stroke or as wide as a bar: the bars are the runs of rows, under the brow, where it is
    /// wider than a tenth of the face.
    private func bars(in mask: [Bool], side: Int) -> Int {
        let painted = (0..<side).filter { x in (0..<side).contains { mask[$0 * side + x] } }
        guard let left = painted.first, let right = painted.last else { return 0 }
        let middle = (left + right) / 2, near = max(1, (right - left) / 20), wide = max(2, (right - left) / 10)
        guard let brow = (0..<side).first(where: { mask[$0 * side + middle] }) else { return 0 }
        let crossed = (0..<side).map { y -> Bool in
            guard y > brow else { return false }
            let row = (0..<side).map { mask[y * side + $0] }
            guard let first = row.firstIndex(of: true), let last = row.lastIndex(of: true) else { return false }
            var longest = 0, start: Int?
            for x in first...last {
                if !row[x] { start = start ?? x; continue }
                if let from = start, from <= middle + near, x > middle - near { longest = max(longest, x - from) }
                start = nil
            }
            return longest > wide
        }
        return (1..<side).filter { crossed[$0] && !crossed[$0 - 1] }.count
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

    func testEachStrongerSlotIsABiggerCubWithOneMoreBarAcrossItsBrowMark() throws {
        let tiers = CharacterCatalog.shared.cubTiers
        var widths: [Int] = [], bars: [Int] = []
        for slot in Self.slots {
            let step = tiers.step(slot), picture = try cub(step), mask = picture.painted(over: Self.paper)
            widths.append(reach(of: mask, side: picture.side, through: faceBottom(width(step))))
            bars.append(self.bars(in: mask, side: picture.side))
            XCTAssertTrue(pieces(of: mask, side: picture.side, below: faceBottom(width(step)) + 2).isEmpty, "nothing is drawn under the \(slot) cub's face")
        }
        XCTAssertEqual(bars, [1, 2, 3, 4])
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
            // Its face alone on the page, the eyes and the brow mark filled in.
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

    private typealias Glyph = PhoneSceneMotion.Glyph

    /// The glyph the scene holds for a lone crewmate on `slot`, set where these pictures look and big enough to read.
    private func lone(_ slot: String?, activity: String = "idle") throws -> (glyph: Glyph, roster: PhoneSceneRoster) {
        var task: [String: Any] = ["id": "a", "key": "a", "projectId": "p", "kind": "work", "title": "a", "status": "active", "createdAt": 1.0,
                                   "blockedBy": [String](), "activity": activity]
        if let slot { task["tier"] = slot }
        let json: [String: Any] = ["seq": 1, "tasks": [task], "projects": [["id": "p", "name": "Infinitary"]], "links": [[String: Any]]()]
        let board = try JSONDecoder().decode(PhoneBoard.self, from: JSONSerialization.data(withJSONObject: json))
        let roster = PhoneSceneRoster(board: board, presence: [], homeName: "Mac", inReach: true, generation: 1)
        var glyph = try XCTUnwrap(PhoneSceneMotion().frame(roster: roster, now: 0, settled: true).glyphs.first)
        glyph.point = Self.middle; glyph.px = 100; glyph.depth = 0.5
        return (glyph, roster)
    }

    /// `glyph` painted by the scene's own painter on the page of `scheme`, or on `under`.
    private func scene(_ glyph: Glyph, _ roster: PhoneSceneRoster, scheme: ColorScheme = .light, under: PenColor? = nil) throws -> Picture {
        let palette = CharacterPainter.Palette(scheme)
        let cg = try XCTUnwrap(ScenePen.bitmap(width: Self.side, height: Self.side))
        cg.translateBy(x: 0, y: CGFloat(Self.side)); cg.scaleBy(x: 1, y: -1)
        cg.setFillColor((under ?? palette.bg.color(1)).cg); cg.fill(CGRect(x: 0, y: 0, width: Self.side, height: Self.side))
        var pen = ScenePen(cg)
        PhoneCrewPainter.draw(PhoneSceneMotion.Frame(glyphs: [glyph], marks: [], packets: [], links: []), roster: roster, now: 0, still: true,
                              in: &pen, palette: palette)
        return Picture(cg)
    }

    private func page(_ scheme: ColorScheme) -> PenColor { CharacterPainter.Palette(scheme).bg.color(1) }

    /// The pixels `mask` leaves that the page's own edge reaches without crossing it: the eyes' holes are not among them.
    private func outside(_ mask: [Bool], side: Int) -> [Bool] {
        var reached = [Bool](repeating: false, count: mask.count), stack = [0]
        reached[0] = true
        while let at = stack.popLast() {
            let (x, y) = (at % side, at / side)
            for (nx, ny) in [(x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)] where nx >= 0 && nx < side && ny >= 0 && ny < side {
                let next = ny * side + nx
                if !mask[next] && !reached[next] { reached[next] = true; stack.append(next) }
            }
        }
        return reached
    }

    /// Through the scene's painter, as the crew are drawn on the phone: each slot is its own size and count of bars across the brow mark, and a
    /// slot nobody knows is a low one.
    func testTheSceneDrawsEachCrewmateAtItsSlot() throws {
        let tiers = CharacterCatalog.shared.cubTiers
        for scheme in [ColorScheme.light, .dark] {
            var widths: [Int] = [], bars: [Int] = []
            for slot in Self.slots {
                let (glyph, roster) = try lone(slot)
                let picture = try scene(glyph, roster, scheme: scheme), mask = picture.painted(over: page(scheme), by: 40)
                let bottom = faceBottom(glyph.size * tiers.width * tiers.step(slot).size)
                widths.append(reach(of: mask, side: picture.side, through: bottom))
                bars.append(self.bars(in: mask, side: picture.side))
            }
            XCTAssertEqual(bars, [1, 2, 3, 4], "\(scheme)")
            for (narrow, wide) in zip(widths, widths.dropFirst()) { XCTAssertLessThan(narrow, wide, "\(scheme): \(widths)") }
            let low = try lone("low"), expected = try scene(low.glyph, low.roster, scheme: scheme)
            for slot in [nil, "ultra"] as [String?] {
                let (glyph, roster) = try lone(slot)
                XCTAssertEqual(try scene(glyph, roster, scheme: scheme), expected, "\(slot ?? "no slot") draws as low, \(scheme)")
            }
        }
    }

    /// Every step keeps the crewmate's status color: a working cub is warmer than an idle one, and a flicker lights it
    /// toward white.
    func testEveryCubKeepsItsStatusColorAndLightsTowardWhiteOnAFlicker() throws {
        let tiers = CharacterCatalog.shared.cubTiers
        /// The mean of `value` over the pixels of `mask` on the rows of the face.
        func mean(_ picture: Picture, _ mask: [Bool], rows: ClosedRange<Int>, _ value: (Picture.Rgb) -> Int) -> Double {
            let counted = rows.flatMap { y in (0..<picture.side).filter { mask[y * picture.side + $0] }.map { value(picture.color($0, y)) } }
            return Double(counted.reduce(0, +)) / Double(max(1, counted.count))
        }
        for scheme in [ColorScheme.light, .dark] {
            for slot in Self.slots {
                let idle = try lone(slot), working = try lone(slot, activity: "running")
                let rows = 0...faceBottom(idle.glyph.size * tiers.width * tiers.step(slot).size)
                let calm = try scene(idle.glyph, idle.roster, scheme: scheme), busy = try scene(working.glyph, working.roster, scheme: scheme)
                let calmMask = calm.painted(over: page(scheme), by: 40), busyMask = busy.painted(over: page(scheme), by: 40)
                XCTAssertGreaterThan(mean(busy, busyMask, rows: rows) { $0.r - $0.b }, mean(calm, calmMask, rows: rows) { $0.r - $0.b },
                                     "a working \(slot) cub is the warmer, \(scheme)")
            }
        }
        for slot in Self.slots {
            let idle = try lone(slot)
            let rows = 0...faceBottom(idle.glyph.size * tiers.width * tiers.step(slot).size)
            var flicker = idle.glyph
            flicker.flicker = 1
            let calm = try scene(idle.glyph, idle.roster, scheme: .dark), lit = try scene(flicker, idle.roster, scheme: .dark)
            let both = zip(calm.painted(over: page(.dark), by: 40), lit.painted(over: page(.dark), by: 40)).map { $0 && $1 }
            XCTAssertGreaterThan(mean(lit, both, rows: rows) { $0.r + $0.g + $0.b }, mean(calm, both, rows: rows) { $0.r + $0.g + $0.b },
                                 "a flicker lights the \(slot) cub")
        }
    }

    /// A cub on the far side of its orbit is as faint as it is far: its face fades with the glyph's alpha, and so does the
    /// ring that keeps it apart from what it passes in front of.
    func testACubFadesWithDepthAndItsRingWithIt() throws {
        let tiers = CharacterCatalog.shared.cubTiers
        for scheme in [ColorScheme.light, .dark] {
            let bare = page(scheme)
            func gap(_ picture: Picture, _ pixel: Int) -> Int {
                let c = picture.color(pixel % picture.side, pixel / picture.side)
                return abs(c.r - Int(bare.red * 255)) + abs(c.g - Int(bare.green * 255)) + abs(c.b - Int(bare.blue * 255))
            }
            for slot in Self.slots {
                let (near, roster) = try lone(slot)
                var far = near
                far.alpha = 0.5
                let nearPicture = try scene(near, roster, scheme: scheme), farPicture = try scene(far, roster, scheme: scheme)
                let face = nearPicture.painted(over: bare, by: 40)
                let shown = (0..<face.count).filter { face[$0] }.map { gap(nearPicture, $0) }.reduce(0, +)
                let kept = (0..<face.count).filter { face[$0] }.map { gap(farPicture, $0) }.reduce(0, +)
                XCTAssertEqual(Double(kept) / Double(shown), 0.5, accuracy: 0.03, "the \(slot) cub's face at half depth, \(scheme)")

                // Over a page of its own color, the face's ring is the page's color at the same half.
                let ring = tiers.ring * near.size / tiers.ringPer, side = nearPicture.side
                let bottom = faceBottom(near.size * tiers.width * tiers.step(slot).size) + Int(ring.rounded(.up)) + 2
                var silhouette = face
                for pixel in (bottom * side)..<side * side { silhouette[pixel] = false }
                let zone = within(silhouette, side: side, ring - 1.5), open = outside(silhouette, side: side)
                let over = try scene(far, roster, scheme: scheme, under: Self.ink)
                let middle = [(bare.red, Self.ink.red), (bare.green, Self.ink.green), (bare.blue, Self.ink.blue)].map { Int(($0 + $1) / 2 * 255) }
                var checked = 0
                for pixel in 0..<bottom * side where zone[pixel] && open[pixel] {
                    let c = over.color(pixel % side, pixel / side)
                    XCTAssertLessThanOrEqual(max(abs(c.r - middle[0]), abs(c.g - middle[1]), abs(c.b - middle[2])), 24,
                                             "the \(slot) cub's ring at half depth, \(scheme), at \(pixel % side), \(pixel / side)")
                    checked += 1
                }
                XCTAssertGreaterThan(checked, 100, "the \(slot) cub has a ring to look at")
            }
        }
    }

    /// The hairline look: a crewmate waiting on the captain wears its ring and nothing round it, no halo out to where the
    /// old one reached.
    func testACrewmateWaitingOnYouWearsItsRingAndNoHalo() throws {
        let lonely = try lone("low", activity: "running"), roster = lonely.roster
        var glyph = lonely.glyph
        glyph.captain = 1
        let at = Self.middle, size = glyph.size
        for scheme in [ColorScheme.light, .dark] {
            let picture = try scene(glyph, roster, scheme: scheme)
            XCTAssertTrue((Int(at.x + size * 0.9) - 3...Int(at.x + size * 0.9) + 3).contains { picture.away($0, Int(at.y), from: page(scheme), by: 8) },
                          "\(scheme): the beacon's ring is drawn")
            for x in Int(at.x + size * 1.0)...Int(at.x + size * 1.25) {
                for y in Int(at.y - size * 0.1)...Int(at.y + size * 0.1) {
                    XCTAssertFalse(picture.away(x, y, from: page(scheme), by: 2), "\(scheme): nothing glows at \(x), \(y)")
                }
            }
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
