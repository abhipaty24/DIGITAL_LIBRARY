// Adds the Cloud Computing labs to an already-built copy of the site (the gh-pages files),
// without rebuilding it. Usage: node addon/patch-site.mjs <path-to-gh-pages-checkout>
import { build } from 'esbuild'
import { readFileSync, writeFileSync, cpSync, appendFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const here = (p) => fileURLToPath(new URL(p, import.meta.url))
const site = process.argv[2]
const shim = { react: 'react.js', 'react/jsx-runtime': 'jsx.js', 'react-router-dom': 'router.js', './NotFound.jsx': 'NotFound.js' }

const chunk = `cloud-lab-${Date.now().toString(36)}.js`

await build({
  entryPoints: [here('entry.jsx')], bundle: true, format: 'esm', minify: true, jsx: 'automatic',
  outfile: `${site}/assets/${chunk}`, loader: { '.css': 'empty' },
  define: { 'import.meta.env.BASE_URL': '"/DIGITAL_LIBRARY/"' },
  plugins: [{ name: 'host', setup(b) {
    b.onResolve({ filter: /^(react|react\/jsx-runtime|react-router-dom|\.\/NotFound\.jsx)$/ }, (a) => ({ path: here(`shims/${shim[a.path]}`) }))
  } }],
})
// The page stylesheet is linked when the add-on first loads.
cpSync(here('../src/styles/cloudLab.css'), `${site}/assets/cloud-lab.css`)
appendFileSync(`${site}/assets/${chunk}`, 'document.head.append(Object.assign(document.createElement("link"),{rel:"stylesheet",href:"/DIGITAL_LIBRARY/assets/cloud-lab.css"}));\n')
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
  `const __clLazy=n=>E.lazy(()=>(globalThis.__CL={React:E,jsx:c,router:{Link:ge,useParams:ma}},import("./${chunk}").then(m=>({default:m[n]}))));` +
  'const __clLabs=__clLazy("Labs"),__clSection=__clLazy("Section"),__clPage=__clLazy("Page"),__clWait=C=>c.jsx(E.Suspense,{fallback:null,children:c.jsx(C,{})});' +
  // Subjects > Cloud Computing > Lab Experiments replaces the Data Science lab page for this subject only.
  'function __clGate({children:e}){const[t]=u1();return t.get("subject")==="cloud-computing"?__clWait(__clLabs):e}' +
  // The labs also get their own section under the Cloud Computing modules.
  'function __clUnder(){const{subjectId:e}=ma(),[t]=u1();return e==="cloud-computing"&&t.get("view")!=="assignments"?__clWait(__clSection):null}' + f)
swap('c.jsx($e,{path:"projects"', (f) => 'c.jsx($e,{path:"cloud-lab/:id",element:__clWait(__clPage)}),' + f)
swap('path:"experiments",element:c.jsx(aj,{})', () => 'path:"experiments",element:c.jsx(__clGate,{children:c.jsx(aj,{})})')
swap('path:"modules/:subjectId",element:c.jsx(yj,{})', () => 'path:"modules/:subjectId",element:c.jsxs(c.Fragment,{children:[c.jsx(yj,{}),c.jsx(__clUnder,{})]})')
writeFileSync(main, code)
console.log('Patched', main)
