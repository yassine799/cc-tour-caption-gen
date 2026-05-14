const { useState } = React;

// ── Helpers ──────────────────────────────────────────────────────────────────

function formatDate(iso) {
  if (!iso) return '';
  const d = new Date(iso + 'T12:00:00');
  if (isNaN(d)) return '';
  return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
}

function codeToFlag(code) {
  if (!code || code.length < 2) return '';
  return [...code.toUpperCase().slice(0, 2)]
    .map(c => String.fromCodePoint(c.charCodeAt(0) - 65 + 0x1F1E6))
    .join('');
}

function buildCaptions(city, flag, venue, dateIso, cta) {
  const dateStr = formatDate(dateIso);
  if (!city || !venue || !dateStr) return [];
  const f = flag ? ` ${flag}` : '';
  const cityUp = city.trim().toUpperCase();
  const ctaStr = (cta || 'Tickets now on sale.').trim();
  return [
    `${cityUp}${f} Join me on ${dateStr} at ${venue}. ${ctaStr}`,
    `${dateStr} — ${venue}, ${city.trim()}${f}. ${ctaStr}`,
    `${venue} · ${city.trim()}${f} · ${dateStr}. ${ctaStr}`,
  ];
}

// ── Component ─────────────────────────────────────────────────────────────────

const App = () => {
  const [city,  setCity]  = useState('');
  const [venue, setVenue] = useState('');
  const [date,  setDate]  = useState('');
  const [flag,  setFlag]  = useState('');
  const [cta,   setCta]   = useState('Tickets now on sale.');
  const [flagLoading, setFlagLoading] = useState(false);
  const [copied, setCopied] = useState(null); // caption index | 'all' | null

  const captions = buildCaptions(city, flag, venue, date, cta);
  const ready = city.trim() && venue.trim() && date;

  // Auto-populate flag from city via Nominatim on blur
  const handleCityBlur = async (val) => {
    if (!val.trim()) return;
    setFlagLoading(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(val)}&format=json&limit=1&addressdetails=1`,
        { headers: { 'Accept-Language': 'en' } }
      );
      const data = await res.json();
      const code = data[0]?.address?.country_code;
      if (code) setFlag(codeToFlag(code));
    } catch (_) { /* silent fail */ }
    finally { setFlagLoading(false); }
  };

  const copy = (text, key) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(key);
      setTimeout(() => setCopied(null), 2000);
    });
  };

  return (
    <div className="app">

      <header className="app-head">
        <div className="app-head-label">Culture Connected</div>
        <h1 className="app-head-title">Tour Caption Generator</h1>
      </header>

      {/* ── Fields ── */}
      <section className="card">
        <div className="card-label">Event details</div>

        <div className="row-2">
          <div className="field">
            <label>City</label>
            <input className="inp" placeholder="Los Angeles"
              value={city}
              onChange={e => setCity(e.target.value)}
              onBlur={e => handleCityBlur(e.target.value)} />
          </div>
          <div className="field">
            <label>Venue</label>
            <input className="inp" placeholder="The Spotlight LA"
              value={venue} onChange={e => setVenue(e.target.value)} />
          </div>
        </div>

        <div className="row-3">
          <div className="field">
            <label>Date</label>
            <input className="inp" type="date"
              value={date} onChange={e => setDate(e.target.value)} />
          </div>
          <div className="field">
            <label>
              Flag
              {flagLoading && <span className="flag-spin"> ···</span>}
            </label>
            <input className="inp inp-flag" placeholder="🏳"
              value={flag} onChange={e => setFlag(e.target.value)}
              maxLength={4} />
          </div>
          <div className="field">
            <label>Call to action</label>
            <input className="inp" placeholder="Tickets now on sale."
              value={cta} onChange={e => setCta(e.target.value)} />
          </div>
        </div>
      </section>

      {/* ── Captions ── */}
      <section className="card">
        <div className="card-label">Generated captions</div>

        {ready ? (
          <>
            {captions.map((cap, i) => (
              <div key={i} className={`cap-row${i === 0 ? ' primary' : ''}`}>
                <span className="cap-num">0{i + 1}</span>
                <p className="cap-text">{cap}</p>
                <button
                  className={`copy-btn${copied === i ? ' ok' : ''}`}
                  onClick={() => copy(cap, i)}
                >
                  {copied === i ? '✓ Copied' : 'Copy'}
                </button>
              </div>
            ))}

            <div className="copy-all-row">
              <button
                className={`copy-all-btn${copied === 'all' ? ' ok' : ''}`}
                onClick={() => copy(captions.join('\n\n'), 'all')}
              >
                {copied === 'all' ? '✓ Copied all' : 'Copy all three'}
              </button>
            </div>
          </>
        ) : (
          <div className="empty">Fill in City, Venue and Date to generate captions</div>
        )}
      </section>

    </div>
  );
};

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
