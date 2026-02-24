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

    useEffect(() => {
        load();
    }, [load]);

    const filtered = events.filter((e) =>
        e.name.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="ep-root">
            <header className="ep-header">
                <div className="ep-hero-badge">🗓️ Live Events</div>
                <h1 className="ep-title">Upcoming Events</h1>
                <p className="ep-subtitle">
                    Browse, search, and discover upcoming events — updated in real&nbsp;time.
                </p>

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
            </header>

            <main className="ep-main">
                {loading && (
                    <div className="ep-state-box">
                        <div className="ep-loader" aria-label="Loading" />
                        <p className="ep-state-text">Fetching events…</p>
                    </div>
                )}

                {!loading && error && (
                    <div className="ep-state-box ep-error-box">
                        <span className="ep-state-icon">⚠️</span>
                        <p className="ep-state-text">{error}</p>
                        <button className="ep-retry-btn" onClick={load}>Try Again</button>
                    </div>
                )}

                {!loading && !error && filtered.length === 0 && (
                    <div className="ep-state-box">
                        <span className="ep-state-icon">🔎</span>
                        <p className="ep-state-text">
                            {search ? `No events match "${search}"` : 'No events found.'}
                        </p>
                    </div>
                )}

                {!loading && !error && filtered.length > 0 && (
                    <>
                        <p className="ep-count">
                            Showing <strong>{filtered.length}</strong> of <strong>{events.length}</strong> event
                            {events.length !== 1 ? 's' : ''}
                        </p>
                        <div className="ep-grid">
                            {filtered.map((event) => (
                                <article key={event.id} className="ep-card">
                                    <div className="ep-card-accent" />
                                    <div className="ep-card-body">
                                        <h2 className="ep-card-name">{event.name || 'Unnamed Event'}</h2>
                                        {event.description && (
                                            <p className="ep-card-desc">{event.description}</p>
                                        )}
                                        <div className="ep-card-meta">
                                            {event.date && (
                                                <span className="ep-meta-chip ep-chip-date">
                                                    📅&nbsp;{event.date}
                                                </span>
                                            )}
                                            {event.time && (
                                                <span className="ep-meta-chip ep-chip-time">
                                                    🕐&nbsp;{event.time}
                                                </span>
                                            )}
                                            {event.venue && (
                                                <span className="ep-meta-chip ep-chip-venue">
                                                    📍&nbsp;{event.venue}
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

            <footer className="ep-footer">
                <p>Data sourced from Google Sheets · Updates on Refresh</p>
            </footer>
        </div>
    );
}
