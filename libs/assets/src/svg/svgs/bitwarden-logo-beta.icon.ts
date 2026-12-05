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
    <g transform="scale(0.28125)"><path d="M32 18.73A15 15 0 0 1 32 45.27A15 15 0 0 1 32 18.73Z" fill="#E58A1F"/><path fill-rule="evenodd" clip-rule="evenodd" class="tw-fill-marketing-logo" d="M7.25 32a17.75 17.75 0 1 0 35.5 0a17.75 17.75 0 1 0 -35.5 0ZM12.75 32a12.25 12.25 0 1 1 24.5 0a12.25 12.25 0 1 1 -24.5 0Z"/><path fill-rule="evenodd" clip-rule="evenodd" class="tw-fill-marketing-logo" d="M21.25 32a17.75 17.75 0 1 0 35.5 0a17.75 17.75 0 1 0 -35.5 0ZM26.75 32a12.25 12.25 0 1 1 24.5 0a12.25 12.25 0 1 1 -24.5 0Z"/></g>
    <text class="tw-fill-marketing-logo" x="22" y="14" font-family="Inter, 'Helvetica Neue', Helvetica, Arial, sans-serif" font-size="15"><tspan font-weight="700">TDP</tspan><tspan font-weight="400">Vault</tspan></text>
    <rect x="88" y="2" width="30" height="14" rx="7" fill="#E4572E"/>
    <text x="103" y="12" text-anchor="middle" font-family="Inter, 'Helvetica Neue', Helvetica, Arial, sans-serif" font-size="8" font-weight="700" fill="#FFFFFF">BETA</text>
  </svg>
`;
