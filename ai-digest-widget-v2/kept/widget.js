// Daily Hebrew digest of new AI tool features, written each morning by a scheduled task into data.json. Minimal luxury look: ivory and ink, one bronze-gold accent.
const M = Modifier, P = ColorProvider, { Normal, Medium, SemiBold, Bold } = FontWeight, DAY = 86400000;
const K = { ground: P("#FAFAF8", "#121212"), ink: P("#1A1A1A", "#F5F1E8"), soft: P("#5E5A52", "#B5AFA3"), box: P("#EFEDE7", "#1E1D1B"), accent: P("#7E6127", "#D4B36A"), onAccent: P("#FFFFFF", "#121212"), track: P("#E2DED5", "#2C2A27") };
const HOSTS = ["deepmind.google", "www.capcut.com", "openai.com", "blog.google", "techcrunch.com", "www.theverge.com", "www.google.com", "translate.google.com"];
const TOOLS = ["Claude", "OpenAI", "Gemini", "וידאו", "עריכה"];
// SYSTEM
const edge = ctx => (ctx.width < 150 || ctx.height < 130 ? 16 : 20);
const say = (text, size, weight, color, m = M, more) => Text(String(text), m, { fontSize: size, fontWeight: weight, color, letterSpacing: 0, maxLines: 1, overflow: TextOverflow.Ellipsis, ...(more?.maxLines > 1 && size < 20 ? { lineHeight: size * 1.3 } : {}), ...more });
const text = v => (typeof v === "string" ? v.trim() : "");
const safe = (url, title) => {
  const u = text(url);
  // Each source opens through Google Translate, in Hebrew. A link to any other site opens a Hebrew Google search of the title.
  if (HOSTS.some(h => u.startsWith("https://" + h + "/"))) return "https://translate.google.com/translate?sl=auto&tl=iw&u=" + encodeURIComponent(u);
  return "https://www.google.com/search?hl=iw&q=" + encodeURIComponent(title.slice(0, 120));
};
const ltr = node => CompositionLocalProvider(LocalLayoutDirection.provides(LayoutDirection.Ltr), node);
// The outlined tag: a thin gold rim, the tool's name in gold.
const tag = (name, width, size) => Box(M.width(width).heightIn({ min: size > 13 ? 30 : 24 }).border(1, K.accent, RoundedCornerShape(6)), { contentAlignment: Alignment.Center }, ltr(say(name, size, Medium, K.accent)));

widget = {
  initialState: { at: 0, items: [] }, refreshMinutes: 60,
  async load(ctx) {
    const d = storage.get("data", null), at = d && typeof d.at === "string" ? Date.parse(d.at) : NaN;
    ctx.state.at = isNaN(at) ? 0 : at;
    ctx.state.items = (d && Array.isArray(d.items) ? d.items : []).filter(p => p && text(p.title)).slice(0, 30).map((p, i) => {
      const title = text(p.title);
      return { id: i, tool: TOOLS.includes(text(p.tool)) ? text(p.tool) : "AI", title, note: text(p.note), url: safe(p.url, title) };
    });
  },
  render(ctx) {
    const W = ctx.width, H = ctx.height, f = ctx.size, s = ctx.state, n = s.items.length, E = edge(ctx), fs = ctx.fontScale;
    const age = Math.floor((ctx.now - s.at) / DAY), old = s.at > 0 && age >= 2;
    const count = (old ? (W < 300 ? "ישן · " : "לפני " + age + " ימים · ") : "") + (n ? n + " עדכונים" : "עדכוני AI");
    const lh = z => Math.round(z * 1.34);
    const lines = (v, z, room, most) => Math.min(most, Math.max(1, Math.ceil(String(v).length * 0.62 * z * fs / Math.max(room, 1))));
    const sum = a => a.reduce((x, y) => x + y, 0) * fs;
    // Head: the count in ink. In large, the share of each tool as outlined tags, the largest one filled.
    const zl = f === "small" || H < 170 ? 15 : 17, hw = W - 2 * E;
    const byTool = TOOLS.concat("AI").map(t => [t, s.items.filter(p => p.tool === t).length]).filter(([, c]) => c > 0);
    const shares = f === "large" && n > 0 && H >= 300;
    const sh = shares ? 12 + 10 + 8 + Math.max(36, 13 * 1.34 * 2 * fs + 8) : 0;
    const headH = E + lh(zl) * lines(count, zl, hw, 2) + sh + 12;
    // Rows: the tag beside the title where the row is wide, over it where it is narrow, none in the least cells. Hairlines part them.
    const low = H < 160, cw = low ? Math.round(count.length * 0.62 * zl * fs + 12) : 0, rw0 = W - 2 * E - cw, notes = f === "large" && H >= 480;
    const geo = z => { const beside = rw0 >= 280, bare = rw0 < 120 || low, tw = Math.round((z > 13 ? 76 : 66) * Math.min(fs, 1.3)), th = bare ? 0 : Math.max(z > 13 ? 30 : 24, z * 1.4 * fs), rw = beside ? rw0 - tw - 12 : rw0; return { z, beside, bare, tw, th, rw }; };
    const rowsAt = g => s.items.map(p => { const t = lh(g.z) * lines(p.title, g.z, g.rw, 6) + (notes && p.note ? 4 + lh(g.z) * lines(p.note, g.z, g.rw, 4) : 0); return 13 + (g.beside ? Math.max(g.th, t) : g.bare ? t : g.th + 4 + t); });
    const room = low ? H - 16 : H - headH * fs - 8;
    const g15 = geo(15), g = !low && (f === "wide" || f === "large") && sum(rowsAt(g15).slice(0, 2)) <= room ? g15 : geo(13), ph = rowsAt(g);
    let k = 1; while (k < ph.length && sum(ph.slice(0, k + 1)) <= room) k++;
    const share = sum(ph.slice(0, k)) / fs;
    const title = p => say(p.title, g.z, Normal, K.ink, M.fillMaxWidth(), { maxLines: 6 });
    const note = p => notes && p.note ? say(p.note, g.z, Normal, K.soft, M.fillMaxWidth().padding({ top: 4 }), { maxLines: 4 }) : null;
    const body = p => g.beside
      ? Row(M.fillMaxWidth().padding({ horizontal: 12 }), { verticalAlignment: Alignment.CenterVertically, horizontalArrangement: Arrangement.spacedBy(12) }, tag(p.tool, g.tw, g.z), Column(M.weight(1), title(p), note(p)))
      : Column(M.fillMaxWidth().padding({ horizontal: 12 }), { verticalArrangement: Arrangement.spacedBy(4) }, g.bare ? null : tag(p.tool, g.tw, g.z), title(p), note(p));
    const row = (i, p) => Column(M.fillMaxWidth().fillParentMaxHeight(ph[i] / share).clickable(openUrl(p.url)).semantics({ contentDescription: p.tool + ", " + p.title }),
      HorizontalDivider(M.padding({ horizontal: 12 }), { thickness: 1, color: i ? K.track : Color.Transparent }),
      Box(M.weight(1).fillMaxWidth(), { contentAlignment: Alignment.CenterStart }, body(p)));
    const empty = m => Box(m.padding({ horizontal: E, bottom: E }), { contentAlignment: Alignment.CenterStart },
      say(s.at ? "מחר בבוקר יש עוד" : "התקציר הראשון מגיע בבוקר", g.z, Normal, K.soft, M, { maxLines: 3 }));
    const list = m => n ? LazyColumn(m.padding({ horizontal: E - 12, bottom: 8 }), itemsIndexed(s.items, { key: (i, p) => "i" + p.id }, row)) : empty(m);
    const chip = ([t, c], lit) => Column(M.weight(1).heightIn({ min: 36 }).then(lit ? M.background(K.accent, RoundedCornerShape(6)) : M.border(1, K.track, RoundedCornerShape(6))).padding({ vertical: 4 }), { horizontalAlignment: Alignment.CenterHorizontally, verticalArrangement: Arrangement.Center },
      ltr(say(t, 13, Medium, lit ? K.onAccent : K.ink)), say(String(c), 13, Normal, lit ? K.onAccent : K.soft, M, { fontFeatureSettings: "tnum" }));
    const most = Math.max(...byTool.map(([, c]) => c));
    const lead = Column(M.padding({ horizontal: E, top: E, bottom: 12 }),
      say(count, zl, SemiBold, K.ink, M, { maxLines: 2 }),
      shares ? Column(M.fillMaxWidth().padding({ top: 12 }), Row(M.fillMaxWidth().height(10), { horizontalArrangement: Arrangement.spacedBy(4) }, byTool.slice(0, 5).map(([t, c]) => Box(M.weight(c).fillMaxHeight().background(c === most ? K.accent : K.track, CircleShape))))) : null,
      shares ? Row(M.fillMaxWidth().padding({ top: 8 }), { horizontalArrangement: Arrangement.spacedBy(8) }, byTool.slice(0, 5).map(b => chip(b, b[1] === most))) : null);
    return CompositionLocalProvider(LocalLayoutDirection.provides(LayoutDirection.Rtl),
      Surface({ color: K.ground, contentColor: K.ink }, low
        ? Row(M.fillMaxSize().padding({ vertical: 8 }), { verticalAlignment: Alignment.CenterVertically }, say(count, zl, SemiBold, K.ink, M.padding({ start: E })), list(M.weight(1).fillMaxHeight()))
        : Column(M.fillMaxSize(), lead, list(M.weight(1).fillMaxWidth()))));
  },
};
