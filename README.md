# Mingchao Xu — Personal Homepage

An English, responsive academic homepage for [mingchaoxu.github.io](https://mingchaoxu.github.io/).

## Structure

- `index.html` — academic profile, news, selected projects, publications, experience, and education
- `styles.css` — light academic left-rail dossier layout with responsive desktop and mobile views
- `script.js` — mobile navigation drawer, active section tracking, and publication figure hover preview
- `assets/mingchao-xu.jpg` — current profile photo
- `assets/icons/` — local contact icons for email, Google Scholar, and GitHub

The site is plain HTML, CSS, and JavaScript. It requires no package installation or build step and can be deployed directly from the repository root with GitHub Pages.

## Publication figures

Publication cards use a side-by-side layout on desktop and a compact figure strip on mobile. Hover or tab to a thumbnail for a larger preview, press Escape to dismiss it, or select the thumbnail to open the full-size image.

- `MambaSEE/assets/teaser-preview.webp` — MambaSEE, Figure 1. The full-size teaser is at `MambaSEE/assets/teaser.jpg`.
- `assets/see-challenge-low-light-comparison.png` — [SEE Challenge, Figure 2](https://arxiv.org/html/2609.29347v1#S3.F2), cropped to the low-to-normal comparison.
- `assets/event-imaging-survey-overview.svg` — [From Events to Enhancement, Figure 1](https://arxiv.org/html/2505.05488v2#S1.F1), Yunfan Lu et al., [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

## Analytics

Both `index.html` and `MambaSEE/index.html` use [GoatCounter](https://mingchaoxu.goatcounter.com/) for lightweight, cookie-free pageview analytics.

## Privacy decision

The source resumes contain a phone number. It is intentionally not included on the public website. The CV is described as available by email rather than being published with private contact details.

## Local preview

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`.
