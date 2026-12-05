// Animated diagrams for EVM and CosmWasm interoperability: pointer contracts
// and precompiles. They use the same player as the Giga diagrams: each starts
// when it scrolls into view, loops until a reader pauses it, pauses while off
// screen, and does not autoplay under prefers-reduced-motion.
//
// Mintlify evaluates each export in isolation and cannot render one export
// from inside another, and module-level declarations crash, so every diagram
// carries its own constants, helpers, and playback controls.
//
// Usage in MDX:
//   import { PointerContractsAccess, PointerContractsFlow, EvmCosmWasmInterop } from '/snippets/interop-diagrams.jsx';

export const PointerContractsAccess = () => {
  const ink = 'currentColor';
  const accent = 'var(--sei-maroon-50)';
  const ok = 'var(--sei-diagram-ok, #1a7a00)';
  const bad = 'var(--sei-diagram-error, #c20a00)';
  const hairline = 'rgba(128, 128, 128, 0.25)';

  const steps = [
    {
      title: 'Two environments',
      text: 'EVM contracts live in the 0x address space. CosmWasm contracts and native coins live in the sei1 address space. Most wallets support only one of them.'
    },
    {
      title: 'Each wallet reaches its own side',
      text: 'An EVM wallet calls ERC-20 and ERC-721 contracts. A Sei native wallet uses CW-20 and CW-721 contracts and native coins.'
    },
    {
      title: 'Neither wallet can cross',
      text: 'Without pointers, an EVM wallet cannot move a CW-20 token, and a Sei native wallet cannot move an ERC-20 token. The token standards and call formats differ.'
    },
    {
      title: 'An ERC pointer fronts a CosmWasm token',
      text: 'An ERC-20 or ERC-721 pointer contract gives a CW token or native coin an EVM interface. EVM wallets call the pointer, and it forwards each call to the original.'
    },
    {
      title: 'A CW pointer fronts an ERC token',
      text: 'A CW-20 or CW-721 pointer contract does the reverse for an ERC token. Sei native wallets call the pointer, and it forwards each call to the ERC contract.'
    },
    {
      title: 'Every wallet reaches every token',
      text: "Both wallets now reach both tokens, and each token's state stays in its original contract. Pointer creation was retired in v6.8.0, so this applies to existing pointers only."
    }
  ];
  const last = steps.length - 1;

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
  const ghost = (pending) => ({ opacity: pending ? 1 : 0, transition: reduced ? 'none' : 'opacity 300ms ease' });
  const slideIn = (visible, dx) => ({
    opacity: visible ? 1 : 0,
    transform: visible ? 'translate(0px, 0px)' : `translate(${dx}px, 0px)`,
    transition: reduced ? 'none' : `transform 500ms ${ease}, opacity 350ms ease`
  });
  const flow = (active) => (playing && active ? 'on' : undefined);
  const card = (x, y, w, label, sub, tone) => (
    <>
      <rect x={x} y={y} width={w} height={52} rx={8} fill={tone} fillOpacity={tone === ink ? 0.05 : 0.12} stroke={tone} strokeOpacity={tone === ink ? 0.45 : 1} strokeWidth={tone === ink ? 1 : 1.3} />
      <text x={x + w / 2} y={y + 23} fontSize="10.5" textAnchor="middle" fill={ink}>{label}</text>
      <text x={x + w / 2} y={y + 39} fontSize="8.5" textAnchor="middle" fill={ink} fillOpacity="0.6">{sub}</text>
    </>
  );
  const blocked = (x, y) => (
    <g transform={`translate(${x} ${y})`}>
      <circle r={7.5} fill={bad} fillOpacity="0.12" stroke={bad} strokeWidth="1.2" />
      <path d="M -3 -3 L 3 3 M 3 -3 L -3 3" stroke={bad} strokeWidth="1.6" strokeLinecap="round" />
    </g>
  );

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
          <svg viewBox="0 0 880 290" role="img" aria-label="Without pointer contracts, EVM wallets reach only ERC tokens and Sei native wallets reach only CW tokens and native coins. ERC and CW pointer contracts let each wallet reach the tokens on the other side" style={{ width: '100%', minWidth: 640, height: 'auto', display: 'block' }}>
            <defs>
              <marker id="pca-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M 0 1 L 9 5 L 0 9 z" fill={ink} fillOpacity="0.6" />
              </marker>
              <marker id="pca-b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M 0 1 L 9 5 L 0 9 z" fill={accent} />
              </marker>
            </defs>

            <rect x={16} y={36} width={412} height={240} rx={14} fill="none" stroke={ink} strokeOpacity="0.3" strokeDasharray="4 4" />
            <rect x={452} y={36} width={412} height={240} rx={14} fill="none" stroke={ink} strokeOpacity="0.3" strokeDasharray="4 4" />
            <text x={222} y={26} fontSize="10.5" fontWeight="600" textAnchor="middle" fill={ink} fillOpacity="0.7">EVM · 0x address space</text>
            <text x={658} y={26} fontSize="10.5" fontWeight="600" textAnchor="middle" fill={ink} fillOpacity="0.7">CosmWasm · sei1 address space</text>

            {card(34, 129, 108, 'EVM wallet', '0x address', ink)}
            {card(738, 129, 108, 'Sei native wallet', 'sei1 address', ink)}
            {card(256, 62, 156, 'ERC-20 / ERC-721', 'EVM token contract', ink)}
            {card(468, 196, 156, 'CW-20 / CW-721', 'or a native coin', ink)}
            <rect x={256} y={196} width={156} height={52} rx={8} fill="none" stroke={ink} strokeOpacity="0.18" strokeDasharray="3 3" style={ghost(step < 3)} />
            <rect x={468} y={62} width={156} height={52} rx={8} fill="none" stroke={ink} strokeOpacity="0.18" strokeDasharray="3 3" style={ghost(step < 4)} />

            <g style={shown(step >= 1)}>
              <path d="M 142 147 C 200 147, 198 88, 252 88" fill="none" stroke={ink} strokeOpacity="0.5" strokeWidth="1.2" markerEnd="url(#pca-a)" data-sei-flow={flow(step === 1)} />
              <path d="M 738 163 C 680 163, 682 222, 628 222" fill="none" stroke={ink} strokeOpacity="0.5" strokeWidth="1.2" markerEnd="url(#pca-a)" data-sei-flow={flow(step === 1)} />
            </g>

            <g style={shown(step === 2)}>
              <path d="M 142 155 L 430 144" fill="none" stroke={bad} strokeWidth="1.2" strokeDasharray="4 3" />
              {blocked(440, 143)}
              <text x={286} y={137} fontSize="9" textAnchor="middle" fill={bad}>no CW-20 or native coin calls</text>
            </g>
            <g style={shown(step === 2 || step === 3)}>
              <path d="M 738 155 L 450 166" fill="none" stroke={bad} strokeWidth="1.2" strokeDasharray="4 3" />
              {blocked(440, 167)}
              <text x={594} y={180} fontSize="9" textAnchor="middle" fill={bad}>no ERC-20 calls</text>
            </g>

            <g style={slideIn(step >= 3, -10)}>{card(256, 196, 156, 'ERC-20 / ERC-721 pointer', 'fronts a CW token or coin', accent)}</g>
            <g style={shown(step >= 3, 250)}>
              <path d="M 142 163 C 200 163, 198 222, 252 222" fill="none" stroke={ink} strokeOpacity="0.5" strokeWidth="1.2" markerEnd="url(#pca-a)" data-sei-flow={flow(step === 3)} />
              <path d="M 412 222 L 464 222" fill="none" stroke={accent} strokeWidth="1.4" markerEnd="url(#pca-b)" data-sei-flow={flow(step === 3)} />
            </g>

            <g style={slideIn(step >= 4, 10)}>{card(468, 62, 156, 'CW-20 / CW-721 pointer', 'fronts an ERC token', accent)}</g>
            <g style={shown(step >= 4, 250)}>
              <path d="M 738 147 C 680 147, 682 88, 628 88" fill="none" stroke={ink} strokeOpacity="0.5" strokeWidth="1.2" markerEnd="url(#pca-a)" data-sei-flow={flow(step === 4)} />
              <path d="M 468 88 L 416 88" fill="none" stroke={accent} strokeWidth="1.4" markerEnd="url(#pca-b)" data-sei-flow={flow(step === 4)} />
            </g>

            <g style={shown(step >= 5, 150)}>
              <text x={88} y={200} fontSize="9.5" textAnchor="middle" fill={ok}>✓ every token</text>
              <text x={792} y={200} fontSize="9.5" textAnchor="middle" fill={ok}>✓ every token</text>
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
      <div className="mt-2 text-xs text-neutral-600 dark:text-neutral-400">A pointer gives a token an interface in the other environment. It holds no balances of its own and forwards every call to the original token.</div>
    </div>
  );
};

export const PointerContractsFlow = () => {
  const ink = 'currentColor';
  const accent = 'var(--sei-maroon-50)';
  const gold = 'var(--sei-diagram-gold, var(--sei-gold-100))';
  const ok = 'var(--sei-diagram-ok, #1a7a00)';
  const hairline = 'rgba(128, 128, 128, 0.25)';

  const steps = [
    {
      title: 'Call the pointer',
      text: "An EVM wallet sends an ordinary ERC-20 call, such as transfer, to the pointer's 0x address. To the wallet, the pointer is just another ERC-20 token."
    },
    {
      title: 'Translate the call',
      text: 'The pointer rewrites the call in the format of the token it fronts. For a CW-20 token, that is a CW-20 execute message. For a native coin, it is a bank send.'
    },
    {
      title: 'Cross through a precompile',
      text: <>A pointer for a CW-20 token calls the CosmWasm precompile at <code>0x0000000000000000000000000000000000001002</code>, which executes the CW-20 contract. A pointer for a native coin calls the Bank precompile at <code>0x0000000000000000000000000000000000001001</code>.</>
    },
    {
      title: 'Update the state',
      text: 'The CW-20 contract updates its balances, or the Bank Module moves the coin. The pointer keeps no balances of its own, so each token has one source of truth.'
    }
  ];
  const last = steps.length - 1;

  const lanes = [
    { key: 'cw20', y: 72, pointer: 'fronts a CW-20 token', becomes: 'becomes a CW-20 execute message', chip: '0x…1002', bridge: 'CosmWasm precompile', target: 'CW-20 contract', targetSub: 'holds the balances', result: '✓ balances updated' },
    { key: 'native', y: 200, pointer: 'fronts a native coin', becomes: 'becomes a bank send', chip: '0x…1001', bridge: 'Bank precompile', target: 'Bank Module', targetSub: 'holds native coins', result: '✓ coin sent' }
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

  const fade = reduced ? 'none' : 'opacity 400ms ease';
  const shown = (visible, delay) => ({ opacity: visible ? 1 : 0, transition: reduced ? 'none' : `opacity 400ms ease ${visible ? delay || 0 : 0}ms` });
  const dim = (reached) => ({ opacity: reached ? 1 : 0.35, transition: fade });
  const flow = (active) => (playing && active ? 'on' : undefined);
  const glow = { transition: reduced ? 'none' : 'stroke 400ms ease, stroke-width 400ms ease, fill-opacity 400ms ease' };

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
          <svg viewBox="0 0 880 300" role="img" aria-label="An EVM wallet calls an ERC-20 pointer. The pointer translates the call and forwards it through the CosmWasm precompile to a CW-20 contract, or through the Bank precompile to the Bank Module, which updates the state" style={{ width: '100%', minWidth: 640, height: 'auto', display: 'block' }}>
            <defs>
              <marker id="pcf-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M 0 1 L 9 5 L 0 9 z" fill={ink} fillOpacity="0.6" />
              </marker>
              <marker id="pcf-b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M 0 1 L 9 5 L 0 9 z" fill={accent} />
              </marker>
              <marker id="pcf-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M 0 1 L 9 5 L 0 9 z" fill={gold} />
              </marker>
            </defs>

            <rect x={16} y={36} width={412} height={252} rx={14} fill="none" stroke={ink} strokeOpacity="0.3" strokeDasharray="4 4" />
            <rect x={452} y={36} width={412} height={252} rx={14} fill="none" stroke={ink} strokeOpacity="0.3" strokeDasharray="4 4" />
            <text x={222} y={26} fontSize="10.5" fontWeight="600" textAnchor="middle" fill={ink} fillOpacity="0.7">EVM · 0x address space</text>
            <text x={658} y={26} fontSize="10.5" fontWeight="600" textAnchor="middle" fill={ink} fillOpacity="0.7">CosmWasm · sei1 address space</text>

            <rect x={28} y={134} width={108} height={52} rx={8} fill={ink} fillOpacity="0.05" stroke={ink} strokeOpacity="0.45" />
            <text x={82} y={157} fontSize="10.5" textAnchor="middle" fill={ink}>EVM wallet</text>
            <text x={82} y={173} fontSize="8.5" textAnchor="middle" fill={ink} fillOpacity="0.6">sends an ERC-20 call</text>
            <text x={82} y={124} fontSize="8.5" textAnchor="middle" fill={accent} fontFamily="var(--sei-font-mono)">transfer(to, amount)</text>

            {lanes.map((lane, li) => {
              const cy = lane.y + 26;
              return (
                <g key={lane.key}>
                  <path d={`M 136 ${li === 0 ? 152 : 168} C 172 ${li === 0 ? 152 : 168}, 168 ${cy}, 200 ${cy}`} fill="none" stroke={ink} strokeOpacity="0.5" strokeWidth="1.2" markerEnd="url(#pcf-a)" data-sei-flow={flow(step === 0)} />

                  <rect x={204} y={lane.y} width={152} height={52} rx={8} fill={accent} fillOpacity={step === 1 ? 0.22 : 0.12} stroke={accent} strokeWidth={step === 1 ? 1.8 : 1.3} style={glow} />
                  <text x={280} y={lane.y + 23} fontSize="10.5" textAnchor="middle" fill={ink}>ERC-20 pointer</text>
                  <text x={280} y={lane.y + 39} fontSize="8.5" textAnchor="middle" fill={ink} fillOpacity="0.6">{lane.pointer}</text>
                  <text x={280} y={lane.y + 68} fontSize="9" textAnchor="middle" fill={accent} style={shown(step >= 1)}>{lane.becomes}</text>

                  <g style={dim(step >= 2)}>
                    <line x1={356} y1={cy} x2={388} y2={cy} stroke={gold} strokeWidth="1.3" markerEnd="url(#pcf-g)" style={shown(step >= 2)} data-sei-flow={flow(step === 2)} />
                    <text x={440} y={cy - 18} fontSize="8.5" textAnchor="middle" fill={ink} fillOpacity="0.7">{lane.bridge}</text>
                    <rect x={392} y={cy - 12} width={96} height={24} rx={12} fill={gold} fillOpacity={step === 2 ? 0.3 : 0.16} stroke={gold} strokeWidth={step === 2 ? 1.6 : 1.1} style={glow} />
                    <text x={440} y={cy + 4} fontSize="9.5" textAnchor="middle" fill={ink} fontFamily="var(--sei-font-mono)">{lane.chip}</text>
                    <line x1={488} y1={cy} x2={528} y2={cy} stroke={gold} strokeWidth="1.3" markerEnd="url(#pcf-g)" style={shown(step >= 2, 250)} data-sei-flow={flow(step === 2)} />
                    <rect x={532} y={lane.y} width={156} height={52} rx={8} fill={step >= 3 ? ok : ink} fillOpacity={step >= 3 ? 0.12 : 0.05} stroke={step >= 3 ? ok : ink} strokeOpacity={step >= 3 ? 1 : 0.45} strokeWidth={step >= 3 ? 1.4 : 1} style={glow} />
                    <text x={610} y={lane.y + 23} fontSize="10.5" textAnchor="middle" fill={ink}>{lane.target}</text>
                    <text x={610} y={lane.y + 39} fontSize="8.5" textAnchor="middle" fill={ink} fillOpacity="0.6">{lane.targetSub}</text>
                  </g>
                  <text x={776} y={cy + 4} fontSize="10" textAnchor="middle" fill={ok} style={shown(step >= 3, 200)}>{lane.result}</text>
                </g>
              );
            })}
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
      <div className="mt-2 text-xs text-neutral-600 dark:text-neutral-400">Two paths through existing ERC-20 pointers: one for a CW-20 token and one for a native coin. Pointer creation was retired in v6.8.0, but existing pointers keep working.</div>
    </div>
  );
};

export const EvmCosmWasmInterop = () => {
  const ink = 'currentColor';
  const accent = 'var(--sei-maroon-50)';
  const gold = 'var(--sei-diagram-gold, var(--sei-gold-100))';
  const hairline = 'rgba(128, 128, 128, 0.25)';

  const steps = [
    {
      title: 'Two virtual machines',
      text: 'EVM contracts live in the 0x address space. CosmWasm contracts and native coins live in the sei1 address space.'
    },
    {
      title: 'Each wallet calls its own side',
      text: 'An EVM wallet calls ERC tokens and EVM contracts directly. A Sei native wallet does the same with CW tokens, native coins, and CosmWasm contracts.'
    },
    {
      title: 'Pointers bridge tokens',
      text: 'An ERC pointer gives a CW token or native coin an EVM interface. A CW pointer gives an ERC token a CosmWasm interface. Each wallet can now use tokens from both sides.'
    },
    {
      title: 'A precompile bridges contract calls',
      text: <>EVM callers reach CosmWasm through the CosmWasm precompile at <code>0x0000000000000000000000000000000000001002</code>. A wallet or an EVM contract can execute or query a CosmWasm contract this way.</>
    },
    {
      title: 'CosmWasm calls back into the EVM',
      text: 'A CosmWasm contract can dispatch an EVM message to call an EVM contract. Calls now flow in both directions.'
    }
  ];
  const last = steps.length - 1;

  const evmX = 226;
  const cwX = 490;
  const colW = 164;
  const rowY = [56, 150, 244];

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
  const ghost = (pending) => ({ opacity: pending ? 1 : 0, transition: reduced ? 'none' : 'opacity 300ms ease' });
  const slideIn = (visible, dx) => ({
    opacity: visible ? 1 : 0,
    transform: visible ? 'translate(0px, 0px)' : `translate(${dx}px, 0px)`,
    transition: reduced ? 'none' : `transform 500ms ${ease}, opacity 350ms ease`
  });
  const flow = (active) => (playing && active ? 'on' : undefined);
  const card = (x, y, label, sub, tone) => (
    <>
      <rect x={x} y={y} width={colW} height={52} rx={8} fill={tone} fillOpacity={tone === ink ? 0.05 : 0.12} stroke={tone} strokeOpacity={tone === ink ? 0.45 : 1} strokeWidth={tone === ink ? 1 : 1.3} />
      <text x={x + colW / 2} y={y + 23} fontSize="10.5" textAnchor="middle" fill={ink}>{label}</text>
      <text x={x + colW / 2} y={y + 39} fontSize="8.5" textAnchor="middle" fill={ink} fillOpacity="0.6">{sub}</text>
    </>
  );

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
          <svg viewBox="0 0 880 330" role="img" aria-label="EVM and Sei native wallets call their own side directly. Pointer contracts bridge tokens between the EVM and CosmWasm, the CosmWasm precompile lets EVM callers execute CosmWasm contracts, and CosmWasm contracts dispatch EVM messages back" style={{ width: '100%', minWidth: 640, height: 'auto', display: 'block' }}>
            <defs>
              <marker id="eci-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M 0 1 L 9 5 L 0 9 z" fill={ink} fillOpacity="0.6" />
              </marker>
              <marker id="eci-b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M 0 1 L 9 5 L 0 9 z" fill={accent} />
              </marker>
              <marker id="eci-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M 0 1 L 9 5 L 0 9 z" fill={gold} />
              </marker>
            </defs>

            <rect x={16} y={36} width={412} height={280} rx={14} fill="none" stroke={ink} strokeOpacity="0.3" strokeDasharray="4 4" />
            <rect x={452} y={36} width={412} height={280} rx={14} fill="none" stroke={ink} strokeOpacity="0.3" strokeDasharray="4 4" />
            <text x={222} y={26} fontSize="10.5" fontWeight="600" textAnchor="middle" fill={ink} fillOpacity="0.7">EVM · 0x address space</text>
            <text x={658} y={26} fontSize="10.5" fontWeight="600" textAnchor="middle" fill={ink} fillOpacity="0.7">CosmWasm · sei1 address space</text>

            <rect x={26} y={150} width={104} height={52} rx={8} fill={ink} fillOpacity="0.05" stroke={ink} strokeOpacity="0.45" />
            <text x={78} y={173} fontSize="10.5" textAnchor="middle" fill={ink}>EVM wallet</text>
            <text x={78} y={189} fontSize="8.5" textAnchor="middle" fill={ink} fillOpacity="0.6">0x address</text>
            <rect x={750} y={150} width={104} height={52} rx={8} fill={ink} fillOpacity="0.05" stroke={ink} strokeOpacity="0.45" />
            <text x={802} y={173} fontSize="10" textAnchor="middle" fill={ink}>Sei native wallet</text>
            <text x={802} y={189} fontSize="8.5" textAnchor="middle" fill={ink} fillOpacity="0.6">sei1 address</text>

            {card(evmX, rowY[0], 'ERC-20 / ERC-721', 'token contract', ink)}
            {card(evmX, rowY[2], 'EVM contract', 'any Solidity contract', ink)}
            {card(cwX, rowY[1], 'CW-20 / CW-721', 'or a native coin', ink)}
            {card(cwX, rowY[2], 'CosmWasm contract', 'already deployed', ink)}
            <rect x={evmX} y={rowY[1]} width={colW} height={52} rx={8} fill="none" stroke={ink} strokeOpacity="0.18" strokeDasharray="3 3" style={ghost(step < 2)} />
            <rect x={cwX} y={rowY[0]} width={colW} height={52} rx={8} fill="none" stroke={ink} strokeOpacity="0.18" strokeDasharray="3 3" style={ghost(step < 2)} />

            <g style={shown(step >= 1)}>
              <path d="M 130 166 C 180 166, 176 82, 222 82" fill="none" stroke={ink} strokeOpacity="0.5" strokeWidth="1.2" markerEnd="url(#eci-a)" data-sei-flow={flow(step === 1)} />
              <path d="M 130 186 C 180 186, 176 270, 222 270" fill="none" stroke={ink} strokeOpacity="0.5" strokeWidth="1.2" markerEnd="url(#eci-a)" data-sei-flow={flow(step === 1)} />
              <path d="M 750 176 L 658 176" fill="none" stroke={ink} strokeOpacity="0.5" strokeWidth="1.2" markerEnd="url(#eci-a)" data-sei-flow={flow(step === 1)} />
              <path d="M 750 186 C 700 186, 704 270, 658 270" fill="none" stroke={ink} strokeOpacity="0.5" strokeWidth="1.2" markerEnd="url(#eci-a)" data-sei-flow={flow(step === 1)} />
            </g>

            <g style={slideIn(step >= 2, -10)}>{card(evmX, rowY[1], 'ERC-20 / ERC-721 pointer', 'fronts a CW token or coin', accent)}</g>
            <g style={slideIn(step >= 2, 10)}>{card(cwX, rowY[0], 'CW-20 / CW-721 pointer', 'fronts an ERC token', accent)}</g>
            <g style={shown(step >= 2, 250)}>
              <path d="M 130 176 L 222 176" fill="none" stroke={ink} strokeOpacity="0.5" strokeWidth="1.2" markerEnd="url(#eci-a)" data-sei-flow={flow(step === 2)} />
              <path d="M 390 176 L 486 176" fill="none" stroke={accent} strokeWidth="1.4" markerEnd="url(#eci-b)" data-sei-flow={flow(step === 2)} />
              <path d="M 750 166 C 700 166, 704 82, 658 82" fill="none" stroke={ink} strokeOpacity="0.5" strokeWidth="1.2" markerEnd="url(#eci-a)" data-sei-flow={flow(step === 2)} />
              <path d="M 490 82 L 394 82" fill="none" stroke={accent} strokeWidth="1.4" markerEnd="url(#eci-b)" data-sei-flow={flow(step === 2)} />
            </g>

            <g style={shown(step >= 3)}>
              <path d="M 130 196 L 500 243" fill="none" stroke={gold} strokeWidth="1.3" markerEnd="url(#eci-g)" data-sei-flow={flow(step === 3)} />
              <text x={318} y={214} fontSize="8.5" textAnchor="middle" fill={ink} fillOpacity="0.75" transform="rotate(7.2 318 214)">via precompile</text>
              <path d="M 390 262 L 486 262" fill="none" stroke={gold} strokeWidth="1.3" markerEnd="url(#eci-g)" data-sei-flow={flow(step === 3)} />
              <text x={440} y={256} fontSize="8.5" textAnchor="middle" fill={ink} fillOpacity="0.75">via precompile</text>
            </g>
            <g style={shown(step >= 4)}>
              <path d="M 490 282 L 394 282" fill="none" stroke={gold} strokeWidth="1.3" markerEnd="url(#eci-g)" data-sei-flow={flow(step === 4)} />
              <text x={440} y={297} fontSize="8.5" textAnchor="middle" fill={ink} fillOpacity="0.75">dispatch EVM message</text>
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
      <div className="mt-2 text-xs text-neutral-600 dark:text-neutral-400">This applies to CosmWasm contracts that are already deployed. Build new contracts directly on the EVM.</div>
    </div>
  );
};
