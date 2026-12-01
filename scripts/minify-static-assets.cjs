// CRA minifies its own hashed bundles, but files copied from public/ and
// standalone page directories are published verbatim. Minify those files only
// after the complete GitHub Pages output has been assembled.
const fs = require('node:fs/promises');
const path = require('node:path');
const { minify } = require('terser');
const postcss = require('postcss');
const cssnano = require('cssnano');

async function minifyStaticAssets(root) {
  let count = 0;
  let saved = 0;

  async function walk(dir) {
    for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
      const file = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        // Webpack already minifies these fingerprinted files and creates
        // matching source maps and license notices.
        if (dir === root && entry.name === 'static') continue;
        await walk(file);
        continue;
      }
      if (!entry.isFile() || !/\.(?:css|js)$/i.test(entry.name)) continue;
      const original = await fs.readFile(file, 'utf8');
      let compact;
      if (/\.js$/i.test(entry.name)) {
        // Whitespace/comment minification without changing public globals,
        // lexical scope, function names or execution order.
        const result = await minify(original, {
          compress: false,
          mangle: false,
          format: { comments: 'some' },
        });
        compact = result.code;
      } else {
        const result = await postcss([
          cssnano({ preset: ['default', { normalizeUrl: false }] }),
        ]).process(original, { from: file, to: file, map: false });
        compact = result.css;
      }
      if (typeof compact !== 'string' || (!compact && original.trim())) {
        throw new Error('Minification produced no content: ' + file);
      }
      const difference = Buffer.byteLength(original) - Buffer.byteLength(compact);
      // Retain already-minified files if processing would make them larger.
      if (difference <= 0) continue;
      await fs.writeFile(file, compact);
      count++;
      saved += difference;
      console.log('Minified ' + path.relative(root, file) + ': ' +
        Buffer.byteLength(original) + ' -> ' + Buffer.byteLength(compact) + ' bytes');
    }
  }
  await walk(root);
  console.log('Minified ' + count + ' standalone assets, saving ' + saved + ' bytes.');
}

module.exports = { minifyStaticAssets };
