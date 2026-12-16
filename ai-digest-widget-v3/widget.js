// Daily Hebrew digest of new AI tool features, written each morning by a scheduled task into data.json.
// Look: light gray ground, a multicolor tile and title at the start, each update a pastel card in its tool's color with a round icon disc.
const M = Modifier, P = ColorProvider, { Normal, Medium, Bold } = FontWeight, DAY = 86400000;
const K = { ground: P("#F4F4F4", "#1A1A1A"), ink: P("#2B2B2B", "#F2F2F2"), soft: P("#555555", "#B8B8B8"), meta: P("#4A4A4A", "#C4C4C4") };
const tone = (card, ink, disc, icon) => ({ card: P(...card), ink: P(...ink), disc: P(disc, disc), icon });
const TONES = {
  Claude: tone(["#F8D8C3", "#3A2618"], ["#9A3B0C", "#FFB58A"], "#D2601F", "chatFilled"),
  Gemini: tone(["#CFE3F7", "#172A3D"], ["#1F4FA8", "#9CC2FF"], "#3B7DD6", "starFilled"),
  OpenAI: tone(["#C9EBD6", "#15301F"], ["#155C33", "#8FDDB0"], "#2B8752", "lightning"),
  "וידאו": tone(["#F0CFEA", "#33182F"], ["#7E2072", "#F2A7E8"], "#B0459F", "playFilled"),
  "עריכה": tone(["#F5DF9C", "#332A12"], ["#5C4300", "#F2D27A"], "#9E7208", "editFilled"),
  AI: tone(["#DDD3F5", "#251E3A"], ["#4A2FA0", "#C9B8FF"], "#6A4FCB", "lightbulb"),
};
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
// The multicolor tile with a white sparkle, and the round disc of a tool.
const SPARKLE = "M9 4C9.6 8.2 11.3 9.9 15.5 10.5C11.3 11.1 9.6 12.8 9 17C8.4 12.8 6.7 11.1 2.5 10.5C6.7 9.9 8.4 8.2 9 4ZM15.4 2.6L15.4 6.2M13.6 4.4L17.2 4.4";
const tile = s => Box(M.size(s).clip(RoundedCornerShape(Math.round(s * 0.28))).background(Brush.linearGradient(["#3FA9F5", "#8E5CF7", "#F25AA8", "#F7C948"])), { contentAlignment: Alignment.Center },
  Canvas(M.size(Math.round(s * 0.6)), { viewport: [20, 20] }, d => { const path = Path(SPARKLE); d.drawPath({ path, color: Color.White }); d.drawPath({ path, color: Color.White, style: Stroke({ width: 2, cap: StrokeCap.Round }) }); }));
const disc = (t, d) => Box(M.size(d).background(t.disc, CircleShape), { contentAlignment: Alignment.Center }, Icon(t.icon, M.size(Math.round(d * 0.5)), { tint: Color.White }));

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
    const sub = (old ? (W < 300 ? "ישן · " : "לפני " + age + " ימים · ") : "") + (n ? n + " עדכונים חדשים" : s.at ? "אין חדש היום" : "מגיע בבוקר");
    const lh = z => Math.round(z * 1.34);
    const lines = (v, z, room, most) => Math.min(most, Math.max(1, Math.ceil(String(v).length * 0.66 * z * fs / Math.max(room, 1))));
    const sum = a => a.reduce((x, y) => x + y, 0) * fs;
    const low = H < 160, side = f === "wide" && !low, lw = W < 300 ? 0.38 : 0.36, tiny = !side && !low && (W < 150 || H < 200);
    // Head: tile, name and count. Beside the cards in wide, over them elsewhere, a single line when the cell is flat.
    const hw = (side ? W * lw - E - 12 : W - 2 * E - (W >= 150 ? 52 : 0));
    const bar = (side && H >= 180 || f === "large") && n > 0, barH = bar ? 16 : 0;
    const headH = side || low ? 0 : E + Math.max(W >= 150 ? 40 : 0, (lh(17) + (tiny ? 0 : lh(13) * lines(sub, 13, hw, 2))) * fs) + barH + 10;
    // Cards: the title in the tool's ink, the tool's name under it, the disc at the end where there is room.
    const nameW = Math.round(9 * 0.66 * 15 * fs) + 12;
    const lwid = side ? W * (1 - lw) - E : low ? W - 2 * E - nameW : W - 2 * E, dd = lwid >= 200 ? 40 : 32, showDisc = lwid >= 150 && !low;
    const z = f === "large" ? 15 : 13, px = lwid < 150 ? 10 : 14, py = lwid < 150 || low ? 8 : 10, rw = lwid - 2 * px - (showDisc ? dd + 10 : 0), meta = !low && !side && lwid >= 150;
    const ph = s.items.map(p => 8 + 2 * py + Math.max(showDisc ? dd : 0, lh(z) * lines(p.title, z, rw, 6) + (meta ? 2 + lh(13) : 0)));
    const room = low ? H - 16 : side ? H - 24 : H - headH * 1 - 8;
    let k = 1; while (k < ph.length && sum(ph.slice(0, k + 1)) <= room) k++;
    const share = sum(ph.slice(0, k)) / fs;
    const card = (i, p) => { const t = TONES[p.tool] ?? TONES.AI; return Box(M.fillMaxWidth().fillParentMaxHeight(ph[i] / share).padding({ vertical: 4 }),
      Row(M.fillMaxSize().clip(RoundedCornerShape(16)).background(t.card).clickable(openUrl(p.url)).semantics({ contentDescription: p.tool + ", " + p.title }).padding({ horizontal: px, vertical: py }), { verticalAlignment: Alignment.CenterVertically, horizontalArrangement: Arrangement.spacedBy(10) },
        Column(M.weight(1), { verticalArrangement: Arrangement.spacedBy(2) }, say(p.title, z, Bold, t.ink, M.fillMaxWidth(), { maxLines: 6 }), meta ? say(p.tool, 13, Medium, K.meta) : null),
        showDisc ? disc(t, dd) : null)); };
    const empty = m => Box(m, { contentAlignment: Alignment.CenterStart }, say(s.at ? "מחר בבוקר יש עוד" : "התקציר הראשון מגיע בבוקר", z, Normal, K.soft, M, { maxLines: 3 }));
    const list = m => n ? LazyColumn(m, itemsIndexed(s.items, { key: (i, p) => "i" + p.id }, card)) : empty(m);
    const name = (size, m = M) => say("עדכוני AI", size, Bold, K.ink, m, { maxLines: 2 });
    const subline = size => say(sub, size, Normal, K.soft, M, { maxLines: size > 13 ? 3 : 2 });
    // The share of each tool: 1 bar, a segment in each tool's disc color.
    const byTool = TOOLS.concat("AI").map(t => [t, s.items.filter(p => p.tool === t).length]).filter(([, c]) => c > 0);
    const shares = () => Row(M.fillMaxWidth().padding({ top: 8 }).height(16), { horizontalArrangement: Arrangement.spacedBy(3) },
      byTool.map(([t, c]) => Box(M.weight(c).fillMaxHeight().background((TONES[t] ?? TONES.AI).disc, CircleShape).semantics({ contentDescription: t + " " + c }))));
    const root = low
      ? Row(M.fillMaxSize().padding({ horizontal: E, vertical: 8 }), { verticalAlignment: Alignment.CenterVertically, horizontalArrangement: Arrangement.spacedBy(12) }, name(15), list(M.weight(1).fillMaxHeight()))
      : side
        ? Row(M.fillMaxSize(),
          Column(M.weight(lw).fillMaxHeight().padding({ start: E, top: E, bottom: E, end: 12 }), H >= 220 ? tile(48) : null, Spacer(M.weight(1)), name(20), subline(15), bar ? shares() : null),
          list(M.weight(1 - lw).fillMaxHeight().padding({ top: 12, bottom: 12, end: E })))
        : Column(M.fillMaxSize(),
          Row(M.padding({ start: E, end: E, top: E, bottom: 10 }), { verticalAlignment: Alignment.CenterVertically, horizontalArrangement: Arrangement.spacedBy(12) },
            W >= 150 ? tile(40) : null, Column(M.weight(1), name(17), tiny ? null : subline(13))),
          bar ? Box(M.padding({ horizontal: E }).padding({ bottom: 10 }), shares()) : null,
          list(M.weight(1).fillMaxWidth().padding({ horizontal: E, bottom: 8 })));
    return CompositionLocalProvider(LocalLayoutDirection.provides(LayoutDirection.Rtl), Surface({ color: K.ground, contentColor: K.ink }, root));
  },
};
