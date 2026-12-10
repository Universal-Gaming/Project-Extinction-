from pathlib import Path
import hashlib, zipfile
from PIL import Image
from io import BytesIO
archive = Path('Project-Extinction-Icons.zip')
assert hashlib.sha256(archive.read_bytes()).hexdigest() == '34361f496f9516fb97c82ba9540d56ce5dc6653a2b93b23264706e624b1ef344'
out = Path('assets/icons')
out.mkdir(parents=True, exist_ok=True)
with zipfile.ZipFile(archive) as z:
    assert z.testzip() is None
    for name, size in [('icon.ico',None),('icon-32.png',32),('icon-192.png',192),('icon-512.png',512)]:
        data = z.read(name)
        with Image.open(BytesIO(data)) as im:
            if size: assert im.size == (size,size) and im.format == 'PNG'
            else: assert im.format == 'ICO'
            im.verify()
        (out / name).write_bytes(data)
print('Approved website icons extracted and validated')
