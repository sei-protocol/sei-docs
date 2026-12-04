// StateSyncFlow — a steppable, animated walk through state sync on a new node:
// pick a trusted block, configure the node, find a snapshot, verify forward
// from the trust height, restore the snapshot, and block sync to the tip. It
// uses the same player as the Giga diagrams: it starts when it scrolls into
// view, loops until a reader pauses it, pauses while off screen, and does not
// autoplay under prefers-reduced-motion.
//
// Mintlify evaluates each export in isolation, and module-level declarations
// crash, so every constant lives inside the component.
//
// Usage in MDX:
//   import { StateSyncFlow } from '/snippets/statesync-diagrams.jsx';
//   <StateSyncFlow />
export const StateSyncFlow = () => {
  const ink = 'currentColor';
  const accent = 'var(--sei-maroon-50)';
  const gold = 'var(--sei-diagram-gold, var(--sei-gold-100))';
  const ok = 'var(--sei-diagram-ok, #1a7a00)';
  const hairline = 'rgba(128, 128, 128, 0.25)';
  const axisY = 214;
  const at = { genesis: 46, trust: 470, snapshot: 640, tip: 820 };

  const steps = [
    {
      title: 'Start from an empty node',
      text: 'State sync lets a new node join without fetching and replaying every historical block. It is not attempted if the node already has local state.'
    },
    {
      title: 'Pick a trusted block',
      text: "The script reads the latest height from an RPC endpoint, rounds it down to the nearest 100,000, and fetches that block's hash. The block must fall within the 112h trust period built into seid for Sei Mainnet and Sei Testnet."
    },
    {
      title: 'Configure state sync',
      text: <>The script enables <code>[statesync]</code> in <code>config.toml</code> and sets <code>rpc-servers</code>, <code>trust-height</code>, and <code>trust-hash</code>. <code>rpc-servers</code> needs at least two entries. Set <code>ss-backend = "pebbledb"</code> in <code>app.toml</code> before you start.</>
    },
    {
      title: 'Find a snapshot',
      text: 'The node discovers peers that take and serve state snapshots. Each snapshot is taken at a specific block height.'
    },
    {
      title: 'Verify forward',
      text: 'A light client verifies the state, over RPC by default. The trust height is meant to sit below the snapshot height, so verification runs forward and avoids backward verification.'
    },
    {
      title: 'Restore the snapshot',
      text: 'The node fetches the snapshot from peers and restores the application state at the snapshot height. This can cut the time to sync from days to minutes.'
    },
    {
      title: 'Catch up from the snapshot',
      text: 'Block sync takes the node from the snapshot height to the tip. Its block history starts at the snapshot height, which is why state sync is not for archive nodes.'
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
  const paint = reduced ? 'none' : 'stroke 400ms ease, stroke-opacity 400ms ease';
  const shown = (visible, delay) => ({ opacity: visible ? 1 : 0, transition: reduced ? 'none' : `opacity 400ms ease ${visible ? delay || 0 : 0}ms` });
  const ghost = (pending) => ({ opacity: pending ? 1 : 0, transition: reduced ? 'none' : 'opacity 300ms ease' });
  const slideIn = (visible, dx, dy, delay) => ({
    opacity: visible ? 1 : 0,
    transform: visible ? 'translate(0px, 0px)' : `translate(${dx}px, ${dy}px)`,
    transition: reduced ? 'none' : `transform 500ms ${ease} ${visible ? delay || 0 : 0}ms, opacity 350ms ease ${visible ? delay || 0 : 0}ms`
  });
  const grow = (on, delay) => ({
    transformBox: 'fill-box',
    transformOrigin: 'left center',
    transform: `scaleX(${on ? 1 : 0})`,
    transition: reduced ? 'none' : on ? `transform 900ms ${ease} ${delay || 0}ms` : 'transform 250ms ease'
  });
  const flow = (k) => (playing && step === k ? 'on' : undefined);
  const status = step >= 6 ? 'in sync with the chain' : step >= 5 ? 'state restored at the snapshot height' : step >= 2 ? 'state sync enabled' : 'no local state';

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
          <svg viewBox="0 0 880 290" role="img" aria-label="State sync: a new node picks a trusted block below the latest snapshot, finds a snapshot from peers, verifies forward with a light client, restores the snapshot, and block syncs to the tip, so its history starts at the snapshot height" style={{ width: '100%', minWidth: 640, height: 'auto', display: 'block' }}>
            <defs>
              <marker id="ssf-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M 0 1 L 9 5 L 0 9 z" fill={ink} fillOpacity="0.6" />
              </marker>
              <marker id="ssf-b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M 0 1 L 9 5 L 0 9 z" fill={accent} />
              </marker>
              <marker id="ssf-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M 0 1 L 9 5 L 0 9 z" fill={gold} />
              </marker>
            </defs>

            <rect x={30} y={20} width={220} height={76} rx={9} fill={step >= 6 ? ok : ink} fillOpacity={step >= 6 ? 0.1 : 0.05} stroke={step >= 6 ? ok : accent} strokeOpacity={step >= 6 ? 1 : 0.9} strokeWidth="1.3" style={{ transition: reduced ? 'none' : 'fill 400ms ease, stroke 400ms ease, fill-opacity 400ms ease' }} />
            <text x={140} y={46} fontSize="12.5" fontWeight="600" textAnchor="middle" fill={ink}>new node</text>
            <text x={140} y={68} fontSize="10" textAnchor="middle" fill={ink} fillOpacity="0.75">{status}</text>

            <rect x={640} y={20} width={210} height={50} rx={8} fill={gold} fillOpacity="0.12" stroke={gold} strokeWidth="1.1" />
            <text x={745} y={41} fontSize="11" fontWeight="600" textAnchor="middle" fill={ink}>state sync peers</text>
            <text x={745} y={57} fontSize="9" textAnchor="middle" fill={ink} fillOpacity="0.65">take and serve snapshots</text>

            <rect x={330} y={96} width={200} height={46} rx={8} fill={ink} fillOpacity="0.05" stroke={step === 4 ? accent : ink} strokeOpacity={step === 4 ? 1 : 0.4} strokeWidth={step === 4 ? 1.4 : 1} style={{ transition: paint }} />
            <text x={430} y={116} fontSize="11" fontWeight="600" textAnchor="middle" fill={ink}>RPC servers</text>
            <text x={430} y={131} fontSize="9" textAnchor="middle" fill={ink} fillOpacity="0.65">light client verification</text>

            <rect x={30} y={112} width={270} height={60} rx={7} fill="none" stroke={ink} strokeOpacity="0.18" strokeDasharray="3 3" style={ghost(step < 2)} />
            <g style={slideIn(step >= 2, 0, -8)}>
              <rect x={30} y={112} width={270} height={60} rx={7} fill={ink} fillOpacity="0.04" stroke={ink} strokeOpacity="0.35" strokeDasharray="4 3" />
              <text x={42} y={131} fontSize="9" fill={ink} fillOpacity="0.85" fontFamily="var(--sei-font-mono)">[statesync] enable = true</text>
              <text x={42} y={147} fontSize="9" fill={ink} fillOpacity="0.85" fontFamily="var(--sei-font-mono)">rpc-servers, trust-height, trust-hash</text>
              <text x={42} y={163} fontSize="9" fill={ink} fillOpacity="0.85" fontFamily="var(--sei-font-mono)">[state-store] ss-backend = "pebbledb"</text>
            </g>

            <line x1={40} y1={axisY} x2={856} y2={axisY} stroke={ink} strokeOpacity="0.45" strokeWidth="1.2" markerEnd="url(#ssf-a)" />
            <text x={856} y={axisY - 10} fontSize="9" textAnchor="end" fill={ink} fillOpacity="0.55">block height</text>
            <line x1={at.genesis} y1={axisY - 6} x2={at.genesis} y2={axisY + 6} stroke={ink} strokeOpacity="0.4" strokeWidth="1.2" />
            <text x={at.genesis} y={axisY + 20} fontSize="9.5" textAnchor="middle" fill={ink} fillOpacity="0.5">genesis</text>
            <line x1={at.tip} y1={axisY - 6} x2={at.tip} y2={axisY + 6} stroke={ink} strokeOpacity="0.6" strokeWidth="1.2" />
            <text x={at.tip} y={axisY + 20} fontSize="9.5" textAnchor="middle" fill={ink} fillOpacity="0.8">chain tip</text>

            <g style={shown(step >= 1, 350)}>
              <circle cx={at.trust} cy={axisY} r={5} fill={accent} />
              <text x={at.trust} y={axisY + 20} fontSize="9.5" fontWeight="600" textAnchor="middle" fill={accent}>trust height + hash</text>
              <text x={at.trust} y={axisY + 32} fontSize="8.5" textAnchor="middle" fill={ink} fillOpacity="0.6">a multiple of 100,000</text>
            </g>
            <g style={shown(step >= 1)}>
              <path d={`M 430 142 C 440 170, ${at.trust} 180, ${at.trust} ${axisY - 9}`} fill="none" stroke={ink} strokeOpacity="0.45" strokeWidth="1.1" strokeDasharray="3 3" markerEnd="url(#ssf-a)" data-sei-flow={flow(1)} />
              <text x={478} y={160} fontSize="8.5" fill={ink} fillOpacity="0.65">round the latest height down,</text>
              <text x={478} y={171} fontSize="8.5" fill={ink} fillOpacity="0.65">fetch that block's hash</text>
            </g>

            <g style={shown(step >= 3, 350)}>
              <circle cx={at.snapshot} cy={axisY} r={5} fill={gold} stroke={ink} strokeOpacity="0.3" />
              <text x={at.snapshot} y={axisY + 20} fontSize="9.5" fontWeight="600" textAnchor="middle" fill={ink}>snapshot height</text>
            </g>
            <g style={shown(step >= 3)}>
              <path d={`M 745 70 C 745 130, ${at.snapshot} 160, ${at.snapshot} ${axisY - 9}`} fill="none" stroke={gold} strokeWidth="1.2" markerEnd="url(#ssf-g)" data-sei-flow={flow(3)} />
              <text x={752} y={140} fontSize="8.5" fill={ink} fillOpacity="0.65">snapshot at a recent height</text>
            </g>

            <g style={slideIn(step >= 4, -10, 0)}>
              <line x1={at.trust + 8} y1={axisY - 14} x2={at.snapshot - 8} y2={axisY - 14} stroke={accent} strokeWidth="1.5" markerEnd="url(#ssf-b)" data-sei-flow={flow(4)} />
              <text x={(at.trust + at.snapshot) / 2} y={axisY - 21} fontSize="9" fontWeight="600" textAnchor="middle" fill={accent}>verify forward</text>
            </g>

            <g style={slideIn(step >= 5, 12, 0)}>
              <line x1={636} y1={52} x2={256} y2={52} stroke={gold} strokeWidth="1.4" markerEnd="url(#ssf-g)" data-sei-flow={flow(5)} />
              <text x={446} y={45} fontSize="9.5" textAnchor="middle" fill={ink} fillOpacity="0.8">fetch and restore the snapshot</text>
            </g>

            <g style={shown(step >= 6)}>
              <rect x={at.genesis} y={axisY - 4} width={at.snapshot - at.genesis} height={8} fill={ink} fillOpacity="0.08" />
              <text x={(at.genesis + at.trust) / 2} y={axisY - 12} fontSize="9" textAnchor="middle" fill={ink} fillOpacity="0.55">history this node never replays</text>
            </g>
            <rect x={at.snapshot} y={250} width={at.tip - at.snapshot} height={10} rx={3} fill={ok} fillOpacity="0.55" style={grow(step >= 6, 200)} />
            <text x={(at.snapshot + at.tip) / 2} y={276} fontSize="9" textAnchor="middle" fill={ink} fillOpacity="0.75" style={shown(step >= 6, 700)}>block sync to the tip; history starts at the snapshot</text>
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
      <div className="mt-2 text-xs text-neutral-600 dark:text-neutral-400">Heights are schematic. The script on this page picks the trust height, and the snapshot height depends on which snapshots your peers serve.</div>
    </div>
  );
};
