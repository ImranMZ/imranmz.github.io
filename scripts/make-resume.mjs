import PDFDocument from 'pdfkit'
import { createWriteStream } from 'node:fs'
import { join } from 'node:path'
import { ROOT, displayUrl, hostOf, formatDate, loadResumeData } from './resume-data.mjs'

const out = join(ROOT, 'public', 'imran-mazhar-resume.pdf')

// ---------- content sources ----------
// The CV is generated from the same data as the site (see scripts/resume-data.mjs):
// src/data/site.ts for contact/experience/education/skills, and the Markdown
// collections for live projects and certifications. Re-run `npm run resume`
// after editing any of them.

const { site, experience, education, skillGroups, liveProjects, certs } = loadResumeData()

const degreeName = education[0]?.title?.replace(/^B\.S\.\s+/, 'B.S. in ') ?? 'B.S. Computer Science'
const employer = experience[0]?.org?.split('·')[0]?.trim() ?? 'Punjab Police'

// ---------- layout constants ----------
const PAGE = { width: 595.28, height: 841.89 } // A4
const MARGIN = 46
const CONTENT_WIDTH = PAGE.width - MARGIN * 2
const RIGHT_EDGE = PAGE.width - MARGIN
const HEADER_HEIGHT = 104

// ---------- palette ----------
const INK = '#0f172a'
const BODY = '#334155'
const MUTED = '#64748b'
const ACCENT = '#dc2626'
const RULE = '#cbd5e1'

// ---------- type scale ----------
const TITLE = 22
const HEADER_LINE = 9.5
const SECTION = 9
const ENTRY_TITLE = 11
const ENTRY_META = 9
const LINK_SIZE = 8.4
const BODY_SIZE = 9
const LINE_GAP = 1.2

const doc = new PDFDocument({
  size: 'A4',
  margin: MARGIN,
  bufferPages: true,
  info: {
    Title: `${site.name} — CV`,
    Author: site.name,
    Subject: 'Curriculum Vitae',
    Keywords: 'IT support, front desk, computer science, portfolio',
  },
})
const output = createWriteStream(out)
doc.pipe(output)

const DEBUG = process.env.DEBUG_LAYOUT === '1'
function trace(label) {
  if (DEBUG) {
    console.log(`${label.padEnd(14)} y=${doc.y.toFixed(1).padStart(6)} pages=${doc.bufferedPageRange().count}`)
  }
}

function sectionTitle(label) {
  doc.moveDown(0.8)
  const top = doc.y
  doc.font('Helvetica-Bold').fontSize(SECTION).fillColor(ACCENT)
  doc.text(label.toUpperCase(), MARGIN, top, { width: CONTENT_WIDTH, characterSpacing: 1.4 })

  const ruleY = doc.y + 3
  doc
    .save()
    .moveTo(MARGIN, ruleY)
    .lineTo(RIGHT_EDGE, ruleY)
    .lineWidth(0.75)
    .strokeColor(RULE)
    .stroke()
    .restore()

  doc.y = ruleY + 10
}

// Hanging-indent bullet: the marker sits in its own gutter, wrapped lines align
// under the text rather than under the marker.
function bullet(text) {
  const y = doc.y
  const gutter = 9
  doc.font('Helvetica').fontSize(BODY_SIZE).fillColor(MUTED)
  doc.text('•', MARGIN, y, { width: gutter, lineBreak: false })
  doc.font('Helvetica').fillColor(BODY)
  doc.text(text, MARGIN + gutter, y, { width: CONTENT_WIDTH - gutter, lineGap: LINE_GAP })
}

// Entry with the date range right-aligned on the title baseline.
function entry({ title, dates, org, bullets = [] }) {
  const y = doc.y
  const metaWidth = CONTENT_WIDTH * 0.3
  const titleWidth = CONTENT_WIDTH - metaWidth

  doc.font('Helvetica-Bold').fontSize(ENTRY_TITLE).fillColor(INK)
  doc.text(title, MARGIN, y, { width: titleWidth, lineGap: 1 })

  const afterTitle = doc.y
  doc.font('Helvetica').fontSize(ENTRY_META).fillColor(ACCENT)
  doc.text(dates, MARGIN + titleWidth, y + 2.5, { width: metaWidth, align: 'right', lineBreak: false })

  doc.y = afterTitle + 1
  doc.font('Helvetica').fillColor(MUTED)
  doc.text(org, MARGIN, doc.y, { width: CONTENT_WIDTH, lineBreak: false })

  if (bullets.length) {
    doc.moveDown(0.4)
    bullets.forEach(bullet)
  }
  doc.moveDown(0.58)
}

// ================= header =================
doc.rect(0, 0, PAGE.width, HEADER_HEIGHT).fill(INK)
doc.rect(0, HEADER_HEIGHT - 3, PAGE.width, 3).fill(ACCENT)

const headTop = 24
doc.font('Helvetica-Bold').fontSize(TITLE).fillColor('#ffffff')
doc.text(site.name.toUpperCase(), MARGIN, headTop, { width: CONTENT_WIDTH, characterSpacing: 0.5 })

doc.font('Helvetica').fontSize(10).fillColor('#cbd5e1')
doc.text(`IT Support & Front Desk Operations  ·  ${education[0]?.title ?? 'B.S. Computer Science'}`, MARGIN, headTop + 29, {
  width: CONTENT_WIDTH,
  lineBreak: false,
})

doc.font('Helvetica').fontSize(HEADER_LINE).fillColor('#94a3b8')
doc.text(`${site.email}  ·  ${site.phone}  ·  ${displayUrl(site.github)}`, MARGIN, headTop + 46, {
  width: CONTENT_WIDTH,
  lineBreak: false,
})
doc.text(`${displayUrl(site.linkedin)}  ·  ${site.location}`, MARGIN, headTop + 59, {
  width: CONTENT_WIDTH,
  lineBreak: false,
})

doc.y = HEADER_HEIGHT + 14
trace('header')

// ================= summary =================
doc.font('Helvetica').fontSize(BODY_SIZE).fillColor(BODY)
doc.text(
  `Public Service Assistant in a ${employer} IT environment since 2023, pairing front desk and IT support duties with a full-time ${degreeName}. Currently focused on cybersecurity fundamentals, networking, databases, and automation.`,
  MARGIN,
  doc.y,
  { width: CONTENT_WIDTH, lineGap: LINE_GAP }
)
trace('summary')

// ================= experience =================
sectionTitle('Experience')

for (const job of experience) {
  entry({
    title: job.title,
    dates: job.dates,
    org: job.org,
    bullets: job.bullets ?? [],
  })
}
trace('experience')

// ================= education =================
sectionTitle('Education')

education.forEach((item, index) => {
  const expectedYear = item.dates.match(/(\d{4})\s*$/)?.[1]
  entry({
    title: item.title,
    dates: item.dates,
    org: index === 0 && expectedYear ? `${item.org} · Expected ${expectedYear}` : item.org,
    bullets: item.bullets ?? [],
  })
})
trace('education')

// ================= projects (live only) =================
sectionTitle('Projects')

for (const project of liveProjects) {
  const y = doc.y
  const tags = (project.tags ?? []).join(' · ')
  const stackWidth = CONTENT_WIDTH * 0.44
  const titleWidth = CONTENT_WIDTH - stackWidth

  doc.font('Helvetica-Bold').fontSize(ENTRY_TITLE).fillColor(INK)
  const titleOptions = { width: titleWidth, lineGap: 1 }
  if (project.demo) titleOptions.link = project.demo
  doc.text(project.title, MARGIN, y, titleOptions)
  const afterTitle = doc.y

  let metaSize = ENTRY_META
  doc.font('Helvetica').fontSize(metaSize)
  while (metaSize > 7.25 && doc.widthOfString(tags) > stackWidth) {
    metaSize -= 0.25
    doc.fontSize(metaSize)
  }
  doc.fillColor(ACCENT)
  doc.text(tags, MARGIN + titleWidth, y + 2.6, { width: stackWidth, align: 'right', lineBreak: false })

  doc.y = afterTitle + 1
  doc.font('Helvetica').fontSize(BODY_SIZE).fillColor(BODY)
  doc.text(project.summary, MARGIN, doc.y, { width: CONTENT_WIDTH, lineGap: LINE_GAP })
  let cursorY = doc.y + 1.5

  const parts = []
  if (project.demo) {
    parts.push({ text: 'Live: ', color: MUTED }, { text: hostOf(project.demo), color: ACCENT, link: project.demo })
  }
  if (project.repo) {
    if (parts.length) parts.push({ text: '  ·  ', color: MUTED })
    parts.push(
      { text: 'Source: ', color: MUTED },
      { text: displayUrl(project.repo), color: ACCENT, link: project.repo }
    )
  }

  let x = MARGIN
  for (const part of parts) {
    doc.font('Helvetica').fontSize(LINK_SIZE).fillColor(part.color)
    const options = { lineBreak: false }
    if (part.link) options.link = part.link
    doc.text(part.text, x, cursorY, options)
    x += doc.widthOfString(part.text)
  }
  if (parts.length) cursorY += 11.5

  doc.x = MARGIN
  doc.y = cursorY + 4.5
}
trace('projects')

// ================= skills =================
sectionTitle('Skills')

doc.font('Helvetica-Bold').fontSize(BODY_SIZE)
const labelWidth = Math.max(...skillGroups.map((group) => doc.widthOfString(group.title))) + 12

for (const group of skillGroups) {
  const y = doc.y
  doc.font('Helvetica-Bold').fontSize(BODY_SIZE).fillColor(INK)
  doc.text(group.title, MARGIN, y, { width: labelWidth, lineBreak: false })
  doc.font('Helvetica').fillColor(BODY)
  doc.text(group.items.join(', '), MARGIN + labelWidth, y, {
    width: CONTENT_WIDTH - labelWidth,
    lineGap: LINE_GAP,
  })
  doc.moveDown(0.3)
}
trace('skills')

// ================= certifications =================
sectionTitle('Certifications')

const dateWidth = 52
const orgWidth = 150

for (const cert of certs) {
  const y = doc.y
  doc.font('Helvetica-Bold').fontSize(BODY_SIZE).fillColor(INK)
  doc.text(cert.name, MARGIN, y, { width: CONTENT_WIDTH - dateWidth - orgWidth - 12, lineBreak: false })
  doc.font('Helvetica').fillColor(MUTED)
  doc.text(cert.org, MARGIN + CONTENT_WIDTH - dateWidth - orgWidth, y, {
    width: orgWidth,
    align: 'right',
    lineBreak: false,
  })
  doc.text(formatDate(cert.date), MARGIN + CONTENT_WIDTH - dateWidth, y, {
    width: dateWidth,
    align: 'right',
    lineBreak: false,
  })
  doc.moveDown(0.3)
}
trace('certs')

// ================= footer =================
// Writing below the bottom margin makes pdfkit spawn a new page, so the bottom
// margin is lifted to zero while the footer is drawn, then restored.
const range = doc.bufferedPageRange()
const savedBottom = doc.page.margins.bottom
for (let i = range.start; i < range.start + range.count; i += 1) {
  doc.switchToPage(i)
  doc.page.margins.bottom = 0
  doc.font('Helvetica').fontSize(7.5).fillColor(MUTED)
  doc.text(displayUrl(site.url), MARGIN, PAGE.height - 30, { width: CONTENT_WIDTH / 2, lineBreak: false })
  doc.text(`Page ${i + range.start + 1} of ${range.count}`, MARGIN + CONTENT_WIDTH / 2, PAGE.height - 30, {
    width: CONTENT_WIDTH / 2,
    align: 'right',
    lineBreak: false,
  })
  doc.page.margins.bottom = savedBottom
}

const pages = range.count
output.on('finish', () => {
  console.log(`wrote ${out} — ${pages} page${pages === 1 ? '' : 's'}`)
  if (pages > 1) {
    console.warn('WARNING: CV spills onto a second page — trim content or spacing.')
    process.exitCode = 1
  }
})

doc.end()
