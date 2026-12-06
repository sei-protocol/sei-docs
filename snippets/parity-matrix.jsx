// Status pills and score cards for the EVM parity matrix
// (evm/sei-js/evm-parity.mdx). style.css styles them through the sei-parity-*
// classes and data attributes, so they follow the docs theme without JS theme
// state. Each pill renders only its label as text, and its icon is a CSS mask,
// so the page's markdown export reads as plain "Covered", "Partial", and so on.
// The markdown export can't evaluate ParityScore's arithmetic and leaves the
// cards out, so the page states the overall score in prose as well.
//
// Mintlify evaluates each export in isolation and module-level declarations
// crash, so every component is self-contained.
//
// Usage in MDX:
//   import { Covered, NetworkLimited, NotCore, ParityScore, Partial, Planned, Verified } from '/snippets/parity-matrix.jsx';
//   | Contract reads | <Covered href="/evm/evm-parity/examples/erc20" /> | <Planned /> | ... |

export const Verified = ({ href }) =>
  href ? (
    <a href={href} className="sei-parity-status" data-status="verified">Verified</a>
  ) : (
    <span className="sei-parity-status" data-status="verified">Verified</span>
  );

export const Covered = ({ href }) =>
  href ? (
    <a href={href} className="sei-parity-status" data-status="covered">Covered</a>
  ) : (
    <span className="sei-parity-status" data-status="covered">Covered</span>
  );

export const Partial = ({ href }) =>
  href ? (
    <a href={href} className="sei-parity-status" data-status="partial">Partial</a>
  ) : (
    <span className="sei-parity-status" data-status="partial">Partial</span>
  );

export const Planned = () => (
  <span className="sei-parity-status" data-status="planned">Planned</span>
);

export const NetworkLimited = () => (
  <span className="sei-parity-status" data-status="network-limited">Network-limited</span>
);

export const NotCore = () => (
  <span className="sei-parity-status" data-status="not-core">Not core</span>
);

export const ParityScore = ({ libraries = [], target = 95 }) => {
  const rows = libraries.map((library) => {
    const scored = library.covered + library.partial + library.planned;
    return { ...library, scored, percent: Math.round((library.covered / scored) * 100) };
  });

  return (
    <div className="not-prose sei-parity-score">
      <div className="sei-parity-score-grid">
        {rows.map((row) => (
          <div key={row.name} className="sei-parity-score-card">
            <div className="sei-parity-score-head">
              <span className="sei-parity-score-name">{row.name}</span>{' '}
              <span className="sei-parity-score-percent">{`${row.percent}%`}</span>
            </div>
            <div className="sei-parity-score-bar" aria-hidden="true">
              <span data-part="covered" style={{ width: `${(row.covered / row.scored) * 100}%` }} />
              <span data-part="partial" style={{ width: `${(row.partial / row.scored) * 100}%` }} />
              <span data-part="target" style={{ left: `${target}%` }} />
            </div>
            <div className="sei-parity-score-detail">
              <span data-part="covered">{`${row.covered} of ${row.scored} covered`}</span>{' '}
              <span data-part="partial">{`${row.partial} partial`}</span>{' '}
              <span data-part="planned">{`${row.planned} planned`}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
