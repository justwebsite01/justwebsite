# Tracking audit

## Baseline (before changes)

Audit covers every `.html` file in the repository, including legacy/alias pages, the
offline page, the Google verification endpoint, and `screw-driver/index.html`.
“GTM head” means the GTM-T4ZG63FK loader is in `<head>`; “body noscript” means the
matching iframe is the first non-whitespace content after `<body>`. Direct Google
tag counts include `gtag.js` and `analytics.js` references; they do not count the
GTM loader. JSON-LD types are the distinct `@type` strings found in script blocks.

| HTML file | GTM head | Body noscript | Direct/legacy Google tags | Search Console meta | JSON-LD types present |
|---|---:|---:|---:|---:|---|
| `blog.html` | Yes | Yes | 1 | No | BreadcrumbList |
| `cheque-bounce-lawyer-pune.html` | Yes | Yes | 1 | No | LegalService, FAQPage, BreadcrumbList |
| `civil-litigation-pune.html` | Yes | Yes | 1 | No | WebPage, WebSite, LegalService, Person, BreadcrumbList, FAQPage |
| `constitutionforkids_eng.html` | Yes | Yes | 1 | No | None |
| `constitutionforkids_mar.html` | Yes | Yes | 1 | No | None |
| `consumer-protection-Lawyers-Pune.html` | No | No | 0 | No | LegalService, BreadcrumbList, FAQPage |
| `criminal-law.html` | Yes | No | 1 | No | WebPage, LegalService, BreadcrumbList, FAQPage |
| `cyber-fraud-recovery.html` | Yes | Yes | 1 | No | WebPage, WebSite, LegalService, Organization, BreadcrumbList, FAQPage |
| `family-law.html` | Yes | Yes | 1 | No | LegalService, BreadcrumbList |
| `googleb6b49013d83e7f93.html` | No | No | 0 | No | None |
| `hindu-succession-share-calculator.html` | Yes | Yes | 1 | Yes | BreadcrumbList, Service, LegalService, FAQPage |
| `index.html` | Yes | Yes | 1 | Yes | PostalAddress, GeoCoordinates, OpeningHoursSpecification, OfferCatalog, Offer, Service, ContactPoint, Person, QuantitativeValue, WebSite, WebPage, ReadAction, BreadcrumbList, EducationalOccupationalCredential, Organization, GovernmentOrganization, FAQPage |
| `leave-license-service.html` | Yes | Yes | 1 | No | Organization, ContactPoint, PostalAddress, LegalService, GeoCoordinates, City, BreadcrumbList, Service, AdministrativeArea, WebPage, FAQPage |
| `maharashtra-stamp-duty-calculator.html` | No | No | 0 | No | None |
| `maharashtra-stampduty-estimator.html` | Yes | Yes | 1 | No | BreadcrumbList, Service, Organization, PostalAddress, State, FAQPage |
| `maharshtra-stampduty-estimator.html` | No | No | 0 | No | None |
| `motor-accident-claim-estimator.html` | Yes | Yes | 1 | No | BreadcrumbList, Service, LegalService, FAQPage |
| `msdr.html` | No | No | 0 | No | None |
| `nia_138_limitation.html` | Yes | No | 1 | No | BreadcrumbList, Service, LegalService, FAQPage |
| `offline.html` | No | No | 0 | No | None |
| `screw-driver/index.html` | No | No | 0 | No | None |
| `succession-heirship.html` | Yes | Yes | 1 | No | LegalService, PostalAddress, City, Country, OfferCatalog, Offer, Service, WebPage, WebSite, BreadcrumbList, FAQPage |

### Baseline findings

- Most primary pages have one GTM container in the head and one direct `gtag.js`
  snippet for measurement ID `G-1BC218HCX9`. That direct Google tag duplicates
  the intended GTM-only installation and must be removed.
- GTM is absent from the consumer-protection page, Google verification endpoint,
  stamp-duty aliases (`maharashtra-stamp-duty-calculator.html`,
  `maharshtra-stampduty-estimator.html`, `msdr.html`), `offline.html`, and the
  independent `screw-driver/index.html` tool.
- The criminal-law and Section 138 pages have a GTM body noscript that is not
  immediately after `<body>`. The consumer-protection page has no matching
  noscript.
- The homepage retains its Search Console verification meta tag. A second such
  meta tag was found on the Hindu succession calculator and is retained pending
  verification of whether it is intentional.
- Existing JSON-LD types are listed above; calculator pages with current
  schemas use legacy `Service`/`LegalService` structures. Preserve those blocks.
- All canonical URLs found use `www.dhendeassociates.com`, but several alias,
  offline, and independent tool pages canonicalize to another path or have no
  canonical. Sitemap membership and canonical consistency will be rechecked
  after implementation.
- Homepage `<title>` is “Dhende Associates | Advocates & Notary in Pune” while
  `og:title` is “Property & Civil Advocates in Pune | Dhende & Associates”.
- Coordinates vary: homepage `18.5275089, 73.8268026`; multiple pages use
  `18.5204, 73.8567`; leave-license pages use `18.5278, 73.8255`.

## After changes

The table below reports the final state. The GTM column is the number of GTM
loader scripts in `<head>`; the noscript column shows its count and whether it
is immediately after `<body>`. Direct/legacy counts cover `gtag.js` and
`analytics.js` references and exclude the GTM loader.

| HTML file | GTM head | Body noscript / immediate | Direct/legacy Google tags | Search Console meta | JSON-LD types present |
|---|---:|---:|---:|---:|---|
| `blog.html` | 1 | 1 / Yes | 0 | No | BreadcrumbList, ListItem |
| `cheque-bounce-lawyer-pune.html` | 1 | 1 / Yes | 0 | No | LegalService, PostalAddress, State, FAQPage, Question, Answer, BreadcrumbList, ListItem |
| `civil-litigation-pune.html` | 1 | 1 / Yes | 0 | No | WebPage, WebSite, LegalService, PostalAddress, City, Person, BreadcrumbList, ListItem, FAQPage, Question, Answer |
| `constitutionforkids_eng.html` | 1 | 1 / Yes | 0 | No | None |
| `constitutionforkids_mar.html` | 1 | 1 / Yes | 0 | No | None |
| `consumer-protection-Lawyers-Pune.html` | 1 | 1 / Yes | 0 | No | LegalService, PostalAddress, BreadcrumbList, ListItem, FAQPage, Question, Answer |
| `criminal-law.html` | 1 | 1 / Yes | 0 | No | WebPage, LegalService, PostalAddress, State, BreadcrumbList, ListItem, FAQPage, Question, Answer |
| `cyber-fraud-recovery.html` | 1 | 1 / Yes | 0 | No | WebPage, WebSite, LegalService, Organization, PostalAddress, City, BreadcrumbList, ListItem, FAQPage, Question, Answer |
| `family-law.html` | 1 | 1 / Yes | 0 | No | LegalService, PostalAddress, State, BreadcrumbList, ListItem |
| `googleb6b49013d83e7f93.html` | 0 | 0 / No | 0 | No | None |
| `hindu-succession-share-calculator.html` | 1 | 1 / Yes | 0 | Yes | BreadcrumbList, ListItem, Service, LegalService, FAQPage, Question, Answer, WebApplication, Offer |
| `index.html` | 1 | 1 / Yes | 0 | Yes | LegalService, LocalBusiness, PostalAddress, GeoCoordinates, OpeningHoursSpecification, OfferCatalog, Offer, Service, ContactPoint, Person, QuantitativeValue, WebSite, WebPage, ReadAction, BreadcrumbList, ListItem, EducationalOccupationalCredential, Organization, GovernmentOrganization, FAQPage, Question, Answer |
| `leave-license-service.html` | 1 | 1 / Yes | 0 | No | Organization, ContactPoint, PostalAddress, LegalService, GeoCoordinates, City, BreadcrumbList, ListItem, Service, AdministrativeArea, WebPage, FAQPage, Question, Answer |
| `maharashtra-stamp-duty-calculator.html` | 1 | 1 / Yes | 0 | No | None |
| `maharashtra-stampduty-estimator.html` | 1 | 1 / Yes | 0 | No | BreadcrumbList, ListItem, Service, Organization, PostalAddress, State, FAQPage, Question, Answer, WebApplication, Offer |
| `maharshtra-stampduty-estimator.html` | 1 | 1 / Yes | 0 | No | None |
| `motor-accident-claim-estimator.html` | 1 | 1 / Yes | 0 | No | BreadcrumbList, ListItem, Service, LegalService, FAQPage, Question, Answer, WebApplication, Offer |
| `msdr.html` | 1 | 1 / Yes | 0 | No | None |
| `nia_138_limitation.html` | 1 | 1 / Yes | 0 | No | BreadcrumbList, ListItem, Service, LegalService, FAQPage, Question, Answer, WebApplication, Offer |
| `offline.html` | 1 | 1 / Yes | 0 | No | None |
| `screw-driver/index.html` | 1 | 1 / Yes | 0 | No | None |
| `succession-heirship.html` | 1 | 1 / Yes | 0 | No | LegalService, PostalAddress, City, Country, OfferCatalog, Offer, Service, WebPage, WebSite, BreadcrumbList, ListItem, FAQPage, Question, Answer |

### After-change findings and exceptions

- Each of the 21 actual HTML documents has exactly one GTM-T4ZG63FK loader in
  `<head>`, one matching noscript immediately after `<body>`, and no direct
  `gtag.js` or `analytics.js`. `googleb6b49013d83e7f93.html` is a raw
  Search Console verification token rather than an HTML document; it was left
  unchanged to preserve verification.
- Consent defaults are denied before GTM loads. Only analytics consent can be
  granted. The centralized delegated tracker emits no URL, query string, link
  text, full phone number, or user-entered form/calculator values.
- All JSON-LD blocks parse as JSON and no page contains duplicate identical
  JSON-LD blocks. Four calculator pages have additive `WebApplication`
  schemas. The blog is currently a “Coming Soon” landing page, not an article;
  no Article schema was invented.
- The homepage title and `og:title` now agree. Existing coordinate metadata
  that was present has been standardized to `18.5275089, 73.8268026`.
- The homepage canonical is the www root URL and is represented by the root
  sitemap entry. Other indexable, canonical pages use the www host and are in
  the sitemap. `blog.html` and `offline.html` are noindex; stamp-duty aliases
  canonicalize to `maharashtra-stampduty-estimator.html` and are excluded from
  the sitemap; `screw-driver/index.html` is noindex and has no canonical; the
  verification token is not a site page.
- `consumer-protection-Lawyers-Pune.html` now has a canonical matching its
  filename and is listed in the sitemap. The existing Google Maps short link
  was used for homepage `sameAs`; it was not independently verified as the
  firm's official Business Profile URL. No LawRato profile was found in the
  repository.
- Analytics wording is explicitly marked as a draft for advocate review. No
  claim is made here that the wording has legal approval.
