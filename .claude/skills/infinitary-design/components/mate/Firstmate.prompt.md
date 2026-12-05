The first mate character, the captain's tiger: one flat face filled in the accent, its two eyes cut out in the page color, nothing behind it.
```jsx
<Firstmate state="idle" size={300}/>       // null state, center stage
<Firstmate state="working" size={64}/>     // docked when a card has focus
```
States: idle (the tiger breathes on a 4.2 s cosine), listening (it stands 4% larger with its eyes wide and looking down, and two thin hexagon rings hold still round it in the app icon's pose while their light breathes slowly, once every six seconds), working (it scans side to side on a 2.4 s cosine with its eyes half closed; "thinking" is a legacy alias).
The rings never move for a keystroke or the voice.
This mock lets `level` (0–1) lift how bright their light breathes; the app's rings ignore it, and `kick` does nothing.
The tiger keeps its one color in every state: the busy ember belongs to the crew, never to its face.
Every effect is a hairline (1.3 px at 280 px) or a flat fill in the page color or the accent, with no gradient, blur, shadow or glow, so it reads the same on a light page and a dark one.
Canvas-based, drawn from tiger.svg's path data with Path2D; the colors (`--wire-accent`, `--bg-0`) are read live, so theme switches re-paint.
Under prefers-reduced-motion it draws one still frame, and the eyes still show the state.
It blinks and eases between states; the app also follows the pointer with its eyes and plays emotes and fidgets, and `src/renderer/src/character/` is the reference.
