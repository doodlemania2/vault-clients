/* eslint-disable @bitwarden/components/require-theme-colors-in-svg */
// TDPVault brand mark. The lens accent is a fixed brand colour; the rings follow the theme.
import { svg } from "../svg";

export const BitwardenLogo = svg`
  <svg viewBox="0 0 290 45" xmlns="http://www.w3.org/2000/svg">
    <title>TDPVault</title>
    <g transform="translate(20 0) scale(0.70312)"><path d="M32 18.73A15 15 0 0 1 32 45.27A15 15 0 0 1 32 18.73Z" fill="#E58A1F"/><path fill-rule="evenodd" clip-rule="evenodd" class="tw-fill-marketing-logo" d="M7.25 32a17.75 17.75 0 1 0 35.5 0a17.75 17.75 0 1 0 -35.5 0ZM12.75 32a12.25 12.25 0 1 1 24.5 0a12.25 12.25 0 1 1 -24.5 0Z"/><path fill-rule="evenodd" clip-rule="evenodd" class="tw-fill-marketing-logo" d="M21.25 32a17.75 17.75 0 1 0 35.5 0a17.75 17.75 0 1 0 -35.5 0ZM26.75 32a12.25 12.25 0 1 1 24.5 0a12.25 12.25 0 1 1 -24.5 0Z"/></g>
    <text class="tw-fill-marketing-logo" x="76" y="35.5" font-family="Inter, 'Helvetica Neue', Helvetica, Arial, sans-serif" font-size="42"><tspan font-weight="700">TDP</tspan><tspan font-weight="400">Vault</tspan></text>
  </svg>
`;
