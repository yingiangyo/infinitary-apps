// Renders the top-bar icon a desktop without a Dock shows while Firstmate
// runs with its window closed (design skill readme, "Linux desktop
// conventions"): the app icon's mark from the skill's app-icon.svg - the
// tiger with its eyes cut out, the `mark` group and the mask it uses -
// without the icon's background or rounded body, in the accent, which reads
// on a light or a dark top bar. Writes src/main/assets/trayIcon.png
// (64x64), which the main bundle carries (src/main/trayIcon.ts). Regenerate
// after any change to the skill's icon:
//   pnpm exec electron scripts/render-tray-icon.mjs
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { app, BrowserWindow } from "electron";

const SIZE = 64;
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const svgPath = join(root, ".claude", "skills", "infinitary-design", "assets", "app-icon.svg");
const outPath = join(root, "src", "main", "assets", "trayIcon.png");

app.whenReady().then(async () => {
  const source = readFileSync(svgPath, "utf8");
  // The mark alone: the icon's defs (the eyes' mask) and its mark group,
  // with the paper fill turned to the accent.
  const defs = source.match(/<defs>[\s\S]*?<\/defs>/)?.[0] ?? "";
  const mark = (source.match(/<g id="mark"[\s\S]*?<\/g>/)?.[0] ?? "").replace(
    /fill="#fafafa"/g,
    'fill="#8798ec"',
  );
  // Cropped to the tiger, which spans about 200 to 830 of the icon's 1024
  // across, so the mark fills the top bar's square.
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE}" height="${SIZE}" style="display:block" viewBox="190 200 640 640">${defs}${mark}</svg>`;
  const win = new BrowserWindow({
    show: false,
    width: SIZE,
    height: SIZE,
    transparent: true,
    backgroundColor: "#00000000",
    webPreferences: { offscreen: true },
  });
  const html = `<!doctype html><html style="overflow:hidden;background:transparent"><body style="margin:0;overflow:hidden;background:transparent">${svg}</body></html>`;
  await win.loadURL(`data:text/html;base64,${Buffer.from(html).toString("base64")}`);
  await new Promise((resolve) => setTimeout(resolve, 500));
  const image = await win.webContents.capturePage({ x: 0, y: 0, width: SIZE, height: SIZE });
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, image.resize({ width: SIZE, height: SIZE }).toPNG());
  console.log(`wrote ${outPath} (${SIZE}x${SIZE})`);
  app.exit(0);
});
