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
  const text = body.text || "";
  
  // 1. Convert to accented pinyin (e.g., ni3 -> nǐ)
  const accentedPinyin = convertToneNumbersToMarks(text);

  // 2. Get Hanzi (Best Guess)
  const hanzi = await pinyinToHanzi(text);

  // 3. Generate Audio URL (Prefer Hanzi if available, else Pinyin)
  // Using a possibly blocked host, but client-side fallback handles failures.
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

  return c.json({
    pinyin: accentedPinyin,
    hanzi: hanzi,
    audio: audioUrl
  });
});

// Serve frontend
app.use('/*', serveStatic({ root: './src/public' }));

export default {
    port: 3000,
    hostname: '0.0.0.0',
    fetch: app.fetch,
};
