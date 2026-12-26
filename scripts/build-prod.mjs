import esbuild from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { compile } from '@tailwindcss/node';
import { Scanner } from '@tailwindcss/oxide';
import { transform as lightningTransform } from 'lightningcss';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');
const PUBLIC_DIR = path.join(ROOT, 'public');
const SRC_DIR = path.join(ROOT, 'src');
const require = createRequire(import.meta.url);

const tStart = Date.now();

function collectCssCandidates() {
  const scanner = new Scanner({
    sources: [
      { base: SRC_DIR, pattern: '**/*', negated: false },
      { base: ROOT, pattern: 'index.html', negated: false },
    ],
  });
  return scanner.scan();
}

async function compileTailwindCss(entryCssPath) {
  const rawCss = fs.readFileSync(entryCssPath, 'utf8');
  const compiler = await compile(rawCss, {
    base: path.dirname(entryCssPath),
    onDependency() {},
  });
  const candidates = collectCssCandidates();
  const builtCss = compiler.build(candidates);
  const { code } = lightningTransform({
    filename: entryCssPath,
    code: Buffer.from(builtCss),
    minify: true,
    drafts: {
      customMedia: true,
    },
  });
  return code.toString('utf8');
}

function buildImportMetaDefines() {
  const defines = {
    'process.env.NODE_ENV': JSON.stringify('production'),
    'import.meta.env.PROD': 'true',
    'import.meta.env.DEV': 'false',
    'import.meta.env.MODE': JSON.stringify('production'),
    'import.meta.env.BASE_URL': JSON.stringify('/'),
    'import.meta.env.SSR': 'false',
  };
  for (const [k, v] of Object.entries(process.env)) {
    if (k.startsWith('VITE_') && typeof v === 'string') {
      defines[`import.meta.env.${k}`] = JSON.stringify(v);
    }
  }
  return defines;
}

async function main() {
  // 1. Reset dist/
  fs.rmSync(DIST, { recursive: true, force: true });
  fs.mkdirSync(path.join(DIST, 'assets'), { recursive: true });

  // 2. Copy public/ assets (manifest.json, sw.js, icons, vendor, etc.)
  if (fs.existsSync(PUBLIC_DIR)) {
    fs.cpSync(PUBLIC_DIR, DIST, { recursive: true });
  }

  // 3. Pre-compile Tailwind v4 CSS once (src/index.css)
  const tCss = Date.now();
  const tailwindCssPath = path.join(SRC_DIR, 'index.css');
  const compiledTailwindCss = await compileTailwindCss(tailwindCssPath);
  const cssMs = Date.now() - tCss;

  const tailwindPlugin = {
    name: 'max10-tailwind-v4',
    setup(build) {
      build.onLoad({ filter: /[/\\]src[/\\]index\.css$/ }, () => ({
        contents: compiledTailwindCss,
        loader: 'css',
        resolveDir: SRC_DIR,
      }));
      // Dedupe katex so rehype-katex shares root node_modules/katex
      build.onResolve({ filter: /^katex(\/.*)?$/ }, (args) => {
        try {
          const resolved = require.resolve(args.path, { paths: [ROOT] });
          return { path: resolved };
        } catch {
          return null;
        }
      });
    },
  };

  // 4. Bundle frontend with esbuild (code splitting + hashing + minification)
  const tClient = Date.now();
  const clientResult = await esbuild.build({
    entryPoints: { main: path.join(SRC_DIR, 'main.tsx') },
    outdir: DIST,
    publicPath: '/',
    entryNames: 'assets/[name]-[hash]',
    chunkNames: 'assets/chunk-[name]-[hash]',
    assetNames: 'assets/[name]-[hash]',
    bundle: true,
    splitting: true,
    format: 'esm',
    platform: 'browser',
    target: 'es2020',
    jsx: 'automatic',
    minify: true,
    treeShaking: true,
    metafile: true,
    sourcemap: false,
    logLevel: 'warning',
    alias: {
      '@': ROOT,
      react: path.join(ROOT, 'node_modules/react'),
      'react-dom': path.join(ROOT, 'node_modules/react-dom'),
    },
    define: buildImportMetaDefines(),
    loader: {
      '.jpg': 'file',
      '.jpeg': 'file',
      '.png': 'file',
      '.webp': 'file',
      '.gif': 'file',
      '.svg': 'file',
      '.ico': 'file',
      '.woff': 'file',
      '.woff2': 'file',
      '.ttf': 'file',
      '.eot': 'file',
      '.mp3': 'file',
      '.wav': 'file',
      '.mp4': 'file',
      '.webm': 'file',
    },
    plugins: [tailwindPlugin],
  });
  const clientMs = Date.now() - tClient;

  // Locate emitted entry JS and CSS files from metafile
  const outputs = clientResult.metafile.outputs;
  let entryJs = '';
  const cssFiles = [];
  for (const [outPath, meta] of Object.entries(outputs)) {
    const rel = '/' + path.relative(DIST, path.resolve(ROOT, outPath)).replace(/\\/g, '/');
    if (meta.entryPoint && meta.entryPoint.endsWith('src/main.tsx')) {
      if (rel.endsWith('.js')) entryJs = rel;
    }
    if (rel.endsWith('.css') && meta.entryPoint) {
      cssFiles.push(rel);
    }
  }
  if (!entryJs) {
    throw new Error('Could not locate compiled entry JS in esbuild metafile.');
  }

  // Fallback: collect all emitted CSS files if cssBundle wasn't tagged with entryPoint
  if (cssFiles.length === 0) {
    for (const outPath of Object.keys(outputs)) {
      if (outPath.endsWith('.css')) {
        const rel = '/' + path.relative(DIST, path.resolve(ROOT, outPath)).replace(/\\/g, '/');
        cssFiles.push(rel);
      }
    }
  }

  // 5. Rewrite index.html with hashed CSS + entry JS tags
  const rawHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const cssLinks = cssFiles
    .map((href) => `    <link rel="stylesheet" crossorigin href="${href}" />`)
    .join('\n');
  const builtHtml = rawHtml
    .replace('</head>', `${cssLinks ? cssLinks + '\n' : ''}  </head>`)
    .replace(
      /<script\s+type="module"\s+src="\/src\/main\.tsx"><\/script>/,
      `<script type="module" crossorigin src="${entryJs}"></script>`
    );
  fs.writeFileSync(path.join(DIST, 'index.html'), builtHtml, 'utf8');

  // 6. Bundle Express backend (server.ts -> dist/server.cjs)
  const tServer = Date.now();
  await esbuild.build({
    entryPoints: [path.join(ROOT, 'server.ts')],
    bundle: true,
    platform: 'node',
    format: 'cjs',
    packages: 'external',
    sourcemap: true,
    outfile: path.join(DIST, 'server.cjs'),
    logLevel: 'warning',
  });
  const serverMs = Date.now() - tServer;

  console.log(
    `Build succeeded in ${Date.now() - tStart}ms (css: ${cssMs}ms, client: ${clientMs}ms, server: ${serverMs}ms) -> ${entryJs} (${cssFiles.length} css)`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
