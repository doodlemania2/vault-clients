# TDP Vault web client (fork notes)

Working product name: **TDP Vault** (placeholder, will change). In the web app it lives in the
English locale (`src/locales/en/messages.json`) plus a few static files (`src/index.html`,
`src/404.html`, `src/manifest.json`, `src/connectors/*.html`).
This is a fork of Bitwarden's open source clients (GPL-3.0). We have no trademark rights in "Bitwarden".
The attribution line is the `gplAttribution` message ("Based on Bitwarden's open source clients (GPL-3.0)").
Keep file license headers.

## Server

One server: https://pw.thedoodleproject.com (help placeholder: https://pw.thedoodleproject.com/help).

## Build

`build:oss` is the only supported web build:

```
cd apps/web
npm run build:oss                       # development bundle
npm run build:oss:selfhost:prod         # production bundle (ENV=selfhosted, NODE_ENV=production)
```

Do not use `build:bit*` or `dist:bit*` (they pull in `bitwarden_license`).

## What a later wave must do

- Point `config/*.json` (API, identity, icons, events, notifications, scim) and the CSP in
  `webpack.base.js` at pw.thedoodleproject.com; drop the cloud/EU/QA configs.
- Replace remaining `bitwarden.com` / `.net` / `.eu` links (contact, pricing, products, download,
  blog) and `src/connectors/common.ts` host logic.
- Hide paid-plan, billing, subscription, Families/Teams/Enterprise and Secrets Manager screens.
- Replace logos and icons (`src/images/icons/*`, `src/images/logo*`, favicon.ico, `theme_color`
  `#175DDC` in index.html, manifest.json, browserconfig.xml).
- Review `src/app-id.json` and `src/apple-app-site-association` (Bitwarden app IDs).
- Delete the non-English locales; surface `gplAttribution` in an About/footer view.
