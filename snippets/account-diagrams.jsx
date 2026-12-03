// AddressDerivation — a steppable, animated walk through how one secp256k1
// key pair yields both a bech32 (sei1…) and an EVM (0x…) address, and how
// association links the two into one account. It uses the same player as the
// Giga diagrams: it starts when it scrolls into view, loops until a reader
// pauses it, pauses while off screen, and does not autoplay under
// prefers-reduced-motion.
//
// Mintlify evaluates each export in isolation, and module-level declarations
// crash, so every constant lives inside the component.
//
// Usage in MDX:
//   import { AddressDerivation } from '/snippets/account-diagrams.jsx';
//   <AddressDerivation />
export const AddressDerivation = () => {
  const ink = 'currentColor';
  const accent = 'var(--sei-maroon-50)';
  const gold = 'var(--sei-diagram-gold, var(--sei-gold-100))';
  const hairline = 'rgba(128, 128, 128, 0.25)';

  const steps = [
    {
      title: 'Start with one key pair',
      text: "Your wallet holds a secp256k1 private key. Multiplying it by the curve's generator point gives your public key. This only works one way, so the public key never reveals the private key."
    },
    {
      title: 'Write the public key two ways',
      text: 'The same public key has two standard encodings. The compressed form is 33 bytes and starts with 0x02 or 0x03. The uncompressed form is 65 bytes and starts with 0x04.'
    },
    {
      title: 'Derive the Sei address',
      text: 'The Cosmos derivation hashes the compressed key with SHA-256 and then RIPEMD-160, which leaves a 20-byte digest. Bech32 encoding with the sei prefix turns that digest into your sei1… address.'
    },
    {
      title: 'Derive the EVM address',
      text: 'The Ethereum derivation drops the 0x04 byte and hashes the remaining 64 bytes with Keccak-256. The last 20 bytes of that hash, written in hex, are your 0x… address.'
    },
    {
      title: 'Two addresses, two accounts for now',
      text: "Both addresses come from the same key, but the chain can't connect them until it knows that key. Until then, each address is a separate account with its own balance."
    },
    {
      title: 'Associate them',
      text: <>Your first signed transaction reveals your public key to the chain. Calling <code>associate()</code> or <code>associatePubKey()</code> on the <code>addr</code> precompile at <code>0x0000000000000000000000000000000000001004</code> does the same. The chain then derives both addresses itself and links them into one account with one balance.</>
    }
  ];
  const last = steps.length - 1;

  const rowY = { sei: 54, evm: 228 };
  const mid = 140;
  const boxX = (i) => 170 + i * 120;
  const boxW = 100;
  const boxH = 44;
  const pillX = 650;
  const pillW = 96;
  const acctX = 766;
  const acctW = 100;
  const rows = [
    {
      key: 'sei',
      at: 2,
      color: accent,
      address: 'sei1…',
      title: 'bech32 address · Cosmos derivation',
      boxes: [
        { label: 'compressed', sub: '33 bytes, 0x02 or 0x03' },
        { label: 'SHA-256', sub: '32-byte hash' },
        { label: 'RIPEMD-160', sub: '20-byte digest' },
        { label: 'bech32', sub: 'sei prefix' }
      ]
    },
    {
      key: 'evm',
      at: 3,
      color: gold,
      address: '0x…',
      title: 'EVM address · Ethereum derivation',
      boxes: [
        { label: 'uncompressed', sub: '65 bytes, 0x04' },
        { label: 'drop 0x04', sub: 'keeps 64 bytes' },
        { label: 'Keccak-256', sub: '32-byte hash' },
        { label: 'last 20 bytes', sub: 'of the hash' }
      ]
    }
  ];

  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [reduced, setReduced] = useState(false);
  const rootRef = useRef(null);
  const playingRef = useRef(false);
  const auto = useRef({ armed: true, resume: false });
  playingRef.current = playing;

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(query.matches);
    update();
    if (!query.addEventListener) return undefined;
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (!playing) return undefined;
    const timer = setTimeout(() => setStep(step >= last ? 0 : step + 1), step >= last ? 3000 : step === 0 ? 800 : 2000);
    return () => clearTimeout(timer);
  }, [playing, step]);

  useEffect(() => {
    const node = rootRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        if (entry.intersectionRatio >= 0.3) {
          const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          if ((auto.current.armed && !reduceMotion) || auto.current.resume) setPlaying(true);
          auto.current = { armed: false, resume: false };
        } else if (!entry.isIntersecting && playingRef.current) {
          setPlaying(false);
          auto.current = { armed: false, resume: true };
        }
      },
      { threshold: [0, 0.35] }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const go = (next) => {
    auto.current = { armed: false, resume: false };
    setPlaying(false);
    setStep(Math.max(0, Math.min(last, next)));
  };
  const togglePlay = () => {
    auto.current = { armed: false, resume: false };
    if (playing) {
      setPlaying(false);
      return;
    }
    setStep(step >= last ? 0 : step + 1);
    setPlaying(true);
  };

  const ease = 'cubic-bezier(0.4, 0, 0.2, 1)';
  const shown = (visible, delay) => ({ opacity: visible ? 1 : 0, transition: reduced ? 'none' : `opacity 400ms ease ${visible ? delay || 0 : 0}ms` });
  const ghost = (pending, delay) => ({ opacity: pending ? 1 : 0, transition: reduced ? 'none' : `opacity 300ms ease ${pending ? 0 : delay || 0}ms` });
  const slideIn = (visible, delay) => ({
    opacity: visible ? 1 : 0,
    transform: visible ? 'translate(0px, 0px)' : 'translate(-10px, 0px)',
    transition: reduced ? 'none' : `transform 500ms ${ease} ${visible ? delay || 0 : 0}ms, opacity 350ms ease ${visible ? delay || 0 : 0}ms`
  });
  const merged = step >= 5;
  const account = (dy) => ({
    opacity: step === 4 ? 1 : 0,
    transform: merged ? `translate(0px, ${dy}px)` : step === 4 ? 'translate(0px, 0px)' : 'translate(-10px, 0px)',
    transition: reduced ? 'none' : `transform 500ms ${ease} ${merged ? 650 : 0}ms, opacity 350ms ease ${merged ? 800 : 0}ms`
  });
  const dotOuter = {
    transform: `translate(${merged ? 756 : 150}px, ${mid}px)`,
    opacity: step === 5 ? 1 : 0,
    transition: reduced ? 'none' : `transform ${merged ? 1000 : 0}ms linear, opacity 150ms ease`
  };
  const dotInner = { opacity: merged ? 0 : 1, transition: reduced ? 'none' : `opacity 250ms ease ${merged ? 900 : 0}ms` };

  const primaryButton = {
    backgroundColor: 'var(--sei-maroon-100)',
    color: '#ffffff',
    fontFamily: 'var(--sei-font-mono)',
    fontSize: '11px',
    letterSpacing: '0.04em',
    textTransform: 'uppercase',
    padding: '6px 14px',
    borderRadius: '6px',
    minWidth: '76px',
    cursor: 'pointer'
  };
  const secondaryButton = (disabled) => ({
    backgroundColor: 'rgba(128, 128, 128, 0.14)',
    fontFamily: 'var(--sei-font-mono)',
    fontSize: '11px',
    letterSpacing: '0.04em',
    textTransform: 'uppercase',
    padding: '6px 12px',
    borderRadius: '6px',
    opacity: disabled ? 0.4 : 1,
    cursor: disabled ? 'default' : 'pointer'
  });

  return (
    <div ref={rootRef} className="not-prose w-full my-5">
      <div className="rounded-xl border p-4 text-neutral-800 dark:text-neutral-200" style={{ borderColor: hairline, backgroundColor: 'rgba(128, 128, 128, 0.05)' }}>
        <div className="overflow-x-auto">
          <svg viewBox="0 0 880 266" role="img" aria-label="One secp256k1 key pair yields a bech32 sei1 address through SHA-256 and RIPEMD-160, and an EVM 0x address through Keccak-256. Association reveals the public key, so the chain links both addresses into one account" style={{ width: '100%', minWidth: 640, height: 'auto', display: 'block' }}>
            <defs>
              <marker id="adr-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M 0 1 L 9 5 L 0 9 z" fill={ink} fillOpacity="0.6" />
              </marker>
              <marker id="adr-b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M 0 1 L 9 5 L 0 9 z" fill={accent} />
              </marker>
            </defs>

            <text x={80} y={20} fontSize="10" fontWeight="600" textAnchor="middle" fill={ink} fillOpacity="0.6">your wallet</text>
            <text x={acctX + acctW / 2} y={20} fontSize="10" fontWeight="600" textAnchor="middle" fill={ink} fillOpacity="0.6">on chain</text>

            <rect x={24} y={32} width={112} height={44} rx={7} fill={ink} fillOpacity="0.05" stroke={ink} strokeOpacity="0.45" />
            <text x={80} y={52} fontSize="10.5" textAnchor="middle" fill={ink}>private key</text>
            <text x={80} y={67} fontSize="8.5" textAnchor="middle" fill={ink} fillOpacity="0.6">kept secret</text>
            <line x1={80} y1={77} x2={80} y2={114} stroke={ink} strokeOpacity="0.5" strokeWidth="1.1" markerEnd="url(#adr-a)" />
            <text x={86} y={99} fontSize="8.5" fill={ink} fillOpacity="0.65" fontFamily="var(--sei-font-mono)">secp256k1</text>
            <text x={74} y={99} fontSize="8.5" textAnchor="end" fill={ink} fillOpacity="0.55">one-way</text>
            <rect x={24} y={118} width={112} height={44} rx={7} fill={accent} fillOpacity={merged ? 0.2 : 0.1} stroke={accent} strokeWidth={merged ? 1.6 : 1.1} style={{ transition: reduced ? 'none' : 'fill-opacity 400ms ease, stroke-width 400ms ease' }} />
            <text x={80} y={138} fontSize="10.5" textAnchor="middle" fill={ink}>public key</text>
            <text x={80} y={153} fontSize="8.5" textAnchor="middle" fill={ink} fillOpacity="0.6">safe to share</text>

            <g style={shown(step >= 1)}>
              <path d={`M 136 ${mid} C 156 ${mid}, 148 ${rowY.sei}, 166 ${rowY.sei}`} fill="none" stroke={ink} strokeOpacity="0.45" strokeWidth="1.1" markerEnd="url(#adr-a)" data-sei-flow={playing && step === 1 ? 'on' : undefined} />
              <path d={`M 136 ${mid} C 156 ${mid}, 148 ${rowY.evm}, 166 ${rowY.evm}`} fill="none" stroke={ink} strokeOpacity="0.45" strokeWidth="1.1" markerEnd="url(#adr-a)" data-sei-flow={playing && step === 1 ? 'on' : undefined} />
            </g>

            {rows.map((row) => {
              const y = rowY[row.key];
              const active = step === row.at;
              return (
                <g key={row.key}>
                  <text x={boxX(0)} y={y - 30} fontSize="10" fontWeight="600" fill={ink} fillOpacity="0.6" style={shown(step >= 1)}>{row.title}</text>
                  {row.boxes.map((b, i) => {
                    const at = i === 0 ? 1 : row.at;
                    const delay = i === 0 ? 150 : i * 250;
                    const x = boxX(i);
                    return (
                      <g key={b.label}>
                        <rect x={x} y={y - boxH / 2} width={boxW} height={boxH} rx={7} fill="none" stroke={ink} strokeOpacity="0.18" strokeDasharray="3 3" style={ghost(step < at, delay)} />
                        <g style={slideIn(step >= at, delay)}>
                          {i > 0 ? <line x1={x - 20} y1={y} x2={x - 3} y2={y} stroke={ink} strokeOpacity="0.5" strokeWidth="1.1" markerEnd="url(#adr-a)" data-sei-flow={playing && active ? 'on' : undefined} /> : null}
                          <rect x={x} y={y - boxH / 2} width={boxW} height={boxH} rx={7} fill={active && i > 0 ? row.color : ink} fillOpacity={active && i > 0 ? 0.1 : 0.05} stroke={active && i > 0 ? row.color : ink} strokeOpacity={active && i > 0 ? 1 : 0.4} style={{ transition: reduced ? 'none' : 'fill 500ms ease, stroke 500ms ease, fill-opacity 500ms ease, stroke-opacity 500ms ease' }} />
                          <text x={x + boxW / 2} y={y - 2} fontSize="10.5" textAnchor="middle" fill={ink}>{b.label}</text>
                          <text x={x + boxW / 2} y={y + 13} fontSize="8.5" textAnchor="middle" fill={ink} fillOpacity="0.6">{b.sub}</text>
                        </g>
                      </g>
                    );
                  })}
                  <rect x={pillX} y={y - 14} width={pillW} height={28} rx={14} fill="none" stroke={ink} strokeOpacity="0.18" strokeDasharray="3 3" style={ghost(step < row.at, 1000)} />
                  <g style={slideIn(step >= row.at, 1000)}>
                    <line x1={boxX(3) + boxW} y1={y} x2={pillX - 3} y2={y} stroke={ink} strokeOpacity="0.5" strokeWidth="1.1" markerEnd="url(#adr-a)" data-sei-flow={playing && active ? 'on' : undefined} />
                    <rect x={pillX} y={y - 14} width={pillW} height={28} rx={14} fill={row.color} fillOpacity="0.16" stroke={row.color} strokeWidth="1.3" />
                    <text x={pillX + pillW / 2} y={y + 4} fontSize="11.5" textAnchor="middle" fill={ink} fontFamily="var(--sei-font-mono)">{row.address}</text>
                  </g>
                </g>
              );
            })}

            <rect x={acctX} y={rowY.sei - boxH / 2} width={acctW} height={boxH} rx={7} fill="none" stroke={ink} strokeOpacity="0.18" strokeDasharray="3 3" style={ghost(step < 4)} />
            <rect x={acctX} y={rowY.evm - boxH / 2} width={acctW} height={boxH} rx={7} fill="none" stroke={ink} strokeOpacity="0.18" strokeDasharray="3 3" style={ghost(step < 4)} />
            {rows.map((row) => {
              const y = rowY[row.key];
              return (
                <g key={'acct' + row.key}>
                  <line x1={pillX + pillW} y1={y} x2={acctX - 3} y2={y} stroke={ink} strokeOpacity="0.5" strokeWidth="1.1" markerEnd="url(#adr-a)" style={shown(step === 4)} />
                  <g style={account(mid - y)}>
                    <rect x={acctX} y={y - boxH / 2} width={acctW} height={boxH} rx={7} fill={ink} fillOpacity="0.05" stroke={ink} strokeOpacity="0.4" />
                    <text x={acctX + acctW / 2} y={y - 2} fontSize="10" textAnchor="middle" fill={ink}>{row.address + ' account'}</text>
                    <text x={acctX + acctW / 2} y={y + 13} fontSize="8.5" textAnchor="middle" fill={ink} fillOpacity="0.6">separate balance</text>
                  </g>
                  <path d={`M ${pillX + pillW} ${y} C ${pillX + pillW + 12} ${y}, ${acctX - 14} ${y < mid ? mid - 22 : mid + 22}, ${acctX - 3} ${y < mid ? mid - 22 : mid + 22}`} fill="none" stroke={accent} strokeWidth="1.2" markerEnd="url(#adr-b)" style={shown(merged, 950)} />
                </g>
              );
            })}
            <text x={acctX + acctW / 2} y={mid + 3} fontSize="9" textAnchor="middle" fill={ink} fillOpacity="0.6" style={shown(step === 4)}>not linked yet</text>
            <g style={{ ...shown(merged, 900), transformBox: 'fill-box', transformOrigin: 'center', transform: merged ? 'scale(1)' : 'scale(0.9)', transition: reduced ? 'none' : `opacity 400ms ease ${merged ? 900 : 0}ms, transform 500ms ${ease} ${merged ? 900 : 0}ms` }}>
              <rect x={acctX} y={mid - 36} width={acctW} height={72} rx={8} fill={accent} fillOpacity="0.14" stroke={accent} strokeWidth="1.4" />
              <text x={acctX + acctW / 2} y={mid - 12} fontSize="11" fontWeight="600" textAnchor="middle" fill={ink}>one account</text>
              <text x={acctX + acctW / 2} y={mid + 4} fontSize="9" textAnchor="middle" fill={ink} fillOpacity="0.7">one shared balance</text>
              <text x={acctX + acctW / 2} y={mid + 18} fontSize="9" textAnchor="middle" fill={ink} fillOpacity="0.7">either address works</text>
            </g>

            <g style={shown(merged)}>
              <line x1={136} y1={mid} x2={acctX - 4} y2={mid} stroke={accent} strokeWidth="1.3" strokeDasharray="5 4" markerEnd="url(#adr-b)" data-sei-flow={playing && merged ? 'on' : undefined} />
              <text x={450} y={mid - 9} fontSize="10" fontWeight="600" textAnchor="middle" fill={accent}>association: the chain learns your public key</text>
              <text x={450} y={mid + 18} fontSize="9" textAnchor="middle" fill={ink} fillOpacity="0.7">
                first signed transaction, or <tspan fontFamily="var(--sei-font-mono)" fontSize="8.5">associate()</tspan> or <tspan fontFamily="var(--sei-font-mono)" fontSize="8.5">associatePubKey()</tspan>
              </text>
              <text x={450} y={mid + 31} fontSize="9" textAnchor="middle" fill={ink} fillOpacity="0.7">
                on the <tspan fontFamily="var(--sei-font-mono)" fontSize="8.5">addr</tspan> precompile at <tspan fontFamily="var(--sei-font-mono)" fontSize="8.5">0x0000000000000000000000000000000000001004</tspan>
              </text>
            </g>
            <g style={dotOuter}>
              <g style={dotInner}>
                <circle cx={0} cy={0} r={6.5} fill={accent} stroke="#ffffff" strokeOpacity="0.85" strokeWidth="1.5" />
              </g>
            </g>
          </svg>
        </div>

        <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0" aria-live={playing ? 'off' : 'polite'}>
            <div className="text-xs uppercase tracking-wide text-neutral-600 dark:text-neutral-400">
              Step {step + 1} of {steps.length}
            </div>
            <div className="mt-0.5 text-sm font-semibold text-neutral-900 dark:text-white">{steps[step].title}</div>
            <p className="m-0 mt-1 text-sm text-neutral-700 dark:text-neutral-300">{steps[step].text}</p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button type="button" onClick={() => go(step - 1)} disabled={step === 0} aria-label="Previous step" className="text-neutral-800 dark:text-neutral-200" style={secondaryButton(step === 0)}>
              Back
            </button>
            <button type="button" onClick={togglePlay} aria-label={playing ? 'Pause' : step >= last ? 'Replay from the start' : 'Play'} style={primaryButton}>
              {playing ? 'Pause' : step >= last ? 'Replay' : 'Play'}
            </button>
            <button type="button" onClick={() => go(step + 1)} disabled={step === last} aria-label="Next step" className="text-neutral-800 dark:text-neutral-200" style={secondaryButton(step === last)}>
              Next
            </button>
          </div>
        </div>

        <div className="mt-3 flex items-center gap-1.5" role="group" aria-label="Steps">
          {steps.map((item, i) => (
            <button
              key={item.title}
              type="button"
              onClick={() => go(i)}
              aria-label={`Step ${i + 1}: ${item.title}`}
              aria-current={i === step ? 'step' : undefined}
              style={{
                width: i === step ? 22 : 8,
                height: 8,
                borderRadius: 9999,
                backgroundColor: i <= step ? accent : 'rgba(128, 128, 128, 0.35)',
                transition: reduced ? 'none' : 'width 300ms ease, background-color 300ms ease',
                cursor: 'pointer'
              }}
            />
          ))}
        </div>
      </div>
      <div className="mt-2 text-xs text-neutral-600 dark:text-neutral-400">The bech32 and EVM addresses are two encodings of one public key, produced by different hash functions. The chain treats them as one account once association reveals that key.</div>
    </div>
  );
};
