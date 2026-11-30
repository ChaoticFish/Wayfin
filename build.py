#!/usr/bin/env python3
"""Build pkg_wayfin: check versions, minify, zip, and publish to the CFD update server.

    python3 build.py            # build dist/pkg_wayfin-<version>.zip
    python3 build.py --no-min   # skip minifying (uses the .min files already there)

Needs Python 3.9+ and Node (npx fetches terser and csso the first time).
The update-server step runs only when the cfd-updates folder is found:
$CFD_UPDATES, else ../cfd-updates next to this folder.
"""

import hashlib
import json
import os
import re
import subprocess
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent
DIST = ROOT / 'dist'
MOD = ROOT / 'mod_wayfin'
PLG = ROOT / 'plg_editors-xtd_wayfin'
PHP_MIN = '8.2'


def fail(msg):
    print(f'\n✗ {msg}')
    sys.exit(1)


def xml_version(path):
    m = re.search(r'<version>([^<]+)</version>', path.read_text(encoding='utf-8'))
    return m.group(1).strip() if m else None


def header_version(path, name):
    m = re.search(rf'/\*! {re.escape(name)} ([0-9][^ |]*)', path.read_text(encoding='utf-8'))
    return m.group(1) if m else None


def check_versions():
    want = xml_version(ROOT / 'pkg_wayfin.xml')
    found = {
        'pkg_wayfin.xml': want,
        'mod_wayfin.xml': xml_version(MOD / 'mod_wayfin.xml'),
        'plugin wayfin.xml': xml_version(PLG / 'wayfin.xml'),
        'module joomla.asset.json': json.loads((MOD / 'media/joomla.asset.json').read_text())['version'],
        'wayfin.js header': header_version(MOD / 'media/js/wayfin.js', 'Wayfin'),
        'wayfin.css header': header_version(MOD / 'media/css/wayfin.css', 'Wayfin'),
        'wayfin-button.js header': header_version(PLG / 'media/js/wayfin-button.js', 'Wayfin editor button'),
    }
    m = re.search(r"'version' => '([^']+)'", (PLG / 'src/Extension/Wayfin.php').read_text())
    found['Wayfin.php asset version'] = m.group(1) if m else None
    bad = {k: v for k, v in found.items() if v != want}
    if bad:
        fail('Versions disagree (want ' + str(want) + '):\n  ' + '\n  '.join(f'{k}: {v}' for k, v in bad.items()))
    readme = (ROOT / 'README.md').read_text(encoding='utf-8')
    if not re.search(rf'^### {re.escape(want)}\b', readme, re.M):
        fail(f'README.md has no "### {want}" changelog entry.')
    print(f'✓ Version {want} everywhere ({len(found)} places) and in the README changelog')
    return want


def check_css_order(css, where):
    """Minified rules keep their properties in alphabetical order (house style)."""
    flat = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
    flat = re.sub(r'@(media|supports)[^{]*\{', '', flat)
    flat = re.sub(r'@keyframes[^{]*\{(?:[^{}]*\{[^}]*\})*\s*\}', '', flat)
    problems = []
    for sel, body in re.findall(r'([^{}]+)\{([^{}]*)\}', flat):
        if ':root' in sel or '\n' in body.strip():
            continue  # :root and the expanded @media blocks are written long-hand
        props = [p.split(':', 1)[0].strip() for p in body.split(';') if ':' in p]
        props = [p for p in props if not p.startswith('--')]
        if props != sorted(props):
            problems.append(sel.strip())
    if problems:
        fail(f'{where}: properties out of order in\n  ' + '\n  '.join(problems))


def run(cmd):
    r = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True)
    if r.returncode:
        fail(' '.join(cmd) + '\n' + r.stderr)


def minify():
    run(['npx', '--yes', 'terser@5', 'mod_wayfin/media/js/wayfin.js', '--compress', '--mangle',
         '--comments', '/^!/', '-o', 'mod_wayfin/media/js/wayfin.min.js'])
    run(['npx', '--yes', 'terser@5', 'plg_editors-xtd_wayfin/media/js/wayfin-button.js', '--module',
         '--compress', '--mangle', '--comments', '/^!/', '-o', 'plg_editors-xtd_wayfin/media/js/wayfin-button.min.js'])
    run(['npx', '--yes', '-p', 'csso-cli@4', 'csso', 'mod_wayfin/media/css/wayfin.css', '--no-restructure',
         '-o', 'mod_wayfin/media/css/wayfin.min.css'])
    # csso drops the /*! header only if it isn't first; keep it either way.
    mini = MOD / 'media/css/wayfin.min.css'
    head = re.match(r'/\*!.*?\*/', (MOD / 'media/css/wayfin.css').read_text(encoding='utf-8'), re.S).group(0)
    body = mini.read_text(encoding='utf-8')
    if not body.startswith('/*!'):
        mini.write_text(head + '\n' + body, encoding='utf-8')
    print('✓ Minified wayfin.js, wayfin.css and wayfin-button.js')


def zip_dir(src, dest, skip=(), extra=()):
    with zipfile.ZipFile(dest, 'w', zipfile.ZIP_DEFLATED) as z:
        for f in extra:
            z.write(f, f.name)
        for p in sorted(src.rglob('*')):
            rel = p.relative_to(src)
            if p.is_dir() or any(rel.parts[0] == s for s in skip) or p.name in ('.DS_Store',):
                continue
            z.write(p, rel.as_posix())


def check_stray():
    """Stop if anything outside the expected file types sits in the extension folders."""
    ok = {'.php', '.xml', '.ini', '.js', '.css', '.json', '.svg', '.html'}
    stray = [str(p.relative_to(ROOT)) for d in (MOD, PLG) for p in d.rglob('*')
             if p.is_file() and p.suffix not in ok]
    if stray:
        fail('Unexpected files would be zipped:\n  ' + '\n  '.join(stray))


def fill_expected(members):
    """script.php for the install zip: the expected-files list filled with SHA-256 hashes."""
    entries = []
    for name, path in members:
        data = path.read_bytes()
        if not name.endswith('.zip'):
            data = data.replace(b'\r\n', b'\n')
        entries.append(f"'{name}' => '{hashlib.sha256(data).hexdigest()}'")
    src = (ROOT / 'script.php').read_text(encoding='utf-8')
    if src.count('/*EXPECTED*/') != 1:
        fail('script.php needs exactly one /*EXPECTED*/ placeholder.')
    pad = '\n' + ' ' * 20
    return src.replace('/*EXPECTED*/', pad + (',' + pad).join(entries) + ',\n' + ' ' * 16)


def build_zips(version):
    DIST.mkdir(exist_ok=True)
    stage = DIST / 'packages'
    stage.mkdir(exist_ok=True)
    lic = ROOT / 'LICENSE.txt'
    zip_dir(MOD, stage / 'mod_wayfin.zip', skip=('demo',), extra=(lic,))
    zip_dir(PLG, stage / 'plg_editors-xtd_wayfin.zip', extra=(lic,))
    # Everything in the install zip except script.php: (path in zip, file on disk).
    members = [
        ('pkg_wayfin.xml', ROOT / 'pkg_wayfin.xml'),
        ('LICENSE.txt', lic),
        ('README.md', ROOT / 'README.md'),
        ('language/en-GB/pkg_wayfin.sys.ini', ROOT / 'language/en-GB/pkg_wayfin.sys.ini'),
        ('packages/mod_wayfin.zip', stage / 'mod_wayfin.zip'),
        ('packages/plg_editors-xtd_wayfin.zip', stage / 'plg_editors-xtd_wayfin.zip'),
    ]
    pkg = DIST / f'pkg_wayfin-{version}.zip'
    with zipfile.ZipFile(pkg, 'w', zipfile.ZIP_DEFLATED) as z:
        for name, path in members:
            z.write(path, name)
        z.writestr('script.php', fill_expected(members))
    for f in stage.iterdir():
        f.unlink()
    stage.rmdir()

    # Source archive: everything needed to rebuild, plus the demo page.
    src = DIST / f'wayfin-{version}-source.zip'
    with zipfile.ZipFile(src, 'w', zipfile.ZIP_DEFLATED) as z:
        for p in sorted(ROOT.rglob('*')):
            rel = p.relative_to(ROOT)
            if p.is_dir() or rel.parts[0] in ('dist', 'node_modules', '__pycache__', '.git', '.gitignore', 'docs'):
                continue
            z.write(p, f'wayfin/{rel.as_posix()}')
    return pkg, src


def publish(pkg):
    here = os.environ.get('CFD_UPDATES') or str(ROOT.parent / 'cfd-updates')
    if not Path(here, 'cfd_update.py').is_file():
        print(f'• Update server skipped: no cfd_update.py in {here} (set CFD_UPDATES to its folder).')
        return
    sys.path.insert(0, here)
    import cfd_update  # noqa: E402  (lives in the cfd-updates folder)
    cfd_update.release('pkg_wayfin', str(pkg))
    print('✓ Update server files written by cfd_update.release()')


def main():
    version = check_versions()
    check_css_order((MOD / 'media/css/wayfin.css').read_text(encoding='utf-8'), 'wayfin.css')
    btn = (PLG / 'media/js/wayfin-button.js').read_text(encoding='utf-8')
    check_css_order(re.search(r'const CSS_TEXT = `(.*?)`;', btn, re.S).group(1), 'wayfin-button.js styles')
    print('✓ CSS properties in order')
    if '--no-min' not in sys.argv:
        minify()
    check_stray()
    pkg, src = build_zips(version)
    size = pkg.stat().st_size
    print(f'✓ {pkg.relative_to(ROOT)}  ({size / 1024:.1f} KB)')
    print(f'✓ {src.relative_to(ROOT)}')
    publish(pkg)
    print('\nTools page:')
    print(f'  Version      {version}')
    print(f'  Download     {size / 1024:.0f} KB (pkg_wayfin-{version}.zip)')
    print(f'  Needs        Joomla 5 and 6, PHP {PHP_MIN}+')


if __name__ == '__main__':
    main()
