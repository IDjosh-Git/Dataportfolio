from pathlib import Path
from bs4 import BeautifulSoup
from urllib.parse import urlparse,unquote
root=Path(__file__).resolve().parents[1]/'public'
errors=[]
for html in root.rglob('*.html'):
 soup=BeautifulSoup(html.read_text(errors='replace'),'html.parser')
 for tag,attr in [('script','src'),('link','href'),('img','src'),('source','src')]:
  for el in soup.select(f'{tag}[{attr}]'):
   s=el[attr].strip(); p=urlparse(s)
   if not s or p.scheme or p.netloc or s.startswith('#') or s.startswith('data:') or s.startswith('//'):continue
   path=(root/unquote(p.path).lstrip('/')) if s.startswith('/') else (html.parent/unquote(p.path))
   if not path.is_file():errors.append((str(html.relative_to(root)),s))
print('Missing local assets',len(errors))
for e in errors[:80]:print(*e)
