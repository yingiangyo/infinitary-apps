The first mate character, the captain's tiger: one flat face filled in the accent, its two eyes cut out in the page color, and nothing behind it but the listening frame.
```jsx
<Firstmate state="idle" size={300}/>       // null state, center stage
<Firstmate state="working" size={64}/>     // docked when a card has focus
```
States: idle (the tiger breathes on a 4.2 s cosine), listening (it stands 4% larger with its eyes wide and looking down, and an open hexagon frame holds still behind it while its light breathes slowly, once every six seconds), working (it scans side to side on a 2.4 s cosine with its eyes half closed; "thinking" is a legacy alias).
The frame stands a flat side up about the middle of the face's filled area in the listening pose, not its box, so it clears the ears and the chin, and it is never drawn over the face.
It is six corner brackets 0.405 of the canvas out, each with two arms 0.18 of a side long, and the middle 0.6 of each of the six sides 0.455 out: one hairline, snapped to whole device pixels, with square corners and ends.
Only its light moves: the corners breathe up to 0.35 and back every six seconds, never rising faster than 1.2 s from off to full or falling faster than 2.4 s, and the sides carry 0.55 of that light 0.9 s later, so the light moves outward from the corners; the line is drawn 2.4 times as strong as its light.
The frame never moves, turns or resizes for a keystroke or the voice.
This mock lets `level` (0–1) lift how bright its light breathes; the app's frame ignores it, and `kick` does nothing.
The tiger keeps its one color in every state: the busy ember belongs to the crew, never to its face.
Every effect is a hairline (1.3 px at 280 px) or a flat fill in the page color or the accent, with no gradient, blur, shadow or glow, so it reads the same on a light page and a dark one.
Canvas-based, drawn from tiger.svg's path data with Path2D; the colors (`--wire-accent`, `--bg-0`) are read live, so theme switches re-paint.
Under prefers-reduced-motion it draws one still frame, and the eyes still show the state; listening shows the hexagon frame still about the rest pose's middle, corners and sides lit together at 0.2.
It blinks and eases between states; the app also follows the pointer with its eyes and plays emotes and fidgets, and `src/renderer/src/character/` is the reference.
