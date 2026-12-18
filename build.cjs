// Bundles src/ into one self-contained index.html and locks it down with a
// Content-Security-Policy that only allows this exact script and stylesheet.
const fs = require('fs'), path = require('path'), crypto = require('crypto')
const here = f => path.join(__dirname, f)
const sha = s => `'sha256-${crypto.createHash('sha256').update(s, 'utf8').digest('base64')}'`

const code = require('esbuild').buildSync({
  entryPoints: [here('src/main.js')], bundle: true, write: false, minify: true,
  target: 'es2020', legalComments: 'none', loader: {'.jpg': 'dataurl'}
}).outputFiles[0].text.replaceAll('\r\n', '\n').replaceAll('</script', '<\\/script')

// Normalise line endings: browsers hash inline blocks with LF.
const template = fs.readFileSync(here('src/template.html'), 'utf8').replaceAll('\r\n', '\n')
const style = template.match(/<style>([\s\S]*?)<\/style>/)[1]
const csp = [
  "default-src 'none'", `script-src ${sha(code)}`, `style-src ${sha(style)}`,
  'img-src data: blob:', "connect-src 'none'", "base-uri 'none'", "form-action 'none'"
].join('; ')

const html = template.replace('%CSP%', () => csp).replace('/*CODE*/', () => code)
  + '\n<!--\n' + fs.readFileSync(here('node_modules/three/LICENSE'), 'utf8').replaceAll('\r\n', '\n')
  + '\nSurface-stable fractal dithering concept by Rune Skovbo Johansen. https://runevision.com/tech/dither3d/\n-->\n'
fs.writeFileSync(here('index.html'), html)
console.log('index.html', (html.length / 1e6).toFixed(2), 'MB')
