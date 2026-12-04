// Ethereum-versus-Sei finality diagrams. Both use the same player as the Giga
// diagrams: they start when they scroll into view, loop until a reader pauses
// them, pause while off screen, and do not autoplay under
// prefers-reduced-motion.
//
// - BlockTagsComparison: where latest, safe, and finalized point on Ethereum,
//   and how all three resolve to the same block on Sei.
// - PendingStateComparison: Ethereum's proposer executes before it
//   broadcasts, so its state is pending until the block is accepted. Sei's
//   proposer broadcasts first, and every node executes after acceptance.
//
// Mintlify evaluates each export in isolation, and module-level declarations
// crash, so every constant lives inside its component.
//
// Usage in MDX:
//   import { BlockTagsComparison, PendingStateComparison } from '/snippets/finality-diagrams.jsx';
//   <BlockTagsComparison />
export const BlockTagsComparison = () => {
  const ink = 'currentColor';
  const accent = 'var(--sei-maroon-50)';
  const ok = 'var(--sei-diagram-ok, #1a7a00)';
  const hairline = 'rgba(128, 128, 128, 0.25)';
  const ethBlocks = [150, 210, 310, 370, 430, 530, 590, 650];
  const ethLinks = [[150, 210], [310, 370], [370, 430], [530, 590], [590, 650]];
  const seiBlocks = [150, 210, 270, 330, 390, 450];
  const blockW = 50;
  const ethY = 70;
  const seiY = 200;
  const ethTags = [
    { label: 'latest', x: 650, at: 0 },
    { label: 'safe', x: 430, at: 1 },
    { label: 'finalized', x: 210, at: 2 }
  ];
  const seiTags = [
    { label: 'latest', cx: 385 },
    { label: 'safe', cx: 475 },
    { label: 'finalized', cx: 565 }
  ];

  const steps = [
    {
      title: 'Ethereum: latest is the tip',
      text: <>On Ethereum, <code>latest</code> is the most recent block, and it may not be safe yet.</>
    },
    {
      title: 'safe trails latest',
      text: <><code>safe</code> points to an earlier block that is unlikely to be reorganized.</>
    },
    {
      title: 'finalized trails further',
      text: <><code>finalized</code> points to a block that is permanently committed. Waiting for the <code>finalized</code> tag takes about 13 minutes.</>
    },
    {
      title: 'Sei: one block for all three',
      text: <>Every committed block on Sei is final immediately, so <code>latest</code>, <code>safe</code>, and <code>finalized</code> all resolve to the same block.</>
    },
    {
      title: 'One confirmation is enough',
      text: <><code>waitForTransactionReceipt</code> resolves as soon as the transaction is included in a block, and that receipt is already final. One confirmation is sufficient.</>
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
  const drop = (visible, delay) => ({
    opacity: visible ? 1 : 0,
    transform: visible ? 'translate(0px, 0px)' : 'translate(0px, -10px)',
    transition: reduced ? 'none' : `transform 500ms ${ease} ${visible ? delay || 0 : 0}ms, opacity 350ms ease ${visible ? delay || 0 : 0}ms`
  });
  const pill = (label, cx, y, color) => (
    <g>
      <rect x={cx - 36} y={y} width={72} height={18} rx={9} fill={color} fillOpacity="0.16" stroke={color} strokeWidth="1.1" />
      <text x={cx} y={y + 12.5} fontSize="9.5" textAnchor="middle" fill={ink} fontFamily="var(--sei-font-mono)">{label}</text>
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
          <svg viewBox="0 0 880 250" role="img" aria-label="On Ethereum, latest, safe, and finalized point to different blocks, and finalized trails latest by about 13 minutes. On Sei, all three tags resolve to the same committed block, and the first receipt is final" style={{ width: '100%', minWidth: 640, height: 'auto', display: 'block' }}>
            <defs>
              <marker id="btc-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M 0 1 L 9 5 L 0 9 z" fill={ink} fillOpacity="0.6" />
              </marker>
              <marker id="btc-b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M 0 1 L 9 5 L 0 9 z" fill={accent} />
              </marker>
              <marker id="btc-c" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M 0 1 L 9 5 L 0 9 z" fill={ok} />
              </marker>
            </defs>

            <text x={30} y={28} fontSize="12.5" fontWeight="600" fill={ink}>Ethereum</text>
            {ethLinks.map(([a, b]) => (
              <line key={'el' + a} x1={a + blockW} y1={ethY + 14} x2={b} y2={ethY + 14} stroke={ink} strokeOpacity="0.4" strokeWidth="1.1" />
            ))}
            <text x={285} y={ethY + 18} fontSize="12" textAnchor="middle" fill={ink} fillOpacity="0.5">⋯</text>
            <text x={505} y={ethY + 18} fontSize="12" textAnchor="middle" fill={ink} fillOpacity="0.5">⋯</text>
            {ethBlocks.map((x) => (
              <rect key={'eb' + x} x={x} y={ethY} width={blockW} height={28} rx={5} fill={ink} fillOpacity="0.05" stroke={ink} strokeOpacity="0.4" />
            ))}
            <text x={720} y={ethY + 18} fontSize="9.5" fill={ink} fillOpacity="0.55">newest</text>
            {ethTags.map((t) => (
              <g key={'et' + t.label} style={drop(step >= t.at, 150)}>
                {pill(t.label, t.x + blockW / 2, 34, t.label === 'finalized' ? ok : accent)}
                <line x1={t.x + blockW / 2} y1={53} x2={t.x + blockW / 2} y2={ethY - 3} stroke={t.label === 'finalized' ? ok : accent} strokeWidth="1.2" markerEnd={t.label === 'finalized' ? 'url(#btc-c)' : 'url(#btc-b)'} />
              </g>
            ))}
            <g style={shown(step >= 2, 500)}>
              <path d={`M ${210 + blockW / 2} ${ethY + 34} L ${210 + blockW / 2} ${ethY + 40} L ${650 + blockW / 2} ${ethY + 40} L ${650 + blockW / 2} ${ethY + 34}`} fill="none" stroke={ink} strokeOpacity="0.45" strokeWidth="1" />
              <text x={455} y={ethY + 54} fontSize="9.5" textAnchor="middle" fill={ink} fillOpacity="0.7">waiting for finalized takes about 13 minutes</text>
            </g>

            <line x1={30} y1={140} x2={850} y2={140} stroke={ink} strokeOpacity="0.15" strokeWidth="1" />

            <text x={30} y={160} fontSize="12.5" fontWeight="600" fill={ink}>Sei</text>
            <g fill="none" stroke={ink} strokeOpacity="0.18" strokeDasharray="3 3">
              {seiBlocks.map((x) => (
                <rect key={'sg' + x} x={x} y={seiY} width={blockW} height={28} rx={5} style={ghost(step < 3)} />
              ))}
            </g>
            <g style={shown(step >= 3)}>
              {seiBlocks.slice(1).map((x, i) => (
                <line key={'sl' + x} x1={seiBlocks[i] + blockW} y1={seiY + 14} x2={x} y2={seiY + 14} stroke={ink} strokeOpacity="0.4" strokeWidth="1.1" />
              ))}
              {seiBlocks.map((x, i) => (
                <rect key={'sb' + x} x={x} y={seiY} width={blockW} height={28} rx={5} fill={i === seiBlocks.length - 1 ? ok : ink} fillOpacity={i === seiBlocks.length - 1 ? 0.14 : 0.05} stroke={i === seiBlocks.length - 1 ? ok : ink} strokeOpacity={i === seiBlocks.length - 1 ? 1 : 0.4} />
              ))}
              <text x={475} y={seiY + 44} fontSize="9" textAnchor="middle" fill={ink} fillOpacity="0.65">committed, so final</text>
            </g>
            {seiTags.map((t, i) => (
              <g key={'st' + t.label} style={drop(step >= 3, 350 + i * 150)}>
                {pill(t.label, t.cx, 166, ok)}
                <line x1={t.cx} y1={185} x2={475 + (t.cx - 475) * 0.15} y2={seiY - 3} stroke={ok} strokeWidth="1.2" markerEnd="url(#btc-c)" />
              </g>
            ))}

            <g style={drop(step >= 4, 200)}>
              <line x1={504} y1={seiY + 14} x2={610} y2={seiY + 14} stroke={accent} strokeWidth="1.3" markerEnd="url(#btc-b)" data-sei-flow={playing && step === 4 ? 'on' : undefined} />
              <rect x={614} y={seiY - 6} width={226} height={40} rx={8} fill={accent} fillOpacity="0.1" stroke={accent} strokeWidth="1.2" />
              <text x={727} y={seiY + 11} fontSize="10.5" fontWeight="600" textAnchor="middle" fill={ink}>receipt</text>
              <text x={727} y={seiY + 26} fontSize="9" textAnchor="middle" fill={ink} fillOpacity="0.7">final at 1 confirmation</text>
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
      <div className="mt-2 text-xs text-neutral-600 dark:text-neutral-400">The gaps in the Ethereum chain stand for blocks left out. On Ethereum the tags point to different blocks. On Sei, a committed block has no reorg risk, so the distinction does not exist.</div>
    </div>
  );
};

export const PendingStateComparison = () => {
  const ink = 'currentColor';
  const accent = 'var(--sei-maroon-50)';
  const gold = 'var(--sei-diagram-gold, var(--sei-gold-100))';
  const ok = 'var(--sei-diagram-ok, #1a7a00)';
  const hairline = 'rgba(128, 128, 128, 0.25)';
  const ethTop = 44;
  const seiTop = 168;

  const steps = [
    {
      title: 'Ethereum: execute first',
      text: 'On Ethereum, the block proposer executes its proposed block first and updates its local state.'
    },
    {
      title: 'Broadcast while state is pending',
      text: 'The proposer then broadcasts the proposal. Its updated state is marked pending until the other nodes accept the block.'
    },
    {
      title: 'Sei: broadcast first',
      text: 'On Sei, the block proposer broadcasts the proposal first, before it executes anything.'
    },
    {
      title: 'Execute after acceptance',
      text: 'The proposer executes the proposal only if the proposal is accepted. Every node then executes the block at roughly the same time.'
    },
    {
      title: 'No pending window',
      text: 'No node runs ahead of the others, so Sei has no window in which a pending state exists. Read committed blocks instead of pending state.'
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
  const grow = (on, delay) => ({
    transformBox: 'fill-box',
    transformOrigin: 'left center',
    transform: `scaleX(${on ? 1 : 0})`,
    transition: reduced ? 'none' : on ? `transform 600ms ${ease} ${delay || 0}ms` : 'transform 250ms ease'
  });
  const label = (on, delay) => ({ opacity: on ? 1 : 0, transition: reduced ? 'none' : on ? `opacity 300ms ease ${(delay || 0) + 300}ms` : 'opacity 200ms ease' });
  const bar = (key, x, w, y, text, color, on, delay) => (
    <g key={key}>
      <rect x={x} y={y} width={w} height={26} rx={5} fill="none" stroke={ink} strokeOpacity="0.18" strokeDasharray="3 3" style={{ opacity: on ? 0 : 1, transition: reduced ? 'none' : 'opacity 300ms ease' }} />
      <rect x={x} y={y} width={w} height={26} rx={5} fill={color} fillOpacity={color === ink ? 0.05 : 0.16} stroke={color} strokeOpacity={color === ink ? 0.4 : 1} strokeWidth="1.1" style={grow(on, delay)} />
      <text x={x + w / 2} y={y + 17} fontSize="10" textAnchor="middle" fill={ink} style={label(on, delay)}>{text}</text>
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
          <svg viewBox="0 0 880 250" role="img" aria-label="On Ethereum, the proposer executes its block before broadcasting it, so its state is pending until other nodes accept the block. On Sei, the proposer broadcasts first, and every node executes the block after acceptance, so there is no pending window" style={{ width: '100%', minWidth: 640, height: 'auto', display: 'block' }}>
            <defs>
              <marker id="psc-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M 0 1 L 9 5 L 0 9 z" fill={ink} fillOpacity="0.6" />
              </marker>
            </defs>

            <text x={30} y={26} fontSize="12.5" fontWeight="600" fill={ink}>Ethereum: execute, then broadcast</text>
            <text x={118} y={ethTop + 17} fontSize="10" textAnchor="end" fill={ink} fillOpacity="0.7">proposer</text>
            <text x={118} y={ethTop + 57} fontSize="10" textAnchor="end" fill={ink} fillOpacity="0.7">other nodes</text>
            {bar('e-exec', 130, 140, ethTop, 'execute block', gold, true, 0)}
            {bar('e-bcast', 280, 120, ethTop, 'broadcast', ink, step >= 1, 0)}
            {bar('e-recv', 410, 130, ethTop + 40, 'receive proposal', ink, step >= 1, 450)}
            {bar('e-accept', 550, 120, ethTop + 40, 'accept block', ink, step >= 1, 900)}
            <path d={`M 400 ${ethTop + 20} C 412 ${ethTop + 24}, 404 ${ethTop + 36}, 412 ${ethTop + 40}`} fill="none" stroke={ink} strokeOpacity="0.45" strokeWidth="1.1" markerEnd="url(#psc-a)" style={shown(step >= 1, 450)} data-sei-flow={playing && step === 1 ? 'on' : undefined} />
            <g style={shown(step >= 1, 1300)}>
              <path d={`M 270 ${ethTop - 4} L 270 ${ethTop - 10} L 670 ${ethTop - 10} L 670 ${ethTop - 4}`} fill="none" stroke={accent} strokeWidth="1.3" />
              <text x={470} y={ethTop - 15} fontSize="9.5" fontWeight="600" textAnchor="middle" fill={accent}>proposer's state is pending</text>
              <line x1={670} y1={ethTop - 10} x2={670} y2={ethTop + 70} stroke={accent} strokeOpacity="0.6" strokeWidth="1" strokeDasharray="3 3" />
            </g>

            <line x1={30} y1={128} x2={850} y2={128} stroke={ink} strokeOpacity="0.15" strokeWidth="1" />

            <text x={30} y={150} fontSize="12.5" fontWeight="600" fill={ink}>Sei: broadcast, then execute</text>
            <text x={118} y={seiTop + 17} fontSize="10" textAnchor="end" fill={ink} fillOpacity="0.7">proposer</text>
            <text x={118} y={seiTop + 57} fontSize="10" textAnchor="end" fill={ink} fillOpacity="0.7">other nodes</text>
            {bar('s-bcast', 130, 140, seiTop, 'broadcast proposal', ink, step >= 2, 0)}
            {bar('s-recv', 280, 130, seiTop + 40, 'receive proposal', ink, step >= 2, 450)}
            {bar('s-accept', 420, 130, seiTop + 40, 'accept block', ink, step >= 3, 0)}
            {bar('s-exec-p', 560, 140, seiTop, 'execute block', gold, step >= 3, 550)}
            {bar('s-exec-n', 560, 140, seiTop + 40, 'execute block', gold, step >= 3, 550)}
            <path d={`M 270 ${seiTop + 20} C 282 ${seiTop + 24}, 274 ${seiTop + 36}, 282 ${seiTop + 40}`} fill="none" stroke={ink} strokeOpacity="0.45" strokeWidth="1.1" markerEnd="url(#psc-a)" style={shown(step >= 2, 450)} data-sei-flow={playing && step === 2 ? 'on' : undefined} />
            <g style={shown(step >= 3, 350)}>
              <line x1={555} y1={seiTop - 6} x2={555} y2={seiTop + 72} stroke={accent} strokeWidth="1.3" strokeDasharray="4 3" />
              <text x={555} y={seiTop - 10} fontSize="9.5" fontWeight="600" textAnchor="middle" fill={accent}>accepted</text>
            </g>
            <g style={shown(step >= 4)}>
              <rect x={554} y={seiTop - 4} width={152} height={74} rx={8} fill="none" stroke={ok} strokeWidth="1.5" />
              <text x={716} y={seiTop + 28} fontSize="10" fontWeight="600" fill={ok}>no pending window:</text>
              <text x={716} y={seiTop + 42} fontSize="9.5" fill={ink} fillOpacity="0.75">every node executes</text>
              <text x={716} y={seiTop + 55} fontSize="9.5" fill={ink} fillOpacity="0.75">at roughly the same time</text>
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
      <div className="mt-2 text-xs text-neutral-600 dark:text-neutral-400">The order of execution and broadcast is what creates or removes a pending window. Ethereum's proposer runs ahead of the network. Sei's nodes execute together after acceptance, so there is no pending state to read.</div>
    </div>
  );
};
