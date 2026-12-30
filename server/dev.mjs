// 本機測試用：在 8790 開一台
import { start } from './mf.mjs';
await start('http://localhost:8765', 8790).ready; console.log('ready');
