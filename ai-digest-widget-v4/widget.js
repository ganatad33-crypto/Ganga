// The strongest Agent Skills on GitHub, written each morning by a scheduled task into data.json: what each does in Hebrew, its stars and how to install it.
// Look: light gray ground, a multicolor tile and title at the start, each skill a pastel card in its kind's color with a round icon disc.
const M = Modifier, P = ColorProvider, { Normal, Medium, Bold } = FontWeight, DAY = 86400000;
const K = { ground: P("#F4F4F4", "#1A1A1A"), ink: P("#2B2B2B", "#F2F2F2"), soft: P("#555555", "#B8B8B8"), meta: P("#3F3F3F", "#D0D0D0"), well: P("#FFFFFF", "#000000") };
const tone = (card, ink, disc, icon) => ({ card: P(...card), ink: P(...ink), disc: P(disc, disc), icon });
const TONES = {
  "קוד": tone(["#CFE3F7", "#1F3A57"], ["#1F4FA8", "#9CC2FF"], "#3B7DD6", "code"),
  "עיצוב": tone(["#F0CFEA", "#4A2444"], ["#7E2072", "#F2A7E8"], "#B0459F", "paletteFilled"),
  "שיווק": tone(["#F8D8C3", "#4E3020"], ["#9A3B0C", "#FFB58A"], "#D2601F", "bullhorn"),
  "מחקר": tone(["#C9EBD6", "#1D4029"], ["#155C33", "#8FDDB0"], "#2B8752", "beaker"),
  "תוכן": tone(["#F5DF9C", "#463A16"], ["#5C4300", "#F2D27A"], "#9E7208", "playFilled"),
  "אוסף": tone(["#DDD3F5", "#33295A"], ["#4A2FA0", "#C9B8FF"], "#6A4FCB", "listBullet"),
};
const KINDS = Object.keys(TONES);
const HOSTS = ["github.com", "openai.com", "blog.google", "techcrunch.com", "www.theverge.com", "huggingface.co"];
// SYSTEM
const edge = ctx => (ctx.width < 150 || ctx.height < 130 ? 16 : 20);
const say = (text, size, weight, color, m = M, more) => Text(String(text), m, { fontSize: size, fontWeight: weight, color, letterSpacing: 0, maxLines: 1, overflow: TextOverflow.Ellipsis, ...(more?.maxLines > 1 && size < 20 ? { lineHeight: size * 1.3 } : {}), ...more });
const text = v => (typeof v === "string" ? v.trim() : "");
const ltr = node => CompositionLocalProvider(LocalLayoutDirection.provides(LayoutDirection.Ltr), node);
// Each repo opens through Google Translate, in Hebrew. A link to any other site opens a Hebrew Google search of the name.
const safe = (url, name) => {
  const u = text(url);
  if (HOSTS.some(h => u.startsWith("https://" + h + "/"))) return "https://translate.google.com/translate?sl=auto&tl=iw&u=" + encodeURIComponent(u);
  return "https://www.google.com/search?hl=iw&q=" + encodeURIComponent((name + " skill github").slice(0, 120));
};
// The multicolor tile with a white sparkle, and the round disc of a kind.
const SPARKLE = "M9 4C9.6 8.2 11.3 9.9 15.5 10.5C11.3 11.1 9.6 12.8 9 17C8.4 12.8 6.7 11.1 2.5 10.5C6.7 9.9 8.4 8.2 9 4ZM15.4 2.6L15.4 6.2M13.6 4.4L17.2 4.4";
const tile = s => Box(M.size(s).clip(RoundedCornerShape(Math.round(s * 0.28))).background(Brush.linearGradient(["#3FA9F5", "#8E5CF7", "#F25AA8", "#F7C948"])), { contentAlignment: Alignment.Center },
  Canvas(M.size(Math.round(s * 0.6)), { viewport: [20, 20] }, d => { const path = Path(SPARKLE); d.drawPath({ path, color: Color.White }); d.drawPath({ path, color: Color.White, style: Stroke({ width: 2, cap: StrokeCap.Round }) }); }));
const disc = (t, d) => Box(M.size(d).background(t.disc, CircleShape), { contentAlignment: Alignment.Center }, Icon(t.icon, M.size(Math.round(d * 0.5)), { tint: Color.White }));

widget = {
  initialState: { at: 0, skills: [] }, refreshMinutes: 60,
  async load(ctx) {
    const d = storage.get("data", null), at = d && typeof d.at === "string" ? Date.parse(d.at) : NaN;
    ctx.state.at = isNaN(at) ? 0 : at;
    ctx.state.skills = (d && Array.isArray(d.skills) ? d.skills : []).filter(p => p && text(p.name)).slice(0, 30).map((p, i) => {
      const name = text(p.name);
      return { id: i, kind: KINDS.includes(text(p.kind)) ? text(p.kind) : "אוסף", name, what: text(p.what), install: text(p.install), stars: text(p.stars), url: safe(p.url, name) };
    });
  },
  render(ctx) {
    const W = ctx.width, H = ctx.height, f = ctx.size, s = ctx.state, list0 = s.skills, n = list0.length, E = edge(ctx), fs = ctx.fontScale;
    const age = Math.floor((ctx.now - s.at) / DAY), old = s.at > 0 && age >= 2;
    const sub = (old ? (W < 300 ? "ישן · " : "לפני " + age + " ימים · ") : "") + (n ? n + " סקילים חזקים" : s.at ? "אין חדש היום" : "מגיע בבוקר");
    const lh = z => Math.round(z * 1.34);
    const lines = (v, z, room, most, k = 0.66) => Math.min(most, Math.max(1, Math.ceil(String(v).length * k * z * fs / Math.max(room, 1))));
    const sum = a => a.reduce((x, y) => x + y, 0) * fs;
    const low = H < 160, side = f === "wide" && !low, lw = W < 300 ? 0.42 : 0.36, tiny = !side && !low && !old && (W < 150 || H < 200 || f === "small");
    // Head: tile, name and count, and a bar of the kinds. Beside the cards in wide, over them elsewhere, one line when the cell is flat.
    const hw = side ? W * lw - E - 12 : W - 2 * E - (W >= 150 ? 52 : 0);
    const bar = (side && H >= 180 || f === "large" && H >= 480) && n > 0, barH = bar ? 16 : 0;
    const headH = side || low ? 0 : E + Math.max(W >= 150 ? 40 : 0, (lh(17) + (tiny ? 0 : lh(13) * lines(sub, 13, hw, 2))) * fs) + barH + 10;
    // Cards: name and stars, what it does, and (tall, large) the install line in a white well.
    const nameW = Math.round(15 * 0.66 * 15 * fs) + 12;
    const lwid = side ? W * (1 - lw) - E : low ? W - 2 * E - nameW : W - 2 * E, dd = lwid >= 200 ? 40 : 32, showDisc = lwid >= 220 && !low;
    const z = f === "large" ? 15 : 13, px = lwid < 150 ? 10 : 14, py = lwid < 150 || low || f === "large" ? 8 : 10, rw = lwid - 2 * px - (showDisc ? dd + 10 : 0);
    // Small and tall: the name over what it does. Wide adds the stars, large the install line too.
    const narrow = lwid < 200, twoLine = rw < 160, mw = 4, what = !low && f !== "small" && (lwid >= 160 || f !== "tall"), inst = f === "large" && H >= 480 && rw >= 260;
    const need = p => 8 + 2 * py + Math.max(showDisc && !inst ? dd : 0,
      lh(z) * (twoLine ? lines(p.name, z, rw, 2, 0.6) : 1) + (what && p.what ? 4 + lh(13) * lines(p.what, 13, rw, mw, 0.72) : 0) + (inst && p.install ? 6 + 12 + lh(11) * 2 : 0));
    const pitch = Math.max(...list0.map(need), 40), room = low ? H - 16 : side ? H - 24 : H - headH - 8;
    const k = Math.max(1, Math.min(n, Math.floor(room / (pitch * fs))));
    const stars = (p, t) => p.stars ? Row({ verticalAlignment: Alignment.CenterVertically, horizontalArrangement: Arrangement.spacedBy(2) }, Icon("starFilled", M.size(13), { tint: t.ink }), ltr(say(p.stars, 13, Medium, K.meta, M, { fontFeatureSettings: "tnum" }))) : null;
    const fit = (lo, hi) => ({ autoSize: TextAutoSize.StepBased({ minFontSize: lo, maxFontSize: hi }) });
    const card = (i, p) => { const t = TONES[p.kind]; return Box(M.fillMaxWidth().fillParentMaxHeight(1 / k).padding({ vertical: 4 }),
      Row(M.fillMaxSize().clip(RoundedCornerShape(16)).background(t.card).clickable(openUrl(p.url)).semantics({ contentDescription: p.kind + ", " + p.name + (p.stars ? ", " + p.stars + " כוכבים" : "") }).padding({ horizontal: px, vertical: py }), { verticalAlignment: Alignment.CenterVertically, horizontalArrangement: Arrangement.spacedBy(10) },
        Column(M.weight(1), { verticalArrangement: Arrangement.spacedBy(4) },
          narrow || low || rw < 280
            ? ltr(say(p.name, z, Bold, t.ink, M.fillMaxWidth(), { maxLines: twoLine ? 2 : 1, textAlign: TextAlign.End, ...fit(9, z) }))
            : Row(M.fillMaxWidth(), { verticalAlignment: Alignment.CenterVertically, horizontalArrangement: Arrangement.spacedBy(6) }, ltr(say(p.name, z, Bold, t.ink, M.weight(1), { maxLines: 1, textAlign: TextAlign.End, ...fit(10, z) })), stars(p, t)),
          what && p.what ? say(p.what, 13, Normal, K.meta, M.fillMaxWidth(), { maxLines: mw }) : null,
          inst && p.install ? Box(M.fillMaxWidth().padding({ top: 2 }).clip(RoundedCornerShape(8)).background(K.well).padding({ horizontal: 8, vertical: 6 }),
            ltr(say(p.install, 11, Normal, K.ink, M.fillMaxWidth(), { fontFamily: FontFamily.Monospace, maxLines: 2 }))) : null),
        showDisc && !inst ? disc(t, dd) : null)); };
    const empty = m => Box(m, { contentAlignment: Alignment.CenterStart }, say(s.at ? "מחר בבוקר יש עוד" : "הרשימה הראשונה מגיעה בבוקר", z, Normal, K.soft, M, { maxLines: 3 }));
    const list = m => n ? LazyColumn(m, itemsIndexed(list0, { key: (i, p) => "s" + p.id }, card)) : empty(m);
    const name = (size, m = M) => say("סקילים מ-GitHub", size, Bold, K.ink, m, { maxLines: 2 });
    const subline = size => say(sub, size, Normal, K.soft, M, { maxLines: size > 13 ? 3 : 2 });
    // The share of each kind: 1 bar, a segment in each kind's disc color.
    const byKind = KINDS.map(t => [t, list0.filter(p => p.kind === t).length]).filter(([, c]) => c > 0);
    const shares = () => Row(M.fillMaxWidth().padding({ top: 8 }).height(16), { horizontalArrangement: Arrangement.spacedBy(3) },
      byKind.map(([t, c]) => Box(M.weight(c).fillMaxHeight().background(TONES[t].disc, CircleShape).semantics({ contentDescription: t + " " + c }))));
    const root = low
      ? Row(M.fillMaxSize().padding({ horizontal: E, vertical: 8 }), { verticalAlignment: Alignment.CenterVertically, horizontalArrangement: Arrangement.spacedBy(12) }, name(15), list(M.weight(1).fillMaxHeight()))
      : side
        ? Row(M.fillMaxSize(),
          Column(M.weight(lw).fillMaxHeight().padding({ start: E, top: E, bottom: E, end: 12 }), H >= 220 ? tile(48) : null, Spacer(M.weight(1)), name(W < 300 ? 17 : 20), subline(15), bar ? shares() : null),
          list(M.weight(1 - lw).fillMaxHeight().padding({ top: 12, bottom: 12, end: E })))
        : Column(M.fillMaxSize(),
          Row(M.padding({ start: E, end: E, top: E, bottom: 10 }), { verticalAlignment: Alignment.CenterVertically, horizontalArrangement: Arrangement.spacedBy(12) },
            W >= 150 ? tile(40) : null, Column(M.weight(1), name(17), tiny ? null : subline(13))),
          bar ? Box(M.padding({ horizontal: E }).padding({ bottom: 10 }), shares()) : null,
          list(M.weight(1).fillMaxWidth().padding({ horizontal: E, bottom: 8 })));
    return CompositionLocalProvider(LocalLayoutDirection.provides(LayoutDirection.Rtl), Surface({ color: K.ground, contentColor: K.ink }, root));
  },
};
