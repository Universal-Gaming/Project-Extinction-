from pathlib import Path
from html.parser import HTMLParser
import json
import xml.etree.ElementTree as ET
URL = 'https://universal-gaming.github.io/Project-Extinction-/'
class Head(HTMLParser):
    def __init__(self):
        super().__init__()
        self.meta = {}
        self.canonical = []
        self.ld = []
        self.in_ld = False
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == 'meta':
            self.meta[a.get('name', a.get('property'))] = a.get('content')
        if tag == 'link' and a.get('rel') == 'canonical':
            self.canonical.append(a.get('href'))
        if tag == 'script' and a.get('type') == 'application/ld+json':
            self.in_ld = True
    def handle_endtag(self, tag):
        if tag == 'script': self.in_ld = False
    def handle_data(self, data):
        if self.in_ld: self.ld.append(data)
for file in ('index.html','index-assets.html','project-extinction-single-file.html'):
    p = Head()
    p.feed(Path(file).read_text())
    assert p.canonical == [URL]
    assert p.meta['robots'].startswith('index, follow')
    assert p.meta['og:image'] == URL + 'assets/icons/icon-512.png'
    assert json.loads(''.join(p.ld))['url'] == URL
assert ET.parse('sitemap.xml').find('.//{http://www.sitemaps.org/schemas/sitemap/0.9}loc').text == URL
print('SEO metadata and sitemap validated')
