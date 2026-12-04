// X402PaymentFlow — a steppable, animated sequence diagram of one paid x402 v2
// request on Sei Testnet, from the first 402 response through the signed
// retry, verification, settlement, and the released response. It uses the
// same player as the Giga diagrams: it starts when it scrolls into view, loops
// until a reader pauses it, pauses while off screen, and does not autoplay
// under prefers-reduced-motion.
//
// Mintlify evaluates each export in isolation, and module-level declarations
// crash, so every constant lives inside the component.
//
// Usage in MDX:
//   import { X402PaymentFlow } from '/snippets/x402-diagrams.jsx';
//   <X402PaymentFlow />
export const X402PaymentFlow = () => {
  const ink = 'currentColor';
  const accent = 'var(--sei-maroon-50)';
  const gold = 'var(--sei-diagram-gold, var(--sei-gold-100))';
  const hairline = 'rgba(128, 128, 128, 0.25)';
  const col = { client: 110, server: 370, facilitator: 600, sei: 790 };
  const actors = [
    { key: 'client', label: 'client', sub: 'dApp, agent, or service' },
    { key: 'server', label: 'resource server', sub: 'prices the route' },
    { key: 'facilitator', label: 'facilitator', sub: 'optional', dashed: true },
    { key: 'sei', label: 'Sei Testnet', sub: 'eip155:1328' }
  ];

  const steps = [
    {
      title: 'Request the resource',
      text: <>The client sends a normal HTTP request to the paid endpoint. In this example, that is <code>GET /weather</code> on Sei Testnet.</>
    },
    {
      title: 'Receive the payment requirements',
      text: <>The server returns <code>402 Payment Required</code>. Its <code>PAYMENT-REQUIRED</code> header lists the accepted scheme, amount, asset, network, recipient, and resource. Here, that is 0.001 USDC on <code>eip155:1328</code>.</>
    },
    {
      title: 'Sign a transfer authorization',
      text: 'The client picks an accepted option and signs the payload with its wallet. Native USDC on Sei supports EIP-3009, so with the exact scheme the client signs a transfer authorization instead of sending a transaction.'
    },
    {
      title: 'Retry with the signature',
      text: <>The client sends the same request again with the signed payload in the <code>PAYMENT-SIGNATURE</code> header. The x402 Fetch and Axios adapters automate this retry.</>
    },
    {
      title: 'Verify the payload',
      text: 'The resource server verifies the payload against its payment requirements, here through a facilitator. Your route handler runs after verification, and the middleware holds its response.'
    },
    {
      title: 'Settle on Sei',
      text: <>The facilitator submits the authorized transfer of Sei Testnet USDC (<code>0x4fCF1784B31630811181f670Aea7A7bEF803eaED</code>) and pays the gas. It waits for the settlement result and returns it to the server. You can also run your own facilitator or settle directly.</>
    },
    {
      title: 'Return the resource',
      text: <>The middleware sends the held response only after settlement succeeds. The <code>PAYMENT-RESPONSE</code> header carries the settlement details.</>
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
  const slideIn = (visible, dx, delay) => ({
    opacity: visible ? 1 : 0,
    transform: visible ? 'translate(0px, 0px)' : `translate(${dx}px, 0px)`,
    transition: reduced ? 'none' : `transform 500ms ${ease} ${visible ? delay || 0 : 0}ms, opacity 350ms ease ${visible ? delay || 0 : 0}ms`
  });
  const message = (at, y, from, to, label, sub, tone, dashed, delay) => {
    const x1 = col[from];
    const x2 = col[to];
    const dir = x2 > x1 ? 1 : -1;
    const color = tone === 'accent' ? accent : tone === 'gold' ? gold : ink;
    const marker = tone === 'accent' ? 'url(#x4-b)' : tone === 'gold' ? 'url(#x4-g)' : 'url(#x4-a)';
    return (
      <g key={'m' + at + y} style={slideIn(step >= at, -12 * dir, delay)}>
        <line x1={x1 + dir * 4} y1={y} x2={x2 - dir * 6} y2={y} stroke={color} strokeOpacity={tone ? 1 : 0.55} strokeWidth="1.3" strokeDasharray={dashed ? '4 3' : undefined} markerEnd={marker} data-sei-flow={playing && step === at ? 'on' : undefined} />
        <text x={(x1 + x2) / 2} y={y - 6} fontSize="10" textAnchor="middle" fill={ink}>{label}</text>
        {sub ? <text x={(x1 + x2) / 2} y={y + 13} fontSize="8.5" textAnchor="middle" fill={ink} fillOpacity="0.7" fontFamily="var(--sei-font-mono)">{sub}</text> : null}
      </g>
    );
  };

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
          <svg viewBox="0 0 880 376" role="img" aria-label="An x402 payment on Sei Testnet: the client requests a resource, gets 402 Payment Required, signs an EIP-3009 transfer authorization, and retries with PAYMENT-SIGNATURE. The server verifies it, a facilitator settles the USDC transfer on Sei and pays gas, and the server then returns the response with PAYMENT-RESPONSE" style={{ width: '100%', minWidth: 640, height: 'auto', display: 'block' }}>
            <defs>
              <marker id="x4-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M 0 1 L 9 5 L 0 9 z" fill={ink} fillOpacity="0.6" />
              </marker>
              <marker id="x4-b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M 0 1 L 9 5 L 0 9 z" fill={accent} />
              </marker>
              <marker id="x4-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M 0 1 L 9 5 L 0 9 z" fill={gold} />
              </marker>
            </defs>

            {actors.map((a) => (
              <g key={a.key}>
                <line x1={col[a.key]} y1={50} x2={col[a.key]} y2={366} stroke={ink} strokeOpacity="0.18" strokeWidth="1" strokeDasharray="3 4" />
                <rect x={col[a.key] - 75} y={12} width={150} height={38} rx={8} fill={a.key === 'sei' ? gold : ink} fillOpacity={a.key === 'sei' ? 0.14 : 0.05} stroke={a.key === 'sei' ? gold : ink} strokeOpacity={a.key === 'sei' ? 1 : 0.4} strokeDasharray={a.dashed ? '4 3' : undefined} />
                <text x={col[a.key]} y={29} fontSize="11" fontWeight="600" textAnchor="middle" fill={ink}>{a.label}</text>
                <text x={col[a.key]} y={43} fontSize="8.5" textAnchor="middle" fill={ink} fillOpacity="0.6">{a.sub}</text>
              </g>
            ))}

            {message(0, 84, 'client', 'server', 'GET /weather', null, null, false, 0)}
            {message(1, 120, 'server', 'client', '402 Payment Required', 'PAYMENT-REQUIRED: 0.001 USDC, eip155:1328', 'accent', false, 0)}

            <g style={slideIn(step >= 2, 0, 0)}>
              <rect x={104} y={146} width={12} height={26} rx={3} fill={accent} fillOpacity="0.5" stroke={accent} strokeWidth="1" />
              <text x={126} y={157} fontSize="10" fill={ink}>signs an EIP-3009 transfer authorization</text>
              <text x={126} y={169} fontSize="8.5" fill={ink} fillOpacity="0.65">no transaction is sent</text>
            </g>

            {message(3, 196, 'client', 'server', 'GET /weather, again', 'PAYMENT-SIGNATURE: signed payload', 'accent', false, 0)}
            {message(4, 232, 'server', 'facilitator', 'verify the payload', null, null, false, 0)}
            {message(4, 246, 'facilitator', 'server', '', 'valid', null, true, 350)}

            <g style={slideIn(step >= 4, 0, 650)}>
              <rect x={364} y={266} width={12} height={24} rx={3} fill={ink} fillOpacity="0.25" stroke={ink} strokeOpacity="0.5" strokeWidth="1" />
              <text x={384} y={282} fontSize="9.5" fill={ink} fillOpacity="0.8">route handler runs, response held</text>
            </g>

            {message(5, 306, 'facilitator', 'sei', 'submit the transfer, pay gas', null, 'gold', false, 0)}
            {message(5, 320, 'sei', 'server', '', 'settled: result returned to the server', null, true, 400)}
            {message(6, 352, 'server', 'client', 'the held response', 'PAYMENT-RESPONSE: settlement details', 'accent', false, 0)}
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
      <div className="mt-2 text-xs text-neutral-600 dark:text-neutral-400">One paid request with the exact scheme, following the Express example on this page. The facilitator is optional: a resource server can also run its own or settle payments directly.</div>
    </div>
  );
};
