"""Post-build sanity checks for the portfolio.

Run from the repository root after `npm run build`:

    python scripts/check-seo.py
"""

import json
import os
import re
import sys

html = open('dist/index.html', encoding='utf-8').read()
errors = []


def check(condition, message):
    if condition:
        print(f'PASS: {message}')
    else:
        print(f'FAIL: {message}')
        errors.append(message)


# --- Structured data -------------------------------------------------------
match = re.search(r'<script type="application/ld\+json">(.*?)</script>', html, re.S)
if not match:
    print('FAIL: no JSON-LD block')
    sys.exit(1)

try:
    data = json.loads(match.group(1))
except json.JSONDecodeError as exc:
    print(f'FAIL: JSON-LD is not valid JSON: {exc}')
    sys.exit(1)

check(data.get('@type') == 'Person', 'JSON-LD @type is Person')
check(data.get('jobTitle') == 'Public Service Assistant — Front Desk & IT Support', 'jobTitle is intact (em dash preserved)')

# Guard against claims the page does not make.
banned = ['Security Analyst', 'Security Expert', 'threat intelligence', 'expert']
raw_ld = match.group(1)
hits = [term for term in banned if term.lower() in raw_ld.lower()]
check(not hits, f'no unsupported claims in JSON-LD (found: {hits or "none"})')

check(len(data.get('hasCredential', [])) == 4, 'JSON-LD lists all 4 certifications')
known_orgs = {cred['recognizedBy']['name'] for cred in data.get('hasCredential', [])}
check(
    known_orgs == {'Cisco', 'Google Cloud Skills Boost', 'Anthropic'},
    f'credential issuers match (found: {sorted(known_orgs)})',
)

# --- SEO / metadata --------------------------------------------------------
check(bool(re.search(r'<link rel="canonical" href="https://imranmz\.github\.io/?"', html)), 'canonical URL is present and absolute')
check(bool(re.search(r'<meta property="og:url" content="https://imranmz\.github\.io/?"', html)), 'og:url is absolute')
check(bool(re.search(r'<meta property="og:image" content="https://imranmz\.github\.io/og-image\.png"', html)), 'og:image is absolute')
check('property="og:image:width"' in html and 'property="og:image:height"' in html, 'og:image dimensions are set')
check('name="twitter:card"' in html, 'Twitter card metadata is present')

# --- Links / project visibility -------------------------------------------
wa = re.search(r'href="(https://wa\.me/[^"]+)"', html)
check(bool(wa), f'WhatsApp link is present ({wa.group(1) if wa else "MISSING"})')
check('https://www.linkedin.com/in/imran-mazhar-a8a514407' in html, 'LinkedIn link is visible on the page')
check('mailto:heyimran.pdf@gmail.com' in html, 'email link is present')

visible_projects = ['Virtual Museum', 'SafeSafar', 'Kinetic Lyrics']
hidden_projects = [
    'SafePath Pakistan',
    'MUST Portal Redesign',
    'Web Counter Monitor',
    'JobHive AI',
    'Student Record System',
]

for name in visible_projects:
    check(name in html, f'live project shown: {name}')
for name in hidden_projects:
    check(name not in html, f'hidden project absent: {name}')

check('safepath' not in html.lower(), 'no lingering SafePath links or references')

for url in [
    'https://virtual-museum-pk.vercel.app',
    'https://safesafar-pk.vercel.app',
    'https://imranmz.github.io/lyricvibe/',
]:
    check(f'href="{url}"' in html, f'live demo link present: {url}')

for repo in ['https://github.com/ImranMZ/lyricvibe']:
    check(f'href="{repo}"' in html, f'project source link present: {repo}')

for shot in [
    '/projects/virtual-museum.jpg',
    '/projects/safesafar.jpg',
    '/projects/kinetic-lyrics.jpg',
]:
    check(f'src="{shot}"' in html, f'project screenshot referenced: {shot}')
    path = shot.lstrip('/')
    check(
        os.path.isfile(f'dist/{path}') and os.path.getsize(f'dist/{path}') > 20000,
        f'project screenshot exists and is not empty: dist/{path}',
    )

if errors:
    print(f'\n{len(errors)} check(s) failed.')
    sys.exit(1)

print('\nAll checks passed.')
