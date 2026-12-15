# Business Dreams — English Signature Website

Ready-to-upload static website. English is the only page language.

## Upload to GitHub Pages

1. Extract this ZIP. Open the folder that contains index.html.
2. In your existing repository, replace the old website files with these contents.
3. Delete the old mr and hi folders, their old language pages and the old multilingual instructions. Uploading new files alone does not remove existing folders.
4. Keep .nojekyll at the repository root. Settings > Pages should use your main branch and / (root).
5. Keep the assets, services and blog folders beside index.html. Do not upload only index.html.
6. Wait for the GitHub Pages deployment to finish, then open the website and check the contact links.

The canonical address and sitemap retain the address configured in the supplied website:
https://mybusinessdreams1.github.io/businessdreams-website/

## Update contact details or add an article later

The _source folder holds editable English content and the complete generator. The public website does not need Python or a build server to run.

To rebuild after an edit, use Python 3 and run:
python _source/rebuild.py

Edit _source/content.json: site holds contact details and base_url; posts holds the articles. To add an article, use a unique lowercase hyphenated slug, title, description, summary, category, related service slug and body. Body supports ## headings, paragraphs and simple lists. Rebuilding generates the new article page, Insights list, sitemap and internal links.

For a custom domain later, update site.base_url in _source/content.json, rebuild, then configure the domain and DNS separately. This package does not change DNS or an existing domain.

## Included

- Six main pages, six service detail pages, nine articles, privacy information and an English 404 page.
- Twenty-three portfolio entries with the available live website/profile links.
- Forty-three original client identities in two responsive, accessible logo tickers.
- Original Yami Beauty Parlour and Spa logo displayed prominently.
- Genuine short review screenshots captured directly from Business Dreams' Google profile, linked to the original reviews.
- Responsive layouts, semantic headings, unique metadata, canonicals, sitemap, robots.txt and structured business/service/article data.
- No package prices. Service discussions use call-for-details and tailored-scope wording.

## Contact and form behaviour

hello@businessdreams.in
+91 90 4479 4479 / +91 97 6292 6182

The form prepares a WhatsApp message for the visitor to send. It does not automatically email or store a lead. No analytics tracker is installed.

## Artwork and evidence

Client marks preserve their original proportions and colours. Existing cropped SVG display versions are used to remove excess whitespace; white backgrounds blend into the shared logo surface. The white InkSwap mark has a one-colour display treatment. Opaque coloured badge designs remain part of the original artwork.

Yami Beauty Parlour and Spa and Yami Salon And Spa have separate source entries and profile links. A distinct logo was available for Yami Beauty only. Metro Boys PG and Yami Salon use a text treatment until their own original marks are supplied; no different client's logo is substituted.

The 200+ client and 3+ year figures are owner-supplied. No unsupported aggregate rating or guaranteed ranking is published. Review captures are static excerpts, not a live Google review widget. Original review spelling is preserved.

Original client marks belong to their respective owners. Font licence notices remain in assets.
