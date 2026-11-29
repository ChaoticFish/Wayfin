import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page()
    pg.goto('file://'+__import__('os').path.abspath('wayfin-cheat-sheet.html')); pg.wait_for_timeout(500)
    # overflow check: last child bottom vs page bottom
    print(pg.evaluate("""[...document.querySelectorAll('.page')].map(pg=>{const r=pg.getBoundingClientRect();let m=0;pg.querySelectorAll(':scope > *:not(.foot)').forEach(c=>{m=Math.max(m,c.getBoundingClientRect().bottom)});return [Math.round(r.height),Math.round(m-r.top)]})"""))
    pg.pdf(path='Wayfin-Cheat-Sheet-Writing-Pages-1.4.1.pdf',format='Letter',print_background=True,margin={'top':'0','bottom':'0','left':'0','right':'0'})
