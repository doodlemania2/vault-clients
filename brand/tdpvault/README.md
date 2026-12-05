# TDPVault brand mark

TDPVault is a free, open-source, hosted password manager from The Doodle Project.

## Concept

Adapted from placeholder concept 3 in `vault-site/brand/proposals` ("two circles, one overlap"). Two rings overlap and the
shared space between them is filled with a warm lens. The story: your vault and the people or devices you trust each
keep their own ring, and the lens is the one thing you choose to share. It also reads as a lamp, an eye, or a seed,
and it is a keyhole-free, shield-free shape on purpose.

This is original work. It uses plain circles and one lens derived from them. It has no Bitwarden elements: no shield,
no split-shield, no keys-in-shield, and none of Bitwarden's colours, geometry or lettering. The wordmark is live text in a
system font stack, not traced from any brand's letterforms.

## Files

| File | Use |
|---|---|
| `mark.svg` | Standalone mark, transparent. Switches colours with `prefers-color-scheme` |
| `mark-mono.svg` | One colour (`#0B1A1B`). For stamps, print, favicons that get tinted |
| `mark-tile.svg` | App-icon tile: mark on Ink Teal, rounded square |
| `logo-horizontal.svg` | Mark + `TDPVault`, for light backgrounds |
| `logo-horizontal-dark.svg` | Same, for dark backgrounds |
| `preview.png` | Contact sheet at 16, 32 and 128 px on light and dark |

The wordmark is `TDP` in bold and `Vault` in regular, one word, set in `Inter, Helvetica Neue, Helvetica, Arial, sans-serif`.
Spell it `TDPVault` in running text.

## Palette

| Name | Hex | Role |
|---|---|---|
| Ink Teal | `#0F3D3E` | Primary: rings and wordmark on light, tile background |
| Paper | `#F7F3EA` | Rings and wordmark on dark, rings on the tile |
| Lamp Amber | `#E58A1F` on light, `#F5B041` on dark and on the tile | The shared lens (the only warm colour) |
| Deep Ink | `#0A2829` | Dark page background |
| Beta Coral | `#E4572E` | Beta corner and notification dot only |

Ink Teal on Paper is about 11:1. On white it is about 12:1. Amber is an accent, never the only carrier of meaning.
Gray variants (inactive extension icon) are desaturated: tile `#7C8686`, rings `#F0F0F0`, lens `#CFCFCF`.

## Clear space and size

- Keep clear space equal to the ring stroke times three (about the width of one ring) on every side of the mark.
- Minimum size: 16 px for the tile, 24 px for the bare mark. Below 32 px the generator uses a bolder cut (thicker rings, wider lens).
- Do not recolour the lens, outline the rings, rotate, stretch, or place the mark inside a shield or key.

## Regenerating

`scripts/tdp/render-icons.sh` regenerates every SVG, PNG and the `.ico` in this repo from one geometry (Python 3 and Google
Chrome headless; no npm). It writes these files, the web logos and favicons under `apps/web/src`, and the extension icons
under `apps/browser/src/images`. Variants: gray (inactive), locked (lock badge), beta (coral corner), berry (notification dot),
Safari template (black, tinted by the system).
