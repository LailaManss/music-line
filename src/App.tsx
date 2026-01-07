import React, { useEffect, useState, useRef } from 'react';
import Timeline from './components/Timeline';
import SongTile from './components/SongTile';
import { Song, fetchRandomSong } from './services/apiService';

const MAX_TIMELINE = 10;
const PENDING_POOL = 1; // show only one new card at a time

function App() {
  const [timeline, setTimeline] = useState<Song[]>([]);
  const [pendingSongs, setPendingSongs] = useState<Song[]>([]);
  const [fixedIds, setFixedIds] = useState<string[]>([]);
  const [unverifiedIds, setUnverifiedIds] = useState<string[]>([]);
  const [result, setResult] = useState<string | null>(null);

  const headerRef = useRef<HTMLDivElement | null>(null);
  const [headerHeight, setHeaderHeight] = useState<number>(120);

  const fetchUniqueSong = React.useCallback(async (existing: Song[], pending: Song[]) => {
    for (let i = 0; i < 12; i++) {
      const s = await fetchRandomSong();
      const exists = existing.concat(pending).some((e) => e.title === s.title && e.artist === s.artist);
      if (!exists) return s;
    }
    return await fetchRandomSong();
  }, []);

  const refillPending = React.useCallback(async (currentTimeline: Song[], currentPending: Song[]) => {
    const target = Math.max(0, Math.min(PENDING_POOL, MAX_TIMELINE - currentTimeline.length));
    const pool = [...currentPending];
    while (pool.length < target) {
      const s = await fetchUniqueSong(currentTimeline, pool);
      pool.push(s);
    }
    setPendingSongs(pool);
  }, [fetchUniqueSong]);

  // initialize: first card on timeline and a pool of pending cards
  useEffect(() => {
    (async () => {
      const first = await fetchRandomSong();
      setTimeline([first]);
      await refillPending([first], []);
    })();

    const measure = () => {
      if (headerRef.current) setHeaderHeight(headerRef.current.getBoundingClientRect().height);
    };

    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [refillPending]);

  const insertPendingAt = async (index: number, pendingId?: string) => {
    if (timeline.length >= MAX_TIMELINE) {
      setResult('⚠️ Max cards reached');
      return;
    }

    // choose pending by id or take first
    const pid = pendingId ?? pendingSongs[0]?.id;
    if (!pid) return;

    const pendingIdx = pendingSongs.findIndex((p) => p.id === pid);
    if (pendingIdx === -1) return;

    const pending = pendingSongs[pendingIdx];

    const newPending = [...pendingSongs];
    newPending.splice(pendingIdx, 1);

    const newTimeline = [...timeline];
    newTimeline.splice(index, 0, pending);

    setTimeline(newTimeline);
    setPendingSongs(newPending);

    // mark as unverified — user must press 'Check'
    setUnverifiedIds((u) => [...u, pending.id]);
    setResult(null);
  };

  const moveSong = async (songId: string, index: number) => {
    if (fixedIds.includes(songId)) return; // can't move fixed

    const from = timeline.findIndex((s) => s.id === songId);
    if (from === -1) return;

    const copy = [...timeline];
    const [item] = copy.splice(from, 1);
    const to = index > from ? index - 1 : index;
    copy.splice(to, 0, item);
    setTimeline(copy);

    // keep result cleared (no auto-check)
    setResult(null);
  };

  const checkPlacement = async (songId: string) => {
    const idx = timeline.findIndex((s) => s.id === songId);
    if (idx === -1) return;

    const placed = timeline[idx];
    const prev = timeline[idx - 1];
    const next = timeline[idx + 1];
    const okPrev = !prev || prev.year <= placed.year;
    const okNext = !next || placed.year <= next.year;

    if (okPrev && okNext) {
      setFixedIds((f) => [...f, placed.id]);
      setUnverifiedIds((u) => u.filter((id) => id !== placed.id));
      setResult('✅ Correct!');
      await refillPending(timeline, pendingSongs);
    } else {
      const newTimeline = timeline.filter((s) => s.id !== placed.id);
      setTimeline(newTimeline);
      setUnverifiedIds((u) => u.filter((id) => id !== placed.id));
      setResult('❌ Wrong order');
      await refillPending(newTimeline, pendingSongs);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'stretch' }}>
      <header ref={headerRef} style={{ padding: '1rem 2rem' }}>
        <h1 style={{ textAlign: 'center', margin: 0 }}>Music Timeline Game</h1>
      </header>

      <main style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: `calc(100vh - ${headerHeight}px)` }}>
        <div style={{ width: '100%', padding: '1rem 2rem', display: 'flex', flexDirection: 'column', height: '100%' }}>
          {pendingSongs[0] ? (
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem' }}>
              <div style={{ textAlign: 'center' }}>
                <h4 style={{ marginBottom: 8 }}>New card</h4>
                <div
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData('text/pending', pendingSongs[0].id);
                    e.dataTransfer.effectAllowed = 'move';
                  }}
                >
                  <SongTile song={pendingSongs[0]} highlighted draggable />
                </div>
              </div>
            </div>
          ) : null}

          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Timeline
              timeline={timeline}
              fixedIds={fixedIds}
              unverifiedIds={unverifiedIds}
              onInsertPending={insertPendingAt}
              onMove={moveSong}
              onCheck={checkPlacement}
            />
          </div>

          {result && <h2 style={{ textAlign: 'center', marginTop: '1rem' }}>{result}</h2>}
        </div>
      </main>
    </div>
  );
}

export default App;
