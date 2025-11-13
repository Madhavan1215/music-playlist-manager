const express = require('express');
const cors = require('cors');
const app = express();
app.use(cors());
app.use(express.json());

// --- SONG LIBRARY: 50 curated songs ---
const songLibrary = [
  // Hip Hop
  { name: "MELTDOWN", artist: "Travis Scott (feat. Drake)", duration: "4:05" },
  { name: "FE!N", artist: "Travis Scott (feat. Playboi Carti)", duration: "3:11" },
  { name: "UTOPIA", artist: "Travis Scott", duration: "3:35" },
  { name: "Too Many Nights", artist: "Metro Boomin, Don Toliver & Future", duration: "3:19" },
  { name: "Like That", artist: "Future, Metro Boomin & Kendrick Lamar", duration: "3:56" },
  { name: "Rich Baby Daddy", artist: "Drake (feat. Sexyy Red & SZA)", duration: "4:24" },
  { name: "Sprinter", artist: "Dave x Central Cee", duration: "3:12" },
  { name: "Paint The Town Red", artist: "Doja Cat", duration: "3:51" },
  { name: "HYAENA", artist: "Travis Scott", duration: "3:29" },
  { name: "Carnival", artist: "¥$ ft. Playboi Carti, Rich The Kid", duration: "4:02" },
  { name: "Stand By Me", artist: "Lil Durk feat. Morgan Wallen", duration: "2:52" },
  { name: "fukumean", artist: "Gunna", duration: "2:27" },
  { name: "Push Ups", artist: "Drake", duration: "2:44" },
  { name: "Not Like Us", artist: "Kendrick Lamar", duration: "4:34" },
  { name: "All My Life", artist: "Lil Durk (feat. J. Cole)", duration: "3:46" },
  { name: "Umbrella", artist: "Metro Boomin (feat. 21 Savage & Young Nudy)", duration: "3:48" },
  { name: "Euphoria", artist: "Kendrick Lamar", duration: "3:39" },
  { name: "Red Ruby Da Sleeze", artist: "Nicki Minaj", duration: "3:34" },
  { name: "Self Love", artist: "Metro Boomin (feat. Coi Leray)", duration: "3:48" },
  { name: "Antidote", artist: "Travis Scott", duration: "4:23" },
  { name: "Raindrops", artist: "Metro Boomin, Travis Scott", duration: "3:05" },
  { name: "Family Matters", artist: "Drake", duration: "4:14" },
  { name: "DOGTOOTH", artist: "Tyler, The Creator", duration: "3:06" },
  { name: "Flooded The Face", artist: "Lil Uzi Vert", duration: "2:28" },
  // Rock & Metal
  { name: "Basket Case", artist: "Green Day", duration: "3:01" },
  { name: "Boulevard of Broken Dreams", artist: "Green Day", duration: "4:20" },
  { name: "Enter Sandman", artist: "Metallica", duration: "5:32" },
  { name: "Master of Puppets", artist: "Metallica", duration: "8:36" },
  { name: "Do I Wanna Know?", artist: "Arctic Monkeys", duration: "4:32" },
  { name: "Why'd You Only Call Me When You're High?", artist: "Arctic Monkeys", duration: "2:41" },
  { name: "R U Mine?", artist: "Arctic Monkeys", duration: "3:22" },
  { name: "Smells Like Teen Spirit", artist: "Nirvana", duration: "5:01" },
  { name: "Another Brick in the Wall", artist: "Pink Floyd", duration: "5:35" },
  { name: "Highway to Hell", artist: "AC/DC", duration: "3:29" },
  { name: "Back In Black", artist: "AC/DC", duration: "4:15" },
  { name: "Seven Nation Army", artist: "The White Stripes", duration: "3:51" },
  { name: "Iron Man", artist: "Black Sabbath", duration: "5:56" },
  { name: "Jeremy", artist: "Pearl Jam", duration: "5:18" },
  { name: "Numb", artist: "Linkin Park", duration: "3:07" },
  { name: "In The End", artist: "Linkin Park", duration: "3:36" },
  { name: "Welcome to the Jungle", artist: "Guns N' Roses", duration: "4:32" },
  { name: "One", artist: "Metallica", duration: "7:27" },
  { name: "Paranoid", artist: "Black Sabbath", duration: "2:53" },
  { name: "Holiday", artist: "Green Day", duration: "3:52" },
  { name: "When I Come Around", artist: "Green Day", duration: "2:58" },
  { name: "I Bet You Look Good On The Dancefloor", artist: "Arctic Monkeys", duration: "2:53" },
  { name: "Bat Country", artist: "Avenged Sevenfold", duration: "5:13" },
  { name: "Thunderstruck", artist: "AC/DC", duration: "4:52" }
];

app.get('/songs', (req, res) => {
  res.json(songLibrary);
});

app.post('/songs', (req, res) => {
  const { name, artist, duration } = req.body;
  if (!name || !artist || !duration) {
    return res.status(400).json({ error: 'All fields required' });
  }
  songLibrary.push({ name, artist, duration });
  res.json({ message: 'Song added to library!' });
});

// ---- DSA playlist manager logic ----
class SongNode {
  constructor(song) {
    this.song = song;
    this.next = null;
  }
}
class PlaylistLinkedList {
  constructor() {
    this.head = null;
    this.tail = null;
    this.size = 0;
  }
  addSong(song) {
    const node = new SongNode(song);
    if (!this.head) {
      this.head = this.tail = node;
    } else {
      this.tail.next = node;
      this.tail = node;
    }
    this.size++;
  }
  removeSong(song) {
    let curr = this.head, prev = null;
    while (curr) {
      if (curr.song === song) {
        if (prev) prev.next = curr.next;
        else this.head = curr.next;
        if (curr === this.tail) this.tail = prev;
        this.size--;
        return true;
      }
      prev = curr;
      curr = curr.next;
    }
    return false;
  }
  contains(song) {
    let curr = this.head;
    while (curr) {
      if (curr.song === song) return true;
      curr = curr.next;
    }
    return false;
  }
  toArray() {
    const result = [];
    let curr = this.head;
    while (curr) {
      result.push(curr.song);
      curr = curr.next;
    }
    return result;
  }
}
const playlists = {};
const undoStack = [];
function addUndo(action) { undoStack.push(action); }

app.post('/playlists', (req, res) => {
  const { name } = req.body;
  if (!name || playlists[name])
    return res.status(400).json({ error: 'Invalid or duplicate playlist name' });
  playlists[name] = new PlaylistLinkedList();
  addUndo({ type: 'deletePlaylist', playlist: name });
  res.json({ message: `Playlist '${name}' created.` });
});
app.get('/playlists', (req, res) => {
  const result = Object.entries(playlists).map(([name, ll]) => ({ name, songs: ll.toArray() }));
  res.json(result);
});
app.post('/playlists/:name/songs', (req, res) => {
  const { name } = req.params;
  const { song } = req.body;
  if (!playlists[name]) return res.status(404).json({ error: 'Playlist not found' });
  if (!song || playlists[name].contains(song)) return res.status(400).json({ error: 'Invalid or duplicate song' });
  playlists[name].addSong(song);
  addUndo({ type: 'removeSong', playlist: name, song });
  res.json({ message: `Song '${song}' added to '${name}'.` });
});
app.delete('/playlists/:name', (req, res) => {
  const { name } = req.params;
  if (!playlists[name]) return res.status(404).json({ error: 'Playlist not found' });
  const backup = playlists[name].toArray();
  delete playlists[name];
  addUndo({ type: 'addPlaylist', playlist: name, songs: backup });
  res.json({ message: `Playlist '${name}' deleted.` });
});
app.delete('/playlists/:name/songs/:song', (req, res) => {
  const { name, song } = req.params;
  if (!playlists[name]) return res.status(404).json({ error: 'Playlist not found' });
  const removed = playlists[name].removeSong(song);
  if (!removed) return res.status(404).json({ error: 'Song not found in playlist' });
  addUndo({ type: 'addSong', playlist: name, song });
  res.json({ message: `Song '${song}' removed from '${name}'.` });
});
app.put('/playlists/:name/rename', (req, res) => {
  const { name } = req.params;
  const { newName } = req.body;
  if (!playlists[name]) return res.status(404).json({ error: 'Playlist not found' });
  if (!newName || playlists[newName]) return res.status(400).json({ error: 'Invalid or duplicate new name' });
  playlists[newName] = playlists[name];
  delete playlists[name];
  addUndo({ type: 'renamePlaylist', oldName: newName, newName: name });
  res.json({ message: `Playlist renamed to '${newName}'.` });
});
app.post('/playlists/merge', (req, res) => {
  const { sourcePlaylists, newName } = req.body;
  if (!Array.isArray(sourcePlaylists) || sourcePlaylists.length < 2)
    return res.status(400).json({ error: 'Select at least two playlists' });
  if (!newName || playlists[newName]) return res.status(400).json({ error: 'Invalid or duplicate new playlist name' });
  const mergedSet = new Set();
  for (const pname of sourcePlaylists) {
    if (!playlists[pname]) return res.status(404).json({ error: `Playlist '${pname}' not found` });
    playlists[pname].toArray().forEach(s => mergedSet.add(s));
  }
  const ll = new PlaylistLinkedList();
  for (const song of mergedSet) ll.addSong(song);
  playlists[newName] = ll;
  addUndo({ type: 'deletePlaylist', playlist: newName });
  res.json({ message: `Merged playlist '${newName}' created with ${mergedSet.size} unique songs.` });
});
app.post('/undo', (req, res) => {
  if (undoStack.length === 0) return res.status(400).json({ error: 'Nothing to undo' });
  const action = undoStack.pop();
  switch (action.type) {
    case 'deletePlaylist':
      playlists[action.playlist] = new PlaylistLinkedList();
      (action.songs || []).forEach(song => playlists[action.playlist].addSong(song));
      return res.json({ message: `Undo: recreated playlist '${action.playlist}'` });
    case 'addPlaylist':
      delete playlists[action.playlist];
      return res.json({ message: `Undo: deleted playlist '${action.playlist}'` });
    case 'addSong':
      playlists[action.playlist].removeSong(action.song);
      return res.json({ message: `Undo: removed song '${action.song}'` });
    case 'removeSong':
      playlists[action.playlist].addSong(action.song);
      return res.json({ message: `Undo: re-added song '${action.song}'` });
    case 'renamePlaylist':
      playlists[action.newName] = playlists[action.oldName];
      delete playlists[action.oldName];
      return res.json({ message: `Undo: renamed playlist back to '${action.newName}'` });
    default:
      return res.status(400).json({ error: 'Unknown undo action' });
  }
});

app.listen(5000, () => console.log('Server listening on port 5000'));
