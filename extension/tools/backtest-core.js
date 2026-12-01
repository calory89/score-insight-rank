// Back-test core, shared by the node script and the browser runner. rows: [{price, sqm, rooms, baths, ptype, lat, lng, zip, deal, currency}]
(function (g) {
  const TYPE = { CONDO: "flat", APARTMENT: "flat", TOWNHOUSE: "town", MULTI_FAMILY: "multi", SINGLE_FAMILY: "house", MANUFACTURED: "mobile", LOT: "land" };
  g.RHB = {
    parse(text, deal) {
      const rows = [];
      for (const line of String(text).split("\n")) {
        const c = line.trim().split("|"); if (c.length < 8) continue;
        const price = +c[1], sqft = +c[2]; if (!(price > (deal === "rent" ? 300 : 10000)) || !(sqft > 200)) continue;
        if (!TYPE[c[5]] || TYPE[c[5]] === "land") continue;
        rows.push({ id: c[0], price, sqm: Math.round(sqft * 0.09290304), rooms: +c[3] || null, baths: +c[4] || null, ptype: TYPE[c[5]],
          lat: +c[6] || null, lng: +c[7] || null, zip: c[10] || null, year: +c[11] || null, deal: deal || "sale", currency: "USD", deep: true });
      }
      return rows;
    },
    run(RHS, rows, opt) {
      RHS._knn = opt; const errs = [], cover = [], k = 5;
      const idx = rows.map((_, i) => i).sort((a, b) => ((a * 7919) % 101) - ((b * 7919) % 101) || a - b);
      for (let fold = 0; fold < k; fold++) {
        const test = idx.filter((_, j) => j % k === fold), train = idx.filter((_, j) => j % k !== fold);
        const T = train.map((i) => RHS.enrich({ ...rows[i] }));
        const P = RHS.fairPredictor(T); if (!P) continue;
        for (const i of test) {
          const f = RHS.enrich({ ...rows[i] }); const p = P.predict(f); if (!p) continue;
          const e = Math.log(p.fair / rows[i].price); errs.push(e); cover.push(Math.abs(e) <= p.u * (opt.UM || 1) ? 1 : 0);
        }
      }
      const b = errs.map(Math.abs).sort((x, y) => x - y);
      const pc = (q) => +(100 * (Math.exp(b[Math.floor(b.length * q)]) - 1)).toFixed(1);
      return { n: errs.length, med: pc(0.5), p80: pc(0.8), w10: +(100 * errs.filter((x) => Math.abs(x) <= Math.log(1.1)).length / errs.length).toFixed(1),
        w20: +(100 * errs.filter((x) => Math.abs(x) <= Math.log(1.2)).length / errs.length).toFixed(1),
        bias: +(100 * (Math.exp(errs.reduce((s, x) => s + x, 0) / errs.length) - 1)).toFixed(1), cover: +(100 * cover.reduce((a, c) => a + c, 0) / cover.length).toFixed(1) };
    },
    grid(RHS, rows) {
      const out = [];
      for (const K of [6, 8, 12, 16, 24]) for (const KM of [0.75, 1.5, 3]) for (const LAMBDA of [0.5, 1.5, 3]) out.push({ o: { K, KM, LAMBDA }, r: g.RHB.run(RHS, rows, { K, KM, LAMBDA }) });
      out.sort((a, b) => a.r.med - b.r.med); return out.slice(0, 3);
    },
  };
})(typeof window !== "undefined" ? window : globalThis);
