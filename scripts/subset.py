"""Produce a renamed OFL subset with all Hangul syllables used in our Korean interface."""
from pathlib import Path
import sys
import re

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root / "checks-local/font-deps"))
from fontTools import subset
from fontTools.ttLib import TTFont

assets = root / "src/assets"
fonts = assets / "fonts"
source = fonts / "PretendardVariable.woff2"
font = TTFont(source, recalcTimestamp=False)

corpus = ''.join(p.read_text(encoding="utf-8") for p in (root / "src").rglob('*')
                 if p.suffix in ('.mjs','.js','.json','.css'))
common = ''.join(map(chr,range(32,255))) + '℃㎡₩€¥£©−←↑↓→·…¡×½±“”‘’※–—✓☐☑①②③④⑤'
glyphs = set(map(ord,corpus+common))
opt = subset.Options()
opt.name_IDs = ['*']
opt.name_languages = ['*']
opt.name_legacy = True
opt.recalc_timestamp = False
s = subset.Subsetter(options=opt)
s.populate(unicodes=glyphs)
s.subset(font)
family = 'Hankan UI'
for record in font['name'].names:
    if record.nameID in (0,8,9,11,12,13,14):
        continue
    old = record.toUnicode()
    new = re.sub(r'Pretendard(?: ?Variable)?|프리텐다드(?: ?가변)?', family, old, flags=re.I)
    if record.nameID in (1,4,16,21): new = family
    if record.nameID in (6,25): new = 'HankanUI'
    if record.nameID==3: new = 'HankanUI:Subset:1.0'
    if old!=new:
        record.string = new.encode(record.getEncoding())
if 'fvar' in font:
    for instance in font['fvar'].instances:
        instance.postscriptNameID = 0xFFFF
target=fonts/'HankanUI.woff2'
font.flavor='woff2'
font.save(target)
check = TTFont(target)
missing = [chr(u) for u in glyphs if 0xAC00<=u<=0xD7A3 and u not in check.getBestCmap()]
assert not missing,missing
assert check['name'].getBestFamilyName()==family
print('Hankan UI',len(check.getBestCmap()),'characters.',source.stat().st_size,'to',target.stat().st_size,'bytes.')
tmp = root / 'checks-local'
tmp.mkdir(exist_ok=True)
from fontTools.varLib.instancer import instantiateVariableFont
for weight in (520,800):
    static = instantiateVariableFont(font,{'wght':weight},inplace=False)
    static.flavor=None
    static.save(tmp / ('HankanUI-'+str(weight)+'.ttf'))
