/* One-page A4 scorecard for the AI Resilience model. Runs in the visitor's browser; sends nothing. */
window.sdScorecardPdf = async function (d) {
  const doc = new window.jspdf.jsPDF({ unit: "mm", format: "a4" });
  const NAVY = [15, 23, 42], BLUE = [37, 99, 235], GREY = [71, 85, 105], LINE = [226, 232, 240];
  const L = 16, R = 194, W = R - L;
  const RAG = (n) => (n >= 3 ? [22, 106, 69] : n >= 2 ? [156, 100, 3] : [189, 51, 40]);
  const text = (t, x, y, size, color, bold, opt) => {
    doc.setFont("helvetica", bold ? "bold" : "normal").setFontSize(size).setTextColor(...color);
    doc.text(t, x, y, opt);
  };
  const wrap = (t, w, size, bold) => {
    doc.setFont("helvetica", bold ? "bold" : "normal").setFontSize(size);
    return doc.splitTextToSize(t, w);
  };
  const heading = (t, x, y) => text(t, x, y, 11, NAVY, true);

  const now = new Date();
  const date = now.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

  // Logo (falls back to the typed name)
  try {
    const img = new Image();
    img.src = "../img/logos/ai-resilience-by-design-on-light.svg";
    await img.decode();
    const c = document.createElement("canvas");
    c.width = 1494; c.height = 144;
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    doc.addImage(c.toDataURL("image/png"), "PNG", L, 13, 83, 8, undefined, "FAST");
  } catch (e) {
    text("AI Resilience by Design", L, 19, 17, NAVY, true);
  }
  text("SD Advisory", R, 16.5, 10, NAVY, true, { align: "right" });
  text(date, R, 21, 9, GREY, false, { align: "right" });
  doc.setDrawColor(...BLUE).setLineWidth(0.6).line(L, 25, R, 25);

  // Score
  const s = d.summary;
  text("AI Resilience Maturity Score", L, 33, 10, GREY, true);
  text(s.mean.toFixed(1), L, 46, 34, RAG(s.mean), true);
  const sw = doc.getTextWidth(s.mean.toFixed(1));
  text("/ 5", L + sw + 2, 46, 14, GREY);
  text(s.level, L + sw + 14, 46, 16, NAVY, true);
  const basis = d.example
    ? 'Example profile: "' + d.example + '". This is not a score of your organisation. Move the sliders on page 9 of the model to make your own.'
    : "Self-assessment: scores chosen by the person who filled in the scorecard. Not checked against evidence.";
  doc.setFont("helvetica", "normal").setFontSize(9).setTextColor(...GREY);
  doc.text(wrap(basis, 78, 9), 116, 35);

  // Fourteen dimensions
  let y = 58;
  heading("All fourteen dimensions", L, y);
  y += 6;
  d.dims.forEach((g) => {
    text(g.name, L, y, 9, NAVY);
    for (let i = 0; i < 5; i++) {
      doc.setFillColor(...(i < g.score ? BLUE : LINE)).rect(L + 44 + i * 6.6, y - 2.6, 6, 3, "F");
    }
    text(String(g.score), L + 81, y, 9, NAVY, true, { align: "right" });
    y += 6;
  });
  const leftEnd = y;

  // Seven questions
  const X = 108;
  y = 58;
  heading("Seven questions for the CIO", X, y);
  y += 6;
  d.answers.forEach((q) => {
    const lines = wrap(q.question, 64, 9);
    text(lines, X, y, 9, NAVY);
    text(q.answer, R, y, 9, q.answer === "YES" ? RAG(3) : q.answer === "PARTIAL" ? RAG(2) : RAG(1), true, { align: "right" });
    y += lines.length * 4 + 3.4;
  });

  // Weakest areas and next step
  y = Math.max(leftEnd, y) + 5;
  heading("Weakest areas, and what better looks like", L, y);
  y += 6.5;
  const low = d.dims.map((g, i) => ({ ...g, i })).sort((a, b) => a.score - b.score || a.i - b.i);
  low.slice(0, 3).forEach((g) => {
    const goal = g.score >= 5 ? null : g.score >= 3 ? 5 : 3;
    text(g.name + ": " + g.score + ", " + d.levels[g.score].toLowerCase(), L, y, 10, NAVY, true);
    const t = goal ? "To reach " + goal + " (" + d.levels[goal].toLowerCase() + "): " + g.anchors[goal] + "." : "Already at the top of the scale. Keep rehearsing it.";
    const lines = wrap(t, W, 9.5);
    text(lines, L, y + 4.6, 9.5, GREY);
    y += 4.6 + lines.length * 4.2 + 3;
  });
  const tied = low.filter((g, i) => i > 2 && g.score === low[2].score).length;
  if (tied) { text(tied + (tied === 1 ? " more dimension has" : " more dimensions have") + " the same score as the last one shown.", L, y, 9, GREY); y += 5; }

  // Before and after
  y += 2;
  heading("Measure the change", L, y);
  const m = wrap("Baseline: " + s.mean.toFixed(1) + " / 5 on " + date + (d.example ? " (example profile)" : "") + ". Target score and date: to be agreed. Score again on the same scale after the work, and back each change with evidence from a test or a game day.", W, 9.5);
  text(m, L, y + 5, 9.5, GREY);
  y += 5 + m.length * 4.2 + 4;

  // Call to action
  doc.setFillColor(...BLUE).roundedRect(L, y, W, 16, 2, 2, "F");
  text("Walk through this scorecard in a free 30-minute call", L + 5, y + 6.6, 11, [255, 255, 255], true);
  text("Book a time: calendly.com/dutt-siddharth/free-30-min-consultation", L + 5, y + 12, 9.5, [255, 255, 255]);
  doc.link(L, y, W, 16, { url: d.book });
  y += 23;

  const foot = wrap("Aligned to parts of " + d.frameworks.slice(0, -1).join(", ") + " and " + d.frameworks.slice(-1) + ", in SD Advisory's own reading. This is not a certification or an audit, and a high score does not show conformity. Overall score is the unweighted mean of the fourteen dimensions, each scored 0 to 5. Full scale and framework list: www.sdadvisory.in/ai-resilience", W, 8);
  text(foot, L, y, 8, GREY);
  window.sdScorecardPdf.endY = y + foot.length * 3.4;

  doc.setProperties({ title: "AI Resilience Scorecard", author: "SD Advisory" });
  const name = "ai-resilience-scorecard" + (d.example ? "-example" : "") + ".pdf";
  if (window.sdSaveFile) await window.sdSaveFile(name, doc.output("blob"));
  else doc.save(name);
};
