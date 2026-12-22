// The shareable-radar bundle (2026-12-17): built into public/radar-share.js
// (vite.radar-share.config.js), NOT app.js. The app loads it only when a
// /u/:handle page opens or a person shares their Skillmap as a PNG
// (src/utils/radar-share-gate.js holds the path and the global).
//
// window.SQLQuestRadarShare:
//   PublicProfile           the /u/:handle page component (React is the app's)
//   copyOrDownloadRadarPng  the 1200×630 PNG, clipboard first, else download
import PublicProfile from '../components/PublicProfile.jsx';
import { copyOrDownloadRadarPng } from '../utils/radar-export.js';

if (typeof window !== 'undefined') {
  window.SQLQuestRadarShare = { PublicProfile, copyOrDownloadRadarPng };
}
