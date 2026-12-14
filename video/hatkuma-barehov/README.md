# התקומה ברחוב – קליפ מילים (Remotion)

סרטון אנכי 1080×1920: התמונות מ-Dreamina, כתוביות קריוקי מתוזמנות לשיר, ומושן גרפיק.

- `src/Video.tsx` – הקומפוזיציה (רקע, תמונות + אפקטים, כותרת, אקולייזר, כתוביות)
- `src/data.json` – תזמוני מילים, שוטים, ביטים וספקטרום (נוצר ע"י `build.py`)
- `tx.py` – תמלול עם faster-whisper; `build.py` – יישור המילים מ-`lyrics.txt` לתמלול ובניית השוטים על הביט

שחזור (קודם `python3 cards.py` ו-`python3 tail_audio.py` לבניית הכרטיסים ושמע הסיום `public/song_ext.wav`):

    npm install
    npx remotion render src/index.ts main out.mp4 --crf=17 --audio-bitrate=320k
