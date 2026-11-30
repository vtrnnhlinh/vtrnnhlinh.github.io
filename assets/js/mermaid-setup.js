let mermaidTheme = determineComputedTheme();

const renderMermaidDiagrams = async () => {
  const codeBlocks = document.querySelectorAll("pre > code.language-mermaid");

  codeBlocks.forEach((code) => {
    const source = code.textContent;
    const sourceBlock = code.parentElement;

    // Keep the original highlighted source in the DOM so theme changes can
    // re-render the diagram without trying to recover text from generated SVG.
    sourceBlock.classList.add("unloaded");

    const diagram = document.createElement("pre");
    diagram.classList.add("mermaid");
    diagram.textContent = source;
    sourceBlock.after(diagram);
  });

  const diagrams = document.querySelectorAll("pre.mermaid");
  if (!diagrams.length) return;

  const theme = mermaidTheme === "dark" ? "dark" : "default";

  mermaid.initialize({
    startOnLoad: false,
    theme,
    securityLevel: "strict",
  });

  // Mermaid 10 does not reliably render newly-created nodes from initialize()
  // alone. Explicitly run the parser after the source blocks are in the DOM.
  await mermaid.run({ nodes: diagrams });

  // Add zoom only after Mermaid has produced SVG elements.
  if (typeof d3 !== "undefined") {
    d3.selectAll("pre.mermaid svg").each(function () {
      const svg = d3.select(this);

      // Avoid wrapping the SVG contents more than once.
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
  }
};

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", renderMermaidDiagrams, { once: true });
} else {
  renderMermaidDiagrams();
}
