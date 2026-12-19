import styled from 'styled-components';

export const Container = styled.div`
  --page: #f5f7fa;
  --surface: ${({ theme }) => theme.default.backgroundColor};
  --ink: #1b2b41;
  --muted: #586a81;
  --line: #dce3eb;
  --soft: #f5f8fb;
  --accent: #145ec0;
  --tint: #edf5ff;
  --ok: #047456;
  --ok-bg: #e1f6ee;
  --bad: #b42f40;
  --bad-bg: #ffebee;
  --warn: #915615;
  --warn-bg: #fff5e4;
  &[data-dark='true'] {
    color-scheme: dark;
    --page: #101619;
    --ink: #edf4ff;
    --muted: #adbccd;
    --line: #35424e;
    --soft: #222c34;
    --accent: #87bbff;
    --tint: #1a304b;
    --ok: #6cdec2;
    --ok-bg: #103a36;
    --bad: #ff9aa9;
    --bad-bg: #48242b;
    --warn: #ffcf88;
    --warn-bg: #442f19;
  }
  background: var(--page);
  color: var(--ink);
  padding: 24px clamp(16px, 2.2vw, 40px) 52px;
  min-height: calc(100vh - ${({ theme }) => theme.layout.navBarHeight});
  font-size: 14px;
  line-height: 1.55;
  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }
  div,
  span,
  section,
  aside {
    min-width: 0;
    overflow-wrap: anywhere;
  }
  h1,
  h2,
  h3,
  p {
    margin: 0;
  }
  h1,
  h2,
  h3,
  strong {
    font-weight: 600;
  }
  h1 {
    font-size: 25px;
    letter-spacing: -0.5px;
  }
  h2 {
    font-size: 19px;
  }
  h3 {
    font-size: 15px;
  }
  svg {
    flex-shrink: 0;
  }
  button,
  input,
  select {
    font: inherit;
    color: inherit;
  }
  button {
    background: none;
    border: 0;
    cursor: pointer;
    padding: 0;
  }
  button:disabled {
    cursor: default;
    opacity: 0.55;
  }
  &:focus-visible,
  & :focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }
  .bar,
  .row,
  .chips,
  .pager,
  .resource,
  .hint,
  .source,
  .person,
  .person button,
  .matrix label,
  .matrix > div,
  .tabs,
  .tabs button,
  .btn,
  .link,
  .pill,
  .badge,
  .symbol,
  .avatar,
  .card,
  .sub label {
    display: flex;
    align-items: center;
    gap: 9px;
  }
  .bar,
  .row,
  .chips {
    flex-wrap: wrap;
  }
  .bar,
  .person,
  .matrix > div {
    justify-content: space-between;
  }
  .bar {
    gap: 14px;
  }
  .row {
    gap: 12px;
  }
  .chips {
    gap: 6px;
  }
  .stack,
  .rule,
  .card-content,
  .picker,
  .empty,
  .loading {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }
  .sub,
  .hint,
  small {
    color: var(--muted);
    font-size: 12px;
    font-weight: 400;
  }
  .sub {
    margin-top: 3px;
  }
  .good {
    color: var(--ok);
  }
  .bad {
    color: var(--bad);
  }
  .accent,
  .link {
    color: var(--accent);
  }
  .link {
    font-size: 13px;
    gap: 3px;
    font-weight: 500;
  }
  .link:hover {
    text-decoration: underline;
  }
  .link.bad {
    color: var(--bad);
  }
  .btn {
    background: var(--surface);
    border: 1px solid var(--line);
    font-size: 14px;
    min-height: 36px;
    padding: 7px 14px;
    border-radius: 7px;
    font-weight: 500;
    justify-content: center;
    transition:
      background 0.15s,
      border-color 0.15s;
  }
  .btn:hover:enabled,
  .btn[aria-pressed='true'],
  .source button[aria-pressed='true'] {
    background: var(--tint);
    border-color: var(--accent);
    color: var(--accent);
  }
  .btn.primary {
    background: #1763cb;
    border-color: #1763cb;
    color: white;
    box-shadow: 0 2px 4px #0947871c;
  }
  .btn.primary:hover:enabled {
    background: #104fa8;
    color: white;
  }
  .btn.danger {
    color: var(--bad);
  }
  .btn.danger:hover:enabled {
    background: var(--bad-bg);
    border-color: var(--bad);
    color: var(--bad);
  }
  .btn.destructive,
  .btn.destructive:hover:enabled {
    background: #b42f40;
    color: white;
  }
  .btn.small {
    min-height: 30px;
    font-size: 13px;
    padding: 4px 9px;
  }
  .tabs {
    gap: 30px;
    border-bottom: 1px solid var(--line);
    margin: 18px 0 24px;
  }
  .tabs button {
    position: relative;
    color: var(--muted);
    font-weight: 500;
    min-height: 50px;
    gap: 7px;
  }
  .tabs button:hover,
  .tabs button[aria-pressed='true'] {
    color: var(--accent);
  }
  .tabs button[aria-pressed='true']::after {
    content: '';
    position: absolute;
    bottom: -1px;
    left: 0;
    right: 0;
    height: 3px;
    border-radius: 3px;
    background: var(--accent);
  }
  .tabs span {
    border-radius: 5px;
    padding: 0 6px;
    font-size: 12px;
    background: var(--line);
  }
  .tabs [aria-pressed='true'] span {
    background: var(--tint);
  }
  .columns {
    display: grid;
    grid-template-columns: clamp(235px, 21vw, 310px) minmax(0, 1fr);
    align-items: start;
    gap: 22px;
  }
  .panel,
  .card,
  .footer {
    border: 1px solid var(--line);
    border-radius: 12px;
    background: var(--surface);
    box-shadow: 0 2px 4px #18355906;
  }
  .detail,
  .panel {
    overflow: hidden;
  }
  .padded,
  .identity,
  .rule {
    padding: 22px 24px;
  }
  .inset {
    padding: 12px 24px;
  }
  .directory {
    padding: 18px 15px;
    display: flex;
    flex-direction: column;
    gap: 7px;
  }
  .directory .bar {
    padding: 0 3px;
  }
  .search {
    position: relative;
    display: flex;
    align-items: center;
    max-width: 100%;
  }
  .search svg {
    position: absolute;
    left: 10px;
    color: var(--muted);
  }
  .directory .search {
    margin: 7px 0;
  }
  input:not([type='checkbox']),
  select {
    display: block;
    min-width: 0;
    max-width: 100%;
    background: var(--surface);
    font-size: 13px;
    border: 1px solid var(--line);
    border-radius: 6px;
    min-height: 38px;
    padding: 8px 10px;
  }
  input[type='search'] {
    width: 100%;
    padding-left: 33px;
    min-width: 200px;
  }
  input::placeholder {
    color: var(--muted);
    opacity: 0.92;
  }
  input[type='checkbox'] {
    margin: 0;
    accent-color: #1763cb;
    cursor: pointer;
    width: 16px;
    height: 16px;
    flex-shrink: 0;
  }
  .person {
    border: 1px solid transparent;
    border-radius: 8px;
    padding: 0 10px;
    color: var(--muted);
  }
  .person button {
    align-items: start;
    flex-direction: column;
    flex: 1;
    gap: 0;
    text-align: left;
    min-width: 0;
    overflow-wrap: anywhere;
    color: var(--ink);
    padding: 11px 0;
  }
  .person:hover {
    background: var(--soft);
  }
  .person.selected {
    background: var(--tint);
    border-color: color-mix(in srgb, var(--accent) 35%, var(--line));
  }
  .selected,
  .selected strong {
    color: var(--accent);
  }
  .symbol,
  .avatar {
    background: var(--tint);
    color: var(--accent);
    width: 32px;
    height: 32px;
    justify-content: center;
    flex-shrink: 0;
    border-radius: 8px;
  }
  .avatar.large,
  .hero {
    width: 46px;
    height: 46px;
    font-size: 21px;
    border-radius: 12px;
  }
  .avatar.large {
    border-radius: 50%;
    font-weight: 600;
    background: var(--ok-bg);
    color: var(--ok);
  }
  .hero {
    background: #1559b6;
    color: white;
  }
  .detail > .padded {
    border-bottom: 1px solid var(--line);
  }
  .scroll {
    overflow: auto;
    max-width: 100%;
  }
  table {
    width: 100%;
    border-collapse: collapse;
    text-align: left;
    font-size: 13px;
  }
  th,
  td {
    padding: 16px 12px;
    vertical-align: middle;
    overflow-wrap: anywhere;
    min-width: 75px;
    max-width: 260px;
  }
  th:first-child,
  td:first-child {
    padding-left: 24px;
  }
  th:last-child,
  td:last-child {
    padding-right: 24px;
  }
  th {
    background: var(--soft);
    color: var(--muted);
    font-size: 12px;
    font-weight: 500;
    white-space: nowrap;
    padding-block: 10px;
  }
  th:empty {
    min-width: 0;
    width: 36px;
  }
  tr + tr {
    border-top: 1px solid var(--line);
  }
  tbody tr:hover {
    background: var(--soft);
  }
  .highlight {
    background: var(--tint);
  }
  .resource {
    min-width: 138px;
  }
  .resource strong {
    font-size: 14px;
  }
  .badge,
  .pill {
    display: inline-flex;
    gap: 5px;
    border-radius: 5px;
    padding: 4px 8px;
    font-size: 12px;
    line-height: 18px;
    background: var(--soft);
    font-weight: 500;
  }
  .badge {
    white-space: nowrap;
  }
  .badge::before {
    content: '';
    width: 6px;
    height: 6px;
    background: currentColor;
    border-radius: 50%;
  }
  .ALLOW,
  .success,
  .consume {
    color: var(--ok);
    background: var(--ok-bg);
  }
  .DENY {
    color: var(--bad);
    background: var(--bad-bg);
  }
  .pill button {
    margin: 0 !important;
  }
  button[aria-label^='查看 '] svg {
    width: 14px;
    height: 14px;
  }
  .hint {
    align-items: flex-start;
    padding: 15px 24px;
    border-top: 1px solid var(--line);
  }
  .pager {
    justify-content: center;
    gap: 14px;
    padding: 12px;
    color: var(--muted);
    font-size: 13px;
  }
  .quick {
    padding: 6px 2px 12px;
  }
  .intro {
    margin-bottom: 20px;
    font-size: 14px;
  }
  .cards {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(310px, 100%), 1fr));
    gap: 16px;
  }
  .cards.compact {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 12px;
  }
  .template-card {
    display: flex;
    flex-direction: column;
  }
  .card {
    width: 100%;
    flex: 1;
    padding: 20px 18px;
    align-items: flex-start;
    gap: 12px;
    text-align: left;
    transition:
      border-color 0.16s,
      box-shadow 0.16s;
  }
  .template-card:has(.template-actions) .card {
    border-radius: 12px 12px 0 0;
  }
  .template-actions {
    background: var(--surface);
    border: 1px solid var(--line);
    border-top: 0;
    border-radius: 0 0 12px 12px;
    padding: 10px 18px;
    gap: 18px;
  }
  .template-actions .btn {
    margin-left: auto;
    color: var(--accent);
  }
  .identity .template-hint {
    margin-top: 0;
    flex-basis: 100%;
  }
  .grow > input {
    width: 100%;
  }
  .btn.add-resource {
    border-style: dashed;
    color: var(--accent);
    min-height: 42px;
  }
  .card:hover:enabled {
    border-color: var(--accent);
    box-shadow: 0 3px 10px #18355912;
  }
  .card:disabled {
    opacity: 1;
  }
  .card > .symbol {
    width: 36px;
    height: 36px;
  }
  &[data-dark='true'] .card > .rw {
    background: #332b50;
    color: #c8b9ff;
  }
  .card > .rw {
    background: #eeebff;
    color: #6244ba;
  }
  .card > .stream {
    color: var(--warn);
    background: var(--warn-bg);
  }
  .card > svg {
    margin-left: auto;
    color: var(--muted);
    align-self: center;
  }
  .card-content {
    gap: 2px;
    text-wrap: pretty;
  }
  .card .chips {
    margin-top: 10px;
  }
  .compact .card {
    padding: 16px 14px;
    gap: 10px;
  }
  .records {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 5px;
    border: 1px solid var(--line);
    border-radius: 6px;
    min-height: 38px;
    padding: 4px 6px;
    background: var(--surface);
    transition:
      box-shadow 0.15s,
      border-color 0.15s;
  }
  .records:focus-within {
    border-color: var(--accent);
    box-shadow: 0 0 0 2px var(--tint);
  }
  .records[aria-disabled='true'] {
    background: var(--soft);
  }
  .records input[type='text'] {
    min-height: 28px;
    flex: 1 0 100px;
    border: 0;
    background: transparent;
    padding: 2px 4px;
    outline: none;
  }
  .record {
    display: inline-flex;
    align-items: center;
    max-width: 100%;
    font-size: 13px;
    font-weight: 500;
    background: var(--tint);
    color: var(--accent);
    border-radius: 5px;
    padding: 2px 4px;
    gap: 2px;
  }
  .record button {
    min-width: 0;
    display: flex;
    gap: 6px;
    align-items: center;
    text-align: left;
    border-radius: 4px;
    padding: 2px 4px;
    overflow-wrap: anywhere;
  }
  .record button:last-child {
    flex: none;
    color: var(--muted);
  }
  .record button:hover {
    background: var(--surface);
  }
  .record button:last-child:hover {
    color: var(--bad);
  }
  .rule {
    gap: 16px;
    padding-top: 0;
  }
  .rule > .bar:first-child {
    margin: 0 -24px;
    padding: 13px 24px;
    background: var(--soft);
    border-bottom: 1px solid var(--line);
  }
  .rule:has(.rule-heading[aria-expanded='false']) {
    padding-bottom: 0;
  }
  .rule-heading .rule-index {
    border-radius: 5px;
    font-size: 13px;
    text-align: center;
    min-width: 24px;
    line-height: 24px;
    color: var(--accent);
    background: var(--tint);
  }
  .rule[data-effect='DENY'] .rule-index {
    color: var(--bad);
    background: var(--bad-bg);
  }
  .identity,
  .fields {
    display: flex;
    flex-wrap: wrap;
    gap: 16px;
    align-items: flex-start;
  }
  .identity h3 {
    margin-bottom: 9px;
  }
  .identity .sub {
    margin-top: 8px;
  }
  .fields > div {
    flex: 1 1 125px;
  }
  .fields .names {
    flex: 2.5 1 220px;
  }
  .fields .bar {
    gap: 4px;
  }
  .fields select,
  .source,
  .names .records {
    margin-top: 7px;
    width: 100%;
  }
  .fields label {
    font-size: 13px;
    font-weight: 500;
    line-height: 22px;
  }
  .grow {
    flex: 1 1 290px;
  }
  .grow select {
    width: 100%;
  }
  .source {
    gap: 0;
  }
  .source input {
    flex: 1;
    border-radius: 6px 0 0 6px;
  }
  .source button {
    height: 38px;
    font-size: 12px;
    background: var(--soft);
    padding: 0 9px;
    border: 1px solid var(--line);
    border-left: none;
    border-radius: 0 6px 6px 0;
    white-space: nowrap;
  }
  .rule-heading {
    display: flex;
    flex-wrap: wrap;
    text-align: left;
    gap: 8px;
    align-items: center;
    font-size: 15px;
  }
  .rule-heading svg {
    color: var(--accent);
  }
  .rule-heading[aria-expanded='true'] svg {
    transform: rotate(90deg);
  }
  .rule-heading .sub,
  h3 .sub {
    margin: 0 0 0 6px;
  }
  .rule .advanced {
    padding-top: 14px;
    border-top: 1px solid var(--line);
    margin: 0;
  }
  .rule .advanced label {
    cursor: pointer;
  }
  .rule .sub {
    font-size: 13px;
  }
  .negative .chosen {
    background: var(--bad-bg);
    border-color: var(--bad);
    color: var(--bad);
  }
  .negative input[type='checkbox'] {
    accent-color: var(--bad);
  }
  .matrix {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 8px;
    margin-top: -6px;
  }
  .matrix > div {
    border: 1px solid var(--line);
    border-radius: 7px;
    padding-right: 10px;
    gap: 0;
  }
  .matrix label {
    padding: 9px 11px;
    cursor: pointer;
    flex: 1;
    font-size: 13px;
  }
  .matrix small {
    display: block;
    font-size: 11px;
    letter-spacing: 0.25px;
  }
  .matrix:not(.negative) .chosen {
    background: var(--tint);
    border-color: color-mix(in srgb, var(--accent) 55%, var(--surface));
    color: var(--accent);
  }
  .matrix > div:hover {
    border-color: var(--accent);
  }

  .notice,
  .picker {
    padding: 16px 22px;
    background: var(--soft);
    font-size: 13px;
    border-radius: 8px;
  }
  .notice.warning {
    color: var(--warn);
    background: var(--warn-bg);
  }
  .notice input {
    margin-top: 10px;
  }
  .notice button {
    margin-left: 12px;
  }
  .totals {
    gap: 8px;
  }
  .footer > .row:last-child {
    margin-left: auto;
  }
  .footer {
    position: sticky;
    z-index: 2;
    bottom: 12px;
    box-shadow: 0 5px 24px #18355914;
    padding: 15px 20px;
  }
  .empty {
    padding: 46px 16px;
    align-items: center;
    gap: 12px;
    color: var(--muted);
    text-align: center;
  }
  .filters {
    gap: 7px;
  }
  .filters span {
    font-size: 12px;
    opacity: 0.85;
  }
  .change {
    display: inline-block;
    white-space: nowrap;
    padding: 4px 9px;
    border-radius: 5px;
    background: var(--soft);
    color: var(--muted);
    font-weight: 500;
  }
  .change[data-action='新增'] {
    background: var(--ok-bg);
    color: var(--ok);
  }
  .change[data-action='删除'] {
    background: var(--bad-bg);
    color: var(--bad);
  }
  .drift {
    white-space: pre-wrap;
  }
  .preview td:last-child {
    min-width: 130px;
  }
  .preview .padded {
    padding-bottom: 8px;
  }
  .operation {
    white-space: nowrap;
    flex-shrink: 0;
  }
  .detail td:has(.operation) {
    min-width: 115px;
  }
  .all-on-page {
    font-size: 13px;
    color: var(--muted);
    margin: 0 10px 6px;
    cursor: pointer;
  }
  .loading > div {
    height: 68px;
    background: var(--line);
    opacity: 0.66;
    border-radius: 10px;
  }
  @media (prefers-reduced-motion: no-preference) {
    @keyframes loadingACL {
      to {
        opacity: 0.32;
      }
    }
    .loading > div {
      animation: loadingACL 1.15s ease-in-out infinite alternate;
    }
  }
  @media (min-width: 821px) and (max-width: 1220px) {
    .fields .names {
      flex-basis: 40%;
    }
    .fields > div:nth-last-child(-n + 2) {
      flex-basis: 40%;
    }
  }
  @media (max-width: 1120px) {
    .matrix {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }
  @media (max-width: 1250px) {
    .cards.compact {
      grid-template-columns: 1fr;
    }
    .compact .card {
      align-items: center;
    }
    .compact .card-content {
      flex-direction: row;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
    }
  }
  @media (max-width: 820px) {
    .columns {
      grid-template-columns: 1fr;
    }
    .directory {
      max-height: 310px;
      overflow: auto;
    }
    .tabs {
      gap: 16px;
    }
    .tabs button {
      font-size: 13px;
    }

    .padded,
    .identity,
    .rule,
    .inset,
    .hint {
      padding: 16px;
    }
    .rule {
      padding-top: 0;
    }
    .rule > .bar:first-child {
      margin: 0 -16px;
      padding: 12px 16px;
    }
    .fields .names {
      flex-basis: 100%;
    }
    .matrix {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .matrix label {
      padding: 9px 5px;
      gap: 5px;
    }
    .matrix small {
      font-size: 9px;
    }
    .matrix > div {
      padding-right: 3px;
    }
  }
  @media (max-width: 560px) {
    padding: 18px 12px 38px;
    .tabs button > svg,
    .hero,
    .tabs span {
      display: none;
    }
    .tabs {
      justify-content: space-between;
      gap: 6px;
    }
    h1 {
      font-size: 21px;
    }
    .row {
      gap: 8px;
    }
    .btn {
      font-size: 13px;
      padding: 6px 10px;
    }
    .footer {
      padding: 12px;
      position: static;
    }
    .compact .card-content {
      display: block;
    }
    .compact .card-content .sub {
      display: block;
    }
    .preview table,
    .preview tbody,
    .detail table,
    .detail tbody {
      display: block;
    }
    .preview thead,
    .detail thead {
      display: none;
    }
    .preview tr,
    .detail tr {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 10px;
      padding: 16px;
    }
    .preview td,
    .detail td {
      display: block;
      padding: 0;
      min-width: 0;
      max-width: 100%;
    }
    .detail td:first-child,
    .detail td:last-child {
      width: 100%;
    }
    .preview td:nth-child(3),
    .preview td:last-child {
      width: 100%;
    }
    .preview td:last-child {
      border-top: 1px dashed var(--line);
      padding-top: 8px;
    }
    .preview td:nth-child(4)::before,
    .detail td:nth-child(2)::before {
      content: '来源 ';
      color: var(--muted);
    }
  }
`;
