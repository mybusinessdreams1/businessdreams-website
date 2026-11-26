from pathlib import Path
from urllib.parse import urlparse
from xml.sax.saxutils import escape
import sys,re
root=Path(__file__).parent
base=sys.argv[1].rstrip('/')+'/'
if urlparse(base).scheme!='https' or not urlparse(base).netloc: raise SystemExit('Use your exact public HTTPS website URL.')
urls=[]
for p in root.rglob('*.html'):
 relative=p.relative_to(root).as_posix()
 url=base+relative
 text=p.read_text()
 text=re.sub(r'<link rel="canonical"[^>]*>|<meta property="og:url"[^>]*>', '', text)
 text=text.replace('</head>',f'<link rel="canonical" href="{escape(url)}"><meta property="og:url" content="{escape(url)}"></head>')
 p.write_text(text)
 urls.append(url)
(root/'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join('<url><loc>'+escape(u)+'</loc></url>' for u in urls)+'</urlset>')
(root/'robots.txt').write_text('User-agent: *\nAllow: /\nSitemap: '+base+'sitemap.xml\n')
print('Configured',len(urls),'pages for',base)
