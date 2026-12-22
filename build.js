// Optional rebuild with Node.js 18 or newer. The site also runs directly from site/index.html.
const fs = require('node:fs');
process.chdir(__dirname);
const read = file => fs.readFileSync(file, 'utf8');
const asset = (file, mime) => 'data:' + mime + ';base64,' + fs.readFileSync('site/assets/' + file).toString('base64');
const encode = data => JSON.stringify(data).replaceAll('<', '\\u003c');
const lab = JSON.parse(read('site/content.js').replace(/^[^]*?window\.LAB\s*=\s*/, '').trim().replace(/;$/, ''));
const css = read('site/styles.css').replace('assets/dm-sans.woff2', asset('dm-sans.woff2','font/woff2'));
let website = read('site/index.html')
  .replace('<link rel="stylesheet" href="styles.css">', () => '<style>' + css + '</style>')
  .replace('<script src="content.js"></script>', '<script id="lab-settings" type="application/json">__CONFIG__</script>')
  .replace('<script src="app.js"></script>', () => '<script>window.LAB=JSON.parse(document.getElementById("lab-settings").textContent);\n' + read('site/app.js') + '</script>')
  .replace('assets/keycaps.webp', asset('keycaps.webp','image/webp'))
  .replace('</head>', () => '<!-- DM Sans\n' + read('site/assets/OFL.txt') + '\nSelected tool marks from Simple Icons v11. -->\n</head>');
for (const file of ['mark.svg']) {
  website = website.replace('assets/' + file, asset(file,'image/svg+xml'));
}
const editor = read('source/editor.html')
  .replace('__FONT__',asset('dm-sans.woff2','font/woff2'))
  .replace('__LICENSE__', () => read('site/assets/OFL.txt'))
  .replace('__SITE__', () => encode(website))
  .replace('__LAB__', () => encode(lab))
  .replace('__SCRIPT__', () => read('source/editor.js'));
fs.writeFileSync('Editor.html',editor);
const standalone=website.replace('__CONFIG__', () => encode(lab));
fs.writeFileSync('Homepage.html',standalone);
fs.writeFileSync('index.html',standalone);
