# MG Bags product images

Product and brand images for the MG Bags school bags / kids bags site.

Live site: https://mgbagsegypt.github.io/mg-bags-assets/

## Where to upload

| Folder | What goes in it |
| --- | --- |
| `brands/<brand-slug>/` | One folder per brand (12 folders). Brand logo as `logo.png`, plus any brand-level images. |
| `models/<MODEL-CODE>/` | One folder per product model (23 folders). That model's photos as `01.jpg`, `02.jpg`, `03.jpg` … in the order they should show on the site. |

Nothing else needs a folder. Put the file in the right folder and it is in the right place.

### Image rules

- Web-optimised before upload: max 1600px on the longest side, jpg or webp.
- One photo per file, numbered from `01`. The number is the display order.
- Don't rename or renumber a photo once the site points at it.

## The site files are not upload folders

The live website is served by GitHub Pages straight from the repo root. These files are the site itself. Don't move, rename or delete them:

- `index.html`, `shop.html`, `about.html`, `contact.html`
- `bag-01.html` … `bag-04.html` and `model-*.html` — one page per model
- `offline.html`, `manifest.webmanifest`, `sw.js`, `robots.txt`, `.nojekyll`
- `assets/` — CSS, JS, fonts, and the images the pages use today (`assets/img/`)
- `icons/` — app icons

If one of these moves, the page that links to it 404s.

## brands/

| Brand | Folder | On the site |
| --- | --- | --- |
| Golden Wolf | `brands/golden-wolf/` | `index.html#brand-golden-wolf` |
| Rahala | `brands/rahala/` | `index.html#brand-rahala` |
| Chantria | `brands/chantria/` | `index.html#brand-chantria` |
| Meinali | `brands/meinali/` | `index.html#brand-meinali` |
| Arctic Hunter Egypt | `brands/arctic-hunter-egypt/` | `index.html#brand-arctic-hunter` |
| PROTECT | `brands/protect/` | `index.html#brand-protect` |
| Haven Satchels | `brands/haven-satchels/` | `index.html#brand-haven` |
| V Case Special Bags | `brands/v-case-special-bags/` | `index.html#brand-v-case` |
| Elite | `brands/elite/` | `index.html#brand-elite` |
| LENZ | `brands/lenz/` | `index.html#brand-lenz` |
| CoolBell | `brands/coolbell/` | `index.html#brand-coolbell` |
| POSO | `brands/poso/` | `index.html#brand-poso` |

## models/

| Code | Folder | Product | Page |
| --- | --- | --- | --- |
| BAG-01 | `models/BAG-01/` | شنطة لابتوب لينز أسود | `bag-01.html` |
| BAG-02 | `models/BAG-02/` | شنطة ظهر هيفن أسود | `bag-02.html` |
| BAG-03 | `models/BAG-03/` | شنطة لابتوب أسود | `bag-03.html` |
| BAG-04 | `models/BAG-04/` | شنطة ظهر هيفن أسود | `bag-04.html` |
| 2000 | `models/2000/` | شنطة مدرسية لاتين شيب موف | `model-2000.html` |
| 2003 | `models/2003/` | شنطة ظهر لاتين شيب أسود | `model-2003.html` |
| 2006 | `models/2006/` | شنطة لابتوب لينز رمادي | `model-2006.html` |
| 2007 | `models/2007/` | شنطة لابتوب لينز أسود | `model-2007.html` |
| 2008 | `models/2008/` | شنطة لابتوب لينز وردي | `model-2008.html` |
| 2009 | `models/2009/` | شنطة لابتوب لينز بيج | `model-2009.html` |
| 20010 | `models/20010/` | شنطة لابتوب لينز أسود | `model-20010.html` |
| 20011 | `models/20011/` | شنطة لابتوب لينز رمادي | `model-20011.html` |
| 20012 | `models/20012/` | شنطة لابتوب لينز أسود | `model-20012.html` |
| 20013 | `models/20013/` | شنطة لابتوب لينز رمادي | `model-20013.html` |
| 20014 | `models/20014/` | شنطة ظهر لينز أسود | `model-20014.html` |
| 20015 | `models/20015/` | شنطة ظهر لينز أسود | `model-20015.html` |
| 3000 | `models/3000/` | شنطة مدرسية لاتين شيب أخضر فاتح | `model-3000.html` |
| CAT-7 | `models/CAT-7/` | شنطة ظهر كات زرقاء | `model-cat-7.html` |
| CAT1-B | `models/CAT1-B/` | شنطة ظهر كات سوداء | `model-cat1-b.html` |
| CAT2-LA | `models/CAT2-LA/` | شنطة لابتوب كات سوداء | `model-cat2-la.html` |
| LAT-5 | `models/LAT-5/` | شنطة ظهر لاتين شيب رمادي وأخضر | `model-lat-5.html` |
| PRO-2005 | `models/PRO-2005/` | شنطة يد بروتكت سوداء بسير معصم | `model-pro-2005.html` |
| PROTECT-20015 | `models/PROTECT-20015/` | شنطة ظهر بروتكت أزرق | `model-protect-20015.html` |

`20015` and `PROTECT-20015` are two different bags that both show the code 20015 on the site, one LENZ and one PROTECT, so they have separate folders.

## Direct image URLs

Files are served straight from this repo, for example:
`https://raw.githubusercontent.com/mgbagsegypt/mg-bags-assets/main/models/BAG-02/01.jpg`

## خريطة المجلدات

- `brands/<اسم-البراند>/` — لوجو البراند هنا باسم `logo.png`، وأي صور على مستوى البراند.
- `models/<كود-الموديل>/` — صور الموديل هنا مرقّمة `01.jpg`, `02.jpg` … بترتيب العرض. صور محسّنة للويب، أقصى طول 1600px، jpg أو webp.
- ملفات الموقع نفسه (`index.html`, `shop.html`, `model-*.html`, `bag-*.html`, `assets/`) هي الموقع المباشر، ممنوع نقلها أو حذفها.
