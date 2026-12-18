// Stage only the four standalone pages for Firebase Hosting.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const dist = path.join(root, 'dist');
const pages = ['index.html', 'profiles.html', 'gacha-preview.html', 'couple-gallery.html'];
fs.mkdirSync(dist, {recursive: true});
const unexpected = fs.readdirSync(dist).filter(name => !pages.includes(name) && name !== '.DS_Store');
if (unexpected.length) throw new Error('Unexpected files in dist: ' + unexpected.join(', '));
for (const name of pages) fs.copyFileSync(path.join(root, name), path.join(dist, name));
console.log('Firebase Hosting — ' + pages.length + ' pages ready');
