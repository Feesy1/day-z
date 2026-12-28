/* Build the optional standalone download list from the actual shipping files.
   Run after changing assets, code or styles. Pass --check in a release test. */
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const root = path.resolve(__dirname, '..');

function filesAt(directory) {
  return fs.readdirSync(path.join(root, directory), { withFileTypes: true }).flatMap(item => {
    const name = directory + '/' + item.name;
    return item.isDirectory() ? filesAt(name) : item.isFile() ? [name] : [];
  });
}
const files = [
  'index.html', 'manifest.webmanifest', 'store/yandex_icon_512x512.png',
  ...filesAt('js').sort(), ...filesAt('css').sort(), ...filesAt('assets').sort()
];
const hash = crypto.createHash('sha256');
let bytes = 0;
for (const name of files) {
  let data = fs.readFileSync(path.join(root, name));
  if (/\.(js|css|html|json|svg|txt|webmanifest)$/.test(name)) {
    data = Buffer.from(data.toString('utf8').replace(/\r\n/g, '\n'));
  }
  bytes += data.length;
  hash.update(name).update(data);
}
const revision = hash.digest('hex').slice(0, 16);
const file = path.join(root, 'offline-pack.json');
const json = JSON.stringify({ revision, bytes, files }, null, 2) + '\n';
if (process.argv.includes('--check')) {
  if (fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n') !== json) {
    throw Error('Run node tools/prepare_web.cjs to refresh the offline download list.');
  }
} else {
  fs.writeFileSync(file, json);
}
console.log('Standalone', revision, files.length, 'files,', (bytes / 1048576).toFixed(1), 'MiB');
