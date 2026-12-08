/**
 * Exception: SVGs should not reference color variables directly, but the beta
 * badge is an intentional exception because its marker colour is a fixed brand value.
 * Do not follow this pattern for other SVGs.
 */
/* eslint-disable @bitwarden/components/require-theme-colors-in-svg */
import { svg } from "../svg";

export const BitwardenLogoBeta = svg`
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 120 18">
    <title>TDPVault Beta</title>
    <g transform="scale(0.28125)"><path fill-rule="evenodd" clip-rule="evenodd" class="tw-fill-marketing-logo" d="M32 4 55 17.5v29L32 60 9 46.5v-29Z"/><path fill="#E58A1F" d="M28.1 32.8A7 7 0 1 1 35.9 32.8L37.5 46H26.5Z"/></g>
    <text class="tw-fill-marketing-logo" x="22" y="14" font-family="Inter, 'Helvetica Neue', Helvetica, Arial, sans-serif" font-size="15"><tspan font-weight="700">TDP</tspan><tspan font-weight="400">Vault</tspan></text>
    <rect x="88" y="2" width="30" height="14" rx="7" fill="#E4572E"/>
    <text x="103" y="12" text-anchor="middle" font-family="Inter, 'Helvetica Neue', Helvetica, Arial, sans-serif" font-size="8" font-weight="700" fill="#FFFFFF">BETA</text>
  </svg>
`;
