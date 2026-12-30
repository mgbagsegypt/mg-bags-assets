# MG Bags — صور المنتجات ومجلدات الرفع

صور المنتجات والبراندات لموقع MG Bags (شنط مدارس، شنط ظهر، شنط لاب توب، شنط يد).

الموقع المباشر: https://mgbagsegypt.github.io/mg-bags-assets/

الموقع بيقرا الريبو ده لوحده. انت بس بترفع فولدر المنتج بصوره جوه القسم جوه البراند، والمنتج
بيظهر على الموقع من غير أي تعديل في الكود.

---

## شكل الفولدرات — تلات مستويات

```
brands/
  lenz/                              ← البراند
    README.md
    شنطة يد/
      README.md
    شنطة ظهر/
      README.md
      20014 شنطة ظهر لينز أسود/      ← المنتج
        01.jpg
        02.jpg
        03.jpg
        README.md
    شنطة لاب توب/
      README.md
      2006 شنطة لابتوب لينز رمادي/
        01.jpg
    شنطة مدارس/
      README.md
    شنطة كروس/
      README.md
```

| المستوى | إيه هو | مثال |
| --- | --- | --- |
| `brands/<البراند>/` | فولدر لكل براند. اللوجو هنا باسم `logo.png`. | `brands/lenz/` |
| `brands/<البراند>/<القسم>/` | فولدر لكل قسم. **هو اللي بيحدد نوع الشنطة.** | `brands/lenz/شنطة يد/` |
| `brands/<البراند>/<القسم>/<كود + اسم الشنطة>/` | فولدر المنتج. | `brands/lenz/شنطة يد/LAT-5 شنطة رحالة/` |
| الصور جوه فولدر المنتج | `01.jpg`, `02.jpg`, `03.jpg` … بترتيب العرض | `…/LAT-5 شنطة رحالة/01.jpg` |

جوه كل براند فيه الخمس أقسام دي جاهزة (فاضية أو فيها منتجات)، فمش محتاج تعمل فولدرات:

`شنطة يد` · `شنطة ظهر` · `شنطة لاب توب` · `شنطة مدارس` · `شنطة كروس`

## اسم فولدر المنتج: الكود + اسم الشنطة

اسم الفولدر = **الكود** (أول كلمة) بعده **اسم الشنطة** بالعربي:

```
LAT-5 شنطة رحالة
CAT-7 شنطة ظهر
2006 شنطة لابتوب لينز رمادي
```

- **الكود** = أول كلمة في اسم الفولدر. بيظهر على الكارت، وبيتبعت لوحده في رسالة واتساب.
  الموقع بيحوّله لحروف كابيتال، فـ`lat-5` و`LAT-5` نفس الحاجة.
- **اسم الشنطة** = باقي اسم الفولدر. هو اللي بيظهر على الكارت.
- لو حطيت الكود بس من غير اسم، الاسم بيبقى هو الكود.

## القسم: من اسم فولدر القسم

نوع الشنطة بيتحدد من **اسم فولدر القسم** اللي جواه المنتج، مش من اسم المنتج:

| فولدر القسم | نوع الشنطة على الموقع |
| --- | --- |
| `شنطة يد` | شنط يد |
| `شنطة ظهر` | شنط ظهر |
| `شنطة لاب توب` | شنط لاب توب |
| `شنطة مدارس` | شنط مدارس |
| `شنطة كروس` | شنط كروس |

بيتقبل أي طريقة كتابة للقسم: `شنطة يد` أو `شنط يد`، بـ`ال` أو من غيرها، وكذلك الإنجليزي
(`handbag`, `backpack`, `laptop`, `school`, `crossbody`). يعني `شنط يد` و`Handbag` و`شنطة اليد`
كلهم قسم شنط يد.

## الصور

- محسّنة للويب: أقصى طول 1600px.
- `jpg` أو `webp` أو `png` أو `avif`. صورة واحدة في كل ملف.
- مرقّمة من `01`. الرقم هو ترتيب العرض، و`01` هي صورة الكارت.
- متغيّرش ترقيم صورة بعد ما نزلت على الموقع.
- فولدر من غير صور مش بيتحسب منتج لحد ما تحط صور.

## اختياري: `info.json`

مش محتاجه في الحالة العادية. لو عايز تغيّر الاسم أو القسم، حط `info.json` جنب الصور:

```json
{ "name": "شنطة يد جلد أسود", "category": "handbag" }
```

- `name` — يغيّر الاسم اللي في اسم الفولدر.
- `category` — يغيّر القسم: `handbag`, `backpack`, `laptop`, `school`, `crossbody`.

## المنتج بيظهر فين

- **صفحة البراند** (`brand.html?brand=<البراند>`) — كل منتجات البراند، مقسّمة بالقسم.
- **«وصل حديثًا»** في الرئيسية — الأحدث فوق.
- **المتجر** (`shop.html`) — كل المنتجات، كل براند في قسم لوحده.
- **قسمه** (`shop.html?type=handbag` مثلاً) — كل منتجات القسم من كل البراندات، كل براند بعنوانه.

القائمة بتتقرأ من GitHub API وبتتخزن في المتصفح 10 دقايق، فالتحديث ممكن ياخد لحد ~10 دقايق
بعد الرفع (عمل reload بعدها كفاية). لو GitHub بطيء أو رفض الطلبات، الموقع بيفضل شغال زي ما هو.

## البراندات

| البراند | الفولدر |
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

براند جديد = فولدر جديد جوه `brands/`، وجواه نفس الخمس أقسام. منتجاته تظهر بنفس الطريقة،
واسم البراند بييجي من اسم الفولدر (`latin-sheep` → Latin Sheep).

## ملفات الموقع — متتحركش

الموقع بيتقدّم من GitHub Pages من جذر الريبو. الملفات دي هي الموقع نفسه:

- `index.html`, `shop.html`, `brand.html`, `about.html`, `contact.html`
- `bag-01.html` … `bag-04.html` و `model-*.html` — صفحة لكل موديل
- `offline.html`, `manifest.webmanifest`, `sw.js`, `robots.txt`, `.nojekyll`
- `assets/` — التصميم والسكربتات والخطوط وصور الموقع (`assets/img/`)
- `icons/` — أيقونات التطبيق

لو واحد منهم اتنقل أو اتغير اسمه، الصفحة اللي بتشاور عليه بتضرب 404.

---

# English

Product photos and brand folders for the MG Bags site.

Live site: https://mgbagsegypt.github.io/mg-bags-assets/

The site reads this repo by itself. Drop a product folder with its photos inside a category
folder inside a brand folder and the product appears on the site. No code changes.

## The tree — three levels

```
brands/<brand-slug>/<category>/<CODE + product name>/01.jpg, 02.jpg, 03.jpg …
```

| Level | What it is | Example |
| --- | --- | --- |
| `brands/<brand-slug>/` | One folder per brand. Brand logo here as `logo.png`. | `brands/lenz/` |
| `brands/<brand-slug>/<category>/` | One folder per category. **This sets the bag type.** | `brands/lenz/شنطة يد/` |
| `brands/<brand-slug>/<category>/<folder>/` | One folder per product. | `brands/lenz/شنطة يد/LAT-5 شنطة رحالة/` |
| photos inside it | `01.jpg`, `02.jpg`, `03.jpg` … in display order | `…/01.jpg` |

Every brand folder already has the five category folders, empty or not:
`شنطة يد` (handbag), `شنطة ظهر` (backpack), `شنطة لاب توب` (laptop), `شنطة مدارس` (school),
`شنطة كروس` (crossbody).

## The product folder name

The folder name is the **code** (first word) followed by the **Arabic product name**:

```
LAT-5 شنطة رحالة
CAT-7 شنطة ظهر
2006 شنطة لابتوب لينز رمادي
```

- The first word is the code. It is shown on the card and sent on its own in the WhatsApp message.
  It is uppercased, so `lat-5` and `LAT-5` are the same product.
- The rest of the folder name is the product name shown on the card.
- A folder named with the code only uses the code as its name.

## The category comes from the category folder

The bag type comes from the category folder the product sits in, never from the product name.
`شنطة يد`, `شنط يد`, `شنطة اليد` and `Handbag` all mean the same category, as do the English
slugs `handbag`, `backpack`, `laptop`, `school`, `crossbody`.

## Images

- Web-optimised: max 1600px on the longest side.
- `jpg`, `webp`, `png` or `avif`. One photo per file.
- Number them from `01`. The number is the display order and `01` is the card photo.
- Don't rename or renumber a photo once it is on the site.
- A folder with no photos is not a product yet.

## Optional `info.json`

Not needed normally. To override the name or the category, put `info.json` next to the photos:

```json
{ "name": "شنطة يد جلد أسود", "category": "handbag" }
```

## Where a product appears

- **Its brand's page** (`brand.html?brand=<slug>`) — everything in that brand, grouped by category.
- **«وصل حديثًا»** on the home page — newest upload first.
- **المتجر** (`shop.html`) — every product, grouped by brand.
- **Its category** (`shop.html?type=handbag`) — every product of that category across all brands,
  grouped by brand on one page.

The list is read from the public GitHub API and cached in the browser for 10 minutes, so a fresh
upload can take up to ~10 minutes to appear. If GitHub's API is slow or rate-limited the site keeps
showing what it already has; it never breaks.

## The site files are not upload folders

The live website is served by GitHub Pages from the repo root: `index.html`, `shop.html`,
`brand.html`, `about.html`, `contact.html`, `bag-*.html`, `model-*.html`, `offline.html`,
`manifest.webmanifest`, `sw.js`, `robots.txt`, `.nojekyll`, `assets/`, `icons/`. Don't move, rename
or delete them: the page that links to one of them would 404.
