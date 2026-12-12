// GigaChainInfo: the live chain info of giga-testnet-1.
//
// The pipeline that deploys the testnet also publishes info.json and SHA256SUMS
// on the chain info host, and this panel reads both in the browser. Keep it free
// of hard-coded chain values: the docs deploy separately, so a baked-in snapshot
// would show stale checksums after the next reset.
//
// Surfaces and hairlines use translucent rgba inline styles because Mintlify does
// not apply dark:bg-* or dark:border-* to snippet containers (see run-snippet.jsx).
//
// Usage in MDX:
//   import { GigaChainInfo } from '/snippets/giga-chain-info.jsx';
//
//   <GigaChainInfo />
export const GigaChainInfo = () => {
  const ORIGIN = 'https://info.giga-testnet-1.platform.sei.io';
  const HAIRLINE = 'rgba(128, 128, 128, 0.25)';
  const surfaceStyle = { backgroundColor: 'rgba(128, 128, 128, 0.08)' };
  const monoStyle = { fontFamily: 'var(--sei-font-mono)' };
  const FILES = [
    { key: 'genesis', path: '/genesis.json', description: 'Genesis state that every node starts from.' },
    { key: 'autobahn', path: '/autobahn.json', description: 'Autobahn committee file: validator keys and addresses.' },
    {
      key: 'peers',
      path: '/peers.txt',
      description: (
        <>
          Validator peers as comma-separated <span style={monoStyle}>node-id@host:port</span>. Validators accept connections only
          from allowlisted IP addresses.
        </>
      )
    },
    { key: 'sha256sums', path: '/SHA256SUMS', description: 'Checksums of the files above.' }
  ];
  const INFO_FILE = { key: 'info', path: '/info.json', description: 'Chain IDs, endpoints, and checksums, machine-readable.' };

  const [phase, setPhase] = useState('loading'); // loading | live | error
  const [info, setInfo] = useState(null);
  const [sums, setSums] = useState({});
  const [errorMsg, setErrorMsg] = useState(null);

  const load = async (signal) => {
    setPhase('loading');
    setErrorMsg(null);
    try {
      const [data, sumsText] = await Promise.all([
        fetch(`${ORIGIN}/info.json`, { signal }).then((res) => {
          if (!res.ok) throw new Error(`info.json returned HTTP ${res.status}`);
          return res.json();
        }),
        // info.json has no checksum for peers.txt, so SHA256SUMS fills the gaps.
        fetch(`${ORIGIN}/SHA256SUMS`, { signal })
          .then((res) => (res.ok ? res.text() : ''))
          .catch(() => '')
      ]);
      if (!data || typeof data.chain_id !== 'string') throw new Error('info.json has no chain_id');
      const parsed = {};
      sumsText.split('\n').forEach((line) => {
        const match = line.trim().match(/^([0-9a-fA-F]{64})\s+\*?(.+)$/);
        if (match) parsed[match[2].replace(/^\.\//, '')] = match[1].toLowerCase();
      });
      setInfo(data);
      setSums(parsed);
      setPhase('live');
    } catch (err) {
      if (signal && signal.aborted) return;
      setErrorMsg(err && err.message ? err.message : 'Request failed');
      setPhase('error');
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal);
    return () => controller.abort();
  }, []);

  // Paths and URLs come from a remote file, so only https links are rendered.
  const toHref = (path) => {
    if (typeof path !== 'string' || !path) return null;
    try {
      const url = new URL(path, ORIGIN);
      return url.protocol === 'https:' ? url.href : null;
    } catch (e) {
      return null;
    }
  };

  const CopyIcon = () => (
    <svg
      aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg"
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round">
      <path d="M7 7m0 2.667a2.667 2.667 0 0 1 2.667 -2.667h8.666a2.667 2.667 0 0 1 2.667 2.667v8.666a2.667 2.667 0 0 1 -2.667 2.667h-8.666a2.667 2.667 0 0 1 -2.667 -2.667z" />
      <path d="M4.012 16.737a2.005 2.005 0 0 1 -1.012 -1.737v-10c0 -1.1 .9 -2 2 -2h10c.75 0 1.158 .385 1.5 1" />
    </svg>
  );

  const CheckIcon = () => (
    <svg
      aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg"
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="text-green-600 dark:text-green-400">
      <path d="M5 12l5 5l10 -10" />
    </svg>
  );

  const CopyButton = ({ value, label }) => {
    const [copied, setCopied] = useState(false);
    const copy = () => {
      if (typeof navigator === 'undefined' || !navigator.clipboard) return;
      navigator.clipboard.writeText(value).then(
        () => {
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        },
        () => {}
      );
    };
    return (
      <button
        type="button"
        onClick={copy}
        aria-label={`Copy ${label}`}
        title="Copy to clipboard"
        className="shrink-0 p-1 text-neutral-500 hover:text-neutral-800 dark:text-neutral-400 dark:hover:text-neutral-100 transition-colors">
        {copied ? <CheckIcon /> : <CopyIcon />}
      </button>
    );
  };

  const Pending = () =>
    phase === 'error' ? (
      <span className="text-neutral-500 dark:text-neutral-400">—</span>
    ) : (
      <span
        aria-hidden="true"
        className="inline-block h-3 w-48 max-w-full rounded-sm animate-pulse"
        style={{ backgroundColor: 'rgba(128, 128, 128, 0.2)' }}
      />
    );

  // React throws while rendering an object child, outside load's try/catch, so remote fields render only as strings.
  const stringField = (source, key) => (source && typeof source[key] === 'string' ? source[key] : null);

  const rawEvmChainId = info && info.evm_chain_id;
  const evmChainId =
    typeof rawEvmChainId === 'number' || (typeof rawEvmChainId === 'string' && /^\d+$/.test(rawEvmChainId)) ? Number(rawEvmChainId) : NaN;
  const hasEvmChainId = Number.isSafeInteger(evmChainId) && evmChainId > 0;
  const rpcUrl = stringField(info, 'rpc_url');
  const wsUrl = stringField(info, 'ws_url');
  const faucetUrl = stringField(info, 'faucet_url');
  const stateSync = info && stringField(info.state_sync, 'bucket') ? info.state_sync : null;
  const stateSyncUri = stateSync ? `s3://${stateSync.bucket}/${stringField(stateSync, 'prefix') || ''}` : null;
  const p2p = info && info.public_p2p === true ? 'Allowlisted' : info && info.public_p2p === false ? 'Not public' : null;

  const rows = [
    { label: 'Chain ID', value: info && info.chain_id, copyValue: info && info.chain_id },
    {
      label: 'EVM chain ID',
      value: hasEvmChainId ? `${evmChainId} (0x${evmChainId.toString(16)})` : null,
      copyValue: hasEvmChainId ? String(evmChainId) : null
    },
    { label: 'EVM RPC', value: rpcUrl, copyValue: rpcUrl },
    { label: 'WebSocket', value: wsUrl, copyValue: wsUrl },
    { label: 'Faucet', value: faucetUrl, href: toHref(faucetUrl) },
    { label: 'State sync', value: stateSyncUri, copyValue: stateSyncUri, note: stringField(stateSync, 'region') },
    { label: 'Validator P2P', value: p2p }
  ].filter((row) => phase !== 'live' || row.value);

  const published = info && info.files && typeof info.files === 'object' ? info.files : null;
  const files = (
    published
      ? [
          ...FILES.filter((file) => typeof published[file.key] === 'string').map((file) => ({ ...file, path: published[file.key] })),
          ...Object.keys(published)
            .filter((key) => typeof published[key] === 'string' && key !== INFO_FILE.key && !FILES.some((file) => file.key === key))
            .map((key) => ({ key, path: published[key], description: null }))
        ]
      : FILES
  ).concat(INFO_FILE);

  return (
    <div className="not-prose my-4 w-full overflow-hidden rounded-lg border" style={{ borderColor: HAIRLINE }}>
      <div
        className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-4 py-2.5"
        style={{ ...surfaceStyle, borderBottom: `1px solid ${HAIRLINE}` }}>
        <div className="flex items-center gap-2">
          {phase === 'live' ? (
            <span aria-hidden="true" className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: 'var(--sei-live)' }} />
          ) : phase === 'error' ? (
            <span aria-hidden="true" className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: 'var(--sei-error)' }} />
          ) : (
            <span
              aria-hidden="true"
              className="inline-block h-2 w-2 rounded-full animate-pulse"
              style={{ backgroundColor: 'rgba(128, 128, 128, 0.6)' }}
            />
          )}
          <span className="text-sm font-medium text-neutral-900 dark:text-white">Chain info</span>
          <span aria-live="polite" className="text-[11px] uppercase tracking-wide text-neutral-600 dark:text-neutral-400" style={monoStyle}>
            {phase === 'live' ? 'Live' : phase === 'error' ? 'Unavailable' : 'Loading'}
          </span>
        </div>
        <a
          href={ORIGIN}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-neutral-600 hover:text-neutral-900 hover:underline dark:text-neutral-400 dark:hover:text-white"
          style={monoStyle}>
          {ORIGIN.replace('https://', '')}
          <span aria-hidden="true"> ↗</span>
        </a>
      </div>

      {phase === 'error' ? (
        <div className="px-4 py-2.5 text-[12px] text-red-600 dark:text-red-400" style={{ ...monoStyle, borderBottom: `1px solid ${HAIRLINE}` }}>
          Could not load info.json ({errorMsg}).{' '}
          <button type="button" onClick={() => load()} className="underline">
            Retry
          </button>
          , or open the{' '}
          <a href={ORIGIN} target="_blank" rel="noopener noreferrer" className="underline">
            chain info page
          </a>
          .
        </div>
      ) : null}

      <dl className="m-0 px-4 py-1">
        {rows.map((row, index) => (
          <div
            key={row.label}
            className="flex flex-col gap-1 py-2.5 sm:flex-row sm:items-start sm:gap-4"
            style={index === 0 ? undefined : { borderTop: `1px solid ${HAIRLINE}` }}>
            <dt className="shrink-0 pt-0.5 text-[11px] uppercase tracking-wide text-neutral-600 dark:text-neutral-400 sm:w-32" style={monoStyle}>
              {row.label}
            </dt>
            <dd className="m-0 flex min-w-0 flex-1 items-start justify-between gap-2">
              <span className="min-w-0 break-all text-[13px] text-neutral-900 dark:text-neutral-100" style={monoStyle}>
                {!row.value ? (
                  <Pending />
                ) : row.href ? (
                  <a href={row.href} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
                    {row.value}
                  </a>
                ) : (
                  row.value
                )}
                {row.value && row.note ? (
                  <>
                    {' '}
                    <span className="whitespace-nowrap text-neutral-600 dark:text-neutral-400">({row.note})</span>
                  </>
                ) : null}
              </span>
              {row.value && row.copyValue ? <CopyButton value={row.copyValue} label={row.label} /> : null}
            </dd>
          </div>
        ))}
      </dl>

      <div className="px-4 pt-3 pb-1" style={{ borderTop: `1px solid ${HAIRLINE}` }}>
        <span className="text-[11px] uppercase tracking-wide text-neutral-600 dark:text-neutral-400" style={monoStyle}>
          Files
        </span>
      </div>
      <ul className="m-0 list-none px-4 pb-2">
        {files.map((file, index) => {
          const href = toHref(file.path);
          const name = file.path.split('/').pop();
          // name comes from info.json, so it can match an inherited key such as __proto__.
          const fromSums = stringField(sums, name);
          const infoSum = stringField(info, `${file.key}_sha256`);
          const fromInfo = infoSum && /^[0-9a-fA-F]{64}$/.test(infoSum) ? infoSum.toLowerCase() : null;
          // The two files are fetched separately, so a deploy between the fetches can make them disagree.
          const conflict = Boolean(fromSums && fromInfo && fromSums !== fromInfo);
          const checksum = conflict ? null : fromSums || fromInfo;
          const listsChecksum = file.key !== 'sha256sums' && file.key !== 'info';
          return (
            <li key={file.key} className="m-0 py-2.5" style={index === 0 ? undefined : { borderTop: `1px solid ${HAIRLINE}` }}>
              {href ? (
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[13px] font-medium text-neutral-900 hover:underline dark:text-neutral-100"
                  style={monoStyle}>
                  {name}
                  <span aria-hidden="true"> ↗</span>
                </a>
              ) : (
                <span className="text-[13px] font-medium text-neutral-900 dark:text-neutral-100" style={monoStyle}>
                  {name}
                </span>
              )}
              {file.description ? <p className="m-0 mt-0.5 text-[13px] text-neutral-600 dark:text-neutral-400">{file.description}</p> : null}
              {listsChecksum && conflict ? (
                <p className="m-0 mt-1 text-[12px] text-amber-700 dark:text-amber-400">
                  info.json and SHA256SUMS list different checksums for this file. Reload the page to fetch both again.
                </p>
              ) : listsChecksum && checksum ? (
                <div className="mt-1 flex items-start justify-between gap-2">
                  <span className="min-w-0 break-all text-[11.5px] text-neutral-700 dark:text-neutral-300" style={monoStyle}>
                    sha256 {checksum}
                  </span>
                  <CopyButton value={checksum} label={`${name} checksum`} />
                </div>
              ) : listsChecksum && phase === 'loading' ? (
                <div className="mt-1.5">
                  <Pending />
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
};
