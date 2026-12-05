// GigaAutobahnWalkthrough — a steppable, animated walk through the initial
// Autobahn transaction flow (before Sedna). It starts playing when it scrolls
// into view, loops until a reader pauses it, and pauses while it is off
// screen. Readers can also use Play, Pause, Back, Next, and the step dots.
//
// Mintlify notes: module-level declarations crash in Mintlify, so every
// constant lives inside the component. Mintlify compiles only Tailwind classes
// written literally in a className attribute, and it does not apply dark:bg-*
// or dark:border-* on snippet containers, so surfaces use translucent inline
// styles and the SVG draws with currentColor. Under prefers-reduced-motion,
// the walkthrough does not start on its own, and steps change without
// animated transitions.
//
// Usage in MDX:
//   import { GigaAutobahnWalkthrough } from '/snippets/giga-autobahn-walkthrough.jsx';
//   <GigaAutobahnWalkthrough />
export const GigaAutobahnWalkthrough = () => {
  const ink = 'currentColor';
  const accent = 'var(--sei-maroon-50)';
  const gold = 'var(--sei-diagram-gold, var(--sei-gold-100))';
  const hairline = 'rgba(128, 128, 128, 0.25)';

  const steps = [
    {
      title: 'Sign the transaction',
      text: 'You sign a transaction in your wallet or client library, exactly as on any EVM chain.'
    },
    {
      title: 'Send it to an RPC node',
      text: 'An RPC node routes the complete signed transaction to a validator. There is no public mempool to wait in.'
    },
    {
      title: 'Batch it into a lane',
      text: 'The validator appends the transaction to its next batch, called a car, and chains that car onto its own lane. Every validator extends its lane at the same time.'
    },
    {
      title: 'Prove availability',
      text: <>Validators vote that they hold the car. At the availability threshold, <span className="sei-math"><var>f</var> + 1</span> replicas in the whitepaper model and stake-weighted in the implementation, the car has a Proof of Availability (PoA) and becomes the tip of its lane.</>
    },
    {
      title: 'Commit a cut',
      text: "Consensus commits a cut: the latest certified tip of every lane. Your transaction's position is now fixed. This is ordering finality."
    },
    {
      title: 'Merge the lanes',
      text: 'Every node merges the cut into one sequence with the same deterministic rule. Lanes are sorted by their highest priority fee, the order inside each lane is kept, and duplicate transactions are dropped by hash.'
    },
    {
      title: 'Execute in parallel',
      text: 'Nodes execute the merged sequence in parallel and produce your receipt. Execution happens after ordering, off the consensus critical path.'
    },
    {
      title: 'Attest the state',
      text: "In a later block, a two-thirds voting-power quorum attests to the block's divergence digest. This is state attestation finality."
    }
  ];
  const last = steps.length - 1;

  const lanesY = [70, 130, 190, 250];
  const oldCars = [3, 2, 3, 2];
  const carW = 40;
  const carH = 22;
  const carX0 = 248;
  const carStep = 48;
  const cutX = 600;
  const userLane = 1;
  const mergeOrder = [2, 1, 0, 3];
  const userSlot = mergeOrder.indexOf(userLane);
  const newCarX = (lane) => carX0 + oldCars[lane] * carStep;
  const rowX = (slot) => 690 + slot * 46;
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

  const dot =
    step === 0
      ? { x: 46, y: 168 }
      : step === 1
        ? { x: 238, y: lanesY[userLane] }
        : step < 5
          ? { x: newCarX(userLane) + carW / 2, y: lanesY[userLane] }
          : { x: rowX(userSlot) + carW / 2, y: 160 };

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
          <svg viewBox="0 0 900 290" role="img" aria-label="Autobahn transaction flow: a transaction goes from your wallet to an RPC node and into one validator's lane, gets a Proof of Availability, is ordered by a consensus cut, merged with the other lanes, executed, and attested" style={{ width: '100%', minWidth: 640, height: 'auto', display: 'block' }}>
            <text x={248} y={36} fontSize="10" fill={ink} fillOpacity="0.55">every validator streams its own lane</text>

            <g style={shown(step >= 1)}>
              <path d="M 62 163 L 100 153" fill="none" stroke={accent} strokeOpacity="0.55" strokeWidth="1.3" strokeDasharray="3 3" />
              <path d="M 160 145 L 198 134" fill="none" stroke={accent} strokeOpacity="0.55" strokeWidth="1.3" strokeDasharray="3 3" />
            </g>
            <circle cx={46} cy={168} r={16} fill={ink} fillOpacity="0.07" stroke={ink} strokeOpacity="0.45" />
            <text x={46} y={200} fontSize="11" textAnchor="middle" fill={ink}>you</text>
            <rect x={100} y={138} width={60} height={24} rx={6} fill={ink} fillOpacity="0.06" stroke={ink} strokeOpacity="0.4" />
            <text x={130} y={154} fontSize="10.5" textAnchor="middle" fill={ink}>RPC node</text>

            {lanesY.map((y, lane) => (
              <g key={'lane' + lane}>
                <line x1={230} y1={y} x2={cutX - 10} y2={y} stroke={ink} strokeOpacity="0.18" strokeWidth="1" />
                <circle cx={214} cy={y} r={14} fill={lane === userLane ? accent : ink} fillOpacity={lane === userLane ? 0.9 : 0.1} stroke={lane === userLane ? accent : ink} strokeOpacity="0.6" />
                <text x={214} y={y + 3.5} fontSize="10" textAnchor="middle" fill={lane === userLane ? '#fff' : ink}>{'V' + (lane + 1)}</text>
                {Array.from({ length: oldCars[lane] }).map((_, j) => (
                  <rect key={'car' + lane + j} x={carX0 + j * carStep} y={y - carH / 2} width={carW} height={carH} rx={5} fill={ink} fillOpacity="0.05" stroke={ink} strokeOpacity="0.25" />
                ))}
                <g style={shown(step >= 2)}>
                  <rect x={newCarX(lane)} y={y - carH / 2} width={carW} height={carH} rx={5} fill={lane === userLane ? accent : ink} fillOpacity={lane === userLane ? 0.22 : 0.12} stroke={lane === userLane ? accent : ink} strokeOpacity={lane === userLane ? 1 : 0.45} strokeWidth="1.2" />
                </g>
                <g style={shown(step >= 3)}>
                  <rect x={newCarX(lane) + 7} y={y - carH / 2 - 14} width={26} height={11} rx={3} fill={lane === userLane ? accent : ink} fillOpacity={lane === userLane ? 0.9 : 0.18} />
                  <text x={newCarX(lane) + 20} y={y - carH / 2 - 6} fontSize="7.5" textAnchor="middle" fontWeight="600" fill={lane === userLane ? '#fff' : ink}>PoA</text>
                </g>
                <g style={shown(step >= 4)}>
                  <line x1={newCarX(lane) + carW} y1={y} x2={cutX} y2={y} stroke={accent} strokeOpacity="0.7" strokeWidth="1.2" strokeDasharray="4 4" />
                  <circle cx={cutX} cy={y} r={3.5} fill={accent} />
                </g>
                <path d={`M ${cutX + 4} ${y} C ${cutX + 44} ${y} ${cutX + 46} 160 ${cutX + 84} 160`} fill="none" stroke={accent} strokeOpacity="0.5" strokeWidth="1.3" style={shown(step >= 5)} />
              </g>
            ))}

            <g style={shown(step === 3)}>
              {[0, 2, 3].map((lane) => (
                <path key={'vote' + lane} d={`M 228 ${lanesY[lane]} Q ${newCarX(userLane) - 40} ${(lanesY[lane] + lanesY[userLane]) / 2} ${newCarX(userLane) + carW / 2} ${lanesY[userLane] + (lanesY[lane] < lanesY[userLane] ? -carH / 2 : carH / 2)}`} fill="none" stroke={accent} strokeOpacity="0.6" strokeWidth="1.1" strokeDasharray="2 3" />
              ))}
              <text x={newCarX(userLane) + carW + 10} y={lanesY[userLane] + 26} fontSize="9.5" fill={accent}>votes from {tex('f + 1', 9.5)} replicas</text>
            </g>

            <g style={shown(step >= 4)}>
              <line x1={cutX} y1={48} x2={cutX} y2={266} stroke={accent} strokeWidth="2.5" />
              <text x={cutX} y={36} fontSize="10.5" textAnchor="middle" fontWeight="600" fill={accent}>cut · ordering finality</text>
            </g>

            <text x={rowX(0) + 90} y={138} fontSize="10" textAnchor="middle" fill={ink} fillOpacity="0.6" style={shown(step >= 5)}>merged order</text>
            {lanesY.map((y, lane) => {
              const slot = mergeOrder.indexOf(lane);
              const at = step >= 5 ? { x: rowX(slot), y: 148 } : { x: newCarX(lane), y: y - carH / 2 };
              const mine = lane === userLane;
              return (
                <g key={'merged' + lane} style={{ transform: `translate(${at.x}px, ${at.y}px)`, opacity: step >= 5 ? 1 : 0, transition: motion }}>
                  <rect x={0} y={0} width={carW} height={24} rx={5} fill={mine ? accent : ink} fillOpacity={step >= 6 ? (mine ? 0.9 : 0.3) : mine ? 0.25 : 0.12} stroke={mine ? accent : ink} strokeOpacity={mine ? 1 : 0.45} strokeWidth="1.2" style={{ transition: fade }} />
                  <text x={carW / 2} y={15.5} fontSize="9" textAnchor="middle" fill={step >= 6 && mine ? '#fff' : ink}>{'V' + (lane + 1)}</text>
                </g>
              );
            })}

            <g style={shown(step >= 6)}>
              <line x1={rowX(userSlot) + carW / 2} y1={172} x2={rowX(userSlot) + carW / 2} y2={190} stroke={accent} strokeWidth="1.2" />
              <rect x={rowX(userSlot) - 18} y={190} width={76} height={22} rx={5} fill={accent} fillOpacity="0.14" stroke={accent} strokeWidth="1.1" />
              <text x={rowX(userSlot) + carW / 2} y={205} fontSize="10" textAnchor="middle" fill={ink}>receipt ✓</text>
            </g>

            <g style={shown(step >= 7)}>
              <rect x={686} y={226} width={184} height={26} rx={6} fill={gold} fillOpacity="0.16" stroke={gold} strokeWidth="1.2" />
              <text x={778} y={243} fontSize="10" textAnchor="middle" fill={ink}>2/3 voting power attests the digest</text>
              <text x={778} y={274} fontSize="10.5" textAnchor="middle" fontWeight="600" fill={gold}>state attestation finality</text>
            </g>

            <g style={{ transform: `translate(${dot.x}px, ${dot.y}px)`, opacity: step >= 6 ? 0 : 1, transition: motion }}>
              <circle cx={0} cy={0} r={6.5} fill={accent} stroke="#ffffff" strokeOpacity="0.85" strokeWidth="1.5" />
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
      <div className="mt-2 text-xs text-neutral-600 dark:text-neutral-400">The initial Autobahn flow before Sedna, as the whitepaper describes it. Use Play and Pause, or step through with Back and Next.</div>
    </div>
  );
};
