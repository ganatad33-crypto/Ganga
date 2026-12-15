import json, pathlib
F = pathlib.Path(__file__).resolve().parent.parent / 'public' / 'fonts'
kids = [
 ('ברי', '#22C55E', '#DCFCE7', [
   ('מה זה ריבאונד?', ['מסירה לחבר שקולע סל', 'תופסים את הכדור כשהזריקה לא נכנסה לסל', 'עוצרים את הזריקה של היריב'], 1, 'ריבאונד = תופסים את הכדור שלא נכנס.'),
   ('כמה נקודות שווה זריקה מחוץ לקשת?', ['נקודה אחת', '2 נקודות', '3 נקודות'], 2, 'זו השלשה! מרחוק, מאחורי הקשת.'),
   ('מי שלושת כוכבי העולם שהוזכרו בסרטון?', None, None, 'מייקל ג׳ורדן, לברון ג׳יימס וסטף קרי. רמז לכיתה: אחד מהם הוא "מלך השלשות".'),
 ]),
 ('יאיר', '#EC4899', '#FCE7F3', [
   ('איך קוראים לאיש שהמציא את הכדורסל?', ['מייקל ג׳ורדן', 'ג׳יימס נייסמית׳', 'טל ברודי'], 1, 'ג׳יימס נייסמית׳, מורה להתעמלות באמריקה.'),
   ('באיזו שנה הומצא הכדורסל?', ['1891', '1950', '2000'], 0, 'לפני יותר מ-130 שנה!'),
   ('מה הייתה התוצאה של משחק הכדורסל הראשון בהיסטוריה?', ['1:0', '50:50', '100:98'], 0, 'רק סל אחד בכל המשחק!'),
 ]),
 ('ניל', '#EAB308', '#FEF9C3', [
   ('לתוך מה זרקו את הכדור במשחק הכדורסל הראשון?', ['לתוך פח', 'לתוך סל של פירות', 'לתוך חישוק ברזל עם רשת'], 1, 'ולסל הייתה תחתית! אחרי כל סל טיפסו על סולם להוציא את הכדור.'),
   ('נכון או לא נכון: עומרי כספי המציא את הכדורסל.', ['נכון', 'לא נכון'], 1, 'את הכדורסל המציא ג׳יימס נייסמית׳. עומרי כספי הוא הישראלי הראשון ששיחק ב-NBA.'),
   ('כמה זמן נמשך כל רבע במשחק כדורסל בישראל?', ['10 דקות', '12 דקות', '20 דקות'], 0, 'יש 4 רבעים, אז כל המשחק הוא 40 דקות. ב-NBA כל רבע הוא 12 דקות.'),
 ]),
 ('ארד', '#F97316', '#FFEDD5', [
   ('באיזה כדור שיחקו במשחק הכדורסל הראשון?', ['כדור טניס', 'כדור רגל', 'כדור עף'], 1, 'כדור הכדורסל הכתום עוד לא היה קיים!'),
   ('בכמה אליפויות NBA זכה מייקל ג׳ורדן?', ['3', '6', '10'], 1, '6 אליפויות!'),
   ('במה לברון ג׳יימס הכי מצטיין?', ['הוא קלע הכי הרבה שלשות', 'הוא קלע הכי הרבה נקודות בהיסטוריה של ה-NBA', 'הוא השחקן הכי גבוה'], 1, 'הכי הרבה שלשות קלע סטף קרי.'),
 ]),
]
letters = ['א', 'ב', 'ג']
def q_html(i, q, opts, ok, note, color, soft):
    o = ''
    if opts:
        o = '<div class="opts">' + ''.join(
            f'<div class="opt{" ok" if j == ok else ""}" style="{"border-color:"+color+";background:"+soft if j==ok else ""}"><b>{letters[j]}.</b> {t}{" ✔" if j == ok else ""}</div>'
            for j, t in enumerate(opts)) + '</div>'
    else:
        o = '<div class="open">שאלה פתוחה: הכיתה עונה בקול</div>'
    return f'''<div class="q"><div class="num" style="background:{color}">{i}</div>
<div class="body"><div class="qt">{q}</div>{o}<div class="ans"><span>✅ התשובה:</span> {note}</div></div></div>'''
pages = ''
for name, color, soft, qs in kids:
    pages += f'''<section class="page">
<div class="head" style="background:{color}"><div class="ball">🏀</div><div><div class="who">השאלות של {name}</div>
<div class="sub">שעשועון "הסל הגדול" · כיתה ג׳3</div></div></div>
<div class="howto">קוראים את השאלה בקול, נותנים לכיתה לענות, ורק אז מגלים את התשובה. תשובה נכונה = זריקה לפח! 🗑️</div>
{''.join(q_html(i+1, *q, color, soft) for i, q in enumerate(qs))}
<div class="foot">🏀 בהצלחה {name}! אתה אלוף 🏆</div></section>'''
html = f'''<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><style>
@font-face{{font-family:Rubik;font-weight:700;src:url("{(F/'rubik-hebrew-700-normal.woff2').as_uri()}")}}
@font-face{{font-family:Rubik;font-weight:500;src:url("{(F/'rubik-hebrew-500-normal.woff2').as_uri()}")}}
@font-face{{font-family:RubikL;font-weight:700;src:url("{(F/'rubik-latin-700-normal.woff2').as_uri()}")}}
@page{{size:A4;margin:0}}
*{{box-sizing:border-box}}
body{{margin:0;font-family:RubikL,Rubik,sans-serif;color:#1F2937}}
.page{{width:210mm;height:296mm;padding:9mm 12mm;break-after:page;overflow:hidden;display:flex;flex-direction:column;gap:3.5mm;
 background:radial-gradient(circle at 15% 8%,#FFF7ED 0,#fff 55%)}}
.head{{display:flex;align-items:center;gap:6mm;border-radius:7mm;padding:3.5mm 7mm;color:#fff;border:1.2mm solid #1F2937;box-shadow:0 2mm 0 #1F2937}}
.ball{{font-size:14mm;line-height:1}}
.who{{font-size:11mm;font-weight:700;text-shadow:0 .8mm 0 #1F2937;-webkit-text-stroke:.5mm #1F2937;paint-order:stroke fill}}
.sub{{font-size:5.5mm;font-weight:500;margin-top:1mm}}
.howto{{font-size:4.2mm;font-weight:500;background:#F1F5F9;border-radius:4mm;padding:3mm 5mm;line-height:1.4}}
.q{{display:flex;gap:5mm;border:1mm solid #1F2937;border-radius:6mm;padding:3.5mm 5mm;background:#fff;box-shadow:0 1.5mm 0 #1F2937;flex:1;min-height:0}}
.num{{flex:none;width:14mm;height:14mm;border-radius:50%;border:1mm solid #1F2937;color:#fff;font-size:9mm;font-weight:700;display:flex;align-items:center;justify-content:center}}
.body{{flex:1;display:flex;flex-direction:column;gap:2.2mm}}
.qt{{font-size:6.6mm;font-weight:700;line-height:1.3}}
.opts{{display:flex;flex-direction:column;gap:2mm}}
.opt{{font-size:5mm;font-weight:500;border:.6mm solid #CBD5E1;border-radius:3mm;padding:1.2mm 4mm}}
.opt.ok{{border-width:.9mm;font-weight:700}}
.open{{font-size:6mm;font-weight:500;color:#475569}}
.ans{{margin-top:auto;font-size:4.4mm;font-weight:500;background:#F0FDF4;border-right:1.5mm solid #22C55E;border-radius:2mm;padding:2mm 4mm;line-height:1.4}}
.ans span{{font-weight:700}}
.foot{{text-align:center;font-size:6mm;font-weight:700}}
</style></head><body>{pages}</body></html>'''
pathlib.Path(__file__).with_name('quiz.html').write_text(html, encoding='utf-8')
