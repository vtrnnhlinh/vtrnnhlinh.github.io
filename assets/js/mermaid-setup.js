const renderMermaidDiagrams = async () => {
  // Rouge puts "language-mermaid" on the outer highlighter wrapper, not
  // necessarily on the nested <code> element. Match both generated shapes.
  document.querySelectorAll(".language-mermaid").forEach((wrapper) => {
    if (wrapper.dataset.mermaidProcessed === "true") return;

    const code = wrapper.matches("code")
      ? wrapper
      : wrapper.querySelector("pre > code, code");

    if (!code) return;

    const sourceBlock = wrapper.matches("pre") ? wrapper : wrapper;
    const diagram = document.createElement("pre");
    diagram.className = "mermaid";
    diagram.dataset.source = code.textContent;
    diagram.textContent = code.textContent;

    sourceBlock.classList.add("unloaded");
    sourceBlock.dataset.mermaidProcessed = "true";
    sourceBlock.after(diagram);
  });

  const diagrams = document.querySelectorAll("pre.mermaid");
  if (!diagrams.length || typeof mermaid === "undefined") return;

  await window.renderMermaidTheme(determineComputedTheme());
};

const addMermaidZoom = () => {
  if (typeof d3 === "undefined") return;

  d3.selectAll("pre.mermaid svg").each(function () {
    const svg = d3.select(this);

    if (svg.select("g.mermaid-zoom-layer").empty()) {
      const contents = svg.html();
      svg.html('<g class="mermaid-zoom-layer">' + contents + "</g>");
    }

    const inner = svg.select("g.mermaid-zoom-layer");
    const zoom = d3.zoom().on("zoom", (event) => {
      inner.attr("transform", event.transform);
    });

    svg.call(zoom);
  });
};

// Shared with theme.js so changing light/dark mode re-renders from the
// preserved Mermaid source instead of trying to parse generated SVG markup.
window.renderMermaidTheme = async (theme) => {
  const diagrams = document.querySelectorAll("pre.mermaid");
  if (!diagrams.length || typeof mermaid === "undefined") return;

  mermaid.initialize({
    startOnLoad: false,
    theme: theme === "dark" ? "dark" : "default",
    securityLevel: "strict",
  });

  diagrams.forEach((diagram) => {
    diagram.removeAttribute("data-processed");
    diagram.textContent = diagram.dataset.source || diagram.textContent;
  });

  await mermaid.run({ nodes: diagrams });
  addMermaidZoom();
};

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", renderMermaidDiagrams, { once: true });
} else {
  renderMermaidDiagrams();
}
