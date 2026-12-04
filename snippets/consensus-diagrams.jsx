// TwinTurboPipeline — a steppable, animated comparison of classic Tendermint,
// which runs propose, prevote, precommit, and commit one after another, with
// Sei's pipeline, where transaction preparation runs before the proposal and
// parallel execution overlaps the voting rounds. It uses the same player as
// the Giga diagrams: it starts when it scrolls into view, loops until a reader
// pauses it, pauses while off screen, and does not autoplay under
// prefers-reduced-motion.
//
// Mintlify evaluates each export in isolation, and module-level declarations
// crash, so every constant lives inside the component.
//
// Usage in MDX:
//   import { TwinTurboPipeline } from '/snippets/consensus-diagrams.jsx';
//   <TwinTurboPipeline />
export const TwinTurboPipeline = () => {
  const ink = 'currentColor';
  const accent = 'var(--sei-maroon-50)';
  const gold = 'var(--sei-diagram-gold, var(--sei-gold-100))';
  const hairline = 'rgba(128, 128, 128, 0.25)';
  const rounds = [
    { label: 'propose H', x: 250 },
    { label: 'prevote', x: 368 },
    { label: 'precommit', x: 486 },
    { label: 'commit', x: 604 }
  ];
  const roundW = 110;
  const topY = 44;
  const seiY = 140;

  const steps = [
    {
      title: 'Tendermint goes round by round',
      text: 'Traditional Tendermint moves through propose, prevote, precommit, and commit somewhat sequentially for each block height.'
    },
    {
      title: 'Prepare before the proposal',
      text: 'Even before the proposal for height H formally begins, validators can start processing its transactions. They collect them, decode them concurrently, estimate their writesets, and can prefetch the state they need from SeiDB.'
    },
    {
      title: 'The proposal for H arrives',
      text: "When a validator receives the proposal for height H, it can start execution before the prevote and precommit rounds complete. It dispatches the block's transactions to the parallel execution engine."
    },
    {
      title: 'Execute while voting',
      text: <>Transactions execute optimistically and concurrently on worker goroutines, and <code>CacheMultiStore</code> buffers their state changes. At the same time, the validator takes part in the prevote and precommit rounds for H.</>
    },
    {
      title: 'Ready at 2/3+ precommits',
      text: 'Execution overlaps the voting, so little time passes between reaching 2/3+ precommits for H and having its state changes ready to commit.'
    },
    {
      title: 'Commit to SeiDB',
      text: 'Once consensus is reached, the buffered state changes commit to SeiDB. The block is final as soon as it commits, with a target of about 400 ms.'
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
  const slideIn = (visible, delay) => ({
    opacity: visible ? 1 : 0,
    transform: visible ? 'translate(0px, 0px)' : 'translate(-10px, 0px)',
    transition: reduced ? 'none' : `transform 500ms ${ease} ${visible ? delay || 0 : 0}ms, opacity 350ms ease ${visible ? delay || 0 : 0}ms`
  });
  const grow = (on, delay) => ({
    transformBox: 'fill-box',
    transformOrigin: 'left center',
    transform: `scaleX(${on ? 1 : 0})`,
    transition: reduced ? 'none' : on ? `transform 1400ms ${ease} ${delay || 0}ms` : 'transform 250ms ease'
  });
  const flow = (at) => (playing && step === at ? 'on' : undefined);
  const roundAt = (i) => (i === 0 ? 2 : i < 3 ? 3 : 5);
  const roundDelay = (i) => (i === 2 ? 650 : 0);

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
          <svg viewBox="0 0 880 300" role="img" aria-label="Traditional Tendermint runs propose, prevote, precommit, and commit one after another. On Sei, validators prepare transactions before the proposal, execute the block in parallel during the prevote and precommit rounds, and commit the buffered state to SeiDB once 2/3+ precommits arrive" style={{ width: '100%', minWidth: 640, height: 'auto', display: 'block' }}>
            <defs>
              <marker id="ttc-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M 0 1 L 9 5 L 0 9 z" fill={ink} fillOpacity="0.6" />
              </marker>
              <marker id="ttc-b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M 0 1 L 9 5 L 0 9 z" fill={accent} />
              </marker>
            </defs>

            <text x={30} y={28} fontSize="12" fontWeight="600" fill={ink}>Traditional Tendermint: one round after another</text>
            {rounds.map((r, i) => (
              <g key={'tm' + r.label}>
                {i > 0 ? <line x1={r.x - 8} y1={topY + 15} x2={r.x - 2} y2={topY + 15} stroke={ink} strokeOpacity="0.45" strokeWidth="1.1" markerEnd="url(#ttc-a)" /> : null}
                <rect x={r.x} y={topY} width={roundW} height={30} rx={6} fill={ink} fillOpacity="0.05" stroke={ink} strokeOpacity="0.4" />
                <text x={r.x + roundW / 2} y={topY + 19} fontSize="10.5" textAnchor="middle" fill={ink}>{r.label}</text>
              </g>
            ))}
            <text x={30} y={topY + 19} fontSize="9.5" fill={ink} fillOpacity="0.55">height H</text>

            <line x1={30} y1={94} x2={850} y2={94} stroke={ink} strokeOpacity="0.15" strokeWidth="1" />
            <text x={30} y={120} fontSize="12" fontWeight="600" fill={ink}>Sei: preparation and execution overlap the voting</text>

            <g fill="none" stroke={ink} strokeOpacity="0.18" strokeDasharray="3 3">
              {rounds.map((r, i) => (
                <rect key={'ghost' + r.label} x={r.x} y={seiY} width={roundW} height={30} rx={6} style={ghost(step < roundAt(i))} />
              ))}
              <rect x={368} y={186} width={228} height={44} rx={7} style={ghost(step < 3)} />
              <rect x={30} y={236} width={206} height={56} rx={7} style={ghost(step < 1)} />
              <rect x={744} y={186} width={106} height={44} rx={7} style={ghost(step < 5)} />
            </g>

            {rounds.map((r, i) => (
              <g key={'sei' + r.label} style={slideIn(step >= roundAt(i), roundDelay(i))}>
                {i > 0 ? <line x1={r.x - 8} y1={seiY + 15} x2={r.x - 2} y2={seiY + 15} stroke={accent} strokeOpacity="0.8" strokeWidth="1.1" markerEnd="url(#ttc-b)" /> : null}
                <rect x={r.x} y={seiY} width={roundW} height={30} rx={6} fill={accent} fillOpacity="0.12" stroke={accent} strokeWidth="1.1" />
                <text x={r.x + roundW / 2} y={seiY + 19} fontSize="10.5" textAnchor="middle" fill={ink}>{r.label}</text>
              </g>
            ))}

            <g style={slideIn(step >= 1)}>
              <rect x={30} y={236} width={206} height={56} rx={7} fill={ink} fillOpacity="0.05" stroke={ink} strokeOpacity="0.4" />
              <text x={133} y={254} fontSize="10" fontWeight="600" textAnchor="middle" fill={ink}>prepare H before its proposal</text>
              <text x={133} y={269} fontSize="9" textAnchor="middle" fill={ink} fillOpacity="0.7">collect, decode concurrently,</text>
              <text x={133} y={282} fontSize="9" textAnchor="middle" fill={ink} fillOpacity="0.7">estimate writesets, can prefetch state</text>
            </g>
            <path d="M 236 252 C 262 252, 268 196, 274 174" fill="none" stroke={ink} strokeOpacity="0.45" strokeWidth="1.1" strokeDasharray="3 3" markerEnd="url(#ttc-a)" style={shown(step >= 1, 350)} data-sei-flow={flow(1)} />

            <path d="M 305 170 C 305 196, 330 208, 364 208" fill="none" stroke={accent} strokeWidth="1.2" markerEnd="url(#ttc-b)" style={shown(step >= 2, 300)} data-sei-flow={flow(2) || flow(3)} />
            <text x={300} y={226} fontSize="8.5" textAnchor="middle" fill={accent} style={shown(step >= 2, 300)}>dispatch</text>

            <rect x={368} y={186} width={228} height={44} rx={7} fill={gold} fillOpacity="0.16" stroke={gold} strokeWidth="1.2" style={grow(step >= 3, 150)} />
            <g style={shown(step >= 3, 500)}>
              <text x={482} y={205} fontSize="10.5" fontWeight="600" textAnchor="middle" fill={ink}>parallel execution (OCC)</text>
              <text x={482} y={220} fontSize="9" textAnchor="middle" fill={ink} fillOpacity="0.7">workers write to CacheMultiStore</text>
            </g>

            <g style={shown(step >= 4)}>
              <line x1={600} y1={seiY - 6} x2={600} y2={236} stroke={accent} strokeWidth="1.4" strokeDasharray="4 3" />
              <text x={606} y={250} fontSize="9.5" fill={accent} fontWeight="600">2/3+ precommits:</text>
              <text x={606} y={263} fontSize="9.5" fill={ink} fillOpacity="0.75">state changes already buffered</text>
            </g>

            <g style={slideIn(step >= 5, 300)}>
              <path d="M 714 155 C 760 155, 797 162, 797 182" fill="none" stroke={accent} strokeWidth="1.3" markerEnd="url(#ttc-b)" data-sei-flow={flow(5)} />
              <rect x={744} y={186} width={106} height={44} rx={7} fill={accent} fillOpacity="0.16" stroke={accent} strokeWidth="1.3" />
              <text x={797} y={205} fontSize="10.5" fontWeight="600" textAnchor="middle" fill={ink}>SeiDB</text>
              <text x={797} y={220} fontSize="9" textAnchor="middle" fill={ink} fillOpacity="0.7">block final</text>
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
      <div className="mt-2 text-xs text-neutral-600 dark:text-neutral-400">The overlap, not a timing chart. Sei keeps Tendermint's voting rounds, but it prepares a block's transactions early and executes them while validators vote, so the state is ready to commit when consensus is reached.</div>
    </div>
  );
};
