import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Bookmark, CheckCircle2, Download, Printer, X } from 'lucide-react'
import { cloudLabs, readProgress, writeProgress } from '../data/cloudLabs/index.js'
import NotFound from './NotFound.jsx'
import '../styles/cloudLab.css'

const asset = (src) => `${import.meta.env.BASE_URL}${src}`
const fallback = asset('assets/cloud-labs/fallback.svg')
const onImageError = (e) => {
  if (!e.currentTarget.src.endsWith('fallback.svg')) e.currentTarget.src = fallback
}

function Figure({ image, onZoom }) {
  return (
    <figure className="cl-figure">
      <button type="button" className="cl-zoom" onClick={() => onZoom(image)} aria-label={`Enlarge: ${image.caption}`}>
        <img src={asset(image.src)} alt={image.caption} onError={onImageError} />
      </button>
      <figcaption>{image.caption}</figcaption>
    </figure>
  )
}

function Section({ id, title, open = true, children }) {
  return (
    <details id={id} className="card cl-section" open={open}>
      <summary><h2>{title}</h2></summary>
      {children}
    </details>
  )
}

const List = ({ items, ordered }) => {
  const Tag = ordered ? 'ol' : 'ul'
  return <Tag>{items.map((x) => <li key={x}>{x}</li>)}</Tag>
}

// Shrinks an uploaded screenshot so it fits in browser storage.
const shrink = (file) => new Promise((resolve, reject) => {
  const url = URL.createObjectURL(file)
  const image = new Image()
  image.onload = () => {
    const scale = Math.min(1, 1200 / image.width)
    const canvas = document.createElement('canvas')
    canvas.width = image.width * scale
    canvas.height = image.height * scale
    canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height)
    URL.revokeObjectURL(url)
    resolve(canvas.toDataURL('image/jpeg', 0.8))
  }
  image.onerror = reject
  image.src = url
})

function Experiment({ index }) {
  const lab = cloudLabs[index]
  const prev = cloudLabs[index - 1]
  const next = cloudLabs[index + 1]
  const [mine, setMine] = useState(() => readProgress()[lab.id] || {})
  const [saveError, setSaveError] = useState('')
  const [step, setStep] = useState(0)
  const [allSteps, setAllSteps] = useState(false)
  const [zoom, setZoom] = useState(null)
  const root = useRef(null)

  const update = (patch) => {
    setMine((m) => ({ ...m, ...patch }))
    setSaveError(writeProgress(lab.id, patch) ? '' : 'Could not save in this browser (storage is full or blocked).')
  }
  const setOpen = (open) => root.current.querySelectorAll('details').forEach((d) => { d.open = open })

  useEffect(() => { window.scrollTo(0, 0) }, [])

  // Open every section and answer while printing, then restore.
  useEffect(() => {
    let closed = []
    const before = () => {
      closed = [...root.current.querySelectorAll('details:not([open])')]
      closed.forEach((d) => { d.open = true })
    }
    const after = () => { closed.forEach((d) => { d.open = false }); closed = [] }
    window.addEventListener('beforeprint', before)
    window.addEventListener('afterprint', after)
    return () => { window.removeEventListener('beforeprint', before); window.removeEventListener('afterprint', after) }
  }, [])

  useEffect(() => {
    if (!zoom) return undefined
    const onKey = (e) => e.key === 'Escape' && setZoom(null)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [zoom])

  const upload = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      update({ actualImage: await shrink(file) })
    } catch {
      setSaveError('That file could not be read as an image.')
    }
  }

  const sections = [
    ['aim', 'Aim'], ['objectives', 'Objectives'], ['theory', 'Theory'], ['requirements', 'Requirements'],
    ['architecture', 'Architecture Diagram'], ['procedure', 'Procedure'], ['images', 'Screenshots / Images'],
    ['expected', 'Expected Output'], ['actual', 'Actual Output'], ['result', 'Result'], ['notes', 'My Notes'], ['viva', 'Viva Questions'],
  ]
  const screenshots = lab.procedure.flatMap((s) => s.images)

  return (
    <div className="experiment-detail cloud-lab" ref={root}>
      <Link className="btn ghost sm cl-noprint" to="/experiments?subject=cloud-computing"><ArrowLeft size={15} /> Experiments</Link>

      <div className="experiment-header">
        <span className="tag">Cloud Computing Lab / LAB {lab.id}</span>
        <h1 className="page-title">{lab.title}</h1>
        <p className="muted cl-noprint">Status: <b>{mine.done ? 'Completed' : 'Not completed'}</b>{mine.bookmark ? ' · Bookmarked' : ''}</p>
        <label className="cl-date">Date <input type="date" value={mine.date || ''} onChange={(e) => update({ date: e.target.value })} /></label>
        <div className="experiment-links cl-noprint">
          <button type="button" className={`btn sm ${mine.done ? '' : 'ghost'}`} aria-pressed={!!mine.done} onClick={() => update({ done: !mine.done })}><CheckCircle2 size={15} /> {mine.done ? 'Completed' : 'Mark as Completed'}</button>
          <button type="button" className={`btn sm ${mine.bookmark ? '' : 'ghost'}`} aria-pressed={!!mine.bookmark} onClick={() => update({ bookmark: !mine.bookmark })}><Bookmark size={15} fill={mine.bookmark ? 'currentColor' : 'none'} /> {mine.bookmark ? 'Bookmarked' : 'Bookmark'}</button>
          {lab.pdf
            ? <a className="btn sm ghost" href={asset(lab.pdf)} download={`Cloud-Computing-Lab-${lab.id}.pdf`}><Download size={15} /> Download PDF</a>
            : <button type="button" className="btn sm ghost" onClick={() => window.print()}><Download size={15} /> Save as PDF</button>}
          <button type="button" className="btn sm ghost" onClick={() => window.print()}><Printer size={15} /> Print</button>
          <button type="button" className="btn sm ghost" onClick={() => setOpen(true)}>Expand all</button>
          <button type="button" className="btn sm ghost" onClick={() => setOpen(false)}>Collapse all</button>
        </div>
        {saveError && <p role="alert">{saveError}</p>}
      </div>

      <div className="experiment-layout">
        <aside className="experiment-sidebar card cl-noprint">
          <h3>Contents</h3>
          <nav>{sections.map(([id, label]) => <a key={id} href={`#${id}`} onClick={() => { const d = root.current.querySelector(`#${id}`); d.open = true }}>{label}</a>)}</nav>
        </aside>

        <div className="experiment-main">
          <Section id="aim" title="Aim"><p>{lab.aim}</p>{lab.notice && <p className="cl-notice"><b>Important:</b> {lab.notice}</p>}</Section>
          <Section id="objectives" title="Objectives"><List items={lab.objectives} /></Section>

          <Section id="theory" title="Theory">
            {lab.theory.map((t) => (
              <div key={t.heading} className="cl-block">
                <h3>{t.heading}</h3>
                {t.text.map((p) => <p key={p}>{p}</p>)}
                {t.bullets && <List items={t.bullets} />}
                {t.images?.map((i) => <Figure key={i.src} image={i} onZoom={setZoom} />)}
              </div>
            ))}
          </Section>

          <Section id="requirements" title="Requirements">
            <h3>Hardware</h3><List items={lab.requirements.hardware} />
            <h3>Software</h3><List items={lab.requirements.software} />
            {lab.requirements.image && <Figure image={lab.requirements.image} onZoom={setZoom} />}
          </Section>

          <Section id="architecture" title="Architecture Diagram">
            <p>{lab.architecture.text}</p>
            <Figure image={lab.architecture.image} onZoom={setZoom} />
          </Section>

          <Section id="procedure" title="Procedure">
            <div className="cl-noprint">
              <div className="subexperiment-pills">
                {lab.procedure.map((s, i) => <button type="button" key={s.title} className={`pill ${!allSteps && i === step ? 'on' : ''}`} onClick={() => { setStep(i); setAllSteps(false) }}>Step {i + 1}</button>)}
                <button type="button" className={`pill ${allSteps ? 'on' : ''}`} onClick={() => setAllSteps(!allSteps)}>Show all</button>
              </div>
            </div>
            {lab.procedure.map((s, i) => (
              <div key={s.title} className={`cl-block ${allSteps || i === step ? '' : 'cl-step-hidden'}`}>
                <h3>Step {i + 1}: {s.title}</h3>
                <List items={s.actions} ordered />
                <p><b>Explanation:</b> {s.explain}</p>
                {s.images.map((image) => <Figure key={image.src} image={image} onZoom={setZoom} />)}
              </div>
            ))}
            {!allSteps && (
              <div className="subexperiment-nav cl-noprint">
                <button type="button" className="btn sm ghost" disabled={step === 0} onClick={() => setStep(step - 1)}><ArrowLeft size={15} /> Previous step</button>
                <span className="muted">{step + 1} / {lab.procedure.length}</span>
                <button type="button" className="btn sm ghost" disabled={step === lab.procedure.length - 1} onClick={() => setStep(step + 1)}>Next step <ArrowRight size={15} /></button>
              </div>
            )}
          </Section>

          <div className="cl-noprint">
            <Section id="images" title="Screenshots / Images" open={false}>
              <div className="cl-gallery">{screenshots.map((i) => <Figure key={i.src} image={i} onZoom={setZoom} />)}</div>
            </Section>
          </div>

          <Section id="expected" title="Expected Output"><List items={lab.expectedOutput} /></Section>

          <Section id="actual" title="Actual Output">
            <textarea className="compiler-stdin cl-noprint" rows={4} aria-label="Actual output" placeholder="Write what you observed on your computer..." value={mine.actual || ''} onChange={(e) => update({ actual: e.target.value })} />
            <div className="cl-printonly cl-written">{mine.actual}</div>
            <div className="experiment-links cl-noprint">
              <label className="btn sm ghost">Add your screenshot<input type="file" accept="image/*" className="cl-file" onChange={upload} /></label>
              {mine.actualImage && <button type="button" className="btn sm ghost" onClick={() => update({ actualImage: '' })}>Remove screenshot</button>}
            </div>
            {mine.actualImage && <figure className="cl-figure"><button type="button" className="cl-zoom" onClick={() => setZoom({ src: mine.actualImage, caption: 'My output', local: true })}><img src={mine.actualImage} alt="My output" /></button><figcaption>My output</figcaption></figure>}
          </Section>

          <Section id="result" title="Result"><p>{lab.result}</p></Section>

          <Section id="notes" title="My Notes">
            <textarea className="compiler-stdin cl-noprint" rows={5} aria-label="Student notes" placeholder="Notes are saved in this browser." value={mine.notes || ''} onChange={(e) => update({ notes: e.target.value })} />
            <div className="cl-printonly cl-written">{mine.notes}</div>
          </Section>

          <Section id="viva" title="Viva Questions and Answers">
            {lab.viva.map(([q, a], i) => (
              <details key={q} className="cl-qa">
                <summary>{i + 1}. {q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </Section>

          <div className="subexperiment-nav cl-noprint">
            {prev ? <Link className="btn sm ghost" to={`/cloud-lab/${prev.id}`}><ArrowLeft size={15} /> Previous: Lab {prev.id}</Link> : <span />}
            {next ? <Link className="btn sm ghost" to={`/cloud-lab/${next.id}`}>Next: Lab {next.id} <ArrowRight size={15} /></Link> : <span />}
          </div>
        </div>
      </div>

      {zoom && (
        <div className="modal open cl-noprint" role="dialog" aria-modal="true" aria-label={zoom.caption} onClick={() => setZoom(null)}>
          <figure className="cl-lightbox">
            <button type="button" className="btn sm" autoFocus><X size={15} /> Close</button>
            <img src={zoom.local ? zoom.src : asset(zoom.src)} alt={zoom.caption} onError={onImageError} />
            <figcaption>{zoom.caption}</figcaption>
          </figure>
        </div>
      )}
    </div>
  )
}

export default function CloudLabPage() {
  const { id } = useParams()
  const index = cloudLabs.findIndex((l) => l.id === id)
  return index < 0 ? <NotFound /> : <Experiment key={id} index={index} />
}
