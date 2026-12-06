import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// ai-chatbot's address and route prefix (its API_PREFIX).
// 127.0.0.1, not localhost: Node may resolve localhost to ::1 and ai-chatbot listens on IPv4.
// const AI_URL = process.env.AI_URL || 'http://127.0.0.1:5090';
const AI_URL = process.env.AI_URL || 'http://3.111.58.221:5090';
const API_PREFIX = process.env.VITE_API_PREFIX || '/irrl/ai';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5174,
    // Same origin in dev: the browser talks to Vite, Vite forwards the signaling to
    // ai-chatbot. Voice itself goes straight to ai-chatbot over WebRTC.
    proxy: { [API_PREFIX]: AI_URL },
  },
});
