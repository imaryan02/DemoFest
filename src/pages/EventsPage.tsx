import { useState, useEffect, useCallback } from 'react';
import type { EventItem } from '../types/event';
import { fetchEventsFromSheet } from '../lib/sheet';
import '../styles/events.css';

export default function EventsPage() {
    const [events, setEvents] = useState<EventItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [search, setSearch] = useState('');

    const load = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await fetchEventsFromSheet();
            setEvents(data);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An unknown error occurred.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { load(); }, [load]);

    const filtered = events.filter((e) =>
        e.name.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="ep-root">

            {/* ── Hero Header ── */}
            <header className="ep-header">
                <div className="ep-hero-eyebrow">🎓 College Fest 2026</div>
                <h1 className="ep-title">
                    Upcoming <span>Events</span>
                </h1>
                <p className="ep-subtitle">
                    Explore all competitions, performances, and activities happening at the fest.
                </p>
                <div className="ep-header-strip" />
            </header>

            {/* ── Sticky Controls Bar ── */}
            <div className="ep-controls-wrap">
                <div className="ep-controls">
                    <div className="ep-search-wrap">
                        <span className="ep-search-icon">🔍</span>
                        <input
                            id="event-search"
                            className="ep-search"
                            type="search"
                            placeholder="Search events by name…"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            aria-label="Search events"
                        />
                    </div>
                    <button
                        id="refresh-btn"
                        className="ep-refresh-btn"
                        onClick={load}
                        disabled={loading}
                        aria-label="Refresh events"
                    >
                        <span className={loading ? 'ep-spin' : ''}>↻</span>
                        {loading ? 'Refreshing…' : 'Refresh'}
                    </button>
                </div>
            </div>

            {/* ── Main Content ── */}
            <main className="ep-main">

                {/* Loading */}
                {loading && (
                    <div className="ep-state-box">
                        <div className="ep-loader" aria-label="Loading" />
                        <p className="ep-state-text">Fetching events from the sheet…</p>
                    </div>
                )}

                {/* Error */}
                {!loading && error && (
                    <div className="ep-state-box ep-error-box">
                        <span className="ep-state-icon">⚠️</span>
                        <p className="ep-state-text ep-error-text">{error}</p>
                        <button className="ep-retry-btn" onClick={load}>Try Again</button>
                    </div>
                )}

                {/* Empty */}
                {!loading && !error && filtered.length === 0 && (
                    <div className="ep-state-box">
                        <span className="ep-state-icon">🔎</span>
                        <p className="ep-state-text">
                            {search
                                ? `No events match "${search}". Try a different keyword.`
                                : 'No events found in the sheet.'}
                        </p>
                    </div>
                )}

                {/* Events Grid */}
                {!loading && !error && filtered.length > 0 && (
                    <>
                        <p className="ep-count">
                            Showing <strong>{filtered.length}</strong> of{' '}
                            <strong>{events.length}</strong> event{events.length !== 1 ? 's' : ''}
                            {search && <> · filtered by "<strong>{search}</strong>"</>}
                        </p>

                        <div className="ep-grid">
                            {filtered.map((event, i) => (
                                <article key={event.id} className="ep-card">
                                    <div className="ep-card-accent" />
                                    <div className="ep-card-body">
                                        <span className="ep-card-index">Event #{i + 1}</span>
                                        <h2 className="ep-card-name">{event.name || 'Unnamed Event'}</h2>

                                        {event.description && (
                                            <p className="ep-card-desc">{event.description}</p>
                                        )}

                                        <div className="ep-card-divider" />

                                        <div className="ep-card-meta">
                                            {event.date && (
                                                <span className="ep-meta-chip ep-chip-date">
                                                    📅 {event.date}
                                                </span>
                                            )}
                                            {event.time && (
                                                <span className="ep-meta-chip ep-chip-time">
                                                    🕐 {event.time}
                                                </span>
                                            )}
                                            {event.venue && (
                                                <span className="ep-meta-chip ep-chip-venue">
                                                    📍 {event.venue}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </article>
                            ))}
                        </div>
                    </>
                )}
            </main>

            {/* ── Footer ── */}
            <footer className="ep-footer">
                <p>
                    Data sourced from{' '}
                    <a
                        href={`https://docs.google.com/spreadsheets/d/${import.meta.env.VITE_SHEET_ID}/edit?usp=sharing`}
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        Google Sheets
                    </a>
                    {' '}· College Fest 2026
                </p>
            </footer>
        </div>
    );
}
