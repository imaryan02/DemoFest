import type { EventItem } from '../types/event';

const SHEET_ID = import.meta.env.VITE_SHEET_ID as string;
const SHEET_GID = import.meta.env.VITE_SHEET_GID as string;

if (!SHEET_ID) {
    throw new Error('Missing env var: VITE_SHEET_ID — add it to your .env file.');
}

const SHEET_URL =
    `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:json&gid=${SHEET_GID ?? '0'}`;

type GvizCell = { v: unknown; f?: string } | null;

function safeStr(cell: GvizCell): string {
    if (!cell || cell.v === null || cell.v === undefined) return '';
    return String(cell.v).trim();
}

/**
 * gviz encodes date cells as  "Date(year,month0indexed,day)"
 * We parse that and return dd/mm/yyyy.
 * Falls back to the formatted string (f) or raw value.
 */
function parseDateCell(cell: GvizCell): string {
    if (!cell || cell.v === null || cell.v === undefined) return '';
    const v = String(cell.v);
    const match = v.match(/^Date\((\d+),(\d+),(\d+)\)/);
    if (match) {
        const year = match[1];
        const month = String(Number(match[2]) + 1).padStart(2, '0'); // 0-indexed → 1-indexed
        const day = String(Number(match[3])).padStart(2, '0');
        return `${day}/${month}/${year}`;
    }
    // Fallback: use the formatted string from gviz if available
    if (cell.f) return cell.f.trim();
    return v.trim();
}

/**
 * gviz encodes time-only cells as "Date(1899,11,30,h,m,s)".
 * The `f` property holds the formatted string exactly as typed in the sheet
 * (e.g. "10:00 AM"), so we prefer that.
 */
function parseTimeCell(cell: GvizCell): string {
    if (!cell || cell.v === null || cell.v === undefined) return '';
    // `f` is the formatted value — exactly what the user typed in the sheet
    if (cell.f) return cell.f.trim();
    // Fallback: parse the "Date(1899,11,30,h,m,s)" value manually
    const v = String(cell.v);
    const match = v.match(/^Date\(\d+,\d+,\d+,(\d+),(\d+),(\d+)\)/);
    if (match) {
        const h = Number(match[1]);
        const m = String(Number(match[2])).padStart(2, '0');
        const period = h >= 12 ? 'PM' : 'AM';
        const h12 = h % 12 === 0 ? 12 : h % 12;
        return `${h12}:${m} ${period}`;
    }
    return v.trim();
}

/** Parse dd/mm/yyyy back to a timestamp for sorting */
function parseSortableDate(ddmmyyyy: string): number {
    if (!ddmmyyyy) return Infinity;
    const [dd, mm, yyyy] = ddmmyyyy.split('/').map(Number);
    if (!yyyy) return Infinity;
    return new Date(yyyy, mm - 1, dd).getTime();
}

export async function fetchEventsFromSheet(): Promise<EventItem[]> {
    const res = await fetch(SHEET_URL);
    if (!res.ok) throw new Error(`Failed to fetch sheet: ${res.status} ${res.statusText}`);

    const raw = await res.text();

    // Strip the Google Visualization wrapper: google.visualization.Query.setResponse({...});
    const jsonStart = raw.indexOf('{');
    const jsonEnd = raw.lastIndexOf('}');
    if (jsonStart === -1 || jsonEnd === -1)
        throw new Error('Unexpected response format from Google Sheets');

    const jsonStr = raw.slice(jsonStart, jsonEnd + 1);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const parsed: any = JSON.parse(jsonStr);

    const rows: Array<{ c: GvizCell[] }> = parsed?.table?.rows ?? [];

    const events: EventItem[] = rows
        .filter((row) => row?.c && row.c.some((cell) => cell?.v != null))
        .map((row, index) => {
            const cols = row.c;
            return {
                id: safeStr(cols[0]) || String(index + 1),
                name: safeStr(cols[1]),
                description: safeStr(cols[2]),
                date: parseDateCell(cols[3]),
                time: parseTimeCell(cols[4]),
                venue: safeStr(cols[5]),
            };
        });

    // Sort ascending by date (empty dates go last)
    events.sort((a, b) => parseSortableDate(a.date) - parseSortableDate(b.date));

    return events;
}
