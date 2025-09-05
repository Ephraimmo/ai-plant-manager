import path from 'path';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    return {
      define: {
        'process.env.API_KEY': JSON.stringify('AIzaSyB-T39eQaW2UvUW1TmeQcW2D1dXKDqiYfo'),
        'process.env.GEMINI_API_KEY': JSON.stringify('AIzaSyB-T39eQaW2UvUW1TmeQcW2D1dXKDqiYfo')
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});
