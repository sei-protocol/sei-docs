// AgenticWalletFlow — a steppable, animated walk through how an agentic
// wallet turns an LLM's decision into a signed Sei transaction, including a
// request the policy engine blocks. It uses the same player as the Giga
// diagrams: it starts when it scrolls into view, loops until a reader pauses
// it, pauses while off screen, and does not autoplay under
// prefers-reduced-motion.
//
// Mintlify evaluates each export in isolation, and module-level declarations
// crash, so every constant lives inside the component.
//
// Usage in MDX:
//   import { AgenticWalletFlow } from '/snippets/agentic-wallet-diagrams.jsx';
//   <AgenticWalletFlow />
export const AgenticWalletFlow = () => {
  const ink = 'currentColor';
  const accent = 'var(--sei-maroon-50)';
  const gold = 'var(--sei-diagram-gold, var(--sei-gold-100))';
  const ok = 'var(--sei-diagram-ok, #1a7a00)';
  const bad = 'var(--sei-diagram-error, #c20a00)';
  const hairline = 'rgba(128, 128, 128, 0.25)';

  const steps = [
    {
      title: 'The agent decides',
      text: 'The LLM picks an onchain action, such as sending 5 USDC to a 0x address, and calls a wallet tool. It never sees a private key.'
    },
    {
      title: 'The SDK builds the transaction',
      text: 'The wallet SDK turns the intent into an unsigned EVM transaction with the recipient, amount, gas, and chain ID, which is 1329 on Sei Mainnet.'
    },
    {
      title: 'The policy engine checks it',
      text: 'Spending limits, address allowlists, and other guardrails run before anything is signed.'
    },
    {
      title: 'The TEE signs',
      text: <>In a managed wallet such as Privy, the private key stays inside a Trusted Execution Environment (TEE), and the signer hands back only the signed transaction. With a self-custodial <code>ViemWalletProvider</code>, you hold the key yourself and there is no TEE.</>
    },
    {
      title: "Broadcast to Sei's EVM RPC",
      text: "The signed transaction goes to Sei's EVM RPC like any other transaction."
    },
    {
      title: 'A request the policy blocks',
      text: 'If the agent asks for more than its spending limit allows, the policy engine rejects the request. Nothing reaches the signer, so nothing is signed.'
    }
  ];
  const last = steps.length - 1;

  const stages = [
    { label: 'LLM / agent', sub: 'decides what to do' },
    { label: 'Wallet SDK', sub: 'builds the transaction' },
    { label: 'Policy engine', sub: 'checks the rules' },
    { label: 'TEE signer', sub: 'holds the key' },
    { label: 'Sei EVM RPC', sub: 'broadcasts it' }
  ];
  const stageX = (i) => 30 + i * 172;
  const stageW = 132;
  const centerX = (i) => stageX(i) + stageW / 2;
  const boxY = 74;
  const boxH = 56;
  const cardW = 112;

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

  const fade = reduced ? 'none' : 'opacity 400ms ease';
  const shown = (visible, delay) => ({ opacity: visible ? 1 : 0, transition: reduced ? 'none' : `opacity 400ms ease ${visible ? delay || 0 : 0}ms` });
  const flow = (active) => (playing && active ? 'on' : undefined);
  const rejected = step === 5;
  const at = rejected ? 2 : Math.min(step, 4);
  const card = rejected
    ? { label: 'send 5,000 USDC', color: bad }
    : [
        { label: 'send 5 USDC', color: accent },
        { label: 'unsigned tx', color: accent },
        { label: 'unsigned tx', color: accent },
        { label: 'signed tx', color: gold },
        { label: 'signed tx', color: gold }
      ][at];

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
          <svg viewBox="0 0 880 232" role="img" aria-label="An agentic wallet flow: the LLM agent decides, the wallet SDK builds the transaction, the policy engine checks it, the TEE signer signs it, and Sei's EVM RPC broadcasts it. A request over the spending limit stops at the policy engine" style={{ width: '100%', minWidth: 640, height: 'auto', display: 'block' }}>
            <defs>
              <marker id="awf-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M 0 1 L 9 5 L 0 9 z" fill={ink} fillOpacity="0.6" />
              </marker>
            </defs>

            {stages.map((s, i) => {
              const current = i === at;
              const skipped = rejected && i > 2;
              return (
                <g key={s.label} style={{ opacity: skipped ? 0.35 : 1, transition: fade }}>
                  {i > 0 ? <line x1={stageX(i) - 38} y1={boxY + boxH / 2} x2={stageX(i) - 4} y2={boxY + boxH / 2} stroke={ink} strokeOpacity="0.5" strokeWidth="1.2" markerEnd="url(#awf-a)" data-sei-flow={flow(i === at && !rejected)} /> : null}
                  <rect x={stageX(i)} y={boxY} width={stageW} height={boxH} rx={8} fill={current ? card.color : ink} fillOpacity={current ? 0.12 : 0.05} stroke={current ? card.color : ink} strokeOpacity={current ? 1 : 0.45} strokeWidth={current ? 1.4 : 1} style={{ transition: reduced ? 'none' : 'fill 400ms ease, stroke 400ms ease, fill-opacity 400ms ease, stroke-opacity 400ms ease' }} />
                  <text x={centerX(i)} y={boxY + 25} fontSize="11" textAnchor="middle" fill={ink}>{s.label}</text>
                  <text x={centerX(i)} y={boxY + 41} fontSize="8.5" textAnchor="middle" fill={ink} fillOpacity="0.6">{s.sub}</text>
                </g>
              );
            })}

            <g style={{ transform: `translate(${centerX(at) - cardW / 2}px, 26px)`, transition: reduced ? 'none' : 'transform 600ms cubic-bezier(0.4, 0, 0.2, 1)' }}>
              <rect x={0} y={0} width={cardW} height={26} rx={13} fill={card.color} fillOpacity="0.16" stroke={card.color} strokeWidth="1.3" style={{ transition: reduced ? 'none' : 'fill 400ms ease, stroke 400ms ease' }} />
              <text x={cardW / 2} y={17} fontSize="9.5" textAnchor="middle" fill={ink} fontFamily="var(--sei-font-mono)">{card.label}</text>
              <line x1={cardW / 2} y1={27} x2={cardW / 2} y2={46} stroke={card.color} strokeWidth="1.2" strokeDasharray="2 3" />
            </g>

            <g style={shown(step >= 2 && !rejected, 200)}>
              <text x={centerX(2)} y={152} fontSize="9.5" textAnchor="middle" fill={ok}>✓ spending limit</text>
              <text x={centerX(2)} y={167} fontSize="9.5" textAnchor="middle" fill={ok}>✓ allowlist</text>
              <text x={centerX(2)} y={182} fontSize="9.5" textAnchor="middle" fill={ok}>✓ other guardrails</text>
            </g>
            <g style={shown(rejected, 300)}>
              <text x={centerX(2)} y={152} fontSize="9.5" textAnchor="middle" fill={bad}>✕ over the spending limit</text>
              <text x={centerX(2)} y={167} fontSize="9" textAnchor="middle" fill={ink} fillOpacity="0.65">rejected before signing</text>
              <g transform={`translate(${stageX(3) - 21} ${boxY + boxH / 2})`}>
                <circle r={7.5} fill={bad} fillOpacity="0.12" stroke={bad} strokeWidth="1.2" />
                <path d="M -3 -3 L 3 3 M 3 -3 L -3 3" stroke={bad} strokeWidth="1.6" strokeLinecap="round" />
              </g>
            </g>

            <g style={shown(step >= 3 && !rejected, 200)}>
              <g transform={`translate(${centerX(3) - 46} 147)`}>
                <path d="M 2 0 v -3 a 4 4 0 0 1 8 0 v 3" fill="none" stroke={gold} strokeWidth="1.3" />
                <rect x={0} y={0} width={12} height={9} rx={2} fill={gold} fillOpacity="0.5" stroke={gold} strokeWidth="1" />
              </g>
              <text x={centerX(3) + 8} y={155} fontSize="9.5" textAnchor="middle" fill={ink} fillOpacity="0.75">key stays inside</text>
            </g>
            <text x={centerX(4)} y={152} fontSize="9.5" textAnchor="middle" fill={ok} style={shown(step === 4, 300)}>✓ submitted</text>

            <text x={440} y={218} fontSize="9.5" textAnchor="middle" fill={ink} fillOpacity="0.6">the agent works through tools and never holds the private key</text>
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
      <div className="mt-2 text-xs text-neutral-600 dark:text-neutral-400">The general flow. Where the key lives depends on the provider. The comparison below shows how Coinbase AgentKit and Privy isolate keys on Sei.</div>
    </div>
  );
};
