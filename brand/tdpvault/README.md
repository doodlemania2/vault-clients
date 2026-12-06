# TDPVault brand mark

TDPVault is a free, open-source, hosted password manager from The Doodle Project.

## Concept

A hexagon with a keyhole (round 2, option 2 in `vault-site/brand/round2`, chosen by Derek 2026-12-06). The hexagon is the
vault; the amber keyhole is the one thing you open it with. Ink Teal and Lamp Amber, with a paper-coloured hexagon on dark.

This is original work. It uses a plain hexagon and a keyhole. It has no Bitwarden elements: no shield,
no split-shield, no keys-in-shield, and none of Bitwarden's colours, geometry or lettering. The wordmark is live text in a
system font stack, not traced from any brand's letterforms.

## Files

| File                       | Use                                                                        |
| -------------------------- | -------------------------------------------------------------------------- |
| `mark.svg`                 | Standalone mark, transparent. Switches colours with `prefers-color-scheme` |
| `mark-mono.svg`            | One colour (`#0B1A1B`). For stamps, print, favicons that get tinted        |
| `mark-tile.svg`            | App-icon tile: mark on Ink Teal, rounded square                            |
| `logo-horizontal.svg`      | Mark + `TDPVault`, for light backgrounds                                   |
| `logo-horizontal-dark.svg` | Same, for dark backgrounds                                                 |
| `preview.png`              | Contact sheet at 16, 32 and 128 px on light and dark                       |

The wordmark is `TDP` in bold and `Vault` in regular, one word, set in `Inter, Helvetica Neue, Helvetica, Arial, sans-serif`.
Spell it `TDPVault` in running text.

## Palette

| Name       | Hex                                                   | Role                                                    |
| ---------- | ----------------------------------------------------- | ------------------------------------------------------- |
| Ink Teal   | `#0F3D3E`                                             | Primary: hexagon and wordmark on light, tile background |
| Paper      | `#F7F3EA`                                             | Hexagon and wordmark on dark, hexagon on the tile       |
| Lamp Amber | `#E58A1F` on light, `#F5B041` on dark and on the tile | The keyhole (the only warm colour)                      |
| Deep Ink   | `#0A2829`                                             | Dark page background                                    |
| Beta Coral | `#E4572E`                                             | Beta corner and notification dot only                   |

Ink Teal on Paper is about 11:1. On white it is about 12:1. Amber is an accent, never the only carrier of meaning.
Gray variants (inactive extension icon) are desaturated: tile `#7C8686`, hexagon `#F0F0F0`, keyhole `#CFCFCF`.

## Clear space and size

- Keep clear space equal to a quarter of the hexagon width on every side of the mark.
- Minimum size: 16 px for the tile, 24 px for the bare mark. Below 32 px the generator uses the same shape with the tile inset (no separate small cut).
- Do not recolour the keyhole, outline the hexagon, rotate, stretch, or place the mark inside a shield.

## Regenerating

`scripts/tdp/render-icons.sh` regenerates every SVG, PNG and the `.ico` in this repo from one geometry (Python 3 and Google
Chrome headless; no npm). It writes these files, the web logos and favicons under `apps/web/src`, and the extension icons
under `apps/browser/src/images`. Variants: gray (inactive), locked (lock badge), beta (coral corner), berry (notification dot),
Safari template (black, tinted by the system).
