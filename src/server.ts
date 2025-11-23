import { Hono } from 'hono';
import { serveStatic } from 'hono/bun';
import { getAudioUrl } from 'google-tts-api';
import { convertToneNumbersToMarks } from './utils';

const app = new Hono();

async function pinyinToHanzi(pinyin: string): Promise<string> {
    // Remove spaces and numbers for better phrase matching (e.g., "ni3 hao3" -> "nihao")
    // Google Input Tools expects raw pinyin without tone numbers.
    const input = pinyin.replace(/\s+/g, '').replace(/\d/g, '');
    
    const url = `https://inputtools.google.com/request?text=${encodeURIComponent(input)}&itc=zh-t-i0-pinyin&num=1&ie=utf-8&oe=utf-8`;
    
    try {
        const res = await fetch(url);
        const data = await res.json() as any;
        // Response format: ["SUCCESS", [ [ "input", ["suggestion1", "suggestion2"], ... ] ] ]
        if (data[0] === 'SUCCESS' && data[1] && data[1][0] && data[1][0][1]) {
            return data[1][0][1][0]; // Return first suggestion
        }
    } catch (e) {
        console.error("Input Tools API Error:", e);
    }
    return "";
}

// API Route
app.post('/api/process', async (c) => {
  const body = await c.req.json();
  const rawText = body.text || "";
  
  // Split by newlines and filter empty lines
  const lines = rawText.split('\n').map((l: string) => l.trim()).filter((l: string) => l.length > 0);

  const segments = await Promise.all(lines.map(async (line: string) => {
      // 1. Convert to accented pinyin
      const accentedPinyin = convertToneNumbersToMarks(line);

      // 2. Get Hanzi
      const hanzi = await pinyinToHanzi(line);

      // 3. Generate Audio URL
      const textForAudio = hanzi || accentedPinyin;
      let audioUrl = '';
      try {
          audioUrl = getAudioUrl(textForAudio, {
            lang: 'zh-CN',
            slow: false,
            host: 'https://translate.google.com',
          });
      } catch (e) {
          console.error("TTS Error", e);
      }

      return {
          original: line,
          pinyin: accentedPinyin,
          hanzi: hanzi,
          audio: audioUrl
      };
  }));

  return c.json({ segments });
});

// Serve frontend
app.use('/*', serveStatic({ root: './src/public' }));

export default {
    port: 3000,
    hostname: '0.0.0.0',
    fetch: app.fetch,
};
