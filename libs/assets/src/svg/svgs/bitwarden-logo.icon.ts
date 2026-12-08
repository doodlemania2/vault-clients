/* eslint-disable @bitwarden/components/require-theme-colors-in-svg */
// TDPVault brand mark. The keyhole is a fixed brand colour; the hexagon follows the theme.
import { svg } from "../svg";

export const BitwardenLogo = svg`
  <svg viewBox="0 0 290 45" xmlns="http://www.w3.org/2000/svg">
    <title>TDPVault</title>
    <g transform="translate(20 0) scale(0.70312)"><path fill-rule="evenodd" clip-rule="evenodd" class="tw-fill-marketing-logo" d="M32 4 55 17.5v29L32 60 9 46.5v-29Z"/><path fill="#E58A1F" d="M28.1 32.8A7 7 0 1 1 35.9 32.8L37.5 46H26.5Z"/></g>
    <text class="tw-fill-marketing-logo" x="76" y="35.5" font-family="Inter, 'Helvetica Neue', Helvetica, Arial, sans-serif" font-size="42"><tspan font-weight="700">TDP</tspan><tspan font-weight="400">Vault</tspan></text>
  </svg>
`;
