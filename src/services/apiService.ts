
export interface Song {
  id: string;
  title: string;
  artist: string;
  year: number;
  previewUrl?: string;
}

const sampleSongs = [
  { title: 'Bohemian Rhapsody', artist: 'Queen', year: 1975 },
  { title: 'Billie Jean', artist: 'Michael Jackson', year: 1982 },
  { title: 'Smells Like Teen Spirit', artist: 'Nirvana', year: 1991 },
  { title: 'Like a Rolling Stone', artist: 'Bob Dylan', year: 1965 },
  { title: 'Hey Jude', artist: 'The Beatles', year: 1968 },
];

export async function fetchRandomSong(): Promise<Song> {
  const pick = sampleSongs[Math.floor(Math.random() * sampleSongs.length)];
  return {
    id: `${Date.now()}-${Math.floor(Math.random() * 10000)}`,
    title: pick.title,
    artist: pick.artist,
    year: pick.year,
    previewUrl: '',
  };
} 
