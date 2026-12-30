// 用 Cloudflare 官方的本機模擬器開伺服器（測試用）
import { Miniflare } from 'miniflare';
export const start = (origins, port) => new Miniflare({ modules: [{ type: 'ESModule', path: 'src/index.js' }, { type: 'ESModule', path: 'src/words.js' }], compatibilityDate: '2025-06-01', port, durableObjects: { ROOM: { className: 'Room', useSQLite: true } }, bindings: { ALLOW_ORIGINS: origins } });
