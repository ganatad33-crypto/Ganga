# הוראות לפרויקט

## "פלאגין המשחקים" (gamedev)

כשהמשתמש אומר "פלאגין המשחקים", "הפלאגין החדש", "הפלאגין שהתקנו", "gamedev" או מבקש
"לייצר/לבנות משחק" — הכוונה ל-**awesome-gamedev-agent-skills**: ה-router ו-79 סקילים
לפיתוח משחקים, מותקנים ב-`.claude/skills/` (מקור: github.com/gamedev-skills/awesome-gamedev-agent-skills).

מה לעשות:
1. להפעיל קודם את הסקיל `router`. הוא מזהה את המנוע ואת סוג המשימה ובוחר 2–3 סקילים מתאימים.
2. לקרוא את הסקילים שה-router בחר ורק אז לכתוב קוד.
3. הפרויקט הזה הוא אתר ווב (`index.html`, `js/`), אז ברירת המחדל היא מנועי ווב:
   Phaser (`phaser-core`, `phaser-arcade-physics`), PixiJS (`pixijs-rendering`) או three.js
   (`threejs-*`), אלא אם המשתמש ביקש מנוע אחר.
