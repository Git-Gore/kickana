import fs from 'node:fs';
import path from 'node:path';

// Bundle all pure vanilla JS modules into ONE browser-safe IIFE script (zero external imports!)
// and inline css/retro.css so kickana-standalone.html works 100% offline anywhere by double-clicking!
const buildResult = await Bun.build({
  entrypoints: ['js/app.js'],
  target: 'browser',
  format: 'iife',
  minify: true,
});

if (!buildResult.success) {
  for (const log of buildResult.logs) {
    console.error(log);
  }
  process.exit(1);
}

const jsBundle = await buildResult.outputs[0].text();
const cssBundle = fs.readFileSync(path.resolve('css/retro.css'), 'utf-8');

const safeJs = jsBundle.replace(/<\/script>/gi, '<\\/script>');
const safeCss = cssBundle.replace(/<\/style>/gi, '<\\/style>');

const html = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta
      name="viewport"
      content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover"
    />
    <meta name="theme-color" content="#140d1c" />
    <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'><rect width='16' height='16' fill='%23140d1c'/><rect x='2' y='2' width='12' height='12' fill='%23e63946'/><text x='8' y='12' font-size='9' text-anchor='middle' fill='%23ffe680'>刀</text></svg>" />
    <title>Kickana — 16-Bit Japanese Learning RPG</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=DotGothic16&family=Noto+Sans+JP:wght@500;700;900&family=Press+Start+2P&display=swap"
      rel="stylesheet"
    />
    <style>
${safeCss}
    </style>
  </head>
  <body>
    <div id="root"></div>
    <script>
${safeJs}
    </script>
  </body>
</html>
`;

fs.writeFileSync(path.resolve('kickana-standalone.html'), html, 'utf-8');
console.log(`Packed kickana-standalone.html (${Math.round(html.length / 1024)} KB, 100% offline pure JS)`);
