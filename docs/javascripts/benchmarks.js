"use strict";

(() => {
  let observer;
  function mount() {
    observer?.disconnect();
    const root = document.querySelector(".aws-bench");
    if (!root) return;
    const $ = selector => root.querySelector(selector);
    const modes = {python: "Python", rust: "Rust", mixed: "Rust + Python"};
    const fmt = n => n.toFixed(3) + "s";
    const plot = $("#plot");
    function node(tag, text, parent) {
      const e = document.createElement(tag);
      e.textContent = text;
      parent.append(e);
      return e;
    }
    function draw(rows) {
      const times = r => r.seconds[$("#task").value];
      const last = rows.at(-1);
      $("#latest").textContent = last.version + " · " + last.date;
      $("#stats").replaceChildren();
      plot.replaceChildren();
      const w = plot.clientWidth, max = Math.max(...rows.flatMap(r => Object.values(times(r)))) * 1.08;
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
        svg("text", {x:0,y:y(n)+4,fill:"var(--muted)","font-size":11}, n.toFixed(max < 1 ? 3 : 2));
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
        const delta = rows.length>1 ? 100*(t/times(rows.at(-2))[mode]-1) : null;
        node("small",delta === null ? "Baseline" : (delta>0?"+":"")+delta.toFixed(1)+"% vs prior",card);
        svg("polyline",{points: rows.map((r,i)=>x(i)+","+y(times(r)[mode])).join(" "),fill:"none",stroke:color,"stroke-width":2.5});
        rows.forEach((r,i)=>svg("circle",{cx:x(i),cy:y(times(r)[mode]),r:3.5,fill:color}));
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
    fetch($("#report a").href).then(response => response.json()).then(rows => {
      if (!root.isConnected) return;
      if (!rows.length) {
        $("#empty").textContent = "Waiting for the first verified release. Python, Rust and Rust + Python timings will appear here after a successful AWS benchmark.";
        return;
      }
      $("#empty").hidden = true;
      $("#report").hidden = false;
      const render = () => draw(rows.slice(-Number($("#range").value)));
      $("#task").onchange = $("#range").onchange = render;
      observer = new ResizeObserver(render);
      observer.observe(plot);
      render();
    }).catch(()=> { $("#report").hidden = true; $("#empty").hidden = false; $("#empty").textContent = "Benchmark history could not be loaded."; });


  }

  if (typeof document$ !== "undefined") document$.subscribe(mount);
  else mount();
})();
