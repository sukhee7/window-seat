"""Makes the finished game in ../site. Run: python3 build.py (needs Pillow). Edit game.html, wonders.js or lessons.py, never the files in site."""
import json, pathlib, shutil
from PIL import Image
from lessons import LESSONS
here = pathlib.Path(__file__).parent; site = here.parent / 'site'
credits = json.loads((here / 'credits.json').read_text())
shutil.copytree(here / 'static', site, dirs_exist_ok=True); (site / 'photos').mkdir(exist_ok=True)
out, keep = {}, set()
for place, d in LESSONS.items():
    photos = []
    for name, crop, title, fact, alt in d['photos']:
        c = credits[name]; im = Image.open(here / 'photos' / f'{name}.jpg').convert('RGB'); w, h = im.size
        if crop: im = im.crop((int(crop[0]*w), int(crop[1]*h), int(crop[2]*w), int(crop[3]*h)))
        for end, size, q in (('', 1800, 80), ('-small', 1100, 76)):
            j = im.copy(); j.thumbnail((size, size), Image.LANCZOS); f = f'{name}{end}.jpg'; keep.add(f)
            j.save(site / 'photos' / f, quality=q, optimize=True, progressive=True)
        photos.append(dict(file=name, title=title, fact=fact, alt=alt, by=c['by'], page=c['page'], licence=c['licence'], licenceUrl=c['url'], change='cropped and resized' if crop else 'resized'))
    quiz = []
    for photo, ask, answers, right, hint, why in d['quiz']:
        assert photo < len(photos) and right < len(answers), (place, ask)
        quiz.append(dict(photo=photo, ask=ask, answers=answers, right=right, hint=hint, why=why))
    out[place] = dict(photos=photos, quiz=quiz)
for f in (site / 'photos').iterdir():
    if f.name not in keep: f.unlink()
s = (here / 'game.html').read_text()
for mark in ('<!--PHOTOS-->', '/*WONDERS*/'): assert s.count(mark) == 1, mark
s = s.replace('/*WONDERS*/', (here / 'wonders.js').read_text())
s = s.replace('<!--PHOTOS-->', '<script>window.LESSONS=' + json.dumps(out, ensure_ascii=False).replace('</', '<\\/') + '</script>')
(site / 'index.html').write_text(s)
print('page', len(s) // 1000, 'KB; whole site', round(sum(f.stat().st_size for f in site.rglob('*') if f.is_file()) / 1e6, 1), 'MB')
