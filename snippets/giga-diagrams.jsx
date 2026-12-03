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
  return (
    <div className="not-prose w-full my-5">
      <div className="overflow-x-auto rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white/60 dark:bg-neutral-900/40 p-4 text-neutral-800 dark:text-neutral-200">
        <svg viewBox="0 0 860 300" role="img" aria-label="Single proposer versus Multi-Proposer architecture" style={{ width: '100%', minWidth: 620, height: 'auto', display: 'block' }}>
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
            <path key={'v' + i} d={`M 108 ${80 + i * 52} Q 150 ${80 + i * 52} 168 ${138 - (i === 0 ? 6 : 0)}`} fill="none" stroke={ink} strokeOpacity="0.35" strokeWidth="1" strokeDasharray="3 3" markerEnd="url(#gpc-a)" />
          ))}
          <text x={148} y={100} fontSize="9.5" fill={ink} fillOpacity="0.55">votes</text>
          <line x1={108} y1={132} x2={170} y2={132} stroke={accent} strokeWidth="1.6" markerEnd="url(#gpc-b)" />
          <rect x={174} y={110} width={120} height={44} rx={7} {...box} stroke={accent} strokeOpacity="0.9" />
          <text x={234} y={129} fontSize="11" textAnchor="middle" fill={ink}>block {tex('h', 11)}</text>
          <text x={234} y={144} fontSize="9.5" textAnchor="middle" fill={ink} fillOpacity="0.6">one block per round</text>
          <line x1={234} y1={154} x2={234} y2={212} stroke={ink} strokeOpacity="0.4" strokeWidth="1" markerEnd="url(#gpc-a)" />
          {[0, 1, 2].map((i) => (
            <g key={'c' + i}>
              <rect x={160 + i * 54} y={216} width={46} height={28} rx={5} {...box} />
              <text x={183 + i * 54} y={234} fontSize="9.5" textAnchor="middle" fill={ink} fillOpacity="0.7">{tex(['h-2', 'h-1', 'h'][i], 9.5)}</text>
            </g>
          ))}
          <text x={200} y={278} fontSize="10.5" fill={ink} fillOpacity="0.6" textAnchor="middle">throughput capped by one leader's bandwidth</text>

          <line x1={425} y1={20} x2={425} y2={285} stroke={ink} strokeOpacity="0.15" strokeWidth="1" />

          <text x={560} y={30} fontSize="13" fontWeight="600" fill={ink}>Multi-Proposer (Sei Giga)</text>
          {lanes.map((i) => (
            <g key={'r' + i}>
              <circle cx={480} cy={78 + i * 46} r={13} fill={accent} fillOpacity="0.85" />
              <text x={480} y={82 + i * 46} fontSize="10" textAnchor="middle" fill="#fff">V{i + 1}</text>
              {[0, 1, 2].map((j) => (
                <g key={'rb' + i + j}>
                  <rect x={510 + j * 56} y={64 + i * 46} width={44} height={28} rx={5} {...box} stroke={j === 2 ? accent : ink} strokeOpacity={j === 2 ? 0.9 : 0.35} />
                  {j < 2 ? <line x1={554 + j * 56} y1={78 + i * 46} x2={564 + j * 56} y2={78 + i * 46} stroke={ink} strokeOpacity="0.45" strokeWidth="1" markerEnd="url(#gpc-a)" /> : null}
                </g>
              ))}
            </g>
          ))}
          <text x={510} y={50} fontSize="9.5" fill={ink} fillOpacity="0.55">every validator streams its own lane</text>
          <text x={646} y={250} fontSize="9.5" textAnchor="middle" fill={accent}>tips</text>
          <line x1={646} y1={58} x2={646} y2={240} stroke={accent} strokeWidth="1.4" strokeDasharray="5 4" />
          <line x1={652} y1={148} x2={696} y2={148} stroke={accent} strokeWidth="1.6" markerEnd="url(#gpc-b)" />
          <rect x={700} y={106} width={130} height={84} rx={8} fill={accent} fillOpacity="0.09" stroke={accent} strokeWidth="1.2" />
          <text x={765} y={138} fontSize="11" textAnchor="middle" fill={ink}>cut of tips</text>
          <text x={765} y={155} fontSize="9.5" textAnchor="middle" fill={ink} fillOpacity="0.65">one consensus slot</text>
          <text x={765} y={169} fontSize="9.5" textAnchor="middle" fill={ink} fillOpacity="0.65">commits all lanes</text>
          <text x={655} y={278} fontSize="10.5" fill={ink} fillOpacity="0.6" textAnchor="middle">designed to use aggregate validator bandwidth</text>
        </svg>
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
  return (
    <div className="not-prose w-full my-5">
      <div className="overflow-x-auto rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white/60 dark:bg-neutral-900/40 p-4 text-neutral-800 dark:text-neutral-200">
        <svg viewBox="0 0 920 178" role="img" aria-label="Giga roadmap progress track" style={{ width: '100%', minWidth: 680, height: 'auto', display: 'block' }}>
          <line x1={50} y1={92} x2={230} y2={92} stroke={done} strokeWidth="2.5" />
          <line x1={230} y1={92} x2={470} y2={92} stroke={prog} strokeWidth="2.5" strokeDasharray="6 4" />
          <line x1={470} y1={92} x2={890} y2={92} stroke={ink} strokeOpacity="0.25" strokeWidth="2" strokeDasharray="2 5" />
          {items.map((it, i) => {
            const x = 70 + i * 80;
            const above = i % 2 === 0;
            const c = it.s === 'done' ? done : it.s === 'prog' ? prog : ink;
            return (
              <g key={it.l}>
                <circle cx={x} cy={92} r={9} fill={it.s === 'next' ? 'none' : c} fillOpacity={it.s === 'done' ? 0.95 : it.s === 'prog' ? 0.25 : 0} stroke={c} strokeOpacity={it.s === 'next' ? 0.45 : 1} strokeWidth="1.6" />
                {it.s === 'done' ? <path d={`M ${x - 4} 92 l 3 3.4 l 5.4 -6.4`} fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /> : null}
                {it.s === 'prog' ? <circle cx={x} cy={92} r={3.4} fill={prog} /> : null}
                <line x1={x} y1={above ? 82 : 102} x2={x} y2={above ? 68 : 116} stroke={ink} strokeOpacity="0.25" strokeWidth="1" />
                <text x={x} y={above ? 58 : 132} fontSize="10.5" textAnchor="middle" fill={ink} fillOpacity="0.85">{it.l}</text>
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
  const box = { fill: ink, fillOpacity: 0.05, stroke: ink, strokeOpacity: 0.35, strokeWidth: 1 };
  const lanes = [0, 1, 2];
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
  return (
    <div className="not-prose w-full my-5">
      <div className="overflow-x-auto rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white/60 dark:bg-neutral-900/40 p-4 text-neutral-800 dark:text-neutral-200">
        <svg viewBox="0 0 880 300" role="img" aria-label="Lanes of chained proposals certified by Proofs of Availability, committed as a cut of tips" style={{ width: '100%', minWidth: 640, height: 'auto', display: 'block' }}>
          <defs>
            <marker id="glc-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M 0 1 L 9 5 L 0 9 z" fill={ink} fillOpacity="0.6" />
            </marker>
            <marker id="glc-b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M 0 1 L 9 5 L 0 9 z" fill={accent} />
            </marker>
          </defs>
          <rect x={112} y={48} width={386} height={216} rx={10} fill={accent} fillOpacity="0.045" />
          <text x={118} y={40} fontSize="10" fill={ink} fillOpacity="0.55">committing a tip implicitly commits everything behind it</text>
          {lanes.map((i) => (
            <g key={'ln' + i}>
              <circle cx={74} cy={92 + i * 72} r={15} fill={accent} fillOpacity="0.85" />
              <text x={74} y={96 + i * 72} fontSize="10.5" textAnchor="middle" fill="#fff">V{i + 1}</text>
              {[0, 1, 2, 3].map((j) => (
                <g key={'p' + i + j}>
                  <rect x={124 + j * 96} y={74 + i * 72} width={72} height={36} rx={6} {...box} stroke={j === 3 ? accent : ink} strokeOpacity={j === 3 ? 0.95 : 0.35} strokeWidth={j === 3 ? 1.4 : 1} />
                  <text x={160 + j * 96} y={90 + i * 72} fontSize="9.5" textAnchor="middle" fill={ink} fillOpacity="0.8">pos {j}</text>
                  <text x={160 + j * 96} y={103 + i * 72} fontSize="8.5" textAnchor="middle" fill={ink} fillOpacity="0.5">batch</text>
                  {j < 3 ? <line x1={196 + j * 96} y1={92 + i * 72} x2={218 + j * 96} y2={92 + i * 72} stroke={ink} strokeOpacity="0.5" strokeWidth="1.1" markerEnd="url(#glc-a)" /> : null}
                </g>
              ))}
              <text x={472} y={70 + i * 72} fontSize="9" textAnchor="middle" fill={accent}>tip</text>
            </g>
          ))}
          <text x={252} y={286} fontSize="9.5" fill={ink} fillOpacity="0.55">arrows: parentRef hash-chains each proposal to its predecessor</text>

          <g>
            <rect x={520} y={62} width={128} height={58} rx={8} fill={ink} fillOpacity="0.05" stroke={ink} strokeOpacity="0.4" />
            <text x={584} y={84} fontSize="10.5" textAnchor="middle" fill={ink}>paper: {tex('f + 1', 10.5)} replicas</text>
            <text x={584} y={100} fontSize="9.5" textAnchor="middle" fill={ink} fillOpacity="0.65">stake-weighted in implementation</text>
            <line x1={520} y1={91} x2={500} y2={91} stroke={ink} strokeOpacity="0.5" strokeWidth="1.1" markerEnd="url(#glc-a)" />
          </g>

          <line x1={490} y1={56} x2={490} y2={252} stroke={accent} strokeWidth="1.6" strokeDasharray="6 4" />
          <text x={490} y={270} fontSize="10" textAnchor="middle" fill={accent} fontWeight="600">cut = [tip 1, tip 2, tip 3]</text>
          <line x1={498} y1={166} x2={532} y2={166} stroke={accent} strokeWidth="1.6" markerEnd="url(#glc-b)" />
          <rect x={536} y={140} width={188} height={52} rx={8} fill={accent} fillOpacity="0.09" stroke={accent} strokeWidth="1.2" />
          <text x={630} y={162} fontSize="10.5" textAnchor="middle" fill={ink}>committed in one slot</text>
          <text x={630} y={178} fontSize="9.5" textAnchor="middle" fill={ink} fillOpacity="0.65">Prepare, then Commit</text>
          <rect x={536} y={206} width={296} height={46} rx={8} fill={ink} fillOpacity="0.04" stroke={ink} strokeOpacity="0.3" strokeDasharray="4 3" />
          <text x={684} y={225} fontSize="9.5" textAnchor="middle" fill={ink} fillOpacity="0.7">missing batch data is fetched after commit,</text>
          <text x={684} y={239} fontSize="9.5" textAnchor="middle" fill={ink} fillOpacity="0.7">off the critical path</text>
        </svg>
      </div>
      <div className="mt-2 text-xs text-neutral-600 dark:text-neutral-400">Each validator will chain batches into its own lane. The whitepaper uses <span className="sei-math"><var>f</var> + 1</span> replica votes for availability. The implementation applies stake-weighted thresholds.</div>
    </div>
  );
};

export const GigaSlotPipeline = () => {
  const ink = 'currentColor';
  const accent = 'var(--sei-maroon-50)';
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
  return (
    <div className="not-prose w-full my-5">
      <div className="overflow-x-auto rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white/60 dark:bg-neutral-900/40 p-4 text-neutral-800 dark:text-neutral-200">
        <svg viewBox="0 0 860 238" role="img" aria-label="Pipelined consensus slots with prepare and commit phases" style={{ width: '100%', minWidth: 620, height: 'auto', display: 'block' }}>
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
                <text x={x - 12} y={y + 20} fontSize="11" textAnchor="end" fill={ink} fillOpacity="0.75">slot {tex(i > 0 ? 's+' + i : 's', 11)}</text>
                <rect x={x} y={y} width={210} height={30} rx={5} fill={accent} fillOpacity="0.16" stroke={accent} strokeWidth="1" />
                <text x={x + 105} y={y + 19} fontSize="10" textAnchor="middle" fill={ink}>Prepare (PrepareQC)</text>
                <rect x={x + 210} y={y} width={210} height={30} rx={5} fill={ink} fillOpacity="0.05" stroke={ink} strokeOpacity="0.4" strokeWidth="1" />
                <text x={x + 315} y={y + 19} fontSize="10" textAnchor="middle" fill={ink} fillOpacity="0.85">Commit (CommitQC)</text>
              </g>
            );
          })}
          <line x1={235} y1={40} x2={235} y2={182} stroke={ink} strokeOpacity="0.3" strokeWidth="1" strokeDasharray="3 3" />
          <text x={640} y={36} fontSize="9.5" textAnchor="middle" fill={ink} fillOpacity="0.6">next slot starts once the Prepare message for {tex('s', 9.5)} is seen</text>

          <line x1={130} y1={196} x2={340} y2={196} stroke={ink} strokeOpacity="0.5" strokeWidth="1" markerStart="url(#gsp-a)" markerEnd="url(#gsp-a)" />
          <text x={235} y={212} fontSize="9.5" textAnchor="middle" fill={ink} fillOpacity="0.7">1 round trip</text>
          <line x1={340} y1={196} x2={445} y2={196} stroke={accent} strokeWidth="1.4" markerEnd="url(#gsp-a)" />
          <text x={392} y={212} fontSize="9.5" textAnchor="middle" fill={accent} fontWeight="600">+0.5 effective</text>
          <text x={630} y={208} fontSize="10.5" textAnchor="middle" fill={ink} fillOpacity="0.8">steady state: one cut per 1.5 round trips</text>
        </svg>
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
  return (
    <div className="not-prose w-full my-5">
      <div className="overflow-x-auto rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white/60 dark:bg-neutral-900/40 p-4 text-neutral-800 dark:text-neutral-200">
        <svg viewBox="0 0 880 300" role="img" aria-label="Giga storage: RAM-first flat key-value state with WAL, tiers, and lattice-hash commitments" style={{ width: '100%', minWidth: 640, height: 'auto', display: 'block' }}>
          <defs>
            <marker id="gsa-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M 0 1 L 9 5 L 0 9 z" fill={ink} fillOpacity="0.6" />
            </marker>
          </defs>
          <text x={200} y={32} fontSize="12" fontWeight="600" textAnchor="middle" fill={ink}>state path</text>
          <rect x={60} y={44} width={280} height={40} rx={7} fill={accent} fillOpacity="0.1" stroke={accent} strokeWidth="1.1" />
          <text x={200} y={69} fontSize="10.5" textAnchor="middle" fill={ink}>execution: reads served from RAM</text>
          <line x1={200} y1={84} x2={200} y2={106} stroke={ink} strokeOpacity="0.45" strokeWidth="1.1" markerEnd="url(#gsa-a)" />
          <rect x={60} y={110} width={280} height={44} rx={7} fill={ink} fillOpacity="0.05" stroke={ink} strokeOpacity="0.45" />
          <text x={200} y={129} fontSize="10.5" textAnchor="middle" fill={ink}>flat key-value store (LSM tree)</text>
          <text x={200} y={145} fontSize="9" textAnchor="middle" fill={ink} fillOpacity="0.6">no per-write Merkle updates</text>
          <rect x={372} y={110} width={140} height={44} rx={7} fill={ink} fillOpacity="0.04" stroke={ink} strokeOpacity="0.35" strokeDasharray="4 3" />
          <text x={442} y={129} fontSize="10" textAnchor="middle" fill={ink}>append-only WAL</text>
          <text x={442} y={145} fontSize="9" textAnchor="middle" fill={ink} fillOpacity="0.6">crash recovery</text>
          <line x1={340} y1={132} x2={368} y2={132} stroke={ink} strokeOpacity="0.45" strokeWidth="1.1" markerEnd="url(#gsa-a)" strokeDasharray="3 3" />
          <text x={354} y={122} fontSize="8.5" textAnchor="middle" fill={ink} fillOpacity="0.55">async</text>
          <line x1={200} y1={154} x2={200} y2={176} stroke={ink} strokeOpacity="0.45" strokeWidth="1.1" markerEnd="url(#gsa-a)" />
          <rect x={60} y={180} width={280} height={40} rx={7} fill={ink} fillOpacity="0.05" stroke={ink} strokeOpacity="0.45" />
          <text x={200} y={200} fontSize="10.5" textAnchor="middle" fill={ink}>hot tier: local high-performance SSDs</text>
          <line x1={200} y1={220} x2={200} y2={242} stroke={ink} strokeOpacity="0.45" strokeWidth="1.1" markerEnd="url(#gsa-a)" strokeDasharray="3 3" />
          <rect x={60} y={246} width={280} height={40} rx={7} fill={ink} fillOpacity="0.03" stroke={ink} strokeOpacity="0.3" strokeDasharray="4 3" />
          <text x={200} y={266} fontSize="10.5" textAnchor="middle" fill={ink} fillOpacity="0.85">cold tier: distributed columnar store</text>

          <text x={690} y={32} fontSize="12" fontWeight="600" textAnchor="middle" fill={ink}>commitment path</text>
          <rect x={580} y={44} width={220} height={40} rx={7} fill={ink} fillOpacity="0.05" stroke={ink} strokeOpacity="0.45" />
          <text x={690} y={69} fontSize="10.5" textAnchor="middle" fill={ink}>write log of block {tex('n', 10.5)}</text>
          <line x1={690} y1={84} x2={690} y2={106} stroke={ink} strokeOpacity="0.45" strokeWidth="1.1" markerEnd="url(#gsa-a)" />
          <rect x={580} y={110} width={220} height={44} rx={7} fill={accent} fillOpacity="0.1" stroke={accent} strokeWidth="1.1" />
          <text x={690} y={129} fontSize="10.5" textAnchor="middle" fill={ink}>lattice hash {tex('d_n', 10.5, ' (LtHash)')}</text>
          <text x={690} y={145} fontSize="9" textAnchor="middle" fill={ink} fillOpacity="0.6">incremental, order-independent</text>
          <line x1={690} y1={154} x2={690} y2={176} stroke={ink} strokeOpacity="0.45" strokeWidth="1.1" markerEnd="url(#gsa-a)" />
          <rect x={580} y={180} width={220} height={40} rx={7} fill={gold} fillOpacity="0.16" stroke={gold} strokeWidth="1.1" />
          <text x={690} y={205} fontSize="10.5" textAnchor="middle" fill={ink}>{tex('D_n', 10.5, ' attested by 2/3 voting power')}</text>
          <rect x={580} y={246} width={220} height={40} rx={7} fill={ink} fillOpacity="0.03" stroke={ink} strokeOpacity="0.3" strokeDasharray="4 3" />
          <text x={690} y={262} fontSize="9.5" textAnchor="middle" fill={ink} fillOpacity="0.75">disputes: compare chunk digests,</text>
          <text x={690} y={276} fontSize="9.5" textAnchor="middle" fill={ink} fillOpacity="0.75">bisect, replay one range</text>
        </svg>
      </div>
      <div className="mt-2 text-xs text-neutral-600 dark:text-neutral-400">In the proposed architecture, the write path avoids Merkle-tree updates. State lives in a RAM-first flat store with an append-only WAL. Commitments come from a homomorphic lattice hash over each block's write log.</div>
    </div>
  );
};

export const GigaBudWindow = () => {
  const ink = 'currentColor';
  const accent = 'var(--sei-maroon-50)';
  const gold = 'var(--sei-diagram-gold, var(--sei-gold-100))';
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
  return (
    <div className="not-prose w-full my-5">
      <div className="overflow-x-auto rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white/60 dark:bg-neutral-900/40 p-4 text-neutral-800 dark:text-neutral-200">
        <svg viewBox="0 0 860 260" role="img" aria-label="Block Update Digests: per-block Merkle roots aggregated into SuperBUD windows" style={{ width: '100%', minWidth: 620, height: 'auto', display: 'block' }}>
          <defs>
            <marker id="gbw-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M 0 1 L 9 5 L 0 9 z" fill={ink} fillOpacity="0.6" />
            </marker>
          </defs>
          {leaves.map((l, i) => (
            <g key={l}>
              <rect x={56} y={36 + i * 34} width={170} height={26} rx={5} fill={ink} fillOpacity="0.05" stroke={ink} strokeOpacity="0.4" />
              <text x={141} y={53 + i * 34} fontSize="9" textAnchor="middle" fill={ink} fillOpacity="0.85" fontFamily="var(--sei-font-mono)">{l}</text>
              <line x1={226} y1={49 + i * 34} x2={262} y2={83} stroke={ink} strokeOpacity="0.4" strokeWidth="1" />
            </g>
          ))}
          <text x={141} y={148} fontSize="9.5" textAnchor="middle" fill={ink} fillOpacity="0.6">this block's writes, sorted by key</text>
          <rect x={264} y={68} width={92} height={32} rx={6} fill={accent} fillOpacity="0.12" stroke={accent} strokeWidth="1.2" />
          <text x={310} y={88} fontSize="10.5" textAnchor="middle" fill={ink}>root {tex('U_n', 10.5)}</text>
          <line x1={356} y1={84} x2={392} y2={84} stroke={ink} strokeOpacity="0.5" strokeWidth="1.1" markerEnd="url(#gbw-a)" />
          <rect x={396} y={62} width={170} height={44} rx={7} fill={gold} fillOpacity="0.16" stroke={gold} strokeWidth="1.1" />
          <text x={481} y={81} fontSize="10" textAnchor="middle" fill={ink}>attested with {tex('D_n', 10)}</text>
          <text x={481} y={97} fontSize="9" textAnchor="middle" fill={ink} fillOpacity="0.65">same 2/3 voting-power schedule</text>
          <rect x={598} y={54} width={222} height={60} rx={7} fill={ink} fillOpacity="0.04" stroke={ink} strokeOpacity="0.35" strokeDasharray="4 3" />
          <text x={709} y={76} fontSize="9.5" textAnchor="middle" fill={ink} fillOpacity="0.8">proof = Merkle path to attested {tex('U_n', 9.5, ';')}</text>
          <text x={709} y={91} fontSize="9.5" textAnchor="middle" fill={ink} fillOpacity="0.8">two proofs bracket an unmodified span</text>
          <text x={709} y={106} fontSize="9.5" textAnchor="middle" fill={ink} fillOpacity="0.8">cost scales with the block's updates</text>

          <line x1={56} y1={196} x2={830} y2={196} stroke={ink} strokeOpacity="0.4" strokeWidth="1" markerEnd="url(#gbw-a)" />
          {Array.from({ length: 17 }, (_, i) => (
            <line key={'t' + i} x1={70 + i * 46} y1={192} x2={70 + i * 46} y2={200} stroke={ink} strokeOpacity="0.45" strokeWidth="1" />
          ))}
          <text x={70} y={214} fontSize="9" fill={ink} fillOpacity="0.55">blocks</text>
          {[0, 1, 2, 3].map((i) => (
            <path key={'w1' + i} d={`M ${70 + i * 184} 186 L ${70 + i * 184} 180 L ${208 + i * 184} 180 L ${208 + i * 184} 186`} fill="none" stroke={accent} strokeWidth="1.2" />
          ))}
          <text x={139} y={172} fontSize="9" textAnchor="middle" fill={accent}>SuperBUD, {tex('e', 9)} blocks</text>
          <path d="M 70 162 L 70 154 L 806 154 L 806 162" fill="none" stroke={accent} strokeOpacity="0.7" strokeWidth="1.2" strokeDasharray="5 4" />
          <text x={438} y={146} fontSize="9.5" textAnchor="middle" fill={ink} fillOpacity="0.75">
            guaranteed proof window: the last {tex('e', 9.5)}
            <tspan fontFamily={math} fontSize={8} fontStyle="italic" dy={-4}>L</tspan>
            <tspan fontFamily={math} fontSize={6.5} dy={1.5}>max</tspan>
            <tspan dy={2.5}> blocks (governance-set); older claims need archive nodes</tspan>
          </text>
          <text x={520} y={232} fontSize="9.5" textAnchor="middle" fill={ink} fillOpacity="0.6">touch transactions refresh a stale key's anchor; deletions leave tombstones for exclusion proofs</text>
        </svg>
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
  const parts = [
    { x: 60, w: 300, label: 'execution fee', sub: '1559-style base fee', to: 'pays for gas actually consumed', c: null },
    { x: 360, w: 240, label: 'ordering fee (tip)', sub: 'buys a position in the order', to: 'socialised: epoch pool, stake x liveness', c: 'accent' },
    { x: 600, w: 200, label: 'distribution fee', sub: 'prices duplicate copies', to: 'only one copy executes; partial refund', c: 'gold' }
  ];
  return (
    <div className="not-prose w-full my-5">
      <div className="overflow-x-auto rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white/60 dark:bg-neutral-900/40 p-4 text-neutral-800 dark:text-neutral-200">
        <svg viewBox="0 0 860 190" role="img" aria-label="The three components of a Giga transaction fee" style={{ width: '100%', minWidth: 620, height: 'auto', display: 'block' }}>
          {parts.map((p) => {
            const fill = p.c === 'accent' ? accent : p.c === 'gold' ? gold : ink;
            const op = p.c ? 0.16 : 0.06;
            return (
              <g key={p.label}>
                <rect x={p.x} y={46} width={p.w - 8} height={44} rx={7} fill={fill} fillOpacity={op} stroke={fill} strokeOpacity={p.c ? 0.9 : 0.4} strokeWidth="1.1" />
                <text x={p.x + (p.w - 8) / 2} y={65} fontSize="11" textAnchor="middle" fontWeight="600" fill={ink}>{p.label}</text>
                <text x={p.x + (p.w - 8) / 2} y={81} fontSize="9.5" textAnchor="middle" fill={ink} fillOpacity="0.65">{p.sub}</text>
                <line x1={p.x + (p.w - 8) / 2} y1={94} x2={p.x + (p.w - 8) / 2} y2={112} stroke={ink} strokeOpacity="0.35" strokeWidth="1" />
                <text x={p.x + (p.w - 8) / 2} y={128} fontSize="9.5" textAnchor="middle" fill={ink} fillOpacity="0.8">{p.to}</text>
              </g>
            );
          })}
          <text x={60} y={30} fontSize="11.5" fontWeight="600" fill={ink}>one transaction, three priced things</text>
          <text x={430} y={166} fontSize="9.5" textAnchor="middle" fill={ink} fillOpacity="0.6">the protocol pools tips and does not pay the carrying proposer directly</text>
        </svg>
      </div>
      <div className="mt-2 text-xs text-neutral-600 dark:text-neutral-400">Execution, ordering, and duplicate distribution will be priced separately. The tip will be strictly enforced for ordering and then socialised across the validator set.</div>
    </div>
  );
};
