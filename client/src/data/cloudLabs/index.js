// Cloud Computing Lab experiments.
// To add Lab 03: copy lab02.js to lab03.js, edit the content, put its images in
// client/public/assets/cloud-labs/lab03/, then import it and add it to the list below.
// `pdf` is optional: without it the Download button opens the print dialog (Save as PDF).
import lab01 from './lab01.js'
import lab02 from './lab02.js'

export const cloudLabs = [lab01, lab02]

export const PROGRESS_KEY = 'mbu_cloud_lab_v1'

export const readProgress = () => {
  try {
    return JSON.parse(localStorage.getItem(PROGRESS_KEY)) || {}
  } catch {
    return {}
  }
}

export const writeProgress = (id, patch) => {
  const all = readProgress()
  all[id] = { ...all[id], ...patch }
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(all))
    return true
  } catch {
    return false
  }
}
