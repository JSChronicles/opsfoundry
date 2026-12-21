# Performance dashboard

Compare elapsed time, CPU use and memory across Anvil releases. Each point is the median of five CLI runs.

<div class="aws-bench">
<div class="sources" role="group" aria-label="Measurement source">
<button type="button" data-file="history.json" aria-pressed="true">Live AWS</button>
<button type="button" data-file="simulator.json" aria-pressed="false">Local simulator</button>
</div>
<p id="context" aria-live="polite"></p>
<p id="empty" role="status">Loading benchmark history…</p>
<div id="report" hidden>
<div class="controls">
<select id="task" aria-label="AWS workload">
<option value="noop">Noop · 17 regions</option>
<option value="count_vpc">Count VPCs · 17 regions</option>
<option value="get_aws_inline_policies">Inline policies · 1 account</option>
</select>
<select id="metric" aria-label="Performance metric">
<option value="seconds">Wall time</option>
<option value="cpu_seconds">CPU time</option>
<option value="cpu_percent">Average CPU utilization</option>
<option value="peak_rss_mib">Peak memory</option>
<option value="avg_rss_mib">Average memory</option>
</select>
<select id="range" aria-label="History">
<option value="30">Latest 30 releases</option>
<option value="0">All releases</option>
</select>
</div>
<p id="metric-note" aria-live="polite"></p>
<div id="stats"></div>
<div class="panel">
<div class="controls"><strong id="metric-title">Wall time</strong><small id="latest"></small></div>
<svg id="plot" role="img" aria-label="Performance history by release. Values are listed in the table below."></svg>
<small id="detail"></small>
</div>
<div class="controls"><strong>Release history</strong><a href="history.json" download>Download JSON</a></div>
<div class="records"><table><thead><tr><th>Release</th><th>Python</th><th>Rust</th><th>Rust + Python</th></tr></thead><tbody></tbody></table></div>
</div>
</div>

A dash means the mode or metric was unavailable. Releases v0.30.0 through v0.45.0 shipped only Python. Dates show when the benchmark ran.

**Rust + Python** runs Python tasks under the Rust scheduler. Percentages compare each mode with its previous measured release. A positive change means the selected value increased. Higher CPU utilization can indicate more parallel work.

[How Anvil measures performance](methodology.md) · [Run the benchmarks](running.md)
