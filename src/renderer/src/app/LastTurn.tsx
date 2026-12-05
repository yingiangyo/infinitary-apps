import type { ConversationCard, StripRound } from "@shared/conversation";
import * as m from "@shared/i18n/messages.generated";
import { KEYBOARD_COMMANDS } from "@shared/keyboard";
import type { LastRound } from "@shared/lastTurn";
import { CAPTAIN_COMMAND } from "@shared/through";
import {
  type MouseEvent,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { prefersReducedMotion } from "../character/reducedMotion";
import { IconButton, useRestLabel } from "../design";
import { useOverflowTitle } from "../design/core/overflowTitle";
import { useWholeWords } from "../design/core/wholeWords";
import { useCommandKeys } from "./keyHints";
import {
  fadeKey,
  getFade,
  markReplyAnnounced,
  replyAnnounced,
  replyAnnouncementKey,
  subscribeFade,
  syncFade,
} from "./lastTurnFade";
import { LAST_TURN_GAP, lastTurnLane } from "./promptGeometry";
import { type ConversationEntry, shownEntry, stackOf } from "./stack";
import { useShellStore } from "./store";
import { shownStrip, stripRoundHeight } from "./strip";
import { replyText, revertControlFor, revertibleFor } from "./takeBack";
import "./lastTurn.css";

/**
 * The last turn above the input (FI3-1089's plan, redrawn as INF-1770's
 * Chat layout, the captain's Approve and build; behavior documented in
 * docs/composer.md "The last turn"): the captain's last two rounds. A
 * message round is the captain's words in a soft grey bubble on the right
 * and, under them, the reply as plain type beside the first mate's mark on
 * the left. A card round (./strip, INF-6337's plan) is one 22 px row: the
 * card's glyph and title, then the bubble,
 * outlined for a press of the card's button and filled for a typed line,
 * with no reply line. The older round sits above at half strength; while a
 * card is up only the newest shows.
 *
 * While the Firstmate works, the newest round's mark turns ember and spins
 * (INF-2483's plan, the captain's Approve and build: "turn the mark to
 * orange and spin it"); a message with no reply yet shows the spinning mark
 * and "Working…" in its reply's place. Working never hides a reply. Becoming the older round starts 15
 * seconds of visible reading time (./lastTurnFade), after which only that
 * round dissolves, even during work; the newest stays until the next round. Each
 * reply line, and a card round's name, is a button that opens the
 * conversation at that round (./ConversationCard, docs/composer.md "The
 * conversation"), as a press on the round anywhere does unless it selected
 * words, so no press on the strip opens a card; the captain's words
 * are plain text. While the conversation is the shown entry the strip is
 * not drawn: the conversation holds the same rounds whole. A line too long for its row ends on its last whole word
 * and an ellipsis, never part way through a word (../design/core/wholeWords);
 * resting on a cut line shows its whole text and pauses the count.
 *
 * Its words and busy signal are shell state (./store `lastTurn`,
 * `firstmateBusy`); this component owns only the moves a class change
 * cannot sequence: the rounds gliding up as a new one enters, the oldest
 * leaving, and the working words leaving before the reply rises in.
 */

/**
 * The working words beside the spinning mark: the captain's own word. This
 * and `PICTURE_ONLY_WORDS` are worded as the module loads (English, before
 * any language is set) for a spec; the rounds word them when shown.
 */
export const WORKING_WORDS = m.shellLastTurnWorking();
export { PICTURE_ONLY_WORDS } from "./lastTurnWords";

/** The lane whose width bounds each line, which the lines' own words never size. */
const LANE = "[data-last-turn]";
/** A leaving round or set of words is gone after --dur-fast. */
const LEAVE_MS = 160;
/** One whole turn of the working mark: INF-2483's chosen steady turn at 2.0 s. */
export const MARK_TURN_MS = 2000;
/** The hexagon looks the same every sixth of a turn, so it comes to rest on one. */
const MARK_REST_DEG = 60;

type Mate = { kind: "working" } | { kind: "reply"; text: string; problem: boolean };

function mateOf(busy: boolean, round: LastRound): Mate | null {
  if (round.reply)
    return { kind: "reply", text: replyText(round.reply), problem: round.reply.problem === true };
  return busy ? { kind: "working" } : null;
}

/**
 * Lucide's `undo-2`: the revert control's glyph, the captain's pick over a
 * button that says its words ("use a \"revert\" icon or something like that").
 */
const REVERT_GLYPH = (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M9 14 4 9l5-5" />
    <path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11" />
  </svg>
);

/**
 * The revert control beside the newest message while it may be taken back
 * (docs/composer.md "The last turn"): an icon with no words of its own, its
 * label and any key drawn on rest or focus. Its press is its own, never the
 * round's, so it opens no conversation.
 */
function RevertControl({ onRevert }: { onRevert: () => void }) {
  const keys = useCommandKeys("message.take-back");
  return (
    <IconButton
      label={m.shellLastTurnRevert()}
      keys={keys.keys}
      aria-keyshortcuts={keys["aria-keyshortcuts"]}
      size={20}
      className="revert"
      // lastTurn.css shows it on rest or focus and sets its color.
      style={{ opacity: undefined, color: undefined, transition: undefined }}
      data-last-turn-revert=""
      onClick={(event) => {
        event.stopPropagation();
        onRevert();
      }}
    >
      {REVERT_GLYPH}
    </IconButton>
  );
}

function mateKey(mate: Mate | null): string {
  if (mate === null) return "";
  return mate.kind === "working" ? "working" : `reply:${mate.problem}:${mate.text}`;
}

/**
 * The first mate's mark beside each reply line: the tiger, still, inside the
 * app's hexagon. While the Firstmate works the mark turns ember
 * (lastTurn.css) and the hexagon spins one steady turn every MARK_TURN_MS
 * round the tiger; when work ends it eases on to the next resting sixth of a
 * turn over --dur-med as the mark fades back to the accent. Under reduced
 * motion it turns ember and stands still.
 */
export function MateMark({ working }: { working: boolean }) {
  const ref = useRef<SVGGElement>(null);
  const spin = useRef<Animation | null>(null);
  useEffect(() => {
    const mark = ref.current;
    if (!mark || typeof mark.animate !== "function") return;
    if (working) {
      spin.current?.cancel();
      if (prefersReducedMotion()) return;
      spin.current = mark.animate([{ rotate: "0deg" }, { rotate: "360deg" }], {
        duration: MARK_TURN_MS,
        iterations: Number.POSITIVE_INFINITY,
      });
      return;
    }
    const turning = spin.current;
    spin.current = null;
    if (!turning) return;
    const at = (((Number(turning.currentTime) || 0) % MARK_TURN_MS) / MARK_TURN_MS) * 360;
    turning.cancel();
    if (prefersReducedMotion()) return;
    const style = getComputedStyle(mark);
    mark.animate(
      [{ rotate: `${at}deg` }, { rotate: `${Math.ceil(at / MARK_REST_DEG) * MARK_REST_DEG}deg` }],
      {
        duration: Number.parseFloat(style.getPropertyValue("--dur-med")) || 0,
        easing: style.getPropertyValue("--ease-out").trim() || "ease-out",
      },
    );
  }, [working]);
  useEffect(() => () => spin.current?.cancel(), []);
  return (
    <svg
      className="mark"
      viewBox="0 0 16 16"
      fill="none"
      strokeWidth="1.2"
      aria-hidden="true"
      data-last-turn-mark=""
      data-working={working ? "" : undefined}
    >
      <g ref={ref} style={{ transformBox: "view-box", transformOrigin: "center" }}>
        <polygon className="o" points="8,1.2 13.9,4.6 13.9,11.4 8,14.8 2.1,11.4 2.1,4.6" />
      </g>
      <path
        className="d"
        fillRule="evenodd"
        stroke="none"
        transform="translate(1.83 2.18) scale(0.0205)"
        d="M460.1,220.5l-1.4,8-3.5,12.7c-.5,2,.4,3.5,1.8,4.6s3.3,1.2,5.2.4c7.1-3,14.5-5.2,22.2-5.2,7.8,0,6.1.5,8.8,1.9s3.7,1.8,5.2,3.3c2.9,2.7,4,6.7,3.9,10.5,0,3.8,0,5.6-.7,8.5-.6,2.5-1.2,5-2.2,7.3l-3.8,8.8c-1.5,3.5-8,15.1-10.3,18.1s-2.4,3.2-3.6,4.9l-1.9,2.7c-.7,1-1.5,2-2.3,2.9s-1.8,1.3-2.3,2.3c-.8,1.4-2,2.5-3.1,3.7l-6,6.7c-1.1,1.2-2,2.2-3.3,3.3-2.8,2.4-4.9,5.4-7.5,8.2s-5.7,5.4-2.9,9.5,5,3.5,8,4.4l5.4,1.5c8,2.2,20.4,3.3,27.1,12.9,1.1,1.5,1.5,3.3,2.2,5,3.4,8.8,1.9,17.5-3.5,25.3s-2.7,3.1-4.1,4.7c-4.6,5.3-9.1,10.5-14.4,15.2s-6.9,5.1-9.5,6.9l-6.7,4.7-5.7,3.5c-8.5,5.2-23.4,6.9-33.3,8.2-3.3.4-6.3.3-9.7.5l-12.4.3-7.1.7c-4.4.4-8.6.9-12.9,1.4l-4.4.6c-3.7.5-7.3.9-11.2,1.1l-15.3,1-10.1.5-10.5.4c-2.1,0-4,.1-6.2.2l-18.2.3c-1.2,0-2.4-.6-3.5-.4-2,.3-3.9-.1-5.9-.1h-13.6c-5-.1-9.9.3-15,.5l-5,.2c-7.3.3-14.5.7-21.8.9l-8.1.2h-18.4c-4.8.1-9.5,0-14.3-.3s-7.8-1-11.8-1.4l-8.8-1-5.8-.7-5-.8c-11.4-1.8-18.6-1.5-31-6.5-6.5-2.6-12.6-5.6-18.2-9.9-5.2-3.9-7.2-6.5-10.2-12.3s-5.4-13.6-6.8-20.9c-1.4-7.3,0-2.7,0-3.9-.2-4.1.7-7.7,2.1-11.4,2.9-8,8.7-14.3,16.8-17.2,8.1-2.9,8.2-2.5,12.4-3.5s5.2-1.4,8-1.8c4.6-.7,7.6,1.3,9.7-.8s1.2-2.2,1.1-3.7c-.3-4.9-5.1-3.3-10.3-8.5-2.3-2.3-4.4-4.5-6.2-7.2l-4.6-7.1-2.4-4.1c-2.4-4.1-7.1-13.1-8.8-17.4l-2.5-6.6c-2.8-7.3-4.7-14.3-2.2-22,.5-1.7,1.2-3.6,2.9-4.5,3.6-1.8,7.3-3.3,11.2-4.2s7-.6,10.5-.5,5.4-.2,8,.2l12,2c2.4.4,4.7,1.1,6.9,2,.8-.5,2.2-.9,2.7-1.8,2.2-4.1-.3-7.5-2.2-10.7l-6.3-10.6c-.9-1.4-1.5-2.9-2.4-4.2-1.6-2.3-2.6-4.9-3.5-7.5s-1.4-3.1-2-4.9c-3.6-12-4.4-17.5-4.5-30.2s1-16.5,4.2-24.3,1.9-3.7,3.5-4.6,4.8-1.8,7.3-1.8c13.7,0,26.9,1.4,38.6,8.6,11.8,7.2,4.1,2.5,6.2,4.1l11.6,9c2.4,1.8,4.5,3.6,6.9,5.3s6.3,5.7,8.7,7.5l6.6,5.1c1.4,1.1,3.3,1.6,4.6,2.8s1.6,1.6,2.9.8c4.2-2.3,12-9.6,16.9-12.9l4.1-2.8c3.1-2.1,6.3-4,9.6-5.8s9.2-4.8,11.1-3.7,2.6,2.2,3.1,3.7c5.2,13.7,3.1,16.4,2.9,28.5v6.2c-.8.4-1.4-.3-2.1-.4l-7.7-1.3c-3-.5-6.1-.7-9.2-.5-5.9.2-18.9,4-23,8s-4.4,6.5-3.4,9.9,5,6.4,8.6,8,4.4,1.4,6.7,2c12.8,2.8,18,1.4,29.4,3.2s3,0,4.4.6c-.9,2.5-.3,12.2-.7,12.7s-.4.3-.8.3c-4.5-.2-8.8.2-13.4.3s-13.3,1.7-17.4,3.2c-4.1,1.5-4.4,2.8-5.6,5.3s-.5,6.9,2.9,9l3.8,2.4c5.6,3.5,18.6,6.9,25.3,8.8,3.3,1,6.5,2.1,10.1,2.1,0,1.7-.6,2.8-.5,4.1.3,4.1,1.6,8,2.4,12l2.2,11.2c.4,1.9.3,3.8.8,5.6s.3,6.1,4.1,6.3c3.2.1,5.1-1.9,6.7-4.3,2.2-3.2,3.7-6.3,5-9.9l4.7-12.6,3.9-9.8c.8-2,1.6-3.8,1-6.3,9.2-3.1,18.6-5,28.1-6,3.2-.3,6.1-1.2,9.2-1.9s2.3-1,3.3-1.9c2.4-1.9,3.1-5.1,1.1-7.5-5.1-6.4-12.4-8.9-20.2-11.4-3.8-1.2-7.7-1.6-11.6-2.2s-6.1-1.2-9.4-1.2c-.3-3.7-.3-6.9,0-10.5l11.9-4.6,7.2-2.3c1.8-.5,3.3-1.2,5.2-1.6,3.5-1,9.1-3.1,9-7.3,0-4.3-7.6-7.6-10.3-9.2s-3.5-1.5-5.3-2.2c-5.4-2.3-11.6-4.3-17.4-5.1-.7-.5-.2-1.9-.3-2.6-.1-3.7.4-7.2.4-10.9s.1-19,2.7-21.9c5.2,2.7,10.3,5.6,14.8,9.4l4.4,3.7,6.5,6.2c1.3,1.2,2.1,2.9,3.3,4.3,4,5,5.3,10.3,8.9,15.8,1,1.4,2.3,1.9,3.9,2s3.6-.3,4.1-2.1l1-3.1c.3-1.1,8.4-10.5,9.6-12.2,5.2-6.5,10.6-12.4,16.7-18.2l3.9-3.7c3.7-3.5,8.6-6.6,13.1-9.1,4.5-2.5,6.5-2.9,10.1-3.1s2.5-.4,3.9-.5c6.2-.1,12,2,17.3,4.8,1.8,1,3.4,2,4.4,3.9,1.6,3.3,2.2,7.1,2.1,10.8v3.9c-.2,8.1-.6,14.1-2,22.4h.5ZM306.1,381.5c3.2,1.6,8.8,5.2,11.4,1.8l6.5-8.2c2.1-2.7,4.1-5.3,5.7-8.2,1.6-2.9-2.4-6.5-4.6-7.1s-5.4-.7-8.2-.5l-7.8.5c-3,.2-5.7.8-7.8,2.9l-5.8.3c-1.8,0-3.7.6-5.2,1.8s-1.9,3.1-1.4,4.6c1.5,4.4,12.8,9.9,17.3,12h0Z M238.5,372.2c1.4-1.8,2.7-4.3,3-6.7,1.2-10.9-3.6-18.7-13.3-23.5-3.5-1.8-8-2-11.1.6s-2,1.9-3.3,2.8c-3.3,2.4-5.5,6.1-6.5,10.1-1.9,8.2-.9,16.8,7,21.2,7.8,4.4,18.5,2.9,24-4.4h0Z M416.1,345.1c-.5-3.7-2.1-7.3-3.9-10.6-1.8-3.3-6.7-6.5-10.4-7.2-4.2-.8-8.6-1.2-10.9,3s-1.8,1.1-2.7,2c-6.7,6.5-9.2,17.2-4.7,25.7,2.6,4.8,8.5,6.8,13.5,7.3,5,.5,3.8-.3,5.8-.4s4.7-1,6.9-2.4c6.7-4,7.4-10.2,6.3-17.4h0Z"
      />
    </svg>
  );
}

/**
 * One ref for a line's words: the rest label's measure of whether they are
 * cut, and the cut that ends them on a whole word.
 */
function useCuttingRef(
  title: (node: HTMLElement | null) => void,
  cut: (node: HTMLElement | null) => void,
): (node: HTMLElement | null) => void {
  return useCallback(
    (node: HTMLElement | null) => {
      title(node);
      cut(node);
    },
    [title, cut],
  );
}

const REPLY_COMMAND_WORDS = KEYBOARD_COMMANDS["firstmate.reply"].label;

/**
 * A round's one button on the strip, the reply line or a card round's name,
 * opens the conversation at its round. On the newest round it names Open
 * the conversation's key in the app's label on rest, after its words when
 * they are cut short, else after the command's own words (docs/keyboard.md,
 * "Key hints"). With no `opens` it is no button, and only cut words show.
 */
function useOpensConversation(
  opens: ConversationEntry | undefined,
  { older, cut, quiet = false }: { older: boolean; cut: string | undefined; quiet?: boolean },
) {
  const openConversation = useShellStore((s) => s.openConversation);
  const keys = useCommandKeys(opens && !older ? "firstmate.reply" : null);
  const rest = useRestLabel(
    quiet ? undefined : (cut ?? (opens && keys.keys ? REPLY_COMMAND_WORDS : undefined)),
    { keys: keys.keys },
  );
  const button = opens
    ? {
        type: "button" as const,
        "aria-keyshortcuts": keys["aria-keyshortcuts"],
        "data-key-command": keys["data-key-command"],
        onClick: (event: MouseEvent) => {
          // The round's own press opens it too: one open per press.
          event.stopPropagation();
          openConversation(opens);
        },
      }
    : undefined;
  return { rest, button };
}

/** The Firstmate's line, swapping its words with a leave and a rise. */
function MateLine({
  target,
  busy,
  announce,
  older,
  opens,
}: {
  target: Mate | null;
  /** The Firstmate works: the mark spins beside the working words or the reply. */
  busy: boolean;
  announce: boolean;
  older: boolean;
  /** Where the reply's press opens the conversation; null where the reply is plain words. */
  opens: ConversationEntry | null | undefined;
}) {
  const [shown, setShown] = useState<Mate | null>(target);
  const [leaving, setLeaving] = useState(false);
  const shownRef = useRef(shown);
  shownRef.current = shown;
  const targetRef = useRef(target);
  targetRef.current = target;
  const key = mateKey(target);

  useEffect(() => {
    const next = targetRef.current;
    if (mateKey(shownRef.current) === key) {
      setLeaving(false);
      return;
    }
    if (shownRef.current === null || prefersReducedMotion()) {
      setShown(next);
      setLeaving(false);
      return;
    }
    setLeaving(true);
    const id = window.setTimeout(() => {
      setShown(next);
      setLeaving(false);
    }, LEAVE_MS);
    return () => window.clearTimeout(id);
  }, [key]);

  const reply = shown?.kind === "reply" ? shown : null;
  const mateWords = reply ? reply.text : m.shellLastTurnWorking();
  const mateFit = useOverflowTitle(shown ? mateWords : undefined);
  const mateCut = useWholeWords(shown ? mateWords : undefined, LANE);
  const mateRef = useCuttingRef(mateFit.ref, mateCut);
  // A reply is a button that opens it whole; the working words, and a reply that opens nothing, are not.
  const Bubble = reply && opens !== null ? "button" : "span";
  const replyButton = useOpensConversation(reply ? (opens ?? undefined) : undefined, {
    older,
    cut: mateFit.title,
    quiet: !reply,
  });
  return (
    <>
      <div className="row mate">
        {shown && (
          <>
            <MateMark working={busy} />
            <span className="line">
              <Bubble
                {...(replyButton.button
                  ? { ...replyButton.rest, ...replyButton.button }
                  : { title: mateFit.title })}
                data-last-turn-bubble="firstmate"
                data-state={
                  shown.kind === "working" ? "working" : reply?.problem ? "problem" : "reply"
                }
                data-working={busy && reply ? "" : undefined}
              >
                <span
                  // Newer words enter as new text, so the rise replays for each.
                  key={reply ? `reply:${reply.text}` : "working"}
                  className="said"
                  data-leaving={leaving ? "" : undefined}
                >
                  <span className="words" data-last-turn-words="" ref={mateRef}>
                    {mateWords}
                  </span>
                </span>
              </Bubble>
            </span>
          </>
        )}
      </div>
      {/* The newest reply is read out once as it arrives, never the working words. */}
      {!older && (
        <div className="status" role="status" aria-live="polite" aria-atomic="true">
          {announce && reply && !leaving ? reply.text : ""}
        </div>
      )}
    </>
  );
}

/** The card a round acted on, as the strip names it. */
type RoundCard = Pick<ConversationCard, "id" | "title">;

/**
 * The card's name before the captain's act on it (INF-6337's plan): a small
 * card glyph and the title. On a card round it is the round's one Tab stop
 * and opens the conversation at that round, as a reply line does
 * (INF-6623's plan: no press on the strip opens a card; the conversation's
 * tile does). Where a message names the card, its reply line is that stop and
 * the name is plain text.
 */
function CardName({
  card,
  leaving,
  older,
  opens,
}: {
  card: RoundCard;
  leaving: boolean;
  older: boolean;
  /** Where the name's press opens the conversation; absent, the name is plain text. */
  opens?: ConversationEntry;
}) {
  const fit = useOverflowTitle(leaving ? undefined : card.title);
  const cut = useWholeWords(card.title, LANE);
  const ref = useCuttingRef(fit.ref, cut);
  const { rest, button } = useOpensConversation(opens, {
    older,
    cut: fit.title,
    quiet: leaving,
  });
  const glyph = (
    <svg className="glyph" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <rect x="1.5" y="2" width="9" height="8" rx="1.5" stroke="currentColor" />
      <path d="M3.75 5h4.5M3.75 7.25h2.75" stroke="currentColor" strokeLinecap="round" />
    </svg>
  );
  const words = (
    <span className="words" data-last-turn-words="" ref={ref}>
      {card.title}
    </span>
  );
  if (!button)
    return (
      <span {...rest} className="card-name" data-last-turn-card={card.id}>
        {glyph}
        {words}
      </span>
    );
  return (
    <button {...rest} {...button} className="card-name" data-last-turn-card={card.id}>
      {glyph}
      {words}
    </button>
  );
}

export function LastTurnRound({
  round,
  busy,
  older = false,
  leaving = false,
  fading = false,
  announce = true,
  card,
  act,
  opens = {},
  onRevert,
}: {
  round: LastRound;
  /** The Firstmate works on the newest round. */
  busy: boolean;
  /** The round before the newest: drawn at half strength, never read out. */
  older?: boolean;
  /** The round a newer message pushes out: visible as it leaves, out of the a11y tree. */
  leaving?: boolean;
  /** The reading time has ended: the older round dissolves in place. */
  fading?: boolean;
  /** A remount of a reply already read out says nothing. */
  announce?: boolean;
  /** The card the round acted on: its name stands before the captain's words. */
  card?: RoundCard;
  /**
   * A card round that is not also a message (INF-6337's plan): a press of
   * one of the card's buttons, its words in an outlined bubble, or a line
   * typed under a crewmate's card. Either is one row, with no reply line;
   * while it is the newest and the Firstmate works, the row starts with the
   * spinning mark and no words (the captain's choice in INF-6365's review).
   */
  act?: "choice" | "reply";
  /**
   * Where a press on the round opens the conversation; null where it opens
   * nothing, as in the card overlay's message box (docs/card-overlay.md).
   */
  opens?: ConversationEntry | null;
  /** The newest message may still be taken back: the revert control stands beside it. */
  onRevert?: () => void;
}) {
  const said = (round.words ?? round.you).trim();
  const file = round.files?.[0];
  const you =
    said || (file ? (file.pasted ? m.sentFilePasted() : file.name) : m.shellLastTurnPictureOnly());
  const youFit = useOverflowTitle(leaving ? undefined : you);
  const youCut = useWholeWords(you, LANE);
  const youRef = useCuttingRef(youFit.ref, youCut);
  return (
    <div
      data-last-turn-pair=""
      onClick={(event) => {
        if (leaving || fading || opens === null) return;
        // A press that ends a drag across words keeps the selection.
        const selection = event.currentTarget.ownerDocument.getSelection();
        if (selection && !selection.isCollapsed) return;
        useShellStore.getState().openConversation(opens);
      }}
      data-older={older ? "" : undefined}
      data-leaving={leaving ? "" : undefined}
      data-fading={fading ? "" : undefined}
      data-card-round={act}
      data-taken-back={round.takenBack ? "" : undefined}
      inert={leaving || fading}
      aria-hidden={leaving || undefined}
    >
      <div className="row you">
        {act && busy && !older ? (
          <span className="card-working" data-last-turn-card-working="">
            <MateMark working />
          </span>
        ) : null}
        {round.through ? (
          <span className="through" data-last-turn-through="">
            {m.shellLastTurnFromCommand({ command: CAPTAIN_COMMAND })}
          </span>
        ) : null}
        {card ? (
          <CardName
            card={card}
            leaving={leaving}
            older={older}
            {...(act && opens ? { opens } : {})}
          />
        ) : null}
        {onRevert && !act && !older && !leaving ? <RevertControl onRevert={onRevert} /> : null}
        {round.takenBack ? (
          <span className="reverted" data-last-turn-reverted="">
            {m.shellLastTurnReverted()}
          </span>
        ) : null}
        <span
          data-last-turn-bubble="you"
          data-choice={act === "choice" ? "" : undefined}
          title={youFit.title}
        >
          <span className="words" data-last-turn-words="" ref={youRef}>
            {you}
          </span>
        </span>
      </div>
      {act ? null : (
        <MateLine
          target={mateOf(busy && !older, round)}
          busy={busy && !older}
          announce={announce && !older}
          older={older}
          opens={opens}
        />
      )}
    </div>
  );
}

function windowAwake(): boolean {
  return document.visibilityState === "visible" && document.hasFocus();
}

function messageCovered(): boolean {
  return document.documentElement.hasAttribute("data-card-maximized");
}

/** Whether a card or another stack entry is up: then only the newest round shows. */
export function useCardUp(): boolean {
  return useShellStore((s) => stackOf(s).length > 0);
}

/** Whether the conversation is the shown entry: it holds the strip's rounds whole. */
function useConversationShown(): boolean {
  return useShellStore((s) => shownEntry(s)?.conversation !== undefined);
}

type Shown = { strip: StripRound; older: boolean };
/** A round leaving, drawn where it stood. */
type Outgoing = Shown & { top: number };

/** The rounds to draw, oldest first, the last of them the newest. */
function shownOf(strip: readonly StripRound[]): Shown[] {
  return strip.map((round, index) => ({ strip: round, older: index < strip.length - 1 }));
}

/** Where a press on a round opens the conversation: at its id, or the older message on a home that gives none. */
function opensAt(strip: StripRound, older: boolean): ConversationEntry {
  if (strip.id !== undefined) return { round: strip.id };
  return older ? { at: "older" } : {};
}

function StripRoundView({
  shown,
  busy,
  leaving = false,
  fading = false,
  announce = false,
  onRevert,
}: {
  shown: Shown;
  busy: boolean;
  leaving?: boolean;
  fading?: boolean;
  announce?: boolean;
  onRevert?: () => void;
}) {
  const { strip, older } = shown;
  const common = {
    older,
    leaving,
    fading,
    announce,
    opens: opensAt(strip, older),
    ...(strip.card ? { card: strip.card } : {}),
  };
  if (strip.kind === "message")
    return (
      <LastTurnRound
        round={strip.round}
        busy={busy}
        {...common}
        {...(onRevert ? { onRevert } : {})}
      />
    );
  return (
    <LastTurnRound
      round={
        strip.kind === "choice"
          ? { you: strip.label, reply: null }
          : { you: strip.you, reply: null, ...(strip.files ? { files: strip.files } : {}) }
      }
      busy={busy}
      act={strip.kind}
      {...common}
    />
  );
}

export function LastTurn() {
  const turn = useShellStore((s) => s.lastTurn);
  const seq = useShellStore((s) => s.lastTurnSeq);
  const replySeq = useShellStore((s) => s.lastTurnReplySeq);
  const page = useShellStore((s) => s.stripPage);
  const cards = useShellStore((s) => s.cards);
  const threads = useShellStore((s) => s.threads);
  const busy = useShellStore((s) => s.firstmateBusy);
  const view = useShellStore((s) => s.view);
  const takeBackLast = useShellStore((s) => s.takeBackLast);
  const thisMac = useShellStore((s) => s.thisMac);
  const cardUp = useCardUp();
  // The revert control stands until the minute ends, then a render takes it away.
  const [, setTick] = useState(0);
  useEffect(() => {
    const wait = revertibleFor(turn, Date.now());
    if (wait === null) return;
    const id = window.setTimeout(() => setTick((tick) => tick + 1), wait);
    return () => window.clearTimeout(id);
  }, [turn]);
  const revertAsk = revertControlFor(turn, Date.now(), thisMac);
  const conversationShown = useConversationShown();
  const fade = useSyncExternalStore(subscribeFade, getFade, getFade);
  const [outgoing, setOutgoing] = useState<Outgoing | null>(null);
  const [hovering, setHovering] = useState(false);
  const [selecting, setSelecting] = useState(false);
  const [focused, setFocused] = useState(false);
  const [awake, setAwake] = useState(windowAwake);
  const [covered, setCovered] = useState(messageCovered);
  const shownRef = useRef<{ rounds: Shown[]; newest: string | undefined } | null>(null);
  /** Where each round stood after the last render, and the render before it. */
  const tops = useRef(new Map<string, number>());
  const earlierTops = useRef(new Map<string, number>());
  const rootRef = useRef<HTMLDivElement>(null);
  /** The reply this mount read out, so a later render does not clear the live region. */
  const spoken = useRef<string | null>(null);
  // Behind a card the strip shows only the newest round, so the clock reads the whole strip.
  const fullStrip = useMemo(
    () => shownStrip({ lastTurn: turn, lastTurnSeq: seq, stripPage: page }, false),
    [turn, seq, page],
  );
  const strip = useMemo(() => (cardUp ? fullStrip.slice(-1) : fullStrip), [fullStrip, cardUp]);
  const key = fadeKey(fullStrip);
  const newestKey = fullStrip.at(-1)?.key;
  // Only a message's reply is read out, and only while that message is the newest round.
  const announcement =
    fullStrip.at(-1)?.kind === "message" ? replyAnnouncementKey(turn, replySeq) : null;
  const readable =
    view === "home" && !cardUp && !hovering && !selecting && !focused && awake && !covered;

  // The page of the conversation the strip draws its card rounds from, read
  // again whenever a message, a reply, a card or a card's thread may have
  // added a round (docs/composer.md "The last turn").
  // biome-ignore lint/correctness/useExhaustiveDependencies: each is a sign of a new round
  useEffect(() => {
    void useShellStore.getState().loadStripPage();
  }, [seq, replySeq, cards, threads]);

  // The clock lives outside this component, so Settings unmounting it only pauses.
  useEffect(() => {
    syncFade(key, readable);
    return () => syncFade(key, false);
  }, [key, readable]);

  if (announcement && spoken.current !== announcement && !replyAnnounced(announcement))
    spoken.current = announcement;

  useEffect(() => {
    if (fade.phase === "hidden") {
      setHovering(false);
      setSelecting(false);
    }
  }, [fade.phase]);

  useEffect(() => {
    if (!announcement) return;
    // After this mount sticks. A strict-mode remount cancels the mark, so the
    // reply is still read out; a later return from Settings is not.
    const id = window.setTimeout(() => markReplyAnnounced(announcement), 0);
    return () => window.clearTimeout(id);
  }, [announcement]);

  useEffect(() => {
    const refreshAwake = () => setAwake(windowAwake());
    const refreshCovered = () => setCovered(messageCovered());
    refreshAwake();
    refreshCovered();
    const onSelection = () => {
      const root = rootRef.current;
      const sel = document.getSelection();
      const node = sel?.anchorNode ?? null;
      setSelecting(Boolean(root && node && !sel?.isCollapsed && root.contains(node)));
    };
    document.addEventListener("visibilitychange", refreshAwake);
    window.addEventListener("focus", refreshAwake);
    window.addEventListener("blur", refreshAwake);
    document.addEventListener("selectionchange", onSelection);
    const observer = new MutationObserver(refreshCovered);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-card-maximized"],
    });
    return () => {
      document.removeEventListener("visibilitychange", refreshAwake);
      window.removeEventListener("focus", refreshAwake);
      window.removeEventListener("blur", refreshAwake);
      document.removeEventListener("selectionchange", onSelection);
      observer.disconnect();
    };
  }, []);

  const hidden = key !== null && fade.key === key && fade.phase === "hidden";
  const fading = key !== null && fade.key === key && fade.phase === "fading";
  const rounds = shownOf(strip);
  const lane = lastTurnLane(rounds.map((shown) => stripRoundHeight(shown.strip)));

  // A new round pushes the oldest out: it leaves over --dur-fast from where
  // it stood while the rest glide up. Only a new newest round pushes; a card
  // going up or down shows or hides the older round in place.
  useEffect(() => {
    const now = shownOf(strip);
    const before = shownRef.current;
    shownRef.current = { rounds: now, newest: newestKey };
    if (!before || before.newest === newestKey || prefersReducedMotion()) return;
    const gone = before.rounds.find(
      (round) => !now.some((kept) => kept.strip.key === round.strip.key),
    );
    if (!gone) return;
    setOutgoing({ ...gone, older: true, top: earlierTops.current.get(gone.strip.key) ?? 0 });
    const id = window.setTimeout(() => setOutgoing(null), LEAVE_MS + 60);
    return () => window.clearTimeout(id);
  }, [strip, newestKey]);

  // The glide: a round that stays starts from where it stood and eases to
  // its new place over --dur-med. Reduced motion lands it at once.
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const nodes = root.querySelectorAll<HTMLElement>(":scope > [data-round]:not([data-outgoing])");
    const next = new Map<string, number>();
    for (const node of nodes) {
      const at = node.dataset.round ?? "";
      const top = node.offsetTop;
      next.set(at, top);
      const was = tops.current.get(at);
      if (was === undefined || was === top || prefersReducedMotion()) continue;
      const style = getComputedStyle(node);
      node.animate([{ translate: `0 ${was - top}px` }, { translate: "0 0" }], {
        duration: Number.parseFloat(style.getPropertyValue("--dur-med")) || 0,
        easing: style.getPropertyValue("--ease-out").trim() || "ease-out",
      });
    }
    earlierTops.current = tops.current;
    tops.current = next;
  });

  if (rounds.length === 0 || conversationShown) return null;
  return (
    <div
      data-last-turn=""
      data-last-turn-rounds={rounds.length}
      data-last-turn-fade={hidden ? "hidden" : fading ? "fading" : "shown"}
      // The rounds' own heights and the gaps between them; the slot hangs from the input's top edge.
      style={{ height: lane - LAST_TURN_GAP }}
      ref={rootRef}
      onPointerEnter={() => setHovering(true)}
      onPointerLeave={() => setHovering(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(event) => setFocused(event.currentTarget.contains(event.relatedTarget))}
    >
      {outgoing && !rounds.some((round) => round.strip.key === outgoing.strip.key) && (
        <div data-round={outgoing.strip.key} data-outgoing="" style={{ top: outgoing.top }}>
          <StripRoundView shown={outgoing} busy={false} leaving />
        </div>
      )}
      {rounds.map((shown) =>
        shown.older && hidden ? null : (
          <div key={shown.strip.key} data-round={shown.strip.key} className="slot">
            <StripRoundView
              shown={shown}
              busy={busy && shown.strip.key === newestKey}
              fading={shown.older && fading}
              announce={!shown.older && spoken.current === announcement}
              {...(revertAsk &&
              shown.strip.kind === "message" &&
              shown.strip.round.askId === revertAsk
                ? { onRevert: () => void takeBackLast() }
                : {})}
            />
          </div>
        ),
      )}
    </div>
  );
}
