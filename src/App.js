import React, { useEffect, useState } from 'react';

// Montserrat for heading, Quicksand for rest
if (!document.getElementById('montserrat-font')) {
  const link = document.createElement('link');
  link.id = 'montserrat-font';
  link.rel = 'stylesheet';
  link.href = 'https://fonts.googleapis.com/css2?family=Montserrat:wght@900;700;500&family=Quicksand:wght@500;700&display=swap';
  document.head.appendChild(link);
}

const gradientBg = 'linear-gradient(135deg, #eceafe 0%, #b7e6d2 100%)';
const styles = {
  bodyBg: { minHeight: '100vh', width: '100vw', background: gradientBg, position: 'fixed', top: 0, left: 0, zIndex: -1 },
  container: { maxWidth: 1200, margin: '40px auto', fontFamily: "'Quicksand', sans-serif", background: 'transparent', minHeight: '100vh', padding: 0 },
  heading: {
    textAlign: 'center',
    color: '#402667',
    fontWeight: 900,
    fontFamily: "'Montserrat', 'Circular', Arial, sans-serif",
    fontSize: 64,
    letterSpacing: 3,
    marginBottom: '26px',
    marginTop: 18
  },
  undoRow: { textAlign: 'center', margin: '0 0 44px 0' },
  gridRow: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '38px', marginBottom: '38px', justifyContent: 'center', alignItems: 'stretch' },
  section: { padding: '26px 32px', borderRadius: 25, background: '#fff', minHeight: 240, minWidth: 370, flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', boxShadow: '0 3px 20px #bcd3e642' },
  label: { fontWeight: 700, color: '#3b2d5c', marginRight: 10, fontSize: 16 },
  input: { padding: '11px 15px', borderRadius: 16, border: '2px solid #d1b5ea', marginBottom: 16, fontSize: 16, outline: 'none', background: '#f6f5fc', width: 250, boxSizing: 'border-box' },
  select: { padding: '11px 15px', borderRadius: 16, border: '2px solid #b7e6d2', marginBottom: 16, fontSize: 16, outline: 'none', background: '#f6f5fc', width: 250, boxSizing: 'border-box' },
  button: { padding: '12px 34px', background: 'linear-gradient(90deg,#9face6 0%,#74d0c0 100%)', color: '#312151', border: 'none', fontWeight: 700, fontSize: 18, borderRadius: 20, cursor: 'pointer', marginTop: 6, marginBottom: 6, transition: 'transform .1s' },
  buttonSecondary: { padding: '7px 15px', fontSize: 14, borderRadius: 16, border: 'none', background: 'linear-gradient(90deg,#fdc8e6 0%,#a1fff0 100%)', color: '#600a70', fontWeight: 700, marginLeft: 16, cursor: 'pointer' },
  list: { listStyle: 'none', paddingLeft: 0, margin: '0 0 8px 0', width: 270 },
  listItem: { padding: 11, marginBottom: 8, borderRadius: 14, background: '#f6f5fc', display: 'flex', alignItems: 'center', justifyContent: 'space-between', boxShadow: '0 2px 12px #ecd9f746' },
  checkboxLabel: { marginRight: 16, fontSize: 15, color: '#644a8d' }
};

export default function App() {
  const [playlists, setPlaylists] = useState([]);
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [selectedPlaylist, setSelectedPlaylist] = useState('');
  const [newSong, setNewSong] = useState('');
  const [librarySongs, setLibrarySongs] = useState([]);
  const [renameFrom, setRenameFrom] = useState('');
  const [renameTo, setRenameTo] = useState('');
  const [mergePlaylists, setMergePlaylists] = useState([]);
  const [mergeName, setMergeName] = useState('');
  const [message, setMessage] = useState('');
  const [newLibSongName, setNewLibSongName] = useState('');
  const [newLibSongArtist, setNewLibSongArtist] = useState('');
  const [newLibSongDuration, setNewLibSongDuration] = useState('');

  useEffect(() => {
    fetch('http://localhost:5000/playlists').then(res => res.json()).then(setPlaylists);
  }, [message]);
  useEffect(() => {
    fetch('http://localhost:5000/songs').then(res => res.json()).then(setLibrarySongs);
  }, []);

  const clearMessage = () => setTimeout(() => setMessage(''), 4000);
  const postJSON = (url, data, method = 'POST') =>
    fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).then(res => res.json());

  const addPlaylist = () => {
    if (!newPlaylistName.trim()) {
      setMessage('Please enter playlist name'); clearMessage(); return;
    }
    postJSON('http://localhost:5000/playlists', { name: newPlaylistName.trim() })
      .then(res => {
        setMessage(res.message || res.error);
        if (res.message) setNewPlaylistName('');
        clearMessage();
      });
  };

  const addSong = () => {
    if (!selectedPlaylist) { setMessage('Select playlist'); clearMessage(); return; }
    if (!newSong.trim()) { setMessage('Select a song'); clearMessage(); return; }
    const songObj = JSON.parse(newSong);
    postJSON(
      `http://localhost:5000/playlists/${selectedPlaylist}/songs`,
      { song: `${songObj.name} by ${songObj.artist} [${songObj.duration}]` }
    ).then(res => {
      setMessage(res.message || res.error);
      if (res.message) setNewSong('');
      clearMessage();
    });
  };

  const addLibrarySong = () => {
    if (!newLibSongName.trim() || !newLibSongArtist.trim() || !newLibSongDuration.trim()) {
      setMessage('Please enter all fields'); clearMessage(); return;
    }
    fetch('http://localhost:5000/songs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newLibSongName.trim(), artist: newLibSongArtist.trim(), duration: newLibSongDuration.trim() })
    }).then(res => res.json()).then(res => {
      setMessage(res.message || res.error);
      setNewLibSongName(''); setNewLibSongArtist(''); setNewLibSongDuration('');
      fetch('http://localhost:5000/songs')
        .then(res => res.json())
        .then(songs => setLibrarySongs([{ name: newLibSongName, artist: newLibSongArtist, duration: newLibSongDuration }, ...songs.filter(s => (
          !(s.name === newLibSongName && s.artist === newLibSongArtist && s.duration === newLibSongDuration)
        ))])); // Put the new song at the top
      clearMessage();
    });
  };

  const deletePlaylist = name => { fetch(`http://localhost:5000/playlists/${name}`, { method: 'DELETE' }).then(res => res.json()).then(res => { setMessage(res.message || res.error); clearMessage(); }); };
  const deleteSong = (playlist, song) => { fetch(`http://localhost:5000/playlists/${playlist}/songs/${encodeURIComponent(song)}`, { method: 'DELETE' }).then(res => res.json()).then(res => { setMessage(res.message || res.error); clearMessage(); }); };
  const renamePlaylist = () => { if (!renameFrom.trim() || !renameTo.trim()) { setMessage('Fill both rename fields'); clearMessage(); return; } postJSON(`http://localhost:5000/playlists/${renameFrom.trim()}/rename`, { newName: renameTo.trim() }, 'PUT').then(res => { setMessage(res.message || res.error); if (res.message) { setRenameFrom(''); setRenameTo(''); } clearMessage(); }); };
  const toggleMerge = name => { setMergePlaylists(prev => prev.includes(name) ? prev.filter(n => n !== name) : [...prev, name]); };
  const merge = () => { if (mergePlaylists.length < 2) { setMessage('Select at least two playlists to merge'); clearMessage(); return; } if (!mergeName.trim()) { setMessage('Enter a name for merged playlist'); clearMessage(); return; } postJSON('http://localhost:5000/playlists/merge', { sourcePlaylists: mergePlaylists, newName: mergeName.trim() }).then(res => { setMessage(res.message || res.error); if (res.message) { setMergePlaylists([]); setMergeName(''); } clearMessage(); }); };
  const undo = () => { fetch('http://localhost:5000/undo', { method: 'POST' }).then(res => res.json()).then(res => { setMessage(res.message || res.error); clearMessage(); }); };

  return (
    <>
      <div style={styles.bodyBg}></div>
      <div style={styles.container}>
        <h1 style={styles.heading}>Playlist Manager</h1>
        <div style={styles.undoRow}>
          <button style={{ ...styles.button, fontSize: 22, borderRadius: 24, padding: '14px 44px', boxShadow: '0 2px 12px #bcd3e652' }} onClick={undo}>Undo Last Action</button>
        </div>
        {/* 1. Add Song to Library + Add Playlist */}
        <div style={styles.gridRow}>
          <section style={styles.section}>
            <h2>Add New Song to Library</h2>
            <input style={styles.input} value={newLibSongName} onChange={e => setNewLibSongName(e.target.value)} placeholder="Song Name" />
            <input style={styles.input} value={newLibSongArtist} onChange={e => setNewLibSongArtist(e.target.value)} placeholder="Artist" />
            <input style={styles.input} value={newLibSongDuration} onChange={e => setNewLibSongDuration(e.target.value)} placeholder="Duration (e.g. 3:30)" />
            <button style={styles.button} onClick={addLibrarySong}>Add Song to Library</button>
          </section>
          <section style={styles.section}>
            <h2>Add Playlist</h2>
            <input style={styles.input} value={newPlaylistName} onChange={e => setNewPlaylistName(e.target.value)} placeholder="New playlist name" />
            <button style={styles.button} onClick={addPlaylist}>Add Playlist</button>
          </section>
        </div>
        {/* 2. Add Song to Playlist + Rename Playlist */}
        <div style={styles.gridRow}>
          <section style={styles.section}>
            <h2>Add Song to Playlist</h2>
            <select style={styles.select} value={selectedPlaylist} onChange={e => setSelectedPlaylist(e.target.value)}>
              <option value="">Select playlist</option>
              {playlists && Array.isArray(playlists) && playlists.map(pl =>
                <option key={pl.name} value={pl.name}>{pl.name}</option>
              )}
            </select>
            <select style={styles.input} value={newSong} onChange={e => setNewSong(e.target.value)}>
              <option value="">Select a song from library</option>
              {librarySongs.map(song =>
                <option key={song.name + song.artist} value={JSON.stringify(song)}>
                  {song.name} — {song.artist} [{song.duration}]
                </option>
              )}
            </select>
            <button style={styles.button} onClick={addSong}>Add Song</button>
          </section>
          <section style={styles.section}>
            <h2>Rename Playlist</h2>
            <input style={styles.input} value={renameFrom} onChange={e => setRenameFrom(e.target.value)} placeholder="Old name" />
            <input style={styles.input} value={renameTo} onChange={e => setRenameTo(e.target.value)} placeholder="New name" />
            <button style={styles.button} onClick={renamePlaylist}>Rename</button>
          </section>
        </div>
        {/* 3. Merge Playlists + Your Playlists */}
        <div style={styles.gridRow}>
          <section style={styles.section}>
            <h2>Merge Playlists</h2>
            <div>
              {playlists && Array.isArray(playlists) && playlists.map(pl => (
                <label key={pl.name} style={styles.checkboxLabel}>
                  <input type="checkbox" checked={mergePlaylists.includes(pl.name)} onChange={() => toggleMerge(pl.name)} />
                  {pl.name}
                </label>
              ))}
            </div>
            <input style={styles.input} value={mergeName} onChange={e => setMergeName(e.target.value)} placeholder="Merged playlist name" />
            <button style={styles.button} onClick={merge}>Merge</button>
          </section>
          <section style={styles.section}>
            <h2>Your Playlists</h2>
            {playlists.length === 0 && <p>No playlists available.</p>}
            {playlists && Array.isArray(playlists) && playlists.map(pl => (
              <div key={pl.name}>
                <h3>
                  {pl.name}
                  <button style={styles.buttonSecondary} onClick={() => deletePlaylist(pl.name)}>Delete Playlist</button>
                </h3>
                {pl.songs.length === 0 && <p>No songs</p>}
                <ul style={styles.list}>
                  {pl.songs.map(song => (
                    <li key={song} style={styles.listItem}>
                      {song}
                      <button style={styles.buttonSecondary} onClick={() => deleteSong(pl.name, song)}>X</button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </section>
        </div>
        {message && <p style={{ textAlign: 'center', fontWeight: 600 }}>{message}</p>}
      </div>
    </>
  );
}
