import { readFileSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { site, experience, education, skillGroups } from '../src/data/site.ts'

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')

// Minimal frontmatter reader for the fields used by projects and certs.
function readCollection(name) {
  const dir = join(ROOT, 'src', 'content', name)
  return readdirSync(dir)
    .filter((file) => file.endsWith('.md'))
    .map((file) => {
      const raw = readFileSync(join(dir, file), 'utf8')
      const block = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/)
      if (!block) throw new Error(`Missing frontmatter in src/content/${name}/${file}`)
      const data = {}
      for (const line of block[1].split(/\r?\n/)) {
        const pair = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/)
        if (!pair) continue
        const [, key, rawValue] = pair
        const value = rawValue.trim()
        if (value.startsWith('[') && value.endsWith(']')) {
          data[key] = value
            .slice(1, -1)
            .split(',')
            .map((item) => item.trim())
            .filter(Boolean)
        } else if (value === 'true') data[key] = true
        else if (value === 'false') data[key] = false
        else if (/^\d+$/.test(value)) data[key] = Number(value)
        else data[key] = value
      }
      return data
    })
}

export const stripProtocol = (url) => url.replace(/^https?:\/\//, '').replace(/\/$/, '')
export const displayUrl = (url) => stripProtocol(url).replace(/^www\./, '')
export const hostOf = (url) => new URL(url).host.replace(/^www\./, '')
export const formatDate = (value) =>
  value
    .toLowerCase()
    .replace(/\b[a-z]{3}\b/g, (month) => month[0].toUpperCase() + month.slice(1))

// Everything in the CV comes from the same data as the site: src/data/site.ts
// plus the Markdown collections. Run `npm run resume` after editing any of them.
export function loadResumeData() {
  const projects = readCollection('projects')
  const certs = readCollection('certs').sort((a, b) => b.order - a.order) // newest first
  return {
    site,
    experience,
    education,
    skillGroups,
    liveProjects: projects.filter((project) => !project.draft).sort((a, b) => a.order - b.order),
    draftProjects: projects.filter((project) => project.draft),
    certs,
  }
}
