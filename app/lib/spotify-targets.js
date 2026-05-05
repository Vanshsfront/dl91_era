// Hand-edited source of truth for the fetch script (scripts/fetch-oembed.mjs).
// Drop real Spotify URLs in here, run `node scripts/fetch-oembed.mjs`,
// and it overwrites app/lib/albums.js, app/lib/crew.js plus public/albums/* and public/artists/*.

export const ALBUM_URLS = [
  // TODO: drop the Spotify URL for the 2026 single "Studio" here, then re-run
  // scripts/fetch-oembed.mjs and remove the EXTRA_ALBUMS entry in
  // app/components/MusicSection.js. Cover already saved at public/albums/studio.jpg.
  // { url: 'https://open.spotify.com/album/<TODO>', kind: 'SINGLE', year: '2026', artist: 'DL91 Era' },
  { url: 'https://open.spotify.com/album/2Jc0evKv7asNZMx32rQHrF', kind: 'MIXTAPE', year: '2025', artist: 'Seedhe Maut, Hurricane & DL91 Era' },
  { url: 'https://open.spotify.com/album/0WzUC2dO7D0VZFisepYYoX', kind: 'ALBUM',   year: '2025', artist: 'OG Lucifer' },
  { url: 'https://open.spotify.com/album/4ExHU09Dr942R13gMN3JA3', kind: 'ALBUM',   year: '2023', artist: 'Bhaskar, Lil Bhavi & OG Lucifer' },
  { url: 'https://open.spotify.com/album/23LRKNGlqMMAZ9yaIHmf2s', kind: 'ALBUM',   year: '2024', artist: 'Seedhe Maut' },
  { url: 'https://open.spotify.com/album/6Mwca6sXGKb25VkAc1e6X3', kind: 'EP',      year: '2024', artist: 'Seedhe Maut' },
  { url: 'https://open.spotify.com/album/71aMemJbFvKZvb1PBrIeTi', kind: 'ALBUM',   year: '2023', artist: 'Seedhe Maut' },
  { url: 'https://open.spotify.com/album/5bRRzI1xuiNAAjdSCg5bnO', kind: 'ALBUM',   year: '2022', artist: 'Seedhe Maut' },
  { url: 'https://open.spotify.com/album/16PSZwABl4VFJvfDFOPOoB', kind: 'ALBUM',   year: '2019', artist: 'Seedhe Maut' },
  { url: 'https://open.spotify.com/album/2t0NHbEYQsYxvrpn0e3DCV', kind: 'SINGLE',  year: '2024', artist: 'Seedhe Maut' },
];

export const ARTIST_URLS = [
  { url: 'https://open.spotify.com/artist/2oBG74gAocPMFv6Ij9ykdo', tag: 'FOUNDERS',         role: 'ARTIST',   desc: 'Delhi hip-hop duo, founders of DL91 label.' },
  { url: 'https://open.spotify.com/artist/3mWqCmX0xuzBJN648XSBrE', tag: 'CORE',             role: 'ARTIST',   desc: 'Official DL91 Era collective artist account.' },
  { url: 'https://open.spotify.com/artist/4JZ2uZ41sx2hqx7TcwM18g', tag: 'CORE / RAPPERS',   role: 'ARTIST',   desc: 'Delhi rapper, DL91 crew, autotuned trap-leaning.' },
  { url: 'https://open.spotify.com/artist/1IbSPJLkIqkDmIoyysS3Vn', tag: 'CORE / RAPPERS',   role: 'ARTIST',   desc: 'Delhi rapper, DL91 crew, deep-toned cadence.' },
  { url: 'https://open.spotify.com/artist/6kT18gnkVrCz8xJQcrib7L', tag: 'CORE / RAPPERS',   role: 'ARTIST',   desc: 'Delhi rapper, DL91 crew, gritty street verses.' },
  { url: 'https://open.spotify.com/artist/6WZbxCOTFeEqJHpcZYgDiG', tag: 'CORE / RAPPERS',   role: 'ARTIST',   desc: 'Delhi rapper, DL91 crew, theatrical delivery.' },
  { url: 'https://open.spotify.com/artist/6OvPeLnrLk4v7X7tmjnOiO', tag: 'PRODUCER',         role: 'PRODUCER', desc: 'Producer behind DL91 FM, frequent Seedhe Maut collaborator.' },
  // TODO: add GhAatak's Spotify artist URL here, then re-run scripts/fetch-oembed.mjs
  // and remove the EXTRA_CREW entry in app/components/CrewSection.js.
  // { url: 'https://open.spotify.com/artist/<TODO>', tag: 'CORE / RAPPERS', role: 'ARTIST', desc: 'Delhi rapper, DL91 crew.' },
];
