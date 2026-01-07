import React from 'react';
import { Song } from '../services/apiService';

interface Props {
  song: Song;
  onMoveLeft?: () => void;
  onMoveRight?: () => void;
  onAddBefore?: () => void;
  onAddAfter?: () => void;
}

const SongCard: React.FC<Props> = ({ song, onMoveLeft, onMoveRight, onAddBefore, onAddAfter }) => {
  return (
    <div style={{ border: '1px solid #ddd', padding: '1rem', minWidth: 220 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
        <div>
          <button onClick={onMoveLeft} disabled={!onMoveLeft} aria-label="Move left">◀</button>
          <button onClick={onMoveRight} disabled={!onMoveRight} aria-label="Move right">▶</button>
        </div>
        <div>
          <button onClick={onAddBefore} aria-label="Add before">+ before</button>
          <button onClick={onAddAfter} aria-label="Add after">+ after</button>
        </div>
      </div>
      <h2>{song.title}</h2>
      <h3>{song.artist} ({song.year})</h3>
      {song.previewUrl ? <audio controls src={song.previewUrl}></audio> : null}
    </div>
  );
};

export default SongCard;
