// Add-on chunk for the live site: React and the router come from the site's own bundle.
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Search } from 'lucide-react'
import { cloudLabs, readProgress } from '../src/data/cloudLabs/index.js'
export { default as Page } from '../src/pages/CloudLabPage.jsx'

export function List() {
  const [q, setQ] = useState('')
  const progress = readProgress()
  const list = cloudLabs.filter((e) => `lab ${e.id} ${e.title} ${e.description}`.toLowerCase().includes(q.toLowerCase()))
  return (
    <section className="section-block cloud-lab-list">
      <div className="section-head">
        <div>
          <span className="eyebrow">CLOUD COMPUTING / COURSE CONTENT</span>
          <h2>Cloud Computing Lab Experiments</h2>
          <p className="muted">Practical experiments with procedure, screenshots and viva questions.</p>
        </div>
      </div>
      <section className="card search-card">
        <div className="search-field"><Search size={18} /><input placeholder="Search experiments..." aria-label="Search experiments" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      </section>
      <div className="experiments-grid">
        {list.map((e) => (
          <article key={e.id} className="card experiment-card">
            <span className="tag">LAB {e.id}</span>
            <h3>{e.title}</h3>
            <p className="muted">{e.description}</p>
            <p className="muted">{progress[e.id]?.done ? '✓ Completed' : 'Not completed'}{progress[e.id]?.bookmark ? ' · ★ Bookmarked' : ''}</p>
            <Link className="btn sm" to={`/cloud-lab/${e.id}`}>Open Experiment</Link>
          </article>
        ))}
      </div>
      {!list.length && <div className="card empty-card"><b>No experiments found</b><p className="muted">Try another keyword.</p></div>}
    </section>
  )
}
