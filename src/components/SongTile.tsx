import React from 'react';
import { Song } from '../services/apiService';

interface SongTileProps {
  song: Song;
  highlighted?: boolean;
  showYear?: boolean;
  draggable?: boolean;
  onDragStart?: (e: React.DragEvent<HTMLDivElement>) => void;
  onCheck?: () => void;
  onDragOver?: (e: React.DragEvent<HTMLDivElement>) => void;
  onDrop?: (e: React.DragEvent<HTMLDivElement>) => void;
  onLeftDrop?: (e: React.DragEvent<HTMLDivElement>) => void;
  onRightDrop?: (e: React.DragEvent<HTMLDivElement>) => void;
  onLeftDragOver?: (e: React.DragEvent<HTMLDivElement>) => void;
  onRightDragOver?: (e: React.DragEvent<HTMLDivElement>) => void;
  highlightLeft?: boolean;
  highlightRight?: boolean;
  shift?: number; // px to shift horizontally (positive = right)
  isFixed?: boolean;
  isFirst?: boolean;
}

const SongTile: React.FC<SongTileProps> = ({ song, highlighted, showYear, draggable, onDragStart, onCheck, onDragOver, onDrop, shift = 0, highlightLeft, highlightRight, isFixed, isFirst, onLeftDrop, onRightDrop, onLeftDragOver, onRightDragOver }) => {
  const cls = ['song-tile', highlighted ? 'highlighted' : '', isFixed ? 'fixed' : '', isFirst ? 'first' : ''].join(' ').trim();

  return (
    <div
      className={cls}
      draggable={draggable}
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDrop={onDrop}
      style={{
        position: 'relative',
        transform: `translateX(${shift}px)`,
      }}
    >
      {/* Left overlay accepts drops on left half (pointer-events none so clicks pass through) */}
      <div
        onDragOver={(e) => { e.preventDefault(); if (onLeftDragOver) onLeftDragOver(e); }}
        onDrop={(e) => { e.preventDefault(); if (onLeftDrop) onLeftDrop(e); }}
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          bottom: 0,
          width: '50%',
          background: highlightLeft ? 'rgba(170,200,255,0.12)' : 'transparent',
          pointerEvents: 'none',
        }}
      />

      {/* Right overlay accepts drops on right half */}
      <div
        onDragOver={(e) => { e.preventDefault(); if (onRightDragOver) onRightDragOver(e); }}
        onDrop={(e) => { e.preventDefault(); if (onRightDrop) onRightDrop(e); }}
        style={{
          position: 'absolute',
          right: 0,
          top: 0,
          bottom: 0,
          width: '50%',
          background: highlightRight ? 'rgba(170,200,255,0.12)' : 'transparent',
          pointerEvents: 'none',
        }}
      />

      <div className="song-title" style={{ width: '100%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{song.title}</div>
      <div className="song-artist" style={{ width: '100%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{song.artist}</div>
      {showYear ? <div className="song-year">{song.year}</div> : null}
      {onCheck ? (
        <button className="check-button" onClick={onCheck} aria-label="Check placement">
          Check
        </button>
      ) : null}
    </div>
  );
};

export default SongTile;
