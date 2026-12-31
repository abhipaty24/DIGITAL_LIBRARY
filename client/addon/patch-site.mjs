// Adds the Cloud Computing labs to an already-built copy of the site (the gh-pages files),
// without rebuilding it. Usage: node addon/patch-site.mjs <path-to-gh-pages-checkout>
import { build } from 'esbuild'
import { readFileSync, writeFileSync, cpSync, appendFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const here = (p) => fileURLToPath(new URL(p, import.meta.url))
const site = process.argv[2]
const shim = { react: 'react.js', 'react/jsx-runtime': 'jsx.js', 'react-router-dom': 'router.js', './NotFound.jsx': 'NotFound.js' }

await build({
  entryPoints: [here('entry.jsx')], bundle: true, format: 'esm', minify: true, jsx: 'automatic',
  outfile: `${site}/assets/cloud-lab.js`, loader: { '.css': 'empty' },
  define: { 'import.meta.env.BASE_URL': '"/DIGITAL_LIBRARY/"' },
  plugins: [{ name: 'host', setup(b) {
    b.onResolve({ filter: /^(react|react\/jsx-runtime|react-router-dom|\.\/NotFound\.jsx)$/ }, (a) => ({ path: here(`shims/${shim[a.path]}`) }))
  } }],
})
// The page stylesheet is linked when the add-on first loads.
cpSync(here('../src/styles/cloudLab.css'), `${site}/assets/cloud-lab.css`)
appendFileSync(`${site}/assets/cloud-lab.js`, 'document.head.append(Object.assign(document.createElement("link"),{rel:"stylesheet",href:"/DIGITAL_LIBRARY/assets/cloud-lab.css"}));\n')
cpSync(here('../public/assets/cloud-labs'), `${site}/assets/cloud-labs`, { recursive: true })

const main = `${site}/${readFileSync(`${site}/index.html`, 'utf8').match(/assets\/index-[\w-]+\.js/)[0]}`
let code = readFileSync(main, 'utf8')
if (code.includes('__clGate')) { console.log('Main bundle already patched.'); process.exit(0) }
const swap = (find, make) => {
  if (code.split(find).length !== 2) throw new Error(`Expected exactly one match for: ${find}`)
  code = code.replace(find, () => make(find))
}
// The names E, c, ge, ma, u1 are React, the JSX runtime, Link, useParams and useSearchParams in this build.
swap('const kj=new URLSearchParams', (f) =>
  'const __clLazy=n=>E.lazy(()=>(globalThis.__CL={React:E,jsx:c,router:{Link:ge,useParams:ma}},import("./cloud-lab.js").then(m=>({default:m[n]}))));' +
  'const __clList=__clLazy("List"),__clPage=__clLazy("Page"),__clWait=C=>c.jsx(E.Suspense,{fallback:null,children:c.jsx(C,{})});' +
  'function __clGate({children:e}){const[t]=u1();return t.get("subject")==="cloud-computing"?__clWait(__clList):e}' + f)
swap('c.jsx($e,{path:"projects"', (f) => 'c.jsx($e,{path:"cloud-lab/:id",element:__clWait(__clPage)}),' + f)
swap('c.jsxs("section",{className:"section-block",children:[c.jsx("div",{className:"section-head",children:c.jsxs("div",{children:[c.jsx("span",{className:"eyebrow",children:"DATA SCIENCE / COURSE CONTENT"', (f) => 'c.jsx(__clGate,{children:' + f)
swap(',i&&c.jsx("div",{className:"modal open"', (f) => '})' + f)
writeFileSync(main, code)
console.log('Patched', main)
