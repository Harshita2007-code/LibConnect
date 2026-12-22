// Dependency-light lint: syntax, unresolved relative imports, undefined names,
// and names pulled from useLibrary() that the context does not provide.
// Run with: npm run lint
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { parse } = require('@babel/parser');
const traverse = require('@babel/traverse').default;

const SRC = path.resolve('src');
const GLOBALS = new Set([
  'window', 'document', 'console', 'localStorage', 'sessionStorage', 'Date', 'Math', 'Number',
  'String', 'Boolean', 'Array', 'Object', 'JSON', 'Promise', 'Set', 'Map', 'URL', 'URLSearchParams',
  'setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'fetch', 'FormData', 'Intl', 'Error',
  'parseInt', 'parseFloat', 'isNaN', 'navigator', 'undefined', 'NaN', 'Infinity',
  'requestAnimationFrame', 'cancelAnimationFrame', 'encodeURIComponent', 'decodeURIComponent',
  'Blob', 'alert', 'confirm', 'prompt', 'Event', 'Symbol', 'RegExp', 'history', 'location',
  'HTMLElement', 'Node', 'AbortController', 'structuredClone', 'crypto', 'Audio', 'Image',
  'getComputedStyle', 'matchMedia', 'globalThis', 'process', 'Response', 'Request', 'Headers',
  'FileReader', 'File', 'TextEncoder', 'TextDecoder', 'queueMicrotask', 'IntersectionObserver',
  'ResizeObserver', 'MutationObserver', 'CustomEvent', 'KeyboardEvent', 'MouseEvent',
]);

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]
  );
}

const files = walk(SRC).filter((f) => /\.jsx?$/.test(f));
const problems = [];
const report = (file, line, msg) => problems.push(`${path.relative(process.cwd(), file)}:${line} ${msg}`);

// Names the context provides (keys of the `value` object).
const ctxFile = path.join(SRC, 'context', 'LibraryContext.jsx');
let provided = new Set();
if (fs.existsSync(ctxFile)) {
  const ast = parse(fs.readFileSync(ctxFile, 'utf8'), { sourceType: 'module', plugins: ['jsx'] });
  traverse(ast, {
    VariableDeclarator(p) {
      if (p.node.id.name === 'value' && p.node.init?.type === 'ObjectExpression') {
        p.node.init.properties.forEach((prop) => {
          if (prop.key?.name) provided.add(prop.key.name);
        });
      }
    },
  });
}

for (const file of files) {
  let ast;
  try {
    ast = parse(fs.readFileSync(file, 'utf8'), { sourceType: 'module', plugins: ['jsx'] });
  } catch (err) {
    report(file, err.loc?.line ?? 0, `syntax error: ${err.message}`);
    continue;
  }

  traverse(ast, {
    ImportDeclaration(p) {
      const spec = p.node.source.value;
      if (!spec.startsWith('.')) return;
      const base = path.resolve(path.dirname(file), spec);
      const found =
        ['', '.js', '.jsx', '.mjs'].some((x) => fs.existsSync(base + x) && fs.statSync(base + x).isFile()) ||
        fs.existsSync(path.join(base, 'index.js')) ||
        fs.existsSync(path.join(base, 'index.jsx'));
      if (!found) report(file, p.node.loc.start.line, `import not found: ${spec}`);
    },
    ReferencedIdentifier(p) {
      const name = p.node.name;
      if (p.isJSXIdentifier() && /^[a-z]/.test(name)) return; // html tags
      if (!p.scope.hasBinding(name) && !GLOBALS.has(name)) {
        report(file, p.node.loc.start.line, `undefined name: ${name}`);
      }
    },
    VariableDeclarator(p) {
      if (
        provided.size &&
        p.node.init?.type === 'CallExpression' &&
        p.node.init.callee.name === 'useLibrary' &&
        p.node.id.type === 'ObjectPattern'
      ) {
        p.node.id.properties.forEach((prop) => {
          const key = prop.key?.name;
          if (key && !provided.has(key)) {
            report(file, prop.loc.start.line, `useLibrary() does not provide "${key}"`);
          }
        });
      }
    },
  });
}

if (problems.length) {
  console.error(problems.join('\n'));
  console.error(`\n${problems.length} problem(s) in ${files.length} files.`);
  process.exit(1);
}
console.log(`Lint OK: ${files.length} frontend files checked.`);
