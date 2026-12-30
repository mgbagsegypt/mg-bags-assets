# MG Bags product images

Photos and brand files for the MG Bags school bags / kids bags site.

Live site: https://mgbagsegypt.github.io/mg-bags-assets/

The site reads this repo. Upload a product folder with photos inside its brand folder and the
product shows up on the site by itself: in its brand's block, in «وصل حديثًا» (newest first) and
in the المتجر (shop) grid. No code changes, no page editing.

## The folder layout

```
brands/
  lenz/
    README.md          <- one readme per brand
    2006/              <- one folder per product, named with the model code
      01.jpg           <- the photos, numbered in the order they should show
      02.jpg
      03.jpg
      info.json        <- optional: name and category
    BAG-01/
      01.jpg
```

Three levels, nothing else:

| Level | What it is | Example |
| --- | --- | --- |
| `brands/<brand-slug>/` | One folder per brand. Brand logo goes here as `logo.png`. | `brands/lenz/` |
| `brands/<brand-slug>/<MODEL-CODE>/` | One folder per product. The folder name is the model code shown on the site. | `brands/lenz/2006/` |
| photos inside it | `01.jpg`, `02.jpg`, `03.jpg` … in display order | `brands/lenz/2006/01.jpg` |

### Image rules

- Web-optimised before upload: max 1600px on the longest side.
- `jpg`, `webp`, `png` or `avif`. One photo per file.
- Number them from `01`. The number is the display order (01 is the card photo).
- Don't rename or renumber a photo once it is on the site.

## Naming a product: name and category

By default the site uses the folder name (the model code) as the product name and puts the bag in
شنط ظهر (backpack). To give a product a real name and the right category, drop an `info.json`
inside its folder next to the photos:

```json
{
  "name": "شنطة لابتوب لينز رمادي",
  "category": "laptop"
}
```

- `name` — what shows on the card. Without it, the card shows the code.
- `category` — one of `laptop`, `backpack`, `school`, `handbag`, `crossbody`. Without it, `backpack`.
  Arabic labels work too: `شنط لاب توب`, `شنط ظهر`, `شنط مدارس`, `شنط يد`, `شنط كروس`.
- Both fields are optional. A folder with photos and no `info.json` is a complete product.

The folder name is always the model code, so the WhatsApp button always carries the right code.
A folder with no photos in it is ignored until photos are added.

## What appears on the site

- **وصل حديثًا** (home page): the new products first, newest upload at the top.
- **The brand's block** under تسوق بالبراند on the home page, under the brand's name.
- **المتجر** (shop.html): the product joins the grid, and the type filter
  (شنط ظهر / شنط مدارس / شنط لاب توب / شنط يد) works on it from its category.

The list is read from the public GitHub API and cached in the browser for 10 minutes, so a fresh
upload can take up to ~10 minutes to appear (a normal reload, or a hard reload, is enough after that).
If GitHub's API is slow or rate-limited the site keeps showing what it already has; it never breaks.

## brands/

| Brand | Folder |
| --- | --- |
| Golden Wolf | `brands/golden-wolf/` |
| Rahala | `brands/rahala/` |
| Chantria | `brands/chantria/` |
| Meinali | `brands/meinali/` |
| Arctic Hunter Egypt | `brands/arctic-hunter-egypt/` |
| PROTECT | `brands/protect/` |
| Haven Satchels | `brands/haven-satchels/` |
| V Case Special Bags | `brands/v-case-special-bags/` |
| Elite | `brands/elite/` |
| LENZ | `brands/lenz/` |
| CoolBell | `brands/coolbell/` |
| POSO | `brands/poso/` |
| Latin Sheep | `brands/latin-sheep/` |
| CAT | `brands/cat/` |

A new brand is a new folder under `brands/`. Its products show up the same way; the brand name is
taken from the folder name (`latin-sheep` → Latin Sheep) until a brand tile exists for it on the
home page.

## The site files are not upload folders

The live website is served by GitHub Pages straight from the repo root. These files are the site
itself. Don't move, rename or delete them:

- `index.html`, `shop.html`, `about.html`, `contact.html`
- `bag-01.html` … `bag-04.html` and `model-*.html` — one page per model
- `offline.html`, `manifest.webmanifest`, `sw.js`, `robots.txt`, `.nojekyll`
- `assets/` — CSS, JS, fonts, and the images the pages use today (`assets/img/`)
- `icons/` — app icons

If one of these moves, the page that links to it 404s.

## Direct image URLs

Files are served straight from this repo, for example:
`https://mgbagsegypt.github.io/mg-bags-assets/brands/lenz/2006/01.jpg`

---

## بالعربي

صور المنتجات والبراندات لموقع MG Bags.

الموقع بيقرأ الريبو ده. ارفع فولدر المنتج بصوره جوه فولدر البراند، والمنتج يظهر لوحده على الموقع:
في قسم البراند، وفي «وصل حديثًا» (الأحدث الأول)، وفي المتجر.

### شكل الفولدرات

```
brands/<اسم-البراند>/<كود-الموديل>/01.jpg, 02.jpg, 03.jpg …
```

- `brands/<اسم-البراند>/` — فولدر لكل براند، ولوجو البراند هنا باسم `logo.png`.
- `brands/<اسم-البراند>/<كود-الموديل>/` — فولدر لكل منتج، واسم الفولدر هو الكود اللي يظهر على الموقع.
- الصور جوه فولدر المنتج مرقّمة من `01`. الرقم هو ترتيب العرض، و`01` هي صورة الكارت.
- الصور محسّنة للويب: أقصى طول 1600px، وصيغة `jpg` أو `webp` أو `png` أو `avif`.

### اسم المنتج والقسم

من غير أي ملف إضافي، الموقع بياخد اسم الفولدر (الكود) كاسم للمنتج، وبيحطه في «شنط ظهر».

لو عايز اسم حقيقي وقسم صح، حط ملف `info.json` جوه فولدر المنتج جنب الصور:

```json
{
  "name": "شنطة لابتوب لينز رمادي",
  "category": "laptop"
}
```

- `name` — الاسم اللي يظهر على الكارت. من غيره يظهر الكود.
- `category` — واحدة من: `laptop`, `backpack`, `school`, `handbag`, `crossbody`
  (أو بالعربي: `شنط لاب توب`, `شنط ظهر`, `شنط مدارس`, `شنط يد`, `شنط كروس`). من غيرها الافتراضي `backpack`.
- الاتنين اختياريين. فولدر فيه صور ومن غير `info.json` منتج كامل.

اسم الفولدر دايمًا هو كود الموديل، عشان زرار واتساب يبعت الكود الصح.
فولدر من غير صور مش بيتحسب منتج لحد ما تحط صور.

### المنتج يظهر فين

- **وصل حديثًا** في الرئيسية: الأحدث فوق.
- **قسم البراند** تحت «تسوق بالبراند» في الرئيسية، باسم البراند.
- **المتجر**: المنتج يدخل الجريد، وفلتر الأقسام يشتغل عليه حسب الـ category.

القائمة بتتقرأ من GitHub API وبتتخزن في المتصفح 10 دقايق، فالتحديث ممكن ياخد لحد ~10 دقايق
بعد الرفع. لو GitHub بطيء أو رفض الطلبات، الموقع بيفضل شغال زي ما هو ومش بيبوظ.

### ملاحظات

- ملفات الموقع نفسه (`index.html`, `shop.html`, `model-*.html`, `bag-*.html`, `assets/`, `icons/`)
  هي الموقع المباشر، ممنوع نقلها أو حذفها.
- براند جديد = فولدر جديد جوه `brands/`، ومنتجاته تظهر بنفس الطريقة.
