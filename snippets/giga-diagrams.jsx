// Mintlify evaluates each export in isolation and cannot render one export from
// inside another, so every animated diagram in this file carries its own
// playback controls and scroll-triggered autoplay instead of sharing them.
//
// For the same reason, each diagram that shows math carries its own
// tex(expr, size, rest) helper. It sets SVG math the way LaTeX does, in the
// Sei Math (Computer Modern) font: single letters italic; digits, words, and
// operators upright; `_n` or `_{max}` lowered as a subscript. `rest`
// continues in the label font, back on the baseline. Step text uses the
// sei-math class from style.css instead.

export const GigaProposerComparison = () => {
  const ink = 'currentColor';
  const accent = 'var(--sei-maroon-50)';
  const hairline = 'rgba(128, 128, 128, 0.25)';
  const box = { fill: ink, fillOpacity: 0.05, stroke: ink, strokeOpacity: 0.35, strokeWidth: 1 };
  const lanes = [0, 1, 2, 3];
  const math = 'var(--sei-font-math)';
  const tex = (expr, size, rest) => {
    const drop = size * 0.24;
    let low = false;
    const parts = expr.match(/_\{[^}]*\}|_[A-Za-z0-9]|[A-Za-z]+|[0-9.]+|[-+=]|[^\sA-Za-z0-9_.+=-]/g).map((tok, i) => {
      const sub = tok[0] === '_';
      const body = sub ? tok.replace(/^_\{?|\}$/g, '') : /^[-+=]$/.test(tok) ? '\u2005' + tok.replace('-', '\u2212') + '\u2005' : tok;
      const shift = sub ? drop : low ? -drop : undefined;
      low = sub;
      return <tspan key={i} fontFamily={math} fontWeight="400" fontSize={size * (sub ? 0.84 : 1.2)} fontStyle={/^[A-Za-z]$/.test(body) ? 'italic' : undefined} dy={shift}>{body}</tspan>;
    });
    return <>{parts}{rest ? <tspan dy={low ? -drop : undefined}>{rest}</tspan> : null}</>;
  };
  const steps = [
    {
      title: 'One leader per height',
      text: 'In Tendermint-style consensus, one leader proposes each block, and the other validators vote on it.'
    },
    {
      title: 'One block per round',
      text: "Each round commits one block. A single proposer's bandwidth and connectivity cap the whole network's throughput each round."
    },
    {
      title: 'Every validator will propose',
      text: "In Sei Giga, every validator will stream batches into its own lane at the same time. Dissemination is designed to scale with aggregate validator bandwidth instead of one leader's connection."
    },
    {
      title: 'One decision commits every lane',
      text: 'Consensus will commit a cut of all lane tips in one slot. Committing a tip commits everything behind it, so a single decision will finalize many blocks of data.'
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
  const paint = reduced ? 'none' : 'fill 400ms ease, stroke 400ms ease, fill-opacity 400ms ease, stroke-opacity 400ms ease';
  const shown = (visible, delay) => ({ opacity: visible ? 1 : 0, transition: reduced ? 'none' : `opacity 400ms ease ${visible ? delay || 0 : 0}ms` });
  const ghost = (pending) => ({ opacity: pending ? 1 : 0, transition: reduced ? 'none' : 'opacity 300ms ease' });
  const slideIn = (visible, delay) => ({
    opacity: visible ? 1 : 0,
    transform: visible ? 'translate(0px, 0px)' : 'translate(-10px, 0px)',
    transition: reduced ? 'none' : `transform 500ms ${ease} ${visible ? delay || 0 : 0}ms, opacity 350ms ease ${visible ? delay || 0 : 0}ms`
  });
  const dropIn = (visible, delay) => ({
    opacity: visible ? 1 : 0,
    transform: visible ? 'translate(0px, 0px)' : 'translate(0px, -14px)',
    transition: reduced ? 'none' : `transform 500ms ${ease} ${visible ? delay || 0 : 0}ms, opacity 350ms ease ${visible ? delay || 0 : 0}ms`
  });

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
          <svg viewBox="0 0 860 300" role="img" aria-label="Single proposer versus Multi-Proposer: one leader commits one block per round, while every Giga validator streams its own lane and one consensus slot commits a cut of all lane tips" style={{ width: '100%', minWidth: 620, height: 'auto', display: 'block' }}>
            <defs>
              <marker id="gpc-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M 0 1 L 9 5 L 0 9 z" fill={ink} fillOpacity="0.6" />
              </marker>
              <marker id="gpc-b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M 0 1 L 9 5 L 0 9 z" fill={accent} />
              </marker>
            </defs>

            <text x={110} y={30} fontSize="13" fontWeight="600" fill={ink}>Single proposer (Tendermint-style)</text>
            {lanes.map((i) => (
              <g key={'l' + i}>
                <circle cx={90} cy={80 + i * 52} r={15} fill={i === 1 ? accent : ink} fillOpacity={i === 1 ? 0.9 : 0.12} stroke={i === 1 ? accent : ink} strokeOpacity={i === 1 ? 1 : 0.4} />
                <text x={90} y={84 + i * 52} fontSize="10.5" textAnchor="middle" fill={i === 1 ? '#fff' : ink} fillOpacity={i === 1 ? 1 : 0.8}>V{i + 1}</text>
              </g>
            ))}
            <text x={62} y={136} fontSize="10" textAnchor="end" fill={accent}>leader</text>
            {[0, 2, 3].map((i) => (
              <path key={'v' + i} d={`M 108 ${80 + i * 52} Q 150 ${80 + i * 52} 168 ${138 - (i === 0 ? 6 : 0)}`} fill="none" stroke={ink} strokeOpacity="0.35" strokeWidth="1" strokeDasharray="3 3" markerEnd="url(#gpc-a)" data-sei-flow={playing && step === 0 ? 'on' : undefined} />
            ))}
            <text x={148} y={100} fontSize="9.5" fill={ink} fillOpacity="0.55">votes</text>
            <line x1={108} y1={132} x2={170} y2={132} stroke={accent} strokeWidth="1.6" markerEnd="url(#gpc-b)" data-sei-flow={playing && step === 0 ? 'on' : undefined} />
            <rect x={174} y={110} width={120} height={44} rx={7} {...box} stroke={accent} strokeOpacity="0.9" />
            <text x={234} y={129} fontSize="11" textAnchor="middle" fill={ink}>block {tex('h', 11)}</text>
            <text x={234} y={144} fontSize="9.5" textAnchor="middle" fill={ink} fillOpacity="0.6">one block per round</text>
            <line x1={234} y1={154} x2={234} y2={212} stroke={ink} strokeOpacity="0.4" strokeWidth="1" markerEnd="url(#gpc-a)" style={shown(step >= 1)} data-sei-flow={playing && step === 1 ? 'on' : undefined} />
            {[0, 1, 2].map((i) => (
              <g key={'c' + i}>
                {i === 2 ? <rect x={268} y={216} width={46} height={28} rx={5} fill="none" stroke={ink} strokeOpacity="0.18" strokeDasharray="3 3" style={ghost(step < 1)} /> : null}
                <g style={i === 2 ? dropIn(step >= 1, 350) : undefined}>
                  <rect x={160 + i * 54} y={216} width={46} height={28} rx={5} {...box} />
                  <text x={183 + i * 54} y={234} fontSize="9.5" textAnchor="middle" fill={ink} fillOpacity="0.7">{tex(['h-2', 'h-1', 'h'][i], 9.5)}</text>
                </g>
              </g>
            ))}
            <text x={200} y={278} fontSize="10.5" fill={ink} fillOpacity="0.6" textAnchor="middle" style={shown(step >= 1, 600)}>throughput capped by one leader's bandwidth</text>

            <line x1={425} y1={20} x2={425} y2={285} stroke={ink} strokeOpacity="0.15" strokeWidth="1" />

            <text x={560} y={30} fontSize="13" fontWeight="600" fill={ink}>Multi-Proposer (Sei Giga)</text>
            {lanes.map((i) => (
              <g key={'r' + i}>
                <circle cx={480} cy={78 + i * 46} r={13} fill={accent} fillOpacity="0.85" />
                <text x={480} y={82 + i * 46} fontSize="10" textAnchor="middle" fill="#fff">V{i + 1}</text>
                {[0, 1, 2].map((j) => {
                  const tip = j === 2 && step >= 3;
                  return (
                    <g key={'rb' + i + j}>
                      <rect x={510 + j * 56} y={64 + i * 46} width={44} height={28} rx={5} fill="none" stroke={ink} strokeOpacity="0.18" strokeDasharray="3 3" style={ghost(step < 2)} />
                      <g style={slideIn(step >= 2, j * 300 + i * 90)}>
                        {j > 0 ? <line x1={498 + j * 56} y1={78 + i * 46} x2={508 + j * 56} y2={78 + i * 46} stroke={ink} strokeOpacity="0.45" strokeWidth="1" markerEnd="url(#gpc-a)" /> : null}
                        <rect x={510 + j * 56} y={64 + i * 46} width={44} height={28} rx={5} fill={tip ? accent : ink} fillOpacity={tip ? 0.12 : 0.05} stroke={tip ? accent : ink} strokeOpacity={tip ? 0.9 : 0.35} strokeWidth={tip ? 1.3 : 1} style={{ transition: paint }} />
                      </g>
                    </g>
                  );
                })}
              </g>
            ))}
            <text x={510} y={50} fontSize="9.5" fill={ink} fillOpacity="0.55" style={shown(step >= 2)}>every validator streams its own lane</text>
            <g style={shown(step >= 3)}>
              <text x={646} y={250} fontSize="9.5" textAnchor="middle" fill={accent}>tips</text>
              <line x1={646} y1={58} x2={646} y2={240} stroke={accent} strokeWidth="1.4" strokeDasharray="5 4" />
            </g>
            <rect x={700} y={106} width={130} height={84} rx={8} fill="none" stroke={ink} strokeOpacity="0.18" strokeDasharray="3 3" style={ghost(step < 3)} />
            <g style={slideIn(step >= 3, 300)}>
              <line x1={652} y1={148} x2={696} y2={148} stroke={accent} strokeWidth="1.6" markerEnd="url(#gpc-b)" data-sei-flow={playing && step === 3 ? 'on' : undefined} />
              <rect x={700} y={106} width={130} height={84} rx={8} fill={accent} fillOpacity="0.09" stroke={accent} strokeWidth="1.2" />
              <text x={765} y={138} fontSize="11" textAnchor="middle" fill={ink}>cut of tips</text>
              <text x={765} y={155} fontSize="9.5" textAnchor="middle" fill={ink} fillOpacity="0.65">one consensus slot</text>
              <text x={765} y={169} fontSize="9.5" textAnchor="middle" fill={ink} fillOpacity="0.65">commits all lanes</text>
            </g>
            <text x={655} y={278} fontSize="10.5" fill={ink} fillOpacity="0.6" textAnchor="middle" style={shown(step >= 2, 900)}>designed to use aggregate validator bandwidth</text>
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
      <div className="mt-2 text-xs text-neutral-600 dark:text-neutral-400">One leader per height versus every validator proposing concurrently. In Giga, consensus will commit a cut of all lane tips, so a single decision will finalize many blocks of data.</div>
    </div>
  );
};

export const GigaAsyncPipeline = () => {
  const ink = 'currentColor';
  const accent = 'var(--sei-maroon-50)';
  const gold = 'var(--sei-diagram-gold, var(--sei-gold-100))';
  const hairline = 'rgba(128, 128, 128, 0.25)';
  const rows = [
    { y: 62, label: 'Ordering' },
    { y: 116, label: 'Execution' },
    { y: 170, label: 'Attestation' }
  ];
  const math = 'var(--sei-font-math)';
  const tex = (expr, size, rest) => {
    const drop = size * 0.24;
    let low = false;
    const parts = expr.match(/_\{[^}]*\}|_[A-Za-z0-9]|[A-Za-z]+|[0-9.]+|[-+=]|[^\sA-Za-z0-9_.+=-]/g).map((tok, i) => {
      const sub = tok[0] === '_';
      const body = sub ? tok.replace(/^_\{?|\}$/g, '') : /^[-+=]$/.test(tok) ? '\u2005' + tok.replace('-', '\u2212') + '\u2005' : tok;
      const shift = sub ? drop : low ? -drop : undefined;
      low = sub;
      return <tspan key={i} fontFamily={math} fontWeight="400" fontSize={size * (sub ? 0.84 : 1.2)} fontStyle={/^[A-Za-z]$/.test(body) ? 'italic' : undefined} dy={shift}>{body}</tspan>;
    });
    return <>{parts}{rest ? <tspan dy={low ? -drop : undefined}>{rest}</tspan> : null}</>;
  };
  const boxes = [
    { key: 'o0', y: 62, x: 126, w: 118, label: <>order {tex('n', 10.5)}</>, kind: 'order', at: 0 },
    { key: 'o1', y: 62, x: 294, w: 118, label: <>order {tex('n+1', 10.5)}</>, kind: 'order', at: 1 },
    { key: 'o2', y: 62, x: 462, w: 118, label: <>order {tex('n+2', 10.5)}</>, kind: 'order', at: 2 },
    { key: 'o3', y: 62, x: 630, w: 118, label: <>order {tex('n+3', 10.5)}</>, kind: 'order', at: 3 },
    { key: 'e0', y: 116, x: 294, w: 128, label: <>execute {tex('n', 10.5)}</>, kind: 'execute', at: 1 },
    { key: 'e1', y: 116, x: 462, w: 128, label: <>execute {tex('n+1', 10.5)}</>, kind: 'execute', at: 2 },
    { key: 'e2', y: 116, x: 630, w: 128, label: <>execute {tex('n+2', 10.5)}</>, kind: 'execute', at: 3 },
    { key: 'a0', y: 170, x: 630, w: 186, label: <>attest {tex('n', 10.5)}: 2/3 voting power signs {tex('D_n', 10.5)}</>, kind: 'attest', at: 3 }
  ];

  const steps = [
    {
      title: 'Order a block',
      text: <>Consensus fixes the order of block <var className="sei-math">n</var>. This is ordering finality for <var className="sei-math">n</var>, the fast signal. Block <var className="sei-math">n</var> has not executed yet, so there is no receipt.</>
    },
    {
      title: 'Execute it while ordering the next',
      text: <>Execution of block <var className="sei-math">n</var> starts once its order is final. Consensus does not wait for it and orders block <span className="sei-math"><var>n</var> + 1</span> at the same time.</>
    },
    {
      title: 'Keep both stages busy',
      text: 'Each stage works on a different block. Ordering keeps moving ahead while execution follows behind it.'
    },
    {
      title: 'Attest it later',
      text: <>A bounded number of blocks later, validators with two-thirds of voting power sign block <var className="sei-math">n</var>'s divergence digest <span className="sei-math"><var>D</var><sub><var>n</var></sub></span>. This is state attestation finality for <var className="sei-math">n</var>.</>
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

  const fade = reduced ? 'none' : 'opacity 400ms ease';
  const shown = (visible) => ({ opacity: visible ? 1 : 0, transition: fade });
  const grow = (on) => ({
    transformBox: 'fill-box',
    transformOrigin: 'left center',
    transform: `scaleX(${on ? 1 : 0})`,
    transition: reduced ? 'none' : on ? 'transform 500ms cubic-bezier(0.4, 0, 0.2, 1)' : 'transform 250ms ease'
  });
  const label = (on) => ({ opacity: on ? 1 : 0, transition: reduced ? 'none' : on ? 'opacity 300ms ease 250ms' : 'opacity 200ms ease' });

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
          <svg viewBox="0 0 860 250" role="img" aria-label="Ordering, execution, and attestation run as a pipeline: consensus keeps ordering new blocks while earlier blocks execute, and block n is attested a bounded number of blocks later" style={{ width: '100%', minWidth: 620, height: 'auto', display: 'block' }}>
            <defs>
              <marker id="gap-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M 0 1 L 9 5 L 0 9 z" fill={ink} fillOpacity="0.6" />
              </marker>
            </defs>
            {rows.map((r) => (
              <g key={r.label}>
                <text x={104} y={r.y + 17} fontSize="11.5" textAnchor="end" fill={ink} fillOpacity="0.75">{r.label}</text>
                <line x1={116} y1={r.y + 13} x2={836} y2={r.y + 13} stroke={ink} strokeOpacity="0.1" strokeWidth="1" />
              </g>
            ))}

            {boxes.map((b) => {
              const on = step >= b.at;
              const color = b.kind === 'order' ? accent : b.kind === 'attest' ? gold : ink;
              const mine = b.key === 'o0' || b.key === 'e0' || b.key === 'a0';
              return (
                <g key={b.key}>
                  <rect x={b.x} y={b.y} width={b.w} height={26} rx={5} fill="none" stroke={ink} strokeOpacity="0.18" strokeDasharray="3 3" style={shown(!on)} />
                  <rect x={b.x} y={b.y} width={b.w} height={26} rx={5} fill={color} fillOpacity={b.kind === 'execute' ? 0.06 : b.kind === 'attest' ? 0.2 : 0.14} stroke={color} strokeOpacity={b.kind === 'execute' ? 0.4 : 1} strokeWidth={mine ? 1.6 : 1} style={grow(on)} />
                  <text x={b.x + b.w / 2} y={b.y + 17} fontSize="10.5" textAnchor="middle" fill={ink} fillOpacity={b.kind === 'execute' ? 0.85 : 1} style={label(on)}>{b.label}</text>
                </g>
              );
            })}

            <line x1={244} y1={54} x2={244} y2={204} stroke={accent} strokeWidth="1.4" strokeDasharray="4 3" />
            <text x={244} y={46} fontSize="10" textAnchor="middle" fill={accent} fontWeight="600">ordering finality for {tex('n', 10)}</text>
            <g style={shown(step >= 3)}>
              <line x1={244} y1={204} x2={626} y2={204} stroke={ink} strokeOpacity="0.4" strokeWidth="1" strokeDasharray="3 3" markerEnd="url(#gap-a)" />
              <text x={437} y={198} fontSize="9.5" textAnchor="middle" fill={ink} fillOpacity="0.65">attestation for {tex('n', 9.5)} lags by {tex('x', 9.5)} blocks</text>
              <line x1={816} y1={162} x2={816} y2={204} stroke={gold} strokeWidth="1.4" strokeDasharray="4 3" />
              <text x={744} y={216} fontSize="10" textAnchor="middle" fill={ink} fillOpacity="0.85" fontWeight="600">state attestation finality for {tex('n', 10)}</text>
            </g>

            <line x1={116} y1={228} x2={836} y2={228} stroke={ink} strokeOpacity="0.4" strokeWidth="1" markerEnd="url(#gap-a)" />
            <text x={126} y={243} fontSize="9.5" fill={ink} fillOpacity="0.55">time</text>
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
      <div className="mt-2 text-xs text-neutral-600 dark:text-neutral-400">Consensus will keep ordering new blocks while earlier blocks execute and their divergence digests are attested. Ordering finality will be the fast signal. State attestation will follow a bounded number of blocks later.</div>
    </div>
  );
};

export const GigaRoadmapTrack = () => {
  const ink = 'currentColor';
  const done = 'var(--sei-diagram-ok, #1a7a00)';
  const prog = 'var(--sei-diagram-warning, #b45309)';
  const items = [
    { l: 'WP v1', s: 'done' },
    { l: 'Devnet', s: 'done' },
    { l: 'WP v2', s: 'done' },
    { l: 'Eidos', s: 'prog' },
    { l: 'Ares', s: 'prog' },
    { l: 'SIP-3', s: 'prog' },
    { l: 'Autobahn testnet', s: 'next' },
    { l: 'Autobahn mainnet', s: 'next' },
    { l: 'Sedna', s: 'next' },
    { l: 'Hermes testnet', s: 'next' },
    { l: 'Hermes mainnet', s: 'next' }
  ];
  const [drawn, setDrawn] = useState(true);
  const rootRef = useRef(null);

  useEffect(() => {
    const node = rootRef.current;
    if (!node || typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') return undefined;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    if (node.getBoundingClientRect().top < window.innerHeight) return undefined;
    setDrawn(false);
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[entries.length - 1].intersectionRatio >= 0.3) {
          setDrawn(true);
          observer.disconnect();
        }
      },
      { threshold: [0, 0.35] }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const xOf = (i) => 70 + i * 80;
  const reveal = (delay) => ({ opacity: drawn ? 1 : 0, transition: drawn ? `opacity 350ms ease ${delay}ms` : 'none' });
  const popIn = (delay) => ({
    opacity: drawn ? 1 : 0,
    transformBox: 'fill-box',
    transformOrigin: 'center',
    transform: drawn ? 'scale(1)' : 'scale(0.4)',
    transition: drawn ? `opacity 300ms ease ${delay}ms, transform 450ms cubic-bezier(0.34, 1.56, 0.64, 1) ${delay}ms` : 'none'
  });
  const track = (s) => (s === 'done' ? { stroke: done, strokeWidth: 2.5 } : s === 'prog' ? { stroke: prog, strokeWidth: 2.5, strokeDasharray: '6 4' } : { stroke: ink, strokeOpacity: 0.25, strokeWidth: 2, strokeDasharray: '2 5' });

  return (
    <div ref={rootRef} className="not-prose w-full my-5">
      <div className="overflow-x-auto rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white/60 dark:bg-neutral-900/40 p-4 text-neutral-800 dark:text-neutral-200">
        <svg viewBox="0 0 920 178" role="img" aria-label="Giga roadmap progress track" style={{ width: '100%', minWidth: 680, height: 'auto', display: 'block' }}>
          <line x1={50} y1={92} x2={xOf(0)} y2={92} {...track('done')} style={reveal(0)} />
          {items.slice(1).map((it, k) => (
            <line key={'seg' + it.l} x1={xOf(k)} y1={92} x2={xOf(k + 1)} y2={92} {...track(it.s)} style={reveal(k * 120 + 80)} />
          ))}
          <line x1={xOf(items.length - 1)} y1={92} x2={890} y2={92} {...track('next')} style={reveal(items.length * 120)} />
          {items.map((it, i) => {
            const x = xOf(i);
            const above = i % 2 === 0;
            const c = it.s === 'done' ? done : it.s === 'prog' ? prog : ink;
            return (
              <g key={it.l}>
                <g style={popIn(i * 120 + 40)}>
                  <circle cx={x} cy={92} r={9} fill={it.s === 'next' ? 'none' : c} fillOpacity={it.s === 'done' ? 0.95 : it.s === 'prog' ? 0.25 : 0} stroke={c} strokeOpacity={it.s === 'next' ? 0.45 : 1} strokeWidth="1.6" />
                  {it.s === 'done' ? <path d={`M ${x - 4} 92 l 3 3.4 l 5.4 -6.4`} fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /> : null}
                  {it.s === 'prog' ? <circle cx={x} cy={92} r={3.4} fill={prog} /> : null}
                </g>
                <g style={reveal(i * 120 + 140)}>
                  <line x1={x} y1={above ? 82 : 102} x2={x} y2={above ? 68 : 116} stroke={ink} strokeOpacity="0.25" strokeWidth="1" />
                  <text x={x} y={above ? 58 : 132} fontSize="10.5" textAnchor="middle" fill={ink} fillOpacity="0.85">{it.l}</text>
                </g>
              </g>
            );
          })}
          <rect x={296} y={140} width={9} height={9} rx={2} fill={done} />
          <text x={311} y={148.5} fontSize="10" fill={ink} fillOpacity="0.7">complete</text>
          <rect x={386} y={140} width={9} height={9} rx={2} fill={prog} fillOpacity="0.9" />
          <text x={401} y={148.5} fontSize="10" fill={ink} fillOpacity="0.7">in progress (December 2026)</text>
          <rect x={556} y={140} width={9} height={9} rx={2} fill="none" stroke={ink} strokeOpacity="0.5" />
          <text x={571} y={148.5} fontSize="10" fill={ink} fillOpacity="0.7">coming soon</text>
        </svg>
      </div>
      <div className="mt-2 text-xs text-neutral-600 dark:text-neutral-400">The eleven roadmap milestones from giga.seilabs.io. Ares has been the default execution path since v6.6, Sei Mainnet moved its EVM state to FlatKV in October 2026, and the Autobahn testnet milestone is next.</div>
    </div>
  );
};

export const GigaLanesAndCuts = () => {
  const ink = 'currentColor';
  const accent = 'var(--sei-maroon-50)';
  const hairline = 'rgba(128, 128, 128, 0.25)';
  const lanes = [0, 1, 2];
  const laneY = (i) => 74 + i * 72;
  const boxX = (j) => 124 + j * 96;
  const math = 'var(--sei-font-math)';
  const tex = (expr, size, rest) => {
    const drop = size * 0.24;
    let low = false;
    const parts = expr.match(/_\{[^}]*\}|_[A-Za-z0-9]|[A-Za-z]+|[0-9.]+|[-+=]|[^\sA-Za-z0-9_.+=-]/g).map((tok, i) => {
      const sub = tok[0] === '_';
      const body = sub ? tok.replace(/^_\{?|\}$/g, '') : /^[-+=]$/.test(tok) ? '\u2005' + tok.replace('-', '\u2212') + '\u2005' : tok;
      const shift = sub ? drop : low ? -drop : undefined;
      low = sub;
      return <tspan key={i} fontFamily={math} fontWeight="400" fontSize={size * (sub ? 0.84 : 1.2)} fontStyle={/^[A-Za-z]$/.test(body) ? 'italic' : undefined} dy={shift}>{body}</tspan>;
    });
    return <>{parts}{rest ? <tspan dy={low ? -drop : undefined}>{rest}</tspan> : null}</>;
  };
  const steps = [
    {
      title: 'Stream lanes in parallel',
      text: <>Each validator chains batches of transactions, called cars, into its own lane. A proposal is <code>⟨pos, batch, parentRef⟩</code>, and <code>parentRef</code> is the hash of the previous proposal in the same lane. No lane waits for consensus or for another lane.</>
    },
    {
      title: 'Certify each batch',
      text: <>Validators that receive a proposal check that it extends the lane and return a signed vote. With <span className="sei-math"><var>f</var> + 1</span> matching votes, the proposer assembles a Proof of Availability (PoA). Under the whitepaper's assumptions, at least one honest replica then holds the data. The implementation applies stake-weighted thresholds.</>
    },
    {
      title: 'The newest certified proposal is the tip',
      text: "Lanes keep growing. The latest proposal in a lane that holds a PoA is the lane's tip, and certifying it attests every earlier proposal in that lane. V3's newest proposal has no PoA yet, so V3's tip stays one position back."
    },
    {
      title: 'Commit a cut of tips',
      text: "The slot's leader bundles every lane's latest certified tip into a cut. Replicas vote in a Prepare phase and then a Commit phase, so one slot commits the cut. They vote on compact certificates, not on full batches."
    },
    {
      title: 'Everything behind the cut commits',
      text: "Lanes are hash-chained, so committing a tip commits everything behind it, and one decision can finalize many blocks of data. A replica that is missing batch data fetches it after commit, off the critical path. V3's uncertified proposal waits for a later cut."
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
  const paint = reduced ? 'none' : 'fill 400ms ease, stroke 400ms ease, fill-opacity 400ms ease, stroke-opacity 400ms ease';
  const shown = (visible, delay) => ({ opacity: visible ? 1 : 0, transition: reduced ? 'none' : `opacity 400ms ease ${visible ? delay || 0 : 0}ms` });
  const ghost = (pending) => ({ opacity: pending ? 1 : 0, transition: reduced ? 'none' : 'opacity 300ms ease' });
  const slideIn = (visible, delay) => ({
    opacity: visible ? 1 : 0,
    transform: visible ? 'translate(0px, 0px)' : 'translate(-10px, 0px)',
    transition: reduced ? 'none' : `transform 500ms ${ease} ${visible ? delay || 0 : 0}ms, opacity 350ms ease ${visible ? delay || 0 : 0}ms`
  });
  const pop = (visible, delay) => ({
    opacity: visible ? 1 : 0,
    transformBox: 'fill-box',
    transformOrigin: 'center',
    transform: visible ? 'scale(1)' : 'scale(0.3)',
    transition: reduced ? 'none' : `transform 350ms ${ease} ${visible ? delay || 0 : 0}ms, opacity 250ms ease ${visible ? delay || 0 : 0}ms`
  });
  const arrives = (j) => (j < 3 ? 0 : 2);
  const certified = (i, j) => (j < 3 ? step >= 1 : i < 2 && step >= 2);
  const waiting = (i, j) => i === 2 && j === 3;
  const tipOf = (i) => (step >= 2 && i < 2 ? 3 : 2);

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
          <svg viewBox="0 0 880 300" role="img" aria-label="Validators stream batches into hash-chained lanes and certify them with Proofs of Availability. Consensus commits a cut of every lane's latest certified tip, which commits everything behind it" style={{ width: '100%', minWidth: 640, height: 'auto', display: 'block' }}>
            <defs>
              <marker id="glc-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M 0 1 L 9 5 L 0 9 z" fill={ink} fillOpacity="0.6" />
              </marker>
              <marker id="glc-b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M 0 1 L 9 5 L 0 9 z" fill={accent} />
              </marker>
            </defs>
            <path d="M 112 56 L 494 56 L 494 200 L 400 200 L 400 268 L 112 268 Z" fill={accent} fillOpacity="0.06" style={shown(step >= 4)} />
            <text x={118} y={46} fontSize="10" fill={ink} fillOpacity="0.6" style={shown(step >= 4, 200)}>committing a tip implicitly commits everything behind it</text>

            {lanes.map((i) => (
              <g key={'ln' + i}>
                <circle cx={74} cy={laneY(i) + 18} r={15} fill={accent} fillOpacity="0.85" />
                <text x={74} y={laneY(i) + 22} fontSize="10.5" textAnchor="middle" fill="#fff">V{i + 1}</text>
                {[0, 1, 2, 3].map((j) => {
                  const x = boxX(j);
                  const y = laneY(i);
                  const tip = step >= 1 && j === tipOf(i);
                  return (
                    <g key={'p' + i + j}>
                      <rect x={x} y={y} width={72} height={36} rx={6} fill="none" stroke={ink} strokeOpacity="0.18" strokeDasharray="3 3" style={ghost(step < arrives(j))} />
                      <g style={slideIn(step >= arrives(j), j < 3 ? j * 260 + i * 90 : 150 + i * 160)}>
                        {j > 0 ? <line x1={x - 24} y1={y + 18} x2={x - 3} y2={y + 18} stroke={ink} strokeOpacity="0.5" strokeWidth="1.1" markerEnd="url(#glc-a)" data-sei-flow={playing && step === arrives(j) ? 'on' : undefined} /> : null}
                        <rect x={x} y={y} width={72} height={36} rx={6} fill={tip ? accent : ink} fillOpacity={tip ? 0.12 : 0.05} stroke={tip ? accent : ink} strokeOpacity={tip ? 0.95 : 0.4} strokeWidth={tip ? 1.4 : 1} strokeDasharray={waiting(i, j) ? '4 3' : undefined} style={{ transition: paint }} />
                        <text x={x + 36} y={y + 16} fontSize="9.5" textAnchor="middle" fill={ink} fillOpacity="0.8">pos {j}</text>
                        <text x={x + 36} y={y + 29} fontSize="8.5" textAnchor="middle" fill={ink} fillOpacity="0.5">{waiting(i, j) ? 'no PoA yet' : 'batch'}</text>
                      </g>
                      <g style={pop(certified(i, j), j < 3 ? 150 + j * 170 + i * 60 : 650 + i * 160)}>
                        <circle cx={x + 70} cy={y + 2} r={6} fill={accent} stroke="#ffffff" strokeOpacity="0.85" strokeWidth="1.2" />
                        <path d={`M ${x + 67.3} ${y + 2.2} l 1.9 2 l 3.5 -4`} fill="none" stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                      </g>
                    </g>
                  );
                })}
                <g style={{ opacity: step >= 1 ? 1 : 0, transform: `translate(${boxX(tipOf(i)) + 36}px, 0px)`, transition: reduced ? 'none' : `opacity 400ms ease ${step >= 1 ? 400 : 0}ms, transform 500ms ${ease} ${step >= 2 ? 750 : 0}ms` }}>
                  <text x={0} y={laneY(i) - 6} fontSize="9" textAnchor="middle" fill={accent} fontWeight="600">tip</text>
                </g>
              </g>
            ))}
            <text x={124} y={290} fontSize="9.5" fill={ink} fillOpacity="0.55">arrows: parentRef hash-chains each proposal to its predecessor</text>

            <rect x={536} y={40} width={316} height={48} rx={8} fill="none" stroke={ink} strokeOpacity="0.18" strokeDasharray="3 3" style={ghost(step < 1)} />
            <g style={slideIn(step >= 1)}>
              <rect x={536} y={40} width={316} height={48} rx={8} fill={ink} fillOpacity="0.04" stroke={ink} strokeOpacity="0.3" />
              <circle cx={556} cy={64} r={6} fill={accent} stroke="#ffffff" strokeOpacity="0.85" strokeWidth="1.2" />
              <path d="M 553.3 64.2 l 1.9 2 l 3.5 -4" fill="none" stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
              <text x={572} y={60} fontSize="10" fill={ink}>Proof of Availability: {tex('f + 1', 10)} replica votes</text>
              <text x={572} y={76} fontSize="9" fill={ink} fillOpacity="0.65">in the whitepaper, stake-weighted in the implementation</text>
            </g>

            <path d="M 494 56 L 494 200 L 400 200 L 400 268" fill="none" stroke={accent} strokeWidth="1.6" strokeDasharray="6 4" style={shown(step >= 3)} />
            <rect x={536} y={124} width={236} height={80} rx={8} fill="none" stroke={ink} strokeOpacity="0.18" strokeDasharray="3 3" style={ghost(step < 3)} />
            <g style={slideIn(step >= 3, 250)}>
              <line x1={498} y1={164} x2={532} y2={164} stroke={accent} strokeWidth="1.6" markerEnd="url(#glc-b)" data-sei-flow={playing && step === 3 ? 'on' : undefined} />
              <rect x={536} y={124} width={236} height={80} rx={8} fill={accent} fillOpacity="0.09" stroke={accent} strokeWidth="1.2" />
              <text x={654} y={148} fontSize="10" textAnchor="middle" fill={accent} fontWeight="600">cut = [tip 1, tip 2, tip 3]</text>
              <text x={654} y={167} fontSize="10.5" textAnchor="middle" fill={ink}>committed in one slot</text>
              <text x={654} y={184} fontSize="9.5" textAnchor="middle" fill={ink} fillOpacity="0.65">Prepare, then Commit</text>
            </g>

            <rect x={536} y={220} width={316} height={46} rx={8} fill="none" stroke={ink} strokeOpacity="0.18" strokeDasharray="3 3" style={ghost(step < 4)} />
            <g style={slideIn(step >= 4, 400)}>
              <rect x={536} y={220} width={316} height={46} rx={8} fill={ink} fillOpacity="0.04" stroke={ink} strokeOpacity="0.3" strokeDasharray="4 3" />
              <text x={694} y={239} fontSize="9.5" textAnchor="middle" fill={ink} fillOpacity="0.75">missing batch data is fetched after commit,</text>
              <text x={694} y={253} fontSize="9.5" textAnchor="middle" fill={ink} fillOpacity="0.75">off the critical path</text>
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
      <div className="mt-2 text-xs text-neutral-600 dark:text-neutral-400">Each validator will chain batches into its own lane. The whitepaper uses <span className="sei-math"><var>f</var> + 1</span> replica votes for availability. The implementation applies stake-weighted thresholds.</div>
    </div>
  );
};

export const GigaSlotPipeline = () => {
  const ink = 'currentColor';
  const accent = 'var(--sei-maroon-50)';
  const hairline = 'rgba(128, 128, 128, 0.25)';
  const slots = [0, 1, 2];
  const math = 'var(--sei-font-math)';
  const tex = (expr, size, rest) => {
    const drop = size * 0.24;
    let low = false;
    const parts = expr.match(/_\{[^}]*\}|_[A-Za-z0-9]|[A-Za-z]+|[0-9.]+|[-+=]|[^\sA-Za-z0-9_.+=-]/g).map((tok, i) => {
      const sub = tok[0] === '_';
      const body = sub ? tok.replace(/^_\{?|\}$/g, '') : /^[-+=]$/.test(tok) ? '\u2005' + tok.replace('-', '\u2212') + '\u2005' : tok;
      const shift = sub ? drop : low ? -drop : undefined;
      low = sub;
      return <tspan key={i} fontFamily={math} fontWeight="400" fontSize={size * (sub ? 0.84 : 1.2)} fontStyle={/^[A-Za-z]$/.test(body) ? 'italic' : undefined} dy={shift}>{body}</tspan>;
    });
    return <>{parts}{rest ? <tspan dy={low ? -drop : undefined}>{rest}</tspan> : null}</>;
  };
  const steps = [
    {
      title: 'Prepare a cut',
      text: <>The slot's leader bundles the latest certified tips into a cut proposal. Replicas validate the PoAs and broadcast prepare votes. At <span className="sei-math"><var>n</var> − <var>f</var></span> votes, the votes form a PrepareQC.</>
    },
    {
      title: 'Commit it',
      text: <>Replicas exchange commit votes over the PrepareQC. In the whitepaper's replica-count model, a CommitQC formed from <span className="sei-math"><var>n</var> − <var>f</var></span> votes finalizes the cut.</>
    },
    {
      title: 'Start the next slot early',
      text: <>Slots overlap. As soon as replicas see the Prepare message for slot <var className="sei-math">s</var>, they can begin slot <span className="sei-math"><var>s</var> + 1</span>. The next leader can propose while the previous cut is still in its commit phase.</>
    },
    {
      title: 'Reach the steady-state cadence',
      text: 'With quadratic communication and pipelining, the design targets an effective steady-state cadence of one committed cut per 1.5 network round trips. Tendermint uses three full rounds. This is a throughput cadence, not a per-transaction finality guarantee.'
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
  const grow = (on, delay) => ({
    transformBox: 'fill-box',
    transformOrigin: 'left center',
    transform: `scaleX(${on ? 1 : 0})`,
    transition: reduced ? 'none' : on ? `transform 650ms ${ease} ${delay}ms` : 'transform 250ms ease'
  });
  const label = (on, delay) => ({ opacity: on ? 1 : 0, transition: reduced ? 'none' : on ? `opacity 300ms ease ${delay + 350}ms` : 'opacity 200ms ease' });
  const prepareOn = (i) => i === 0 || step >= 2;
  const commitOn = (i) => (i === 0 ? step >= 1 : step >= 2);
  const prepareAt = (i) => (i === 0 ? 0 : (i - 1) * 700);
  const commitAt = (i) => (i === 0 ? 0 : (i - 1) * 700 + 500);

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
          <svg viewBox="0 0 860 238" role="img" aria-label="Pipelined consensus slots. Each slot has a Prepare phase and a Commit phase, and replicas begin slot s + 1 as soon as they see the Prepare message for slot s" style={{ width: '100%', minWidth: 620, height: 'auto', display: 'block' }}>
            <defs>
              <marker id="gsp-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M 0 1 L 9 5 L 0 9 z" fill={ink} fillOpacity="0.6" />
              </marker>
            </defs>
            {slots.map((i) => {
              const x = 130 + i * 105;
              const y = 46 + i * 50;
              return (
                <g key={'s' + i}>
                  <text x={x - 12} y={y + 20} fontSize="11" textAnchor="end" fill={ink} fillOpacity="0.75" style={shown(prepareOn(i), prepareAt(i))}>slot {tex(i > 0 ? 's+' + i : 's', 11)}</text>
                  <rect x={x} y={y} width={210} height={30} rx={5} fill="none" stroke={ink} strokeOpacity="0.18" strokeDasharray="3 3" style={ghost(!prepareOn(i))} />
                  <rect x={x + 210} y={y} width={210} height={30} rx={5} fill="none" stroke={ink} strokeOpacity="0.18" strokeDasharray="3 3" style={ghost(!commitOn(i))} />
                  <rect x={x} y={y} width={210} height={30} rx={5} fill={accent} fillOpacity="0.16" stroke={accent} strokeWidth="1" style={grow(prepareOn(i), prepareAt(i))} />
                  <text x={x + 105} y={y + 19} fontSize="10" textAnchor="middle" fill={ink} style={label(prepareOn(i), prepareAt(i))}>Prepare (PrepareQC)</text>
                  <rect x={x + 210} y={y} width={210} height={30} rx={5} fill={ink} fillOpacity="0.05" stroke={ink} strokeOpacity="0.4" strokeWidth="1" style={grow(commitOn(i), commitAt(i))} />
                  <text x={x + 315} y={y + 19} fontSize="10" textAnchor="middle" fill={ink} fillOpacity="0.85" style={label(commitOn(i), commitAt(i))}>Commit (CommitQC)</text>
                </g>
              );
            })}
            <g style={shown(step >= 2)}>
              <line x1={235} y1={40} x2={235} y2={182} stroke={accent} strokeOpacity="0.8" strokeWidth="1.2" strokeDasharray="3 3" />
              <text x={241} y={36} fontSize="9.5" fill={ink} fillOpacity="0.7">slot {tex('s+1', 9.5)} starts once the Prepare message for slot {tex('s', 9.5)} is seen</text>
            </g>

            <g style={shown(step >= 3)}>
              <line x1={130} y1={196} x2={340} y2={196} stroke={ink} strokeOpacity="0.5" strokeWidth="1" markerStart="url(#gsp-a)" markerEnd="url(#gsp-a)" />
              <text x={235} y={212} fontSize="9.5" textAnchor="middle" fill={ink} fillOpacity="0.7">1 round trip</text>
            </g>
            <g style={shown(step >= 3, 350)}>
              <line x1={340} y1={196} x2={445} y2={196} stroke={accent} strokeWidth="1.4" markerEnd="url(#gsp-a)" />
              <text x={392} y={212} fontSize="9.5" textAnchor="middle" fill={accent} fontWeight="600">+0.5 effective</text>
            </g>
            <text x={630} y={208} fontSize="10.5" textAnchor="middle" fill={ink} fillOpacity="0.8" style={shown(step >= 3, 700)}>steady state: one cut per 1.5 round trips</text>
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
      <div className="mt-2 text-xs text-neutral-600 dark:text-neutral-400">Slots will overlap: replicas will begin slot <span className="sei-math"><var>s</var> + 1</span> as soon as they see the Prepare message for slot <var className="sei-math">s</var>. The target is an effective steady-state cadence of one committed cut per 1.5 network round trips, not per-transaction latency.</div>
    </div>
  );
};

export const GigaAttestationFlow = () => {
  const ink = 'currentColor';
  const accent = 'var(--sei-maroon-50)';
  const gold = 'var(--sei-diagram-gold, var(--sei-gold-100))';
  const hairline = 'rgba(128, 128, 128, 0.25)';
  const blocks = [
    { b: 'n-1', from: 0 },
    { b: 'n', from: 0 },
    { b: 'n+1', from: 1 },
    { b: 'n+2', from: 2 },
    { b: 'n+x', from: 4 }
  ];
  const math = 'var(--sei-font-math)';
  const tex = (expr, size, rest) => {
    const drop = size * 0.24;
    let low = false;
    const parts = expr.match(/_\{[^}]*\}|_[A-Za-z0-9]|[A-Za-z]+|[0-9.]+|[-+=]|[^\sA-Za-z0-9_.+=-]/g).map((tok, i) => {
      const sub = tok[0] === '_';
      const body = sub ? tok.replace(/^_\{?|\}$/g, '') : /^[-+=]$/.test(tok) ? '\u2005' + tok.replace('-', '\u2212') + '\u2005' : tok;
      const shift = sub ? drop : low ? -drop : undefined;
      low = sub;
      return <tspan key={i} fontFamily={math} fontWeight="400" fontSize={size * (sub ? 0.84 : 1.2)} fontStyle={/^[A-Za-z]$/.test(body) ? 'italic' : undefined} dy={shift}>{body}</tspan>;
    });
    return <>{parts}{rest ? <tspan dy={low ? -drop : undefined}>{rest}</tspan> : null}</>;
  };
  const stages = [
    { x: 96, label: <>execute block {tex('n', 10.5)}</>, sub: 'deterministic Apply', from: 1 },
    { x: 296, label: 'write log', sub: 'last write wins', from: 2 },
    { x: 496, label: tex('d_n = LtHash(...)', 10.5), sub: 'writes, receipts, gas', from: 3 }
  ];

  const steps = [
    {
      title: 'Order the block',
      text: <>Consensus fixes the position of block <var className="sei-math">n</var>. Its order is final, but nothing in it has executed yet.</>
    },
    {
      title: 'Execute it',
      text: <>Every node applies block <var className="sei-math">n</var> to the same starting state. Execution is deterministic, so conforming nodes derive the same result without communicating. Ordering meanwhile moves on to block <span className="sei-math"><var>n</var> + 1</span>.</>
    },
    {
      title: 'Resolve the write log',
      text: 'If the block writes a key more than once, the last write wins. The digest covers the surviving writes, the receipts, and the gas accounting.'
    },
    {
      title: 'Hash it into a digest',
      text: <>A lattice hash, LtHash, combines those records into <span className="sei-math"><var>d</var><sub><var>n</var></sub></span>. Validators sign a compact commitment to it, the digest <span className="sei-math"><var>D</var><sub><var>n</var></sub></span>.</>
    },
    {
      title: 'Attest in a later block',
      text: <>Once validators with two-thirds of voting power have signed <span className="sei-math"><var>D</var><sub><var>n</var></sub></span>, a later block, <span className="sei-math"><var>n</var> + <var>x</var></span>, includes the attestation. This is state attestation finality for block <var className="sei-math">n</var>.</>
    },
    {
      title: 'Contain divergence',
      text: 'Signing two different digests for the same block is slashable equivocation. Divergence below one-third of voting power can be isolated. Beyond one-third, the chain is designed to halt.'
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

  const slideIn = (visible, dx, dy, delay) => ({
    opacity: visible ? 1 : 0,
    transform: visible ? 'translate(0px, 0px)' : `translate(${dx}px, ${dy}px)`,
    transition: reduced ? 'none' : `transform 600ms cubic-bezier(0.4, 0, 0.2, 1) ${delay || 0}ms, opacity 400ms ease ${delay || 0}ms`
  });
  const ghost = (pending) => ({ opacity: pending ? 1 : 0, transition: reduced ? 'none' : 'opacity 300ms ease' });
  const attested = step >= 4;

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
          <svg viewBox="0 0 880 288" role="img" aria-label="Block n is ordered, executed, reduced to a write log, and hashed into the digest D_n, which a two-thirds voting-power quorum attests inside a later block" style={{ width: '100%', minWidth: 640, height: 'auto', display: 'block' }}>
            <defs>
              <marker id="gaf-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M 0 1 L 9 5 L 0 9 z" fill={ink} fillOpacity="0.6" />
              </marker>
              <marker id="gaf-b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M 0 1 L 9 5 L 0 9 z" fill={gold} />
              </marker>
            </defs>
            <g fill="none" stroke={ink} strokeOpacity="0.18" strokeDasharray="3 3">
              {blocks.map((blk, i) => (blk.from > 0 ? <rect key={'ghost' + blk.b} x={64 + i * 158} y={44} width={104} height={42} rx={7} style={ghost(step < blk.from)} /> : null))}
              {stages.map((s) => (
                <rect key={'ghost' + s.x} x={s.x} y={124} width={168} height={48} rx={8} style={ghost(step < s.from)} />
              ))}
              <rect x={696} y={124} width={128} height={48} rx={8} style={ghost(step < 3)} />
              <rect x={96} y={210} width={728} height={52} rx={8} style={ghost(step < 5)} />
            </g>
            {blocks.map((blk, i) => {
              const isN = i === 1;
              const later = i === 4;
              return (
                <g key={blk.b} style={slideIn(step >= blk.from, -16, 0)}>
                  {i > 0 ? <line x1={168 + (i - 1) * 158} y1={65} x2={218 + (i - 1) * 158} y2={65} stroke={ink} strokeOpacity="0.45" strokeWidth="1.1" markerEnd="url(#gaf-a)" strokeDasharray={later ? '3 4' : undefined} /> : null}
                  <rect x={64 + i * 158} y={44} width={104} height={42} rx={7} fill={isN ? accent : later ? gold : ink} fillOpacity={isN || later ? 0.14 : 0.05} stroke={isN ? accent : later ? gold : ink} strokeOpacity={isN ? 0.9 : later ? 1 : 0.4} strokeWidth={isN || later ? 1.4 : 1} />
                  <text x={116 + i * 158} y={69} fontSize="11" textAnchor="middle" fill={ink}>block {tex(blk.b, 11)}</text>
                </g>
              );
            })}
            <text x={274} y={34} fontSize="9.5" textAnchor="middle" fill={accent} fontWeight="600">ordering final</text>
            <text x={274} y={20} fontSize="9.5" textAnchor="middle" fill={gold} fontWeight="600" style={slideIn(attested, 0, 6, 300)}>state attestation final</text>

            <path d="M 274 86 C 274 108, 180 100, 180 120" fill="none" stroke={ink} strokeOpacity="0.45" strokeWidth="1.1" markerEnd="url(#gaf-a)" style={slideIn(step >= 1, 0, -8)} />
            {stages.map((s, i) => (
              <g key={s.x} style={slideIn(step >= s.from, -12, 0)}>
                {i > 0 ? <line x1={s.x - 32} y1={148} x2={s.x - 4} y2={148} stroke={ink} strokeOpacity="0.5" strokeWidth="1.1" markerEnd="url(#gaf-a)" /> : null}
                <rect x={s.x} y={124} width={168} height={48} rx={8} fill={ink} fillOpacity="0.05" stroke={ink} strokeOpacity="0.4" />
                <text x={s.x + 84} y={144} fontSize="10.5" textAnchor="middle" fill={ink}>{s.label}</text>
                <text x={s.x + 84} y={160} fontSize="9" textAnchor="middle" fill={ink} fillOpacity="0.6">{s.sub}</text>
              </g>
            ))}
            <g style={slideIn(step >= 3, -12, 0, 250)}>
              <line x1={664} y1={148} x2={692} y2={148} stroke={ink} strokeOpacity="0.5" strokeWidth="1.1" markerEnd="url(#gaf-a)" />
              <rect x={696} y={124} width={128} height={48} rx={8} fill={gold} fillOpacity="0.18" stroke={gold} strokeWidth="1.2" />
              <text x={760} y={144} fontSize="10.5" textAnchor="middle" fill={ink}>digest {tex('D_n', 10.5)}</text>
              <text x={760} y={160} fontSize="9" textAnchor="middle" fill={ink} fillOpacity="0.65">compact commitment</text>
            </g>
            <g style={slideIn(attested, 0, 8, 200)}>
              <line x1={716} y1={122} x2={716} y2={91} stroke={gold} strokeWidth="1.4" strokeDasharray="4 3" markerEnd="url(#gaf-b)" />
              <text x={726} y={102} fontSize="9.5" fill={ink} fillOpacity="0.75">2/3 voting power,</text>
              <text x={726} y={115} fontSize="9.5" fill={ink} fillOpacity="0.75">included in block {tex('n+x', 9.5)}</text>
            </g>

            <g style={slideIn(step >= 5, 0, 10)}>
              <rect x={96} y={210} width={728} height={52} rx={8} fill={ink} fillOpacity="0.03" stroke={ink} strokeOpacity="0.25" strokeDasharray="4 3" />
              <text x={460} y={231} fontSize="10" textAnchor="middle" fill={ink} fillOpacity="0.75">signing two different digests for the same block is slashable equivocation;</text>
              <text x={460} y={247} fontSize="10" textAnchor="middle" fill={ink} fillOpacity="0.75">divergence under 1/3 of voting power can be isolated; over 1/3 is designed to halt the chain</text>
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
      <div className="mt-2 text-xs text-neutral-600 dark:text-neutral-400">Execution results will be committed as a lattice-hash digest rather than a state root. Validators will attest to that digest a bounded number of blocks later.</div>
    </div>
  );
};

export const GigaOccDiagram = () => {
  const ink = 'currentColor';
  const accent = 'var(--sei-maroon-50)';
  const hairline = 'rgba(128, 128, 128, 0.25)';
  const workers = ['worker 1', 'worker 2', 'worker 3'];
  const rowY = (w) => 50 + w * 66;
  const runs = [
    { id: 't1', w: 0, x: 126, len: 100, label: 't1', from: 0, delay: 0 },
    { id: 't2', w: 1, x: 126, len: 180, label: 't2 writes k', from: 0, delay: 0 },
    { id: 't3', w: 2, x: 126, len: 190, label: 't3', from: 0, delay: 0 },
    { id: 't4', w: 0, x: 236, len: 120, label: 't4 reads k', from: 1, delay: 0 },
    { id: 't5', w: 1, x: 316, len: 110, label: 't5', from: 1, delay: 280 },
    { id: 't4r', w: 0, x: 384, len: 130, label: 't4 re-executes', from: 3, delay: 0 }
  ];

  const steps = [
    {
      title: 'Start in parallel',
      text: "Workers start the block's transactions in parallel. Each transaction buffers its writes privately, so nothing reaches shared state yet."
    },
    {
      title: 'Read a value that is about to change',
      text: "As workers free up, they take t4 and t5. t4 reads k while t2, which comes earlier in the block, is still running. t4 sees the value from before t2's write."
    },
    {
      title: 'Validate against earlier writes',
      text: "Validation checks whether an earlier transaction in the block wrote to anything a later one read. t2 wrote k after t4 began, so t4's read is stale. The other transactions pass."
    },
    {
      title: 'Re-execute only the conflict',
      text: "Only t4 rolls back and runs again, this time reading t2's value of k. Every other transaction keeps its first result."
    },
    {
      title: 'Commit in block order',
      text: 'Results commit in block order, so the outcome is identical to sequential execution. Under sustained contention, the sei-chain scheduler retries a transaction up to 10 times, then falls back to sequential execution.'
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

  const fade = reduced ? 'none' : 'opacity 400ms ease';
  const shown = (visible) => ({ opacity: visible ? 1 : 0, transition: fade });
  const grow = (on, run) => ({
    transformBox: 'fill-box',
    transformOrigin: 'left center',
    transform: `scaleX(${on ? 1 : 0})`,
    transition: reduced ? 'none' : on ? `transform ${run.len * 3.5}ms linear ${run.delay}ms` : 'transform 250ms ease'
  });
  const label = (on, run) => ({ opacity: on ? 1 : 0, transition: reduced ? 'none' : on ? `opacity 300ms ease ${run.delay + 150}ms` : 'opacity 200ms ease' });

  const stale = step >= 2;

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
          <svg viewBox="0 0 860 280" role="img" aria-label="Block-STM optimistic concurrency: transactions run in parallel, a stale read is caught by validation, only that transaction re-executes, and results commit in block order" style={{ width: '100%', minWidth: 620, height: 'auto', display: 'block' }}>
            <defs>
              <marker id="goc-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M 0 1 L 9 5 L 0 9 z" fill={accent} />
              </marker>
              <marker id="goc-i" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M 0 1 L 9 5 L 0 9 z" fill={ink} fillOpacity="0.6" />
              </marker>
            </defs>
            {workers.map((w, i) => (
              <g key={w}>
                <text x={104} y={rowY(i) + 21} fontSize="11" textAnchor="end" fill={ink} fillOpacity="0.75">{w}</text>
                <line x1={116} y1={rowY(i) + 17} x2={620} y2={rowY(i) + 17} stroke={ink} strokeOpacity="0.12" strokeWidth="1" />
              </g>
            ))}

            {runs.map((run) => {
              const on = step >= run.from;
              const isStale = run.id === 't4' && stale;
              const redo = run.id === 't4r';
              return (
                <g key={run.id}>
                  <rect x={run.x} y={rowY(run.w)} width={run.len} height={34} rx={6} fill={isStale || redo ? accent : ink} fillOpacity={redo ? 0.14 : isStale ? 0.08 : 0.06} stroke={isStale || redo ? accent : ink} strokeOpacity={redo ? 1 : isStale ? 0.8 : 0.45} strokeWidth={redo ? 1.3 : 1} strokeDasharray={isStale ? '4 3' : undefined} style={grow(on, run)} />
                  <text x={run.x + run.len / 2} y={rowY(run.w) + 21} fontSize="10.5" textAnchor="middle" fill={ink} fillOpacity={isStale ? 0.85 : 1} style={label(on, run)}>{run.label}</text>
                </g>
              );
            })}

            <g style={shown(step >= 1)}>
              <circle cx={254} cy={67} r={3} fill={accent} />
              <line x1={254} y1={84} x2={254} y2={150} stroke={accent} strokeOpacity="0.7" strokeWidth="1" strokeDasharray="2 3" />
            </g>
            <text x={260} y={104} fontSize="9" fill={accent} style={shown(step === 1)}>t2 is still running</text>

            <g style={shown(stale)}>
              <circle cx={300} cy={133} r={3} fill={accent} />
              <line x1={300} y1={116} x2={300} y2={89} stroke={accent} strokeWidth="1.4" markerEnd="url(#goc-a)" />
              <text x={308} y={104} fontSize="9" fill={accent}>conflict</text>
              <text x={236} y={36} fontSize="9.5" fill={ink} fillOpacity="0.6">validation caught the stale read</text>
            </g>

            <line x1={358} y1={67} x2={380} y2={67} stroke={accent} strokeWidth="1.4" markerEnd="url(#goc-a)" style={shown(step >= 3)} />

            <g style={shown(step >= 4)}>
              <line x1={632} y1={133} x2={664} y2={133} stroke={ink} strokeOpacity="0.5" strokeWidth="1.1" markerEnd="url(#goc-i)" />
              <rect x={668} y={97} width={172} height={72} rx={8} fill={ink} fillOpacity="0.04" stroke={ink} strokeOpacity="0.4" />
              <text x={754} y={122} fontSize="10.5" textAnchor="middle" fill={ink}>commit in block order</text>
              <text x={754} y={138} fontSize="9.5" textAnchor="middle" fill={ink} fillOpacity="0.65">result identical to</text>
              <text x={754} y={152} fontSize="9.5" textAnchor="middle" fill={ink} fillOpacity="0.65">sequential execution</text>
              <text x={126} y={268} fontSize="9.5" fill={ink} fillOpacity="0.6">only conflicting transactions re-run; after 10 retries the implementation falls back to sequential execution</text>
            </g>

            <line x1={116} y1={232} x2={620} y2={232} stroke={ink} strokeOpacity="0.4" strokeWidth="1" markerEnd="url(#goc-i)" />
            <text x={126} y={247} fontSize="9.5" fill={ink} fillOpacity="0.55">time</text>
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
      <div className="mt-2 text-xs text-neutral-600 dark:text-neutral-400">All transactions in a block will start in parallel with private write buffers. Validation will re-execute only those whose reads collided with an earlier transaction's writes.</div>
    </div>
  );
};

export const GigaStorageArchitecture = () => {
  const ink = 'currentColor';
  const accent = 'var(--sei-maroon-50)';
  const gold = 'var(--sei-diagram-gold, var(--sei-gold-100))';
  const hairline = 'rgba(128, 128, 128, 0.25)';
  const math = 'var(--sei-font-math)';
  const tex = (expr, size, rest) => {
    const drop = size * 0.24;
    let low = false;
    const parts = expr.match(/_\{[^}]*\}|_[A-Za-z0-9]|[A-Za-z]+|[0-9.]+|[-+=]|[^\sA-Za-z0-9_.+=-]/g).map((tok, i) => {
      const sub = tok[0] === '_';
      const body = sub ? tok.replace(/^_\{?|\}$/g, '') : /^[-+=]$/.test(tok) ? '\u2005' + tok.replace('-', '\u2212') + '\u2005' : tok;
      const shift = sub ? drop : low ? -drop : undefined;
      low = sub;
      return <tspan key={i} fontFamily={math} fontWeight="400" fontSize={size * (sub ? 0.84 : 1.2)} fontStyle={/^[A-Za-z]$/.test(body) ? 'italic' : undefined} dy={shift}>{body}</tspan>;
    });
    return <>{parts}{rest ? <tspan dy={low ? -drop : undefined}>{rest}</tspan> : null}</>;
  };
  const steps = [
    {
      title: 'Serve reads from RAM',
      text: 'Frequently accessed state will be held in RAM, so execution reads are served from memory in the common case.'
    },
    {
      title: 'Write to a flat store',
      text: 'Every account, storage slot, and global variable will map directly to an entry in a log-structured merge (LSM) tree. Writes skip per-write Merkle path updates, so nothing is re-hashed on the write path.'
    },
    {
      title: 'Persist asynchronously',
      text: 'All disk writes will be asynchronous and exist only for durability. An append-only write-ahead log (WAL) protects them and is replayed on crash recovery.'
    },
    {
      title: 'Tier by age',
      text: 'Recent and hot data will sit on local high-performance SSDs. Historical data will move to a distributed columnar store built for analytical queries and audit workloads.'
    },
    {
      title: 'Commit with a lattice hash',
      text: <>Instead of a state root, each block's write log will be committed with LtHash, a homomorphic multiset hash, as <span className="sei-math"><var>d</var><sub><var>n</var></sub></span>. The digest updates incrementally as writes commit, in any order, with no tree walk.</>
    },
    {
      title: 'Attest it and settle disputes',
      text: <>Validators attest the compact commitment <span className="sei-math"><var>D</var><sub><var>n</var></sub></span> with two-thirds of voting power. In a dispute, divergent executors compare chunk digests, bisect the key space, and replay only the affected range.</>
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
  const ghost = (pending) => ({ opacity: pending ? 1 : 0, transition: reduced ? 'none' : 'opacity 300ms ease' });
  const slideIn = (visible, delay) => ({
    opacity: visible ? 1 : 0,
    transform: visible ? 'translate(0px, 0px)' : 'translate(0px, -8px)',
    transition: reduced ? 'none' : `transform 500ms ${ease} ${visible ? delay || 0 : 0}ms, opacity 350ms ease ${visible ? delay || 0 : 0}ms`
  });
  const flow = (at) => (playing && step === at ? 'on' : undefined);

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
          <svg viewBox="0 0 880 300" role="img" aria-label="Giga storage: execution reads from RAM and writes to a flat key-value store backed by an asynchronous WAL and hot and cold tiers, while each block's write log is committed with a lattice hash that validators attest" style={{ width: '100%', minWidth: 640, height: 'auto', display: 'block' }}>
            <defs>
              <marker id="gsa-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M 0 1 L 9 5 L 0 9 z" fill={ink} fillOpacity="0.6" />
              </marker>
            </defs>
            <g fill="none" stroke={ink} strokeOpacity="0.18" strokeDasharray="3 3">
              <rect x={60} y={110} width={280} height={44} rx={7} style={ghost(step < 1)} />
              <rect x={372} y={110} width={140} height={44} rx={7} style={ghost(step < 2)} />
              <rect x={60} y={180} width={280} height={40} rx={7} style={ghost(step < 3)} />
              <rect x={60} y={246} width={280} height={40} rx={7} style={ghost(step < 3)} />
              <rect x={580} y={44} width={220} height={40} rx={7} style={ghost(step < 4)} />
              <rect x={580} y={110} width={220} height={44} rx={7} style={ghost(step < 4)} />
              <rect x={580} y={180} width={220} height={40} rx={7} style={ghost(step < 5)} />
              <rect x={580} y={246} width={220} height={40} rx={7} style={ghost(step < 5)} />
            </g>

            <text x={200} y={32} fontSize="12" fontWeight="600" textAnchor="middle" fill={ink}>state path</text>
            <rect x={60} y={44} width={280} height={40} rx={7} fill={accent} fillOpacity="0.1" stroke={accent} strokeWidth="1.1" />
            <text x={200} y={69} fontSize="10.5" textAnchor="middle" fill={ink}>execution: reads served from RAM</text>
            <g style={slideIn(step >= 1)}>
              <line x1={200} y1={84} x2={200} y2={106} stroke={ink} strokeOpacity="0.45" strokeWidth="1.1" markerEnd="url(#gsa-a)" data-sei-flow={flow(1)} />
              <rect x={60} y={110} width={280} height={44} rx={7} fill={ink} fillOpacity="0.05" stroke={ink} strokeOpacity="0.45" />
              <text x={200} y={129} fontSize="10.5" textAnchor="middle" fill={ink}>flat key-value store (LSM tree)</text>
              <text x={200} y={145} fontSize="9" textAnchor="middle" fill={ink} fillOpacity="0.6">no per-write Merkle updates</text>
            </g>
            <g style={slideIn(step >= 2)}>
              <line x1={340} y1={132} x2={368} y2={132} stroke={ink} strokeOpacity="0.45" strokeWidth="1.1" markerEnd="url(#gsa-a)" strokeDasharray="3 3" data-sei-flow={flow(2)} />
              <text x={354} y={122} fontSize="8.5" textAnchor="middle" fill={ink} fillOpacity="0.55">async</text>
              <rect x={372} y={110} width={140} height={44} rx={7} fill={ink} fillOpacity="0.04" stroke={ink} strokeOpacity="0.35" strokeDasharray="4 3" />
              <text x={442} y={129} fontSize="10" textAnchor="middle" fill={ink}>append-only WAL</text>
              <text x={442} y={145} fontSize="9" textAnchor="middle" fill={ink} fillOpacity="0.6">crash recovery</text>
            </g>
            <g style={slideIn(step >= 3)}>
              <line x1={200} y1={154} x2={200} y2={176} stroke={ink} strokeOpacity="0.45" strokeWidth="1.1" markerEnd="url(#gsa-a)" data-sei-flow={flow(3)} />
              <rect x={60} y={180} width={280} height={40} rx={7} fill={ink} fillOpacity="0.05" stroke={ink} strokeOpacity="0.45" />
              <text x={200} y={200} fontSize="10.5" textAnchor="middle" fill={ink}>hot tier: local high-performance SSDs</text>
            </g>
            <g style={slideIn(step >= 3, 450)}>
              <line x1={200} y1={220} x2={200} y2={242} stroke={ink} strokeOpacity="0.45" strokeWidth="1.1" markerEnd="url(#gsa-a)" strokeDasharray="3 3" data-sei-flow={flow(3)} />
              <rect x={60} y={246} width={280} height={40} rx={7} fill={ink} fillOpacity="0.03" stroke={ink} strokeOpacity="0.3" strokeDasharray="4 3" />
              <text x={200} y={266} fontSize="10.5" textAnchor="middle" fill={ink} fillOpacity="0.85">cold tier: distributed columnar store</text>
            </g>

            <text x={690} y={32} fontSize="12" fontWeight="600" textAnchor="middle" fill={ink}>commitment path</text>
            <g style={slideIn(step >= 4)}>
              <line x1={340} y1={64} x2={576} y2={64} stroke={ink} strokeOpacity="0.45" strokeWidth="1.1" markerEnd="url(#gsa-a)" data-sei-flow={flow(4)} />
              <text x={458} y={57} fontSize="9" textAnchor="middle" fill={ink} fillOpacity="0.6">each block's writes</text>
              <rect x={580} y={44} width={220} height={40} rx={7} fill={ink} fillOpacity="0.05" stroke={ink} strokeOpacity="0.45" />
              <text x={690} y={69} fontSize="10.5" textAnchor="middle" fill={ink}>write log of block {tex('n', 10.5)}</text>
            </g>
            <g style={slideIn(step >= 4, 450)}>
              <line x1={690} y1={84} x2={690} y2={106} stroke={ink} strokeOpacity="0.45" strokeWidth="1.1" markerEnd="url(#gsa-a)" data-sei-flow={flow(4)} />
              <rect x={580} y={110} width={220} height={44} rx={7} fill={accent} fillOpacity="0.1" stroke={accent} strokeWidth="1.1" />
              <text x={690} y={129} fontSize="10.5" textAnchor="middle" fill={ink}>lattice hash {tex('d_n', 10.5, ' (LtHash)')}</text>
              <text x={690} y={145} fontSize="9" textAnchor="middle" fill={ink} fillOpacity="0.6">incremental, order-independent</text>
            </g>
            <g style={slideIn(step >= 5)}>
              <line x1={690} y1={154} x2={690} y2={176} stroke={ink} strokeOpacity="0.45" strokeWidth="1.1" markerEnd="url(#gsa-a)" data-sei-flow={flow(5)} />
              <rect x={580} y={180} width={220} height={40} rx={7} fill={gold} fillOpacity="0.16" stroke={gold} strokeWidth="1.1" />
              <text x={690} y={205} fontSize="10.5" textAnchor="middle" fill={ink}>{tex('D_n', 10.5, ' attested by 2/3 voting power')}</text>
            </g>
            <g style={slideIn(step >= 5, 450)}>
              <rect x={580} y={246} width={220} height={40} rx={7} fill={ink} fillOpacity="0.03" stroke={ink} strokeOpacity="0.3" strokeDasharray="4 3" />
              <text x={690} y={262} fontSize="9.5" textAnchor="middle" fill={ink} fillOpacity="0.75">disputes: compare chunk digests,</text>
              <text x={690} y={276} fontSize="9.5" textAnchor="middle" fill={ink} fillOpacity="0.75">bisect, replay one range</text>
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
      <div className="mt-2 text-xs text-neutral-600 dark:text-neutral-400">In the proposed architecture, the write path avoids Merkle-tree updates. State lives in a RAM-first flat store with an append-only WAL. Commitments come from a homomorphic lattice hash over each block's write log.</div>
    </div>
  );
};

export const GigaBudWindow = () => {
  const ink = 'currentColor';
  const accent = 'var(--sei-maroon-50)';
  const gold = 'var(--sei-diagram-gold, var(--sei-gold-100))';
  const hairline = 'rgba(128, 128, 128, 0.25)';
  const leaves = ['(key a, value, n, prev)', '(key b, value, n, prev)', '(key c, value, n, prev)'];
  const math = 'var(--sei-font-math)';
  const tex = (expr, size, rest) => {
    const drop = size * 0.24;
    let low = false;
    const parts = expr.match(/_\{[^}]*\}|_[A-Za-z0-9]|[A-Za-z]+|[0-9.]+|[-+=]|[^\sA-Za-z0-9_.+=-]/g).map((tok, i) => {
      const sub = tok[0] === '_';
      const body = sub ? tok.replace(/^_\{?|\}$/g, '') : /^[-+=]$/.test(tok) ? '\u2005' + tok.replace('-', '\u2212') + '\u2005' : tok;
      const shift = sub ? drop : low ? -drop : undefined;
      low = sub;
      return <tspan key={i} fontFamily={math} fontWeight="400" fontSize={size * (sub ? 0.84 : 1.2)} fontStyle={/^[A-Za-z]$/.test(body) ? 'italic' : undefined} dy={shift}>{body}</tspan>;
    });
    return <>{parts}{rest ? <tspan dy={low ? -drop : undefined}>{rest}</tspan> : null}</>;
  };
  const steps = [
    {
      title: "Sort the block's writes",
      text: <>Every state entry will carry its last-modified height. For block <var className="sei-math">n</var>, each write becomes a leaf <code>(key, newValue, n, prevHeight)</code>, and the leaves are sorted by key.</>
    },
    {
      title: 'Root them into a BUD',
      text: <>The Block Update Digest <span className="sei-math"><var>U</var><sub><var>n</var></sub></span> is the Merkle root over that block's leaves only. Its cost scales with how much the block changed, not with total state size.</>
    },
    {
      title: 'Attest it with the digest',
      text: <>Validators attest <span className="sei-math"><var>U</var><sub><var>n</var></sub></span> on the same delayed two-thirds voting-power schedule as the divergence digest <span className="sei-math"><var>D</var><sub><var>n</var></sub></span>.</>
    },
    {
      title: 'Prove a value',
      text: <>A membership proof is a Merkle path to an attested <span className="sei-math"><var>U</var><sub><var>n</var></sub></span>. It certifies that <code>key</code> held <code>value</code> right after block <var className="sei-math">n</var>. Two proofs at heights <var className="sei-math">a</var> and <var className="sei-math">b</var>, where the <var className="sei-math">b</var>-leaf records predecessor <var className="sei-math">a</var>, prove the key was unmodified in between.</>
    },
    {
      title: 'Cover long ranges with SuperBUDs',
      text: <>SuperBUDs aggregate BUDs over exponentially growing windows, with branching base <var className="sei-math">e</var> and maximum level <span className="sei-math"><var>L</var><sub>max</sub></span> set by governance. The guaranteed proof window is <span className="sei-math"><var>η</var> = <var>e</var><sup><var>L</var><sub>max</sub></sup></span> blocks. Archive nodes can serve older claims, outside the protocol guarantee.</>
    },
    {
      title: 'Keep proof anchors fresh',
      text: <>Touch transactions rewrite only a key's last-modified metadata, which gives a long-untouched key a fresh proof anchor. Deletions leave tombstones, which anchor exclusion proofs and are garbage-collected after <var className="sei-math">η</var>.</>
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
  const flow = (at) => (playing && step === at ? 'on' : undefined);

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
          <svg viewBox="0 0 860 260" role="img" aria-label="Block Update Digests: a block's sorted writes form a Merkle root U_n that validators attest, proofs are Merkle paths to it, and SuperBUDs aggregate roots over exponentially sized windows" style={{ width: '100%', minWidth: 620, height: 'auto', display: 'block' }}>
            <defs>
              <marker id="gbw-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M 0 1 L 9 5 L 0 9 z" fill={ink} fillOpacity="0.6" />
              </marker>
            </defs>
            <g fill="none" stroke={ink} strokeOpacity="0.18" strokeDasharray="3 3">
              <rect x={264} y={68} width={92} height={32} rx={6} style={ghost(step < 1)} />
              <rect x={396} y={62} width={170} height={44} rx={7} style={ghost(step < 2)} />
              <rect x={598} y={54} width={222} height={60} rx={7} style={ghost(step < 3)} />
            </g>

            <text x={141} y={26} fontSize="9.5" textAnchor="middle" fill={ink} fillOpacity="0.6">this block's writes, sorted by key</text>
            {leaves.map((l, i) => (
              <g key={l}>
                <rect x={56} y={36 + i * 34} width={170} height={26} rx={5} fill={ink} fillOpacity="0.05" stroke={ink} strokeOpacity="0.4" />
                <text x={141} y={53 + i * 34} fontSize="9" textAnchor="middle" fill={ink} fillOpacity="0.85" fontFamily="var(--sei-font-mono)">{l}</text>
                <line x1={226} y1={49 + i * 34} x2={262} y2={83} stroke={ink} strokeOpacity="0.4" strokeWidth="1" style={shown(step >= 1, i * 120)} data-sei-flow={flow(1)} />
              </g>
            ))}
            <g style={slideIn(step >= 1, 350)}>
              <rect x={264} y={68} width={92} height={32} rx={6} fill={accent} fillOpacity="0.12" stroke={accent} strokeWidth="1.2" />
              <text x={310} y={88} fontSize="10.5" textAnchor="middle" fill={ink}>root {tex('U_n', 10.5)}</text>
            </g>
            <g style={slideIn(step >= 2)}>
              <line x1={356} y1={84} x2={392} y2={84} stroke={ink} strokeOpacity="0.5" strokeWidth="1.1" markerEnd="url(#gbw-a)" data-sei-flow={flow(2)} />
              <rect x={396} y={62} width={170} height={44} rx={7} fill={gold} fillOpacity="0.16" stroke={gold} strokeWidth="1.1" />
              <text x={481} y={81} fontSize="10" textAnchor="middle" fill={ink}>attested with {tex('D_n', 10)}</text>
              <text x={481} y={97} fontSize="9" textAnchor="middle" fill={ink} fillOpacity="0.65">same 2/3 voting-power schedule</text>
            </g>
            <g style={slideIn(step >= 3)}>
              <line x1={566} y1={84} x2={594} y2={84} stroke={ink} strokeOpacity="0.5" strokeWidth="1.1" markerEnd="url(#gbw-a)" data-sei-flow={flow(3)} />
              <rect x={598} y={54} width={222} height={60} rx={7} fill={ink} fillOpacity="0.04" stroke={ink} strokeOpacity="0.35" strokeDasharray="4 3" />
              <text x={709} y={76} fontSize="9.5" textAnchor="middle" fill={ink} fillOpacity="0.8">proof = Merkle path to attested {tex('U_n', 9.5, ';')}</text>
              <text x={709} y={91} fontSize="9.5" textAnchor="middle" fill={ink} fillOpacity="0.8">two proofs bracket an unmodified span</text>
              <text x={709} y={106} fontSize="9.5" textAnchor="middle" fill={ink} fillOpacity="0.8">cost scales with the block's updates</text>
            </g>

            <g style={shown(step >= 4)}>
              <line x1={56} y1={196} x2={830} y2={196} stroke={ink} strokeOpacity="0.4" strokeWidth="1" markerEnd="url(#gbw-a)" />
              {Array.from({ length: 17 }, (_, i) => (
                <line key={'t' + i} x1={70 + i * 46} y1={192} x2={70 + i * 46} y2={200} stroke={ink} strokeOpacity="0.45" strokeWidth="1" />
              ))}
              <text x={70} y={214} fontSize="9" fill={ink} fillOpacity="0.55">blocks</text>
            </g>
            {[0, 1, 2, 3].map((i) => (
              <path key={'w1' + i} d={`M ${70 + i * 184} 186 L ${70 + i * 184} 180 L ${208 + i * 184} 180 L ${208 + i * 184} 186`} fill="none" stroke={accent} strokeWidth="1.2" style={slideIn(step >= 4, 250 + i * 180)} />
            ))}
            <text x={139} y={172} fontSize="9" textAnchor="middle" fill={accent} style={shown(step >= 4, 300)}>SuperBUD, {tex('e', 9)} blocks</text>
            <g style={shown(step >= 4, 1100)}>
              <path d="M 70 162 L 70 154 L 806 154 L 806 162" fill="none" stroke={accent} strokeOpacity="0.7" strokeWidth="1.2" strokeDasharray="5 4" />
              <text x={438} y={146} fontSize="9.5" textAnchor="middle" fill={ink} fillOpacity="0.75">
                guaranteed proof window: the last {tex('e', 9.5)}
                <tspan fontFamily={math} fontSize={8} fontStyle="italic" dy={-4}>L</tspan>
                <tspan fontFamily={math} fontSize={6.5} dy={1.5}>max</tspan>
                <tspan dy={2.5}> blocks (governance-set); older claims need archive nodes</tspan>
              </text>
            </g>
            <text x={520} y={232} fontSize="9.5" textAnchor="middle" fill={ink} fillOpacity="0.6" style={shown(step >= 5)}>touch transactions refresh a stale key's anchor; deletions leave tombstones for exclusion proofs</text>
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
      <div className="mt-2 text-xs text-neutral-600 dark:text-neutral-400">Every block will get a Merkle root over only its own updates. SuperBUDs will aggregate those roots over exponentially sized windows so provers can cover long ranges with a few digests.</div>
    </div>
  );
};

export const GigaMergeRule = () => {
  const ink = 'currentColor';
  const accent = 'var(--sei-maroon-50)';
  const hairline = 'rgba(128, 128, 128, 0.25)';
  const lanes = [
    { v: 'V1', max: 12, txs: [{ n: 'a', t: 12 }, { n: 'e', t: 8 }] },
    { v: 'V2', max: 40, txs: [{ n: 'c', t: 40 }, { n: 'd', t: 9 }] },
    { v: 'V3', max: 20, txs: [{ n: 'f', t: 20 }, { n: 'e', t: 8 }] }
  ];
  const rank = [2, 0, 1];
  const byRank = [1, 2, 0];

  const steps = [
    {
      title: "Collect each lane's new transactions",
      text: 'Every node starts from the same committed cut. Each lane contributes its new transactions, the ones that no earlier cut included, in the order its validator chained them.'
    },
    {
      title: 'Sort lanes by their highest tip',
      text: 'Lanes sort in descending order of the highest tip among their new transactions: V2 with 40, then V3 with 20, then V1 with 12. A tie would break by replica index.'
    },
    {
      title: 'Keep the order inside each lane',
      text: 'Whole lanes move, not single transactions. d keeps its place behind c, so it stays ahead of f even though f pays a higher tip.'
    },
    {
      title: 'Concatenate the lanes',
      text: 'Joining the sorted lanes end to end gives one sequence: c, d, f, e, a, e.'
    },
    {
      title: 'Drop duplicate hashes',
      text: 'e reached two lanes. Only its first occurrence, from V3, executes. The copy from V1 is dropped without executing and gets a partial tip refund.'
    }
  ];
  const last = steps.length - 1;

  const rowY = (row) => 46 + row * 58;
  const chipX = (j) => 100 + j * 94;
  const chipW = 84;
  const chipH = 30;
  const seqX = 572;
  const seqY = (k) => 42 + k * 38;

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

  const motion = reduced ? 'none' : 'transform 600ms cubic-bezier(0.4, 0, 0.2, 1), opacity 400ms ease';
  const fade = reduced ? 'none' : 'opacity 400ms ease';
  const shown = (visible) => ({ opacity: visible ? 1 : 0, transition: fade });

  const sorted = step >= 1;
  const merged = step >= 3;
  const deduped = step >= 4;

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
          <svg viewBox="0 0 880 292" role="img" aria-label="Tip-priority merge rule: sort lanes by highest tip, keep intra-lane order, concatenate, and drop duplicate hashes" style={{ width: '100%', minWidth: 640, height: 'auto', display: 'block' }}>
            <defs>
              <marker id="gmr-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M 0 1 L 9 5 L 0 9 z" fill={ink} fillOpacity="0.6" />
              </marker>
            </defs>
            <text x={40} y={28} fontSize="11" fontWeight="600" fill={ink}>new transactions per lane</text>
            <text x={322} y={28} fontSize="9.5" textAnchor="middle" fontWeight="600" fill={step === 1 ? accent : ink} fillOpacity={step === 1 ? 1 : 0.6}>max tip</text>
            <text x={552} y={28} fontSize="11" fontWeight="600" fill={ink}>executable sequence</text>

            {lanes.map((lane, li) => (
              <g key={lane.v} style={{ transform: `translate(0px, ${rowY(sorted ? rank[li] : li)}px)`, transition: motion }}>
                <g style={shown(sorted)}>
                  <circle cx={40} cy={15} r={10} fill={accent} fillOpacity="0.9" />
                  <text x={40} y={18.5} fontSize="10" textAnchor="middle" fontWeight="600" fill="#fff">{rank[li] + 1}</text>
                </g>
                <text x={72} y={19} fontSize="11" textAnchor="middle" fontWeight="600" fill={ink}>{lane.v}</text>
                {lane.txs.map((tx, j) => (
                  <rect key={'ghost' + tx.n} x={chipX(j)} y={0} width={chipW} height={chipH} rx={6} fill="none" stroke={ink} strokeOpacity="0.25" strokeDasharray="3 3" style={shown(merged)} />
                ))}
                <rect x={292} y={3} width={60} height={24} rx={12} fill={step === 1 ? accent : ink} fillOpacity={step === 1 ? 0.9 : 0.08} />
                <text x={322} y={18.5} fontSize="9.5" textAnchor="middle" fontWeight="600" fill={step === 1 ? '#fff' : ink}>{'max ' + lane.max}</text>
              </g>
            ))}

            <text x={40} y={222} fontSize="9.5" fill={accent} style={shown(step === 2)}>d (tip 9) stays ahead of f (tip 20): lanes move as a whole</text>

            <g style={shown(merged)}>
              <line x1={372} y1={119} x2={536} y2={119} stroke={ink} strokeOpacity="0.5" strokeWidth="1.2" markerEnd="url(#gmr-a)" />
              <text x={454} y={110} fontSize="9.5" textAnchor="middle" fill={ink} fillOpacity="0.7">concatenate</text>
            </g>
            <text x={454} y={136} fontSize="9.5" textAnchor="middle" fill={accent} style={shown(deduped)}>dedupe by hash</text>

            {[0, 1, 2, 3, 4, 5].map((k) => (
              <g key={'slot' + k}>
                <rect x={seqX} y={seqY(k)} width={chipW} height={chipH} rx={6} fill="none" stroke={ink} strokeOpacity="0.2" strokeDasharray="3 3" />
                <text x={seqX - 10} y={seqY(k) + 19} fontSize="10" textAnchor="end" fill={ink} fillOpacity="0.6">{k + 1}</text>
              </g>
            ))}
            {byRank.map((li, g) => {
              const top = seqY(g * 2) + 4;
              const bottom = seqY(g * 2 + 1) + chipH - 4;
              return (
                <g key={'group' + lanes[li].v} style={shown(merged)}>
                  <path d={`M ${seqX + chipW + 8} ${top} h 5 V ${bottom} h -5`} fill="none" stroke={ink} strokeOpacity="0.4" strokeWidth="1" />
                  <text x={seqX + chipW + 20} y={(top + bottom) / 2 + 3.5} fontSize="9.5" fill={ink} fillOpacity="0.7">{lanes[li].v}</text>
                </g>
              );
            })}

            {lanes.map((lane, li) =>
              lane.txs.map((tx, j) => {
                const k = rank[li] * 2 + j;
                const at = merged ? { x: seqX, y: seqY(k) } : { x: chipX(j), y: rowY(sorted ? rank[li] : li) };
                const dup = li === 0 && j === 1;
                const dropped = dup && deduped;
                const strong = (step === 1 && tx.t === lane.max) || (step === 2 && ((li === 1 && j === 1) || (li === 2 && j === 0))) || (deduped && li === 2 && j === 1);
                return (
                  <g key={lane.v + tx.n} style={{ transform: `translate(${at.x}px, ${at.y}px)`, transition: reduced ? 'none' : `transform 600ms cubic-bezier(0.4, 0, 0.2, 1) ${merged ? k * 60 : 0}ms` }}>
                    <rect x={0} y={0} width={chipW} height={chipH} rx={6} fill={strong ? accent : ink} fillOpacity={dropped ? 0 : strong ? 0.16 : 0.06} stroke={strong || dropped ? accent : ink} strokeOpacity={strong ? 1 : dropped ? 0.7 : 0.45} strokeWidth={strong ? 1.4 : 1} strokeDasharray={dropped ? '4 3' : undefined} />
                    <text x={chipW / 2} y={19} fontSize="10" textAnchor="middle" fill={ink} fillOpacity={dropped ? 0.45 : 1}>{tx.n + ' · tip ' + tx.t}</text>
                    {dup ? <line x1={10} y1={15} x2={chipW - 10} y2={15} stroke={accent} strokeWidth="1.3" strokeDasharray={chipW - 20} style={{ strokeDashoffset: dropped ? 0 : chipW - 20, transition: reduced ? 'none' : 'stroke-dashoffset 400ms ease 150ms' }} /> : null}
                  </g>
                );
              })
            )}

            <text x={seqX + chipW / 2} y={seqY(5) + chipH + 18} fontSize="9.5" textAnchor="middle" fill={accent} style={shown(deduped)}>dropped copy: partial tip refund</text>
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
      <div className="mt-2 text-xs text-neutral-600 dark:text-neutral-400">The merged order will be a pure function of finalized lane contents. Lanes will sort by their highest included tip, order inside each lane will not change, and the first occurrence of a hash will win.</div>
    </div>
  );
};

export const GigaFinalitySignals = () => {
  const ink = 'currentColor';
  const accent = 'var(--sei-maroon-50)';
  const gold = 'var(--sei-diagram-gold, var(--sei-gold-100))';
  const hairline = 'rgba(128, 128, 128, 0.25)';
  const math = 'var(--sei-font-math)';
  const tex = (expr, size, rest) => {
    const drop = size * 0.24;
    let low = false;
    const parts = expr.match(/_\{[^}]*\}|_[A-Za-z0-9]|[A-Za-z]+|[0-9.]+|[-+=]|[^\sA-Za-z0-9_.+=-]/g).map((tok, i) => {
      const sub = tok[0] === '_';
      const body = sub ? tok.replace(/^_\{?|\}$/g, '') : /^[-+=]$/.test(tok) ? '\u2005' + tok.replace('-', '\u2212') + '\u2005' : tok;
      const shift = sub ? drop : low ? -drop : undefined;
      low = sub;
      return <tspan key={i} fontFamily={math} fontWeight="400" fontSize={size * (sub ? 0.84 : 1.2)} fontStyle={/^[A-Za-z]$/.test(body) ? 'italic' : undefined} dy={shift}>{body}</tspan>;
    });
    return <>{parts}{rest ? <tspan dy={low ? -drop : undefined}>{rest}</tspan> : null}</>;
  };
  const facts = [
    { x: 200, label: 'position fixed', color: accent, from: 0 },
    { x: 376, label: 'result known', color: ink, from: 1 },
    { x: 552, label: 'quorum confirmation', color: gold, from: 2 }
  ];

  const steps = [
    {
      title: 'Ordering finality',
      text: 'Your transaction lands in a committed cut, so its position is final. It has not executed yet, so there is no receipt and no result to act on.'
    },
    {
      title: 'Execution receipt',
      text: 'A node executes the ordered transaction and produces the receipt. Your dApp now knows whether it succeeded or reverted. Interactive flows can act here if their risk policy allows it.'
    },
    {
      title: 'State attestation finality',
      text: "A bounded number of blocks later, validators with two-thirds of voting power attest to the block's divergence digest. The executed result now carries a signed quorum confirmation."
    },
    {
      title: 'Act on high-value flows',
      text: 'Exchange deposits, bridge withdrawals, and high-value settlement should wait for state attestation finality before they act. BUD proofs anchor to the same attested digests.'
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

  const slideIn = (visible, dx, dy) => ({
    opacity: visible ? 1 : 0,
    transform: visible ? 'translate(0px, 0px)' : `translate(${dx}px, ${dy}px)`,
    transition: reduced ? 'none' : 'transform 600ms cubic-bezier(0.4, 0, 0.2, 1), opacity 400ms ease'
  });
  const ghost = (pending) => ({ opacity: pending ? 1 : 0, transition: reduced ? 'none' : 'opacity 300ms ease' });
  const fade = reduced ? 'none' : 'opacity 400ms ease';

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
          <svg viewBox="0 0 860 246" role="img" aria-label="A transaction reaches ordering finality, then an execution receipt, then state attestation finality, and what a dApp knows at each stage" style={{ width: '100%', minWidth: 620, height: 'auto', display: 'block' }}>
            <defs>
              <marker id="gfs-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M 0 1 L 9 5 L 0 9 z" fill={ink} fillOpacity="0.6" />
              </marker>
            </defs>
            <g fill="none" stroke={ink} strokeOpacity="0.18" strokeDasharray="3 3">
              <rect x={564} y={44} width={250} height={52} rx={8} style={ghost(step < 1)} />
              <rect x={284} y={136} width={218} height={52} rx={8} style={ghost(step < 2)} />
              <rect x={564} y={136} width={250} height={52} rx={8} style={ghost(step < 3)} />
            </g>

            <rect x={48} y={92} width={158} height={48} rx={8} fill={ink} fillOpacity="0.05" stroke={ink} strokeOpacity="0.45" />
            <text x={127} y={112} fontSize="10.5" textAnchor="middle" fill={ink}>transaction lands</text>
            <text x={127} y={128} fontSize="9.5" textAnchor="middle" fill={ink} fillOpacity="0.65">in a committed cut</text>

            <line x1={206} y1={104} x2={280} y2={70} stroke={ink} strokeOpacity="0.5" strokeWidth="1.1" markerEnd="url(#gfs-a)" />
            <rect x={284} y={44} width={218} height={52} rx={8} fill={accent} fillOpacity="0.1" stroke={accent} strokeWidth="1.2" />
            <text x={393} y={65} fontSize="10.5" textAnchor="middle" fontWeight="600" fill={ink}>ordering finality</text>
            <text x={393} y={82} fontSize="9.5" textAnchor="middle" fill={ink} fillOpacity="0.7">order fixed; execution pending</text>

            <g style={slideIn(step >= 1, -12, 0)}>
              <line x1={502} y1={70} x2={560} y2={70} stroke={ink} strokeOpacity="0.5" strokeWidth="1.1" markerEnd="url(#gfs-a)" />
              <rect x={564} y={44} width={250} height={52} rx={8} fill={ink} fillOpacity="0.04" stroke={ink} strokeOpacity="0.4" />
              <text x={689} y={65} fontSize="10" textAnchor="middle" fill={ink}>execution produces receipt;</text>
              <text x={689} y={81} fontSize="10" textAnchor="middle" fill={ink}>interactive flows evaluate risk</text>
            </g>

            <g style={slideIn(step >= 2, 0, -10)}>
              <path d="M 689 96 Q 689 126 506 158" fill="none" stroke={ink} strokeOpacity="0.5" strokeWidth="1.1" strokeDasharray="4 3" markerEnd="url(#gfs-a)" />
              <rect x={284} y={136} width={218} height={52} rx={8} fill={gold} fillOpacity="0.14" stroke={gold} strokeWidth="1.2" />
              <text x={393} y={157} fontSize="10.5" textAnchor="middle" fontWeight="600" fill={ink}>state attestation finality</text>
              <text x={393} y={174} fontSize="9.5" textAnchor="middle" fill={ink} fillOpacity="0.7">2/3 voting-power digest, {tex('x', 9.5)} blocks later</text>
            </g>

            <g style={slideIn(step >= 3, -12, 0)}>
              <line x1={502} y1={162} x2={560} y2={162} stroke={ink} strokeOpacity="0.5" strokeWidth="1.1" markerEnd="url(#gfs-a)" />
              <rect x={564} y={136} width={250} height={52} rx={8} fill={ink} fillOpacity="0.04" stroke={ink} strokeOpacity="0.4" />
              <text x={689} y={157} fontSize="10" textAnchor="middle" fill={ink}>exchange deposits, bridges,</text>
              <text x={689} y={173} fontSize="10" textAnchor="middle" fill={ink}>high-value settlement, BUD proofs</text>
            </g>

            <text x={48} y={227} fontSize="10" fill={ink} fillOpacity="0.6">what your dApp knows</text>
            {facts.map((f) => {
              const on = step >= f.from;
              return (
                <g key={f.label}>
                  <rect x={f.x} y={212} width={160} height={22} rx={11} fill="none" stroke={ink} strokeOpacity="0.25" strokeDasharray="3 3" />
                  <rect x={f.x} y={212} width={160} height={22} rx={11} fill={f.color} fillOpacity="0.16" stroke={f.color} strokeOpacity="0.9" strokeWidth="1.1" style={{ opacity: on ? 1 : 0, transition: fade }} />
                  <text x={f.x + 80} y={227} fontSize="10" textAnchor="middle" fontWeight={on ? '600' : '400'} fill={ink} fillOpacity={on ? 1 : 0.4}>{(on ? '✓ ' : '') + f.label}</text>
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
      <div className="mt-2 text-xs text-neutral-600 dark:text-neutral-400">Ordering finality fixes position but has no receipt yet. After execution, applications may use the receipt according to their risk policy. High-value and cross-chain flows should wait for the attested digest.</div>
    </div>
  );
};

export const GigaParallelismContrast = () => {
  const ink = 'currentColor';
  const accent = 'var(--sei-maroon-50)';
  const hairline = 'rgba(128, 128, 128, 0.25)';
  const users = [0, 1, 2, 3];
  const rowY = (i) => 64 + i * 44;
  const hotPath = (i) => `M 510 ${rowY(i)} Q 580 ${rowY(i)} 620 ${118 + (i - 1.5) * 6}`;

  const steps = [
    {
      title: 'Same transfers, two layouts',
      text: 'Both contracts process the same four transfers in one block. On the left, each transfer writes a balance slot that no other transfer touches. On the right, every transfer also increments one shared counter.'
    },
    {
      title: 'First wave',
      text: 'Both sides start all four transfers in parallel. On the left, the write sets do not overlap, so all four commit. On the right, all four write totalTransfers. tx1 commits, and tx2, tx3, and tx4 conflict with its write.'
    },
    {
      title: 'Second wave',
      text: 'The left side is already done. On the right, tx2, tx3, and tx4 run again. tx2 commits, and the other two conflict with its write.'
    },
    {
      title: 'Third wave',
      text: 'tx3 commits. tx4 conflicts again and runs once more.'
    },
    {
      title: 'Fourth wave',
      text: 'tx4 commits. The shared counter turned one parallel wave into four, one transaction at a time. The result is still correct, but the block lost its parallelism.'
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

  const fade = reduced ? 'none' : 'opacity 400ms ease';
  const shown = (visible) => ({ opacity: visible ? 1 : 0, transition: fade });

  const leftDone = step >= 1;
  const doneRight = (i) => step >= 1 && i <= step - 1;
  const commitNow = (i) => step >= 1 && i === step - 1;
  const conflictNow = (i) => step >= 1 && i >= step;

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
          <svg viewBox="0 0 860 250" role="img" aria-label="Isolated per-user state commits all four transfers in one wave. A shared hot slot lets only one transfer commit per wave, so the block serializes" style={{ width: '100%', minWidth: 620, height: 'auto', display: 'block' }}>
            <defs>
              <marker id="gpv-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M 0 1 L 9 5 L 0 9 z" fill={ink} fillOpacity="0.6" />
              </marker>
              <marker id="gpv-b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M 0 1 L 9 5 L 0 9 z" fill={accent} />
              </marker>
              <marker id="gpv-c" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M 0 1 L 9 5 L 0 9 z" fill={ink} fillOpacity="0.3" />
              </marker>
            </defs>
            <text x={120} y={34} fontSize="12.5" fontWeight="600" fill={ink}>isolated state: one wave</text>
            <text x={400} y={34} fontSize="10" textAnchor="end" fontWeight="600" fill={accent} style={shown(step >= 1)}>{step <= 1 ? 'wave 1' : 'done after wave 1'}</text>
            {users.map((i) => (
              <g key={'u' + i}>
                <circle cx={92} cy={rowY(i)} r={13} fill={ink} fillOpacity="0.08" stroke={ink} strokeOpacity="0.45" />
                <circle cx={92} cy={rowY(i)} r={13} fill={accent} fillOpacity="0.9" style={shown(leftDone)} />
                <text x={92} y={rowY(i) + 4} fontSize="9.5" textAnchor="middle" fill={leftDone ? '#fff' : ink} fillOpacity={leftDone ? 1 : 0.8}>tx{i + 1}</text>
                <line x1={110} y1={rowY(i)} x2={196} y2={rowY(i)} stroke={ink} strokeOpacity="0.3" strokeWidth="1.2" markerEnd="url(#gpv-c)" />
                <line x1={110} y1={rowY(i)} x2={196} y2={rowY(i)} stroke={accent} strokeWidth="1.5" markerEnd="url(#gpv-b)" style={shown(step === 1)} />
                <rect x={200} y={rowY(i) - 14} width={168} height={28} rx={6} fill={ink} fillOpacity="0.05" stroke={ink} strokeOpacity="0.45" />
                <rect x={200} y={rowY(i) - 14} width={168} height={28} rx={6} fill={accent} fillOpacity="0.12" stroke={accent} strokeWidth="1.2" style={shown(leftDone)} />
                <text x={284} y={rowY(i) + 4} fontSize="9.5" textAnchor="middle" fill={ink} fontFamily="var(--sei-font-mono)">balances[user{i + 1}]</text>
                <text x={384} y={rowY(i) + 4} fontSize="11" fontWeight="600" fill={accent} style={shown(leftDone)}>✓</text>
              </g>
            ))}
            <text x={230} y={238} fontSize="10" fill={ink} fillOpacity="0.65" textAnchor="middle">disjoint write sets: all four execute simultaneously</text>

            <line x1={430} y1={20} x2={430} y2={235} stroke={ink} strokeOpacity="0.15" strokeWidth="1" />

            <text x={560} y={34} fontSize="12.5" fontWeight="600" fill={ink}>hot slot: one at a time</text>
            <text x={806} y={34} fontSize="10" textAnchor="end" fontWeight="600" fill={accent} style={shown(step >= 1)}>{'wave ' + Math.max(1, step)}</text>
            {users.map((i) => (
              <g key={'h' + i}>
                <circle cx={492} cy={rowY(i)} r={13} fill={ink} fillOpacity="0.08" stroke={ink} strokeOpacity="0.45" />
                <circle cx={492} cy={rowY(i)} r={13} fill={accent} fillOpacity="0.9" style={shown(doneRight(i))} />
                <text x={492} y={rowY(i) + 4} fontSize="9.5" textAnchor="middle" fill={doneRight(i) ? '#fff' : ink} fillOpacity={doneRight(i) ? 1 : 0.8}>tx{i + 1}</text>
                <path d={hotPath(i)} fill="none" stroke={ink} strokeOpacity="0.25" strokeWidth="1.2" strokeDasharray="4 3" markerEnd="url(#gpv-c)" />
                <path d={hotPath(i)} fill="none" stroke={accent} strokeWidth="1.5" markerEnd="url(#gpv-b)" style={shown(commitNow(i))} />
                <path d={hotPath(i)} fill="none" stroke={ink} strokeOpacity="0.7" strokeWidth="1.2" strokeDasharray="4 3" markerEnd="url(#gpv-a)" style={shown(conflictNow(i))} />
                <text x={470} y={rowY(i) + 4} fontSize="11" fontWeight="600" textAnchor="end" fill={accent} style={shown(doneRight(i))}>✓</text>
                <text x={470} y={rowY(i) + 3.5} fontSize="9" textAnchor="end" fill={ink} fillOpacity="0.65" style={shown(conflictNow(i))}>re-run</text>
              </g>
            ))}
            <rect x={626} y={96} width={180} height={40} rx={6} fill={accent} fillOpacity="0.1" stroke={accent} strokeWidth="1.2" />
            <text x={716} y={120} fontSize="9.5" textAnchor="middle" fill={ink} fontFamily="var(--sei-font-mono)">totalTransfers++</text>
            <text x={716} y={158} fontSize="9.5" textAnchor="middle" fill={ink} fillOpacity="0.7">every transaction writes this slot,</text>
            <text x={716} y={173} fontSize="9.5" textAnchor="middle" fill={ink} fillOpacity="0.7">so they re-run in sequence: 1, 2, 3, 4</text>
            <text x={648} y={238} fontSize="10" fill={ink} fillOpacity="0.65" textAnchor="middle">conflicting write sets: parallelism lost for the block</text>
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
      <div className="mt-2 text-xs text-neutral-600 dark:text-neutral-400">The same four transfers, two storage layouts. Per-user slots let Block-STM commit everything in one pass. A shared counter forces retries until the transactions run one by one.</div>
    </div>
  );
};

export const GigaFeeSplit = () => {
  const ink = 'currentColor';
  const accent = 'var(--sei-maroon-50)';
  const gold = 'var(--sei-diagram-gold, var(--sei-gold-100))';
  const hairline = 'rgba(128, 128, 128, 0.25)';
  const parts = [
    { x: 60, w: 300, label: 'execution fee', sub: '1559-style base fee', to: 'pays for gas actually consumed', c: null },
    { x: 360, w: 240, label: 'ordering fee (tip)', sub: 'buys a position in the order', to: 'socialised: epoch pool, stake × liveness', c: 'accent' },
    { x: 600, w: 200, label: 'distribution fee', sub: 'prices duplicate copies', to: 'only one copy executes; partial refund', c: 'gold' }
  ];

  const steps = [
    {
      title: 'Execution fee',
      text: <>An EIP-1559-style dynamic base fee will pay for the gas the transaction consumes. <code>eth_feeHistory</code> and <code>eth_maxPriorityFeePerGas</code> will remain your estimation tools.</>
    },
    {
      title: 'Ordering fee',
      text: 'The priority fee will buy a position in the merged order. Lanes in each committed cut will be ordered by their highest included tip, so a higher tip buys earlier execution.'
    },
    {
      title: 'Distribution fee',
      text: 'Each duplicate copy that you submit for censorship resistance will pay a distribution fee. Only one copy executes, and the other copies get part of the tip back.'
    },
    {
      title: 'Tips are socialised',
      text: 'Priority fees will be pooled per epoch and distributed to validators by stake and liveness. The proposer that carried the transaction is not paid directly.'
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
    transform: visible ? 'translate(0px, 0px)' : 'translate(0px, -10px)',
    transition: reduced ? 'none' : `transform 500ms ${ease} ${visible ? delay || 0 : 0}ms, opacity 350ms ease ${visible ? delay || 0 : 0}ms`
  });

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
          <svg viewBox="0 0 860 226" role="img" aria-label="One Giga transaction pays three fees: an execution fee for gas, an ordering fee that buys a position and is socialised across validators, and a distribution fee on duplicate copies" style={{ width: '100%', minWidth: 620, height: 'auto', display: 'block' }}>
            <defs>
              <marker id="gfs-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M 0 1 L 9 5 L 0 9 z" fill={ink} fillOpacity="0.6" />
              </marker>
            </defs>
            <rect x={345} y={12} width={170} height={30} rx={15} fill={ink} fillOpacity="0.06" stroke={ink} strokeOpacity="0.45" />
            <text x={430} y={31} fontSize="10.5" textAnchor="middle" fill={ink}>one signed transaction</text>
            {parts.map((p, k) => {
              const fill = p.c === 'accent' ? accent : p.c === 'gold' ? gold : ink;
              const cx = p.x + (p.w - 8) / 2;
              return (
                <g key={p.label}>
                  <rect x={p.x} y={76} width={p.w - 8} height={44} rx={7} fill="none" stroke={ink} strokeOpacity="0.18" strokeDasharray="3 3" style={ghost(step < k)} />
                  <path d={`M 430 42 C 430 60, ${cx} 52, ${cx} 72`} fill="none" stroke={ink} strokeOpacity="0.45" strokeWidth="1.1" markerEnd="url(#gfs-a)" style={shown(step >= k)} data-sei-flow={playing && step === k ? 'on' : undefined} />
                  <g style={slideIn(step >= k, 250)}>
                    <rect x={p.x} y={76} width={p.w - 8} height={44} rx={7} fill={fill} fillOpacity={p.c ? 0.16 : 0.06} stroke={fill} strokeOpacity={p.c ? 0.9 : 0.4} strokeWidth={step === 3 && k === 1 ? 1.8 : 1.1} style={{ transition: reduced ? 'none' : 'stroke-width 400ms ease' }} />
                    <text x={cx} y={95} fontSize="11" textAnchor="middle" fontWeight="600" fill={ink}>{p.label}</text>
                    <text x={cx} y={111} fontSize="9.5" textAnchor="middle" fill={ink} fillOpacity="0.65">{p.sub}</text>
                  </g>
                  <g style={shown(step >= k, 650)}>
                    <line x1={cx} y1={124} x2={cx} y2={140} stroke={ink} strokeOpacity="0.35" strokeWidth="1" />
                    <text x={cx} y={156} fontSize="9.5" textAnchor="middle" fill={step === 3 && k === 1 ? accent : ink} fillOpacity={step === 3 && k === 1 ? 1 : 0.8} fontWeight={step === 3 && k === 1 ? '600' : '400'}>{p.to}</text>
                  </g>
                </g>
              );
            })}
            <text x={430} y={200} fontSize="10" textAnchor="middle" fill={ink} fillOpacity="0.7" style={shown(step >= 3, 200)}>the protocol pools tips and does not pay the carrying proposer directly</text>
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
      <div className="mt-2 text-xs text-neutral-600 dark:text-neutral-400">Execution, ordering, and duplicate distribution will be priced separately. The tip will be strictly enforced for ordering and then socialised across the validator set.</div>
    </div>
  );
};
