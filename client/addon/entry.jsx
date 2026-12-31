// Add-on chunk for the live site: React and the router come from the site's own bundle.
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { cloudLabs, readProgress } from '../src/data/cloudLabs/index.js'
export { default as Page } from '../src/pages/CloudLabPage.jsx'

const accents = ['cyan', 'pink', 'purple']

// Same markup and classes as the site's course-module cards.
export function Section() {
  const progress = readProgress()
  return (
    <section className="course-section" aria-labelledby="cloud-labs-title">
      <div className="course-section-heading">
        <div><p className="eyebrow">LAB CONTENT</p><h2 id="cloud-labs-title">Lab experiments</h2></div>
      </div>
      <div className="feature-strip course-cards" role="list" aria-label="Lab experiments">
        {cloudLabs.map((lab, i) => (
          <Link key={lab.id} role="listitem" className={`feature-card course-card course-module-card ${accents[i % 3]}`} to={`/cloud-lab/${lab.id}`}>
            <span className="feature-thumb">
              <span className="thumb-badge">LAB {lab.id}</span>
              <span className="thumb-pattern" aria-hidden="true" />
            </span>
            <span className="feature-content">
              <span className="feature-label">OPEN EXPERIMENT <ArrowRight size={16} /></span>
              <span className="course-card-title">{lab.title}</span>
              <span className="course-card-description">{lab.description}</span>
              <span className="course-card-count">{lab.procedure.length} steps{progress[lab.id]?.done ? ' · ✓ Completed' : ''}{progress[lab.id]?.bookmark ? ' · ★ Bookmarked' : ''}</span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  )
}

// Subjects > Cloud Computing > Lab Experiments
export function Labs() {
  return (
    <div className="subjects-page">
      <div className="resource-heading">
        <div>
          <Link className="btn ghost sm" to="/modules"><ArrowLeft size={15} /> Subjects</Link>
          <p className="eyebrow" style={{ marginTop: 14 }}>LAB EXPERIMENTS</p>
          <h2 className="page-title">Cloud Computing</h2>
          <p className="muted">Practical experiments with procedure, screenshots and viva questions.</p>
        </div>
      </div>
      <Section />
    </div>
  )
}
