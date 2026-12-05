import InfinitaryKit
import Synchronization
import SwiftUI

/// INF-209's native three-state first mate, the captain's tiger, moving as the Mac's character does (INF-589 item 18).
/// The conversation owner supplies its real state. Every number below is the Mac character's own, from
/// src/renderer/src/character (Firstmate.tsx, machine.ts, face.ts, replies.ts and tiger/tigerPose.ts), so the two stay the same.
struct PhoneCharacter: View {
    enum State: String, CaseIterable { case idle, listening, working }
    var state: State = .idle
    /// The first mate shortening its conversation: the cinch over working (CharacterCinch).
    var fold = CharacterFold()
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.scenePhase) private var phase
    @SwiftUI.State private var visible = false
    @SwiftUI.State private var motion = CharacterMotion()
    @SwiftUI.State private var clock = CharacterDisplayClock()

    var body: some View {
        Group {
            if reduceMotion { drawing(at: 0) }
            else { CharacterDrawing(clock: clock, motion: motion, state: state, fold: fold) }
        }
        .aspectRatio(1, contentMode: .fit)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(PhoneMessages.phoneCharacterFirstMate())
        .accessibilityValue(state.rawValue)
        .accessibilityIdentifier("phone-character")
        .onAppear { visible = true; syncClock() }
        .onDisappear { visible = false; clock.setRunning(false); CharacterCues.left(motion) }
        .onChange(of: reduceMotion) { _, _ in syncClock() }
        .onChange(of: phase) { _, _ in syncClock() }
        .background { PhoneWindowSceneReader { clock.show(in: $0) }.accessibilityHidden(true) }
    }

    private func syncClock() {
        let running = visible && !reduceMotion && phase == .active
        clock.setRunning(running)
        if running { CharacterCues.shown.add(motion) }
        else { CharacterCues.shown.remove(motion); motion.discardReactions() }
    }

    /// The still pose Reduce Motion shows, which the native snapshot test also photographs.
    func drawing(at time: Double) -> some View {
        let pose = CharacterPose.still(state, folding: fold.folding, at: time)
        return Canvas { context, size in CharacterPainter.draw(pose, in: &context, size: size) }
    }
}

/// Only this small subtree observes per-display updates; cards, composer and task records do not.
private struct CharacterDrawing: View {
    let clock: CharacterDisplayClock
    let motion: CharacterMotion
    let state: PhoneCharacter.State
    let fold: CharacterFold
    @SwiftUI.State private var cache = CharacterPainter.Cache()
    var body: some View {
        let pose = motion.advance(to: clock.now, state: state, fold: fold)
        Canvas { context, size in CharacterPainter.draw(pose, in: &context, size: size, cache: cache) }
    }
}

/// Live-only reactions and the greeting handed between visible native scenes.
@MainActor enum CharacterCues {
    /// The first character a person sees after the app opens or joins a computer greets once. A scene's motion
    /// starts on its own render thread, so the flag is shared under a lock.
    private nonisolated static let greeting = Mutex(true)
    nonisolated static var greetingPending: Bool {
        get { greeting.withLock { $0 } }
        set { greeting.withLock { $0 = newValue } }
    }
    /// Takes the pending greeting for a character starting now, so exactly one character greets.
    nonisolated static func takeGreeting() -> Bool {
        greeting.withLock { pending in defer { pending = false }; return pending }
    }
    /// The characters on screen now; a reaction reaches only these, never one shown later.
    static let shown = NSHashTable<CharacterMotion>.weakObjects()

    static func greetOnNextSight() { greetingPending = true }

    /// This phone's own presses on cards, by card id; a card leaving within 15 s of one counts as the captain's.
    private static var pressedAt: [String: Date] = [:]
    static func pressed(_ cardID: String, at now: Date = Date()) {
        pressedAt = pressedAt.filter { now.timeIntervalSince($0.value) <= 15 }
        pressedAt[cardID] = now
    }
    /// Whether every card that left a stage now empty was this phone's own press within 15 s.
    static func clearedByPress(_ left: [String], at now: Date = Date()) -> Bool {
        !left.isEmpty && left.allSatisfy { pressedAt[$0].map { now.timeIntervalSince($0) <= 15 } ?? false }
    }
    /// The last-card fidget: the crew scene Home shows next plays one fidget, after any greeting. It waits a few
    /// seconds at most, so a card coming up first leaves the next scene still.
    private nonisolated static let clearFidget = Mutex<Date?>(nil)
    static func fidgetOnNextSight(at now: Date = Date()) { clearFidget.withLock { $0 = now } }
    nonisolated static func takeClearFidget(at now: Date = Date()) -> Bool {
        clearFidget.withLock { at in defer { at = nil }; return at.map { now.timeIntervalSince($0) <= 3 } ?? false }
    }

    /// A character that leaves mid-greeting, such as the empty stage a join shows before its cards arrive,
    /// hands the greeting on to the next one a person sees.
    static func left(_ motion: CharacterMotion) {
        shown.remove(motion)
        if motion.greeting { greetingPending = true }
    }

    static let crews = NSHashTable<PhoneSceneMotion>.weakObjects()
    static func signal(_ signal: PhoneSceneSignal) {
        if signal.kind == .usage && signal.taskID == CharacterCatalog.shared.firstmateID {
            for motion in shown.allObjects { motion.flicker(tokens: signal.tokens) }
        } else { for scene in crews.allObjects { scene.receive(signal) } }
    }

    static func reacted(_ emote: String) {
        guard let emote = CharacterMachine.Emote(rawValue: emote), CharacterMachine.seconds(emote) != nil else { return }
        for motion in shown.allObjects { motion.request(emote) }
    }
}

/// The Mac's per-state targets (FM_STATES): the tiger's size and eyes, which the drawing eases toward.
struct CharacterTargets: Sendable, Decodable {
    var scale, lidBase, eyeScale: Double

    static func of(_ mode: CharacterMachine.Mode) -> Self {
        CharacterCatalog.shared.targets[mode.rawValue]!
    }

    func eased(toward target: Self, by k: Double) -> Self {
        func ease(_ from: Double, _ to: Double) -> Double { from + (to - from) * k }
        return Self(scale: ease(scale, target.scale), lidBase: ease(lidBase, target.lidBase), eyeScale: ease(eyeScale, target.eyeScale))
    }
}

/// Everything one frame draws from, independent of the drawing's size.
struct CharacterPose: Sendable {
    var mode = CharacterMachine.Mode.idle
    var progress = 0.0
    var variant: CharacterMachine.Fidget?
    var flicker = 0.0
    var cur = CharacterTargets.of(.idle)
    var heat = 0.0
    var milliseconds = 0.0
    var eyeX = 0.0, eyeY = 0.0
    var lid = 0.0, wink = 0.0, happy = 0.0
    /// The cinch's frame while one plays, and how far the working state lets it show (attention and emotes ease it out).
    var cinch: CharacterCinch.Frame?
    var cinchGate = 0.0
    var still = false
    /// The calm frame's slow breath while listening in a moving frame; nil in Reduce Motion's still, which shows the
    /// frame as one picture (CharacterCalm), and how far the listening state lets it show.
    var calm: CharacterCalm?
    var calmGate = 0.0
    /// The pose the tiger was in when its move last changed, and how far into the retarget from it the drawing is (1 once
    /// it has arrived).
    var moveFrom = TigerBody.rest
    var retarget = 1.0
    /// The cinch's tightness as drawn.
    var cinchK: Double { (cinch?.k ?? 0) * cinchGate }

    /// Reduce Motion's still: one tiger on the state's own eyes and size, nothing moving. A shortening shows its tight
    /// pose, with no ring throw or glint.
    static func still(_ state: PhoneCharacter.State, folding: Bool = false, at time: Double) -> Self {
        let mode: CharacterMachine.Mode = state == .listening ? .listening : state == .working ? .working : .idle
        var pose = Self(mode: mode, cur: .of(mode), heat: state == .working ? 1 : 0, milliseconds: time * 1000)
        pose.still = true
        pose.cinch = CharacterCinch.still(folding)
        pose.cinchGate = mode == .working ? 1 : 0
        pose.lid = max(pose.cur.lidBase, CharacterCinch.body(pose.cinchK).lid)
        return pose
    }
}

/// The Mac's soft-light pulse and band (face.ts) and the nod's beat (replies.ts).
func pulse(_ t: Double, _ at: Double, _ width: Double) -> Double {
    let u = (t - at) / width
    return u <= 0 || u >= 1 ? 0 : sin(u * .pi)
}
func clamp01(_ x: Double) -> Double { max(0, min(1, x)) }
func band(_ t: Double, _ a: Double, _ wa: Double, _ b: Double, _ wb: Double) -> Double {
    clamp01((t - a) / wa) * (1 - clamp01((t - b) / wb))
}
func nodBeat(_ t: Double) -> Double { pulse(t, 0.05, 0.3) + pulse(t, 0.36, 0.24) * 0.6 }
/// The Mac's smooth noise (face.ts), for what trembles or wanders.
func twinkle(_ t: Double) -> Double { sin(t * 1.7) * 0.5 + sin(t * 2.9 + 1.3) * 0.3 + sin(t * 4.7 + 4.1) * 0.2 }
/// A line through `count + 1` points of `point`, which takes 0 to 1.
func polyline(_ count: Int, point: (Double) -> CGPoint) -> Path {
    Path { p in for i in 0...count { let at = point(Double(i) / Double(count)); if i == 0 { p.move(to: at) } else { p.addLine(to: at) } } }
}

/// The Mac's Spring, Blinker and Gaze (face.ts): blinks every few seconds, a wandering look at rest.
private struct Spring {
    var x = 0.0, v = 0.0
    let freq = 2.2, zeta = 0.9

    mutating func step(_ target: Double, _ dt: Double) {
        let w = 2 * Double.pi * freq, n = max(1, Int((dt * w / 0.5).rounded(.up))), h = dt / Double(n)
        for _ in 0..<n {
            v += (-2 * zeta * w * v - w * w * (x - target)) * h
            x += v * h
        }
    }
}

private struct Blinker {
    var next = 1.5 + Double.random(in: 0..<1) * 3
    var t = -1.0
    var again = false

    mutating func update(_ dt: Double, suppressed: Bool) -> Double {
        if t < 0 {
            if !suppressed {
                next -= dt
                if next <= 0 { t = 0; again = Double.random(in: 0..<1) < 0.22 }
            }
            return 0
        }
        t += dt
        let length = 0.16
        if t >= length {
            if again { again = false; t = 0; return 0 }
            t = -1; next = 2.4 + Double.random(in: 0..<1) * 4.2
            return 0
        }
        return sin(t / length * .pi)
    }
}

private struct Gaze {
    var sx = Spring(), sy = Spring()
    var tx = 0.0, ty = 0.0
    var next = 1 + Double.random(in: 0..<1) * 2

    /// A held look, or nil to wander.
    mutating func update(_ dt: Double, look: (x: Double, y: Double)?) -> (x: Double, y: Double) {
        var target = (x: tx, y: ty)
        if let look { target = look } else {
            next -= dt
            if next <= 0 {
                next = 1.2 + Double.random(in: 0..<1) * 2.6
                let angle = Double.random(in: 0..<1) * 2 * .pi, radius = Double.random(in: 0..<1) * 0.7
                (tx, ty) = Double.random(in: 0..<1) < 0.3 ? (0, 0) : (cos(angle) * radius, sin(angle) * radius * 0.6)
            }
            target = (tx, ty)
        }
        sx.step(target.x, dt); sy.step(target.y, dt)
        return (sx.x, sy.x)
    }
}

/// One character's running motion: the machine, the eased targets, the ember, the tiger's move and the face.
/// The crew scene advances it on its render thread while cues arrive on the main thread, so every entry takes its lock.
final class CharacterMotion: @unchecked Sendable {
    /// How fast the state's eyes and size ease in, per second: 95% of the way in 300 ms.
    static let settlePerSecond = 10.0
    private struct MoveKey: Equatable { var mode: CharacterMachine.Mode; var variant: CharacterMachine.Fidget? }

    private let lock = NSLock()
    private var machine: CharacterMachine?
    private var last: Double?
    private var pose = CharacterPose()
    private var blinker = Blinker(), gaze = Gaze()
    private var cinch: CharacterCinch.Clock?
    /// The move the body is making, and when it began (the pose's clock, ms): a change of move starts from `shown`.
    private var moveKey = MoveKey(mode: .idle, variant: nil)
    private var moveAt = -Double.infinity
    private var shown = TigerBody.rest
    private var requests: [(CharacterMachine.Emote, CharacterMachine.Fidget?)] = []
    func request(_ emote: CharacterMachine.Emote, variant: CharacterMachine.Fidget? = nil) { lock.withLock { requests.append((emote, variant)) } }
    private var flickerAt = -Double.infinity, flickerBoost = 0.0
    func flicker(tokens: Double) {
        lock.withLock {
            guard let last else { return }
            flickerBoost = max(CharacterFlicker.intensity(tokens), flickerBoost * CharacterFlicker.envelope(last - flickerAt))
            flickerAt = last
        }
    }
    func discardReactions() { lock.withLock { requests.removeAll(keepingCapacity: true); flickerBoost = 0 } }
    var greeting: Bool { lock.withLock { machine?.mode == .greet } }

    func advance(to time: Double, state: PhoneCharacter.State, fold: CharacterFold = .init()) -> CharacterPose {
        lock.withLock { advanceLocked(to: time, state: state, fold: fold) }
    }
    private func advanceLocked(to time: Double, state: PhoneCharacter.State, fold: CharacterFold) -> CharacterPose {
        if machine == nil {
            machine = CharacterMachine(now: time)
            if CharacterCues.takeGreeting() { machine?.request(.greet, now: time) }
            if CharacterCues.takeClearFidget() { machine?.stageCleared(now: time) }
        }
        // The cinch keeps its own clock beside the machine, which never hears it: a starting count from before the
        // character was drawn plays nothing.
        if cinch == nil { cinch = CharacterCinch.Clock(starts: fold.starts) }
        cinch?.update(time, fold)
        guard var machine else { return pose }
        // Inputs first, then the request: a nod asked for as a turn starts is held for that turn's end.
        machine.setInputs(listening: state == .listening, busy: state == .working, now: time)
        for (emote, variant) in requests { machine.request(emote, now: time, variant: variant) }
        requests.removeAll(keepingCapacity: true)
        let (mode, et) = machine.update(now: time)
        self.machine = machine
        let dt = min(max(0, time - (last ?? time)), 0.05)
        last = time
        pose.mode = mode
        pose.progress = et
        pose.variant = machine.variant
        pose.flicker = flickerBoost * CharacterFlicker.envelope(time - flickerAt)
        pose.cur = pose.cur.eased(toward: .of(mode), by: min(dt * Self.settlePerSecond, 1))
        pose.heat += ((state == .working ? 1 : 0) - pose.heat) * min(dt * 3, 1)
        pose.still = false
        pose.cinch = cinch?.frame(time)
        pose.cinchGate += ((mode == .working ? 1 : 0) - pose.cinchGate) * min(dt * 3, 1)
        pose.milliseconds += dt * 1000
        var calm = pose.calm ?? CharacterCalm()
        calm.step(listening: mode == .listening, dt: dt, now: time)
        pose.calm = calm
        pose.calmGate += ((mode == .listening ? 1 : 0) - pose.calmGate) * min(dt * 4, 1)
        // The move: a change of move retargets from the pose the tiger is in, never restarts.
        let key = MoveKey(mode: mode, variant: mode == .fidget ? machine.variant ?? .roll : nil)
        if key != moveKey { moveKey = key; pose.moveFrom = shown; moveAt = pose.milliseconds }
        pose.retarget = clamp01((pose.milliseconds - moveAt) / TigerPose.moves.retargetMs)
        shown = TigerStage.shown(pose)

        let body = CharacterCinch.body(pose.cinchK)
        let warp = CharacterWarp.pose(of: pose)
        let supernova = machine.variant == .supernova && mode == .fidget ? CharacterSupernova.eyes(et) : nil
        let meteorEyes = CharacterMeteors.eyes(of: pose)
        let reply = CharacterReply.frame(mode, et)
        var look: (x: Double, y: Double)? = reply.gaze.map { ($0.x, $0.y) }
        switch mode {
        case .listening: look = (0, 0.9)
        case .working: look = body.look
        case .ponder: look = (-0.7, -0.8)
        case .confused: look = (0, 0)
        case .fidget:
            if machine.variant == .orbit {
                let angle = -.pi / 2 + easeInOut(clamp01((et - 0.1) / 0.75)) * 2 * .pi
                look = (cos(angle) * 0.9, sin(angle) * 0.7)
            } else if machine.variant == .yawn { look = (0, -0.35 * pulse(et, 0.12, 0.62)) }
            else if machine.variant == .blackhole { look = (0, 0.12) }
            else if machine.variant == .saturn { look = (0, 0.1) }
            else if machine.variant == .algol { look = CharacterSky.algolEyes(et).look }
            else if let warp { look = warp.look }
            else if let supernova { look = supernova.look }
            else if let meteorEyes { look = meteorEyes.look }
            else { look = (0, 0) }
            if let constellation = CharacterCatalog.shared.constellations[machine.variant?.rawValue ?? ""] {
                look = (constellation.gaze[0], constellation.gaze[1])
            }
        default: break
        }
        (pose.eyeX, pose.eyeY) = gaze.update(dt, look: look)
        pose.lid = max(pose.cur.lidBase, max(reply.lid, blinker.update(dt, suppressed: mode == .listening || mode == .celebrate || reply.suppressBlink)))
        // The cinch narrows the eyes, and its end gives one slow blink.
        pose.lid = max(pose.lid, body.lid)
        if let frame = pose.cinch, frame.phase == .out { pose.lid = max(pose.lid, pulse(frame.u, 0.1, 0.65) * pose.cinchGate) }
        if machine.variant == .roll { pose.lid = max(pose.lid, band(et, 0.3, 0.15, 0.6, 0.22)) }
        if machine.variant == .yawn { pose.lid = max(pose.lid, pulse(et, 0.12, 0.62) * 0.95) }
        if machine.variant == .blackhole { pose.lid = max(pose.lid, band(et, 0.05, 0.25, 0.8, 0.17) * 0.3) }
        if machine.variant == .galaxy { pose.lid = max(pose.lid, CharacterSky.envelope(et) * CharacterCatalog.shared.galaxy["lid"]!) }
        if let warp { pose.lid = max(pose.lid, warp.lid) }
        if let supernova { pose.lid = max(pose.lid, supernova.lid) }
        if let meteorEyes { pose.lid = max(pose.lid, meteorEyes.lid) }
        pose.wink = mode == .greet ? band(et, 0.42, 0.1, 0.68, 0.12) : 0
        pose.happy = mode == .greet ? band(et, 0.12, 0.18, 0.82, 0.18) : mode == .celebrate ? band(et, 0.08, 0.15, 0.85, 0.15)
            : max(reply.happy, meteorEyes?.happy ?? 0)
        return pose
    }
}
