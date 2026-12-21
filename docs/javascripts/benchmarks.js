"use strict";

(() => {
  let observer;
  function mount() {
    observer?.disconnect();
    const root = document.querySelector(".aws-bench");
    if (!root) return;
    const $ = selector => root.querySelector(selector);
    const modes = {python: "Python", rust: "Rust", mixed: "Rust + Python"};
    const metrics = {
      seconds: ["s", 3, "Elapsed time from CLI launch to exit."],
      cpu_seconds: ["s", 3, "Total CPU time used by the CLI and its workers."],
      cpu_percent: ["%", 1, "One fully used core is 100%. Multiple cores can exceed 100%."],
      peak_rss_mib: [" MiB", 1, "Highest sampled resident memory across the CLI and its workers."],
      avg_rss_mib: [" MiB", 1, "Time-weighted average resident memory across the CLI and its workers."]
    };
    const plot = $("#plot");
    function node(tag, text, parent) {
      const e = document.createElement(tag);
      e.textContent = text;
      parent.append(e);
      return e;
    }
    function draw(rows) {
      const metric = $("#metric");
      const [unit, decimals, note] = metrics[metric.value];
      const fmt = n => n == null ? "N/A" : n.toFixed(decimals) + unit;
      const times = r => r[metric.value]?.[$("#task").value] ?? {};
      $("#metric-title").textContent = metric.selectedOptions[0].textContent + " (" + unit.trim() + ")";
      $("#metric-note").textContent = note;
      const last = rows.at(-1);
      $("#latest").textContent = last.version + " · Measured " + last.date;
      $("#stats").replaceChildren();
      plot.replaceChildren();
      const w = plot.clientWidth, max = Math.max(0.001, ...rows.flatMap(r => Object.values(times(r)))) * 1.08;
      const x = i => rows.length === 1 ? w / 2 : 47 + i * (w - 72) / (rows.length - 1);
      const y = n => 212 - 190 * n / max;
      function svg(tag, attrs, text = "") {
        const el = document.createElementNS(plot.namespaceURI, tag);
        for (const [k,v] of Object.entries(attrs)) el.setAttribute(k,v);
        el.textContent = text;
        plot.append(el);
        return el;
      }
      for (let i=0; i<=4; i++) {
        const n = max*i/4;
        svg("line", {x1:47,x2:w-25,y1:y(n),y2:y(n),stroke:"var(--line)"});
        svg("text", {x:0,y:y(n)+4,fill:"var(--muted)","font-size":11}, n.toFixed(max < 1 ? 3 : max >= 100 ? 0 : 2));
      }
      rows.forEach((r,i) => {
        if (i === rows.length-1 || (rows.length-1-i) % Math.ceil(rows.length*75/w) === 0)
          svg("text",{x:x(i),y:237,"text-anchor":"middle",fill:"var(--muted)","font-size":11},r.version);
      });
      for (const [mode,label] of Object.entries(modes)) {
        const color = "var(--"+mode+")", t = times(last)[mode];
        const card = node("article","",$("#stats"));
        node("b",label,card).style.color = color;
        node("strong",fmt(t),card);
        const previous = rows.length > 1 && times(rows.at(-2))[mode];
        const delta = previous && t != null ? 100 * (t / previous - 1) : null;
        node("small",t == null ? "Not available" : delta === null ? "Baseline" : (delta>0?"+":"")+delta.toFixed(1)+"% vs prior",card);
        const points = rows.flatMap((r,i) => times(r)[mode] == null ? [] : [[x(i),y(times(r)[mode])]]);
        if (points.length > 1) svg("polyline",{points: points.join(" "),fill:"none",stroke:color,"stroke-width":2.5});
        points.forEach(([cx,cy]) => svg("circle",{cx,cy,r:3.5,fill:color}));
      }
      function show(r) {
        $("#detail").textContent = r.version+"  ·  "+Object.keys(modes).map(m=>modes[m]+" "+fmt(times(r)[m])).join("  /  ");
      }
      show(last);
      plot.onpointermove = e => {
        const ratio = (e.clientX-plot.getBoundingClientRect().left-47)/(w-72);
        show(rows[Math.round(Math.min(1,Math.max(0,ratio))*(rows.length-1))]);
      };
      $("tbody").replaceChildren();
      for (const r of rows.slice().reverse()) {
        const tr = node("tr","",$("tbody"));
        node("a",r.version,node("td","",tr)).href = "https://github.com/JSChronicles/anvil/commit/"+r.sha;
        for (const m of Object.keys(modes)) node("td",fmt(times(r)[m]),tr);
      }
    }
    const sources = root.querySelectorAll("[data-file]");
    let active;
    async function load(button) {
      observer?.disconnect();
      active = button;
      const source = {
        "history.json": {
          label: "Ubuntu on a GitHub-hosted runner. Measurements include AWS requests.",
          empty: "Waiting for the first GitHub run. Select Local machine for live AWS measurements."
        },
        "local-aws.json": {
          id: "local-aws",
          label: "Windows with Python 3.14.3. The workstation connects to AWS over its local network.",
          empty: "No local AWS measurements yet."
        }
      }[button.dataset.file];
      for (const option of sources) option.setAttribute("aria-pressed", String(option === active));
      $("#report").hidden = true;
      $("#empty").hidden = false;
      $("#empty").textContent = "Loading benchmark history…";
      $("#context").textContent = source.label;
      const download = $("#report a");
      download.href = button.dataset.file;
      try {
        const response = await fetch(download.href, {cache: "no-cache"});
        if (!response.ok) throw new Error("History unavailable");
        const rows = await response.json();
        if (active !== button || !root.isConnected) return;
        if (!rows.length) {
          $("#empty").textContent = source.empty;
          return;
        }
        if (rows.some(row => row.source !== source.id))
          throw new Error("Mismatched measurement source");
        $("#empty").hidden = true;
        $("#report").hidden = false;
        const render = () => {
          const visible = rows.slice(-Number($("#range").value));
          for (const option of $("#metric").options)
            option.disabled = !visible.some(row => row[option.value]);
          if ($("#metric").selectedOptions[0].disabled) $("#metric").value = "seconds";
          draw(visible);
        };
        $("#metric").oninput = $("#metric").onchange = render;
        $("#task").onchange = $("#range").onchange = render;
        observer = new ResizeObserver(render);
        observer.observe(plot);
        render();
      } catch {
        if (active !== button) return;
        $("#report").hidden = true;
        $("#empty").hidden = false;
        $("#empty").textContent = "Benchmark history could not be loaded.";
      }
    }
    for (const button of sources) button.onclick = () => load(button);
    load(sources[0]);
  }

  if (typeof document$ !== "undefined") document$.subscribe(mount);
  else mount();
})();
