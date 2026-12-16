# My Learning Portfolio

Grade 8 ICT portfolio website: https://vihaan894.github.io/school-portfolio

Pages: Home, About Me, My Interests, My AI Learning, My Reflection.

## 3D models

The 3D models are written in `js/src/scenes.js` using [three.js](https://threejs.org) (MIT licence).
That file is bundled into `js/scenes.js`, which the pages load. After editing the source, rebuild with:

```
npm install esbuild three
npx esbuild js/src/scenes.js --bundle --minify --format=iife --target=es2019 --legal-comments=eof --outfile=js/scenes.js
```
