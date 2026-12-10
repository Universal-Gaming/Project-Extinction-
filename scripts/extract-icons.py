from pathlib import Path
import hashlib, zipfile, struct
root = Path(__file__).resolve().parents[1]
archive = root / 'Project-Extinction-Icons.zip'
assert hashlib.sha256(archive.read_bytes()).hexdigest() == '34361f496f9516fb97c82ba9540d56ce5dc6653a2b93b23264706e624b1ef344'
sizes = (32,48,96,192,256,512,1024)
with zipfile.ZipFile(archive) as z:
    assert z.testzip() is None
    assert set(z.namelist()) == {'icon.ico'} | {f'icon-{s}.png' for s in sizes}
    def put(name, dest):
        data = z.read(name)
        p = root / dest
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_bytes(data)
    for s in sizes:
        name = f'icon-{s}.png'
        data = z.read(name)
        assert data[:8] == b'\x89PNG\r\n\x1a\n'
        assert struct.unpack('>II', data[16:24]) == (s,s)
    assert z.read('icon.ico')[:4] == b'\x00\x00\x01\x00'
    put('icon.ico','apps/windows/build/icon.ico')
    put('icon-256.png','apps/windows/icon.png')
    for density, size in [('mdpi',48),('hdpi',96),('xhdpi',96),('xxhdpi',192),('xxxhdpi',192)]:
        put(f'icon-{size}.png',f'apps/android/app/src/main/res/mipmap-{density}/extinction_launcher.png')
    put('icon-512.png','apps/android/app/src/main/res/drawable-nodpi/extinction_splash.png')
    for name in ['icon.ico','icon-32.png','icon-192.png','icon-512.png']:
        put(name,'assets/icons/'+name)
print('Approved icon archive verified and extracted')
