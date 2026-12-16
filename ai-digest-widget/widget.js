// Daily Hebrew digest of new AI tool features, written each morning by a scheduled task into data.json.
const M = Modifier, P = ColorProvider, { Normal, SemiBold, Bold } = FontWeight, DAY = 86400000;
const K = { ground: P("#CBE6FF", "#0B2C47"), ink: P("#062B4A", "#FFFFFF"), soft: P("#416380", "#BCC5CD"), box: P("#E2F1FF", "#213F58"), accent: P("#0F55B5", "#8CCBFF"), onAccent: P("#FFFFFF", "#0B2C47") };
const HOSTS = ["deepmind.google", "www.capcut.com", "openai.com", "blog.google", "techcrunch.com", "www.theverge.com", "www.youtube.com", "www.google.com"];
const TOOLS = ["Claude", "OpenAI", "Gemini", "וידאו", "עריכה"];
// SYSTEM
const edge = ctx => (ctx.width < 150 || ctx.height < 130 ? 16 : 20);
const say = (text, size, weight, color, m = M, more) => Text(String(text), m, { fontSize: size, fontWeight: weight, color, letterSpacing: 0, maxLines: 1, overflow: TextOverflow.Ellipsis, ...(more?.maxLines > 1 && size < 20 ? { lineHeight: size * 1.3 } : {}), ...more });
const fits = (room, pitch, ctx) => Math.max(1, Math.floor(room / (pitch * Math.min(ctx.fontScale, 1.2)) + (ctx.fontScale > 1 ? 0.15 : 0)));
const text = v => (typeof v === "string" ? v.trim() : "");
const safe = (url, title) => {
  const u = text(url);
  if (HOSTS.some(h => u.startsWith("https://" + h + "/"))) return u;
  return "https://www.google.com/search?q=" + encodeURIComponent(title.slice(0, 120));
};
const tag = (name, width, size) => Box(M.width(width).heightIn({ min: size > 13 ? 30 : 24 }).background(K.accent, RoundedCornerShape(8)), { contentAlignment: Alignment.Center },
  CompositionLocalProvider(LocalLayoutDirection.provides(LayoutDirection.Ltr), say(name, size, Bold, K.onAccent)));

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
    // Head: the count in the accent. In large, the share of each tool as tags with their counts.
    const zl = f === "small" || H < 170 ? 15 : 17, hw = W - 2 * E;
    const byTool = TOOLS.concat("AI").map(t => [t, s.items.filter(p => p.tool === t).length]).filter(([, c]) => c > 0);
    const shares = f === "large" && n > 0 && H >= 300;
    const sh = shares ? 8 + Math.max(36, 13 * 1.34 * 2 * fs + 8) : 0;
    const headH = E + lh(zl) * lines(count, zl, hw, 2) + sh + 12;
    // Rows: the tool's tag beside the title where the row is wide, over it where it is narrow, none in the least cells.
    const low = H < 160, cw = low ? Math.round(lh(zl) * 0 + (count.length * 0.62 * zl * fs) + 12) : 0, rw0 = W - 2 * E - cw, notes = f === "large" && H >= 480;
    const geo = z => { const beside = rw0 >= 280, bare = rw0 < 120 || low, tw = Math.round((z > 13 ? 76 : 66) * Math.min(fs, 1.3)), th = bare ? 0 : Math.max(z > 13 ? 30 : 24, z * 1.4 * fs), rw = beside ? rw0 - tw - 12 : rw0; return { z, beside, bare, tw, th, rw }; };
    const rowsAt = g => s.items.map(p => { const t = lh(g.z) * lines(p.title, g.z, g.rw, 6) + (notes && p.note ? 4 + lh(g.z) * lines(p.note, g.z, g.rw, 4) : 0); return 12 + (g.beside ? Math.max(g.th, t) : g.bare ? t : g.th + 4 + t); });
    const room = low ? H - 16 : H - headH * fs - 8;
    const g15 = geo(15), g = !low && (f === "wide" || f === "large") && sum(rowsAt(g15).slice(0, 2)) <= room ? g15 : geo(13), ph = rowsAt(g);
    let k = 1; while (k < ph.length && sum(ph.slice(0, k + 1)) <= room) k++;
    const share = sum(ph.slice(0, k)) / fs;
    const title = p => say(p.title, g.z, SemiBold, K.ink, M.fillMaxWidth(), { maxLines: 6 });
    const note = p => notes && p.note ? say(p.note, g.z, Normal, K.soft, M.fillMaxWidth().padding({ top: 4 }), { maxLines: 4 }) : null;
    const row = (i, p) => Box(M.fillMaxWidth().fillParentMaxHeight(ph[i] / share).clickable(openUrl(p.url)).semantics({ contentDescription: p.tool + ", " + p.title }), { contentAlignment: Alignment.CenterStart },
      g.beside
        ? Row(M.fillMaxWidth().padding({ horizontal: 12 }), { verticalAlignment: Alignment.CenterVertically, horizontalArrangement: Arrangement.spacedBy(12) }, tag(p.tool, g.tw, g.z), Column(M.weight(1), title(p), note(p)))
        : Column(M.fillMaxWidth().padding({ horizontal: 12 }), { verticalArrangement: Arrangement.spacedBy(4) }, g.bare ? null : tag(p.tool, g.tw, g.z), title(p), note(p)));
    const empty = m => Box(m.padding({ horizontal: E, bottom: E }), { contentAlignment: Alignment.CenterStart },
      say(s.at ? "מחר בבוקר יש עוד" : "התקציר הראשון מגיע בבוקר", g.z, Normal, K.soft, M, { maxLines: 3 }));
    const list = m => n ? LazyColumn(m.padding({ horizontal: E - 12, bottom: 8 }), itemsIndexed(s.items, { key: (i, p) => "i" + p.id }, row)) : empty(m);
    const chip = ([t, c], lit) => Column(M.weight(1).heightIn({ min: 36 }).background(lit ? K.accent : K.box, RoundedCornerShape(10)).padding({ vertical: 4 }), { horizontalAlignment: Alignment.CenterHorizontally, verticalArrangement: Arrangement.Center },
      CompositionLocalProvider(LocalLayoutDirection.provides(LayoutDirection.Ltr), say(t, 13, Bold, lit ? K.onAccent : K.ink)), say(String(c), 13, Normal, lit ? K.onAccent : K.ink, M, { fontFeatureSettings: "tnum" }));
    const most = Math.max(...byTool.map(([, c]) => c));
    const lead = Column(M.padding({ horizontal: E, top: E, bottom: 12 }),
      say(count, zl, SemiBold, K.accent, M, { maxLines: 2 }),
      shares ? Row(M.fillMaxWidth().padding({ top: 8 }), { horizontalArrangement: Arrangement.spacedBy(6) }, byTool.slice(0, 5).map(b => chip(b, b[1] === most))) : null);
    return CompositionLocalProvider(LocalLayoutDirection.provides(LayoutDirection.Rtl),
      Surface({ color: K.ground, contentColor: K.ink }, low
        ? Row(M.fillMaxSize().padding({ vertical: 8 }), { verticalAlignment: Alignment.CenterVertically }, say(count, zl, SemiBold, K.accent, M.padding({ start: E })), list(M.weight(1).fillMaxHeight()))
        : Column(M.fillMaxSize(), lead, list(M.weight(1).fillMaxWidth()))));
  },
};
