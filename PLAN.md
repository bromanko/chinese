# Project Plan: Pinyin-to-Speech Web App (Mandarin)

## Goal
Build a local web application that allows the user to type Mandarin sentences using numbered Pinyin (e.g., "ni3 hao3"), converts them to proper accented Pinyin (e.g., "nǐ hǎo") and potentially Hanzi, and plays back the correct pronunciation via audio.

## Tech Stack
- **Runtime:** Bun (JavaScript/TypeScript runtime)
- **Backend Framework:** Hono (Fast, lightweight web standard framework for Bun)
- **Frontend:** HTML/CSS/TypeScript (Vanilla or lightweight)
- **Language:** TypeScript
- **Key Libraries (Tentative):**
    - `pinyin-pro` or similar (for Pinyin/Hanzi conversion)
    - `google-tts-api` (for generating audio URLs)

## MVP Features
1.  **Input Interface:** Text area to type space-separated numbered pinyin (e.g., `wo3 xi3 huan1 bing1 qi2 lin2`).
2.  **Visual Feedback:**
    - **Accented Pinyin:** Displays `wǒ xǐ huan bīng qí lín`.
    - **Hanzi (Optional/Best Guess):** Displays `我喜欢冰淇淋` (Useful for TTS context).
3.  **Audio Playback:** Button to read the sentence aloud using a Mandarin voice engine.
4.  **History:** (Optional) List of recently generated sentences.

## Architecture
- **Server:** `server.ts` running on Bun. Handles API requests.
- **Client:** `index.html` served by the backend.
- **API Endpoints:**
    - `GET /` -> Serves the UI.
    - `POST /api/process` -> Input: `{ text: "ni3 hao3" }`, Output: `{ pinyin: "nǐ hǎo", hanzi: "你好", audio: "<url>" }`

## Development Steps
1.  **Project Setup:** Initialize Bun project, install Hono and types.
2.  **Core Logic:** Implement function to convert "Numbered Pinyin" -> "Accented Pinyin".
3.  **Audio Integration:** Integrate TTS library to generate audio links for the text.
4.  **Web Server:** Set up Hono to serve static files and the API.
5.  **UI Construction:** Build a clean, modern interface for typing and listening.
