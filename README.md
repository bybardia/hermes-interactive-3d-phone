# It fits in your pocket

An interactive WebGL piece: scroll or drag from a sunny street, into a handheld phone, through its pixels, and out into an ASCII world.

**Live:** https://bybardia.github.io/hermes-interactive-3d-phone/

![Preview](preview.jpg)

## Controls

- Scroll, drag the slider, or use the arrow keys to move through the scene
- Tap the Hermes icon to open it
- Type a message at the end and press Enter
- Press **Play** for the 14-second take

## Privacy

Everything runs in your browser. There is no server, tracking, cookies or network call, and nothing you type is sent or stored. A strict Content-Security-Policy enforces this.

## Build

`index.html` is already built and self-contained. To rebuild it after editing `src/`:

```sh
npm ci
npm run build
```

## Credits

- Built with [three.js](https://threejs.org) (MIT)
- Surface-stable fractal dithering concept by [Rune Skovbo Johansen](https://runevision.com/tech/dither3d/)

Unofficial fan piece by kiki. Not affiliated with or endorsed by Nous Research or Apple. The Hermes portrait, names and app icon likenesses belong to their respective owners.
