"""Sanity checks for the generated CV PDF.

Verifies the PDF is a single page and still matches the site content it is
generated from (src/data/site.ts plus the Markdown project and certification
collections), so a forgotten `npm run resume` fails CI instead of shipping a
stale CV. Uses only the Python standard library.

Run from anywhere in the repository:

    python scripts/check-resume.py [path/to/resume.pdf]
"""

import json
import os
import re
import subprocess
import sys
import zlib
from urllib.parse import urlparse

if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
pdf_path = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'public', 'imran-mazhar-resume.pdf')
errors = []


def check(condition, message):
    if condition:
        print(f'PASS: {message}')
    else:
        print(f'FAIL: {message}')
        errors.append(message)


def normalize(value):
    # PDFKit wraps at hyphens ("check-" / "ins"), so the extracted operators are
    # joined with a space that is not present in the source text.
    return ' '.join(value.split()).replace('- ', '-')


def expect_text(value, label):
    value = normalize(value)
    check(value in text, f'{label}: {value}')


def display_url(url):
    return re.sub(r'^www\.', '', re.sub(r'^https?://', '', url).rstrip('/'))


def host_of(url):
    return re.sub(r'^www\.', '', urlparse(url).netloc)


def extract_text(data):
    """Pull text out of PDFKit's Flate-compressed content streams."""
    operators = []
    for match in re.finditer(rb'stream\r?\n(.*?)\r?\nendstream', data, re.S):
        try:
            stream = zlib.decompress(match.group(1))
        except zlib.error:
            continue
        if b'BT' not in stream:
            continue
        for op in re.finditer(rb'\[(.*?)\]\s*TJ|<([0-9A-Fa-f]+)>\s*Tj', stream, re.S):
            chunks = (
                re.findall(rb'<([0-9A-Fa-f]+)>', op.group(1))
                if op.group(1) is not None
                else [op.group(2)]
            )
            piece = b''.join(bytes.fromhex(chunk.decode('ascii')) for chunk in chunks)
            operators.append(piece.decode('cp1252', errors='replace'))
    return normalize(' '.join(operators))


# --- Load the same source data the CV generator reads ----------------------
DUMP = "import { loadResumeData } from './scripts/resume-data.mjs'; console.log(JSON.stringify(loadResumeData()))"
try:
    result = subprocess.run(
        ['node', '--input-type=module', '-e', DUMP],
        cwd=ROOT,
        capture_output=True,
        text=True,
        encoding='utf-8',
        check=True,
    )
    source = json.loads(result.stdout)
except (OSError, subprocess.CalledProcessError, json.JSONDecodeError) as exc:
    detail = getattr(exc, 'stderr', '') or ''
    print(f'FAIL: could not load site data with Node: {exc}\n{detail}'.rstrip())
    sys.exit(1)

site = source['site']

# --- PDF basics -------------------------------------------------------------
if not os.path.isfile(pdf_path):
    print(f'FAIL: missing CV PDF: {pdf_path}')
    sys.exit(1)

with open(pdf_path, 'rb') as handle:
    raw = handle.read()

check(len(raw) > 2000, f'CV PDF exists and is not empty ({len(raw)} bytes)')

pages = len(re.findall(rb'/Type\s*/Page\b', raw))
check(pages == 1, f'CV is exactly one page (found {pages})')

text = extract_text(raw)
lower_text = text.lower()
uri_links = {m.decode('cp1252', errors='replace') for m in re.findall(rb'/URI\s*\((.*?)\)', raw, re.S)}

# --- Header / contact -------------------------------------------------------
check(f"{site['name']}".upper() in text, f"name: {site['name']}")
expect_text(site['email'], 'contact email')
expect_text(site['phone'], 'contact phone')
expect_text(display_url(site['github']), 'contact GitHub')
expect_text(display_url(site['linkedin']), 'contact LinkedIn')
expect_text(site['location'], 'contact location')
expect_text(display_url(site['url']), 'footer website')

# --- Experience -------------------------------------------------------------
for job in source['experience']:
    expect_text(job['title'], 'experience title')
    expect_text(job['dates'], 'experience dates')
    expect_text(job['org'], 'experience organisation')
    for bullet in job.get('bullets', []):
        expect_text(bullet, 'experience bullet')

# --- Education --------------------------------------------------------------
for index, item in enumerate(source['education']):
    expected = re.search(r'(\d{4})\s*$', item['dates'])
    org = item['org']
    if index == 0 and expected:
        org = f"{org} · Expected {expected.group(1)}"
    expect_text(item['title'], 'education title')
    expect_text(item['dates'], 'education dates')
    expect_text(org, 'education organisation')
    for bullet in item.get('bullets', []):
        expect_text(bullet, 'education bullet')

# --- Skills -----------------------------------------------------------------
for group in source['skillGroups']:
    expect_text(group['title'], 'skill group')
    expect_text(', '.join(group['items']), 'skill items')

# --- Live projects only -----------------------------------------------------
live_projects = source['liveProjects']
check(len(live_projects) > 0, 'source data has at least one live project')

project_positions = []
for project in live_projects:
    expect_text(project['title'], 'live project title')
    expect_text(project['summary'], 'project summary')
    if project.get('tags'):
        expect_text(' · '.join(project['tags']), 'project stack tags')
    if project.get('demo'):
        expect_text(f"Live: {host_of(project['demo'])}", 'project live host')
        check(project['demo'] in uri_links, f"clickable live link: {project['demo']}")
    if project.get('repo'):
        expect_text(f"Source: {display_url(project['repo'])}", 'project source link')
        check(project['repo'] in uri_links, f"clickable source link: {project['repo']}")
    project_positions.append(text.find(project['title']))

check(project_positions == sorted(project_positions), 'live projects appear in source order')

for project in source['draftProjects']:
    name = project['title']
    check(name.lower() not in lower_text, f'hidden draft absent: {name}')
check('safepath' not in lower_text, 'no SafePath references')

# --- Certifications ---------------------------------------------------------
cert_positions = []
for cert in source['certs']:
    expect_text(cert['name'], 'certification name')
    expect_text(cert['org'], 'certification issuer')
    rendered_date = ' '.join(word.capitalize() for word in cert['date'].split())
    expect_text(rendered_date, 'certification date')
    cert_positions.append(text.find(cert['name']))

check(cert_positions == sorted(cert_positions), 'certifications appear newest first')

if errors:
    print(f'\n{len(errors)} check(s) failed.')
    sys.exit(1)

print('\nAll checks passed.')
