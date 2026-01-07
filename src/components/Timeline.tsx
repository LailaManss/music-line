import React from 'react';
import { Song } from '../services/apiService';
import SongTile from './SongTile';

interface TimelineProps {
  timeline: Song[];
  fixedIds: string[];
  unverifiedIds: string[];
  onInsertPending: (index: number, pendingId?: string) => void;
  onMove: (songId: string, index: number) => void;
  onCheck: (songId: string) => void;
}

const Timeline: React.FC<TimelineProps> = ({ timeline, fixedIds, unverifiedIds, onInsertPending, onMove, onCheck }) => {
  const THRESHOLD = 5; // <= THRESHOLD: keep timeline tight and centered
  const useFullWidth = timeline.length > THRESHOLD;

  const rowStyle: React.CSSProperties = useFullWidth
    ? { display: 'flex', gap: '1rem', alignItems: 'flex-start', justifyContent: 'space-between', width: '100%', overflowX: 'auto', padding: '1rem 2rem' }
    : { display: 'flex', gap: '1rem', alignItems: 'flex-start', justifyContent: 'center', width: '100%', maxWidth: 900, margin: '0 auto', padding: '1rem 2rem', overflowX: 'hidden' };

  const [hoveredInsertIndex, setHoveredInsertIndex] = React.useState<number | null>(null);
  const SHIFT = 36; // px slide amount for space

  const rowRef = React.useRef<HTMLDivElement | null>(null);
  const tileRefs = React.useRef<Array<HTMLDivElement | null>>([]);

  function calcInsertIndexFromX(clientX: number) {
    const refs = tileRefs.current.filter(Boolean) as HTMLDivElement[];
    if (refs.length === 0) return 0;
    const mids = refs.map((r) => {
      const rect = r.getBoundingClientRect();
      return rect.left + rect.width / 2;
    });

    for (let i = 0; i < mids.length; i++) {
      if (clientX < mids[i]) return i;
    }
    return refs.length;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginTop: '1rem', alignItems: 'center', width: '100%' }}>
      {/* Responsive timeline row: whole area accepts drops/clicks */}
      <div
        ref={rowRef}
        style={rowStyle}
        onDragOver={(e) => {
          e.preventDefault();
          const idx = calcInsertIndexFromX(e.clientX);
          setHoveredInsertIndex(idx);
        }}
        onDrop={(e) => {
          e.preventDefault();
          const idx = calcInsertIndexFromX(e.clientX);
          const songId = e.dataTransfer.getData('text/song');
          const pendingId = e.dataTransfer.getData('text/pending');
          if (songId) {
            onMove(songId, idx);
          } else if (pendingId) {
            onInsertPending(idx, pendingId);
          }
          setHoveredInsertIndex(null);
        }}
        onDragLeave={() => setHoveredInsertIndex(null)}
      >
        {timeline.map((song, index) => {
          const shift = hoveredInsertIndex === index ? SHIFT : hoveredInsertIndex === index + 1 ? -SHIFT : 0;

          return (
            <div
              key={song.id}
              ref={(el) => { tileRefs.current[index] = el }}
              style={{ display: 'inline-flex', verticalAlign: 'top' }}
            >
              <SongTile
                song={song}
                shift={shift}
                highlightLeft={hoveredInsertIndex === index}
                highlightRight={hoveredInsertIndex === index + 1}
                showYear={(() => {
                  const prev = timeline[index - 1];
                  const next = timeline[index + 1];
                  const okPrev = !prev || prev.year <= song.year;
                  const okNext = !next || song.year <= next.year;
                  return okPrev && okNext;
                })() || fixedIds.includes(song.id)}
                draggable={!fixedIds.includes(song.id)}
                onDragStart={(e) => {
                  e.dataTransfer.setData('text/song', song.id);
                  e.dataTransfer.effectAllowed = 'move';
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  const rect = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
                  const x = e.clientX - rect.left;
                  const sideIndex = x < rect.width / 2 ? index : index + 1;
                  setHoveredInsertIndex(sideIndex);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  const rect = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
                  const x = e.clientX - rect.left;
                  const sideIndex = x < rect.width / 2 ? index : index + 1;
                  const songId = e.dataTransfer.getData('text/song');
                  const pendingId = e.dataTransfer.getData('text/pending');

                  if (songId) {
                    onMove(songId, sideIndex);
                  } else if (pendingId) {
                    onInsertPending(sideIndex, pendingId);
                  }

                  setHoveredInsertIndex(null);
                }}
                onCheck={unverifiedIds.includes(song.id) ? () => onCheck(song.id) : undefined}
                isFixed={fixedIds.includes(song.id)}
                isFirst={index === 0}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Timeline;
