(() => {
  const findMermaidBlocks = () => {
    // Kramdown/Rouge output varies: the language class can be on the
    // outer wrapper OR directly on the <code> element.
    const codeBlocks = new Set([
      ...document.querySelectorAll(".language-mermaid code"),
      ...document.querySelectorAll("code.language-mermaid"),
    ]);

    codeBlocks.forEach((code) => {
      const wrapper = code.closest(".language-mermaid");
      const sourceContainer =
        (wrapper && wrapper !== code ? wrapper : null) ||
        code.closest(".highlight") ||
        code.closest("pre");

      if (!sourceContainer || sourceContainer.dataset.mermaidProcessed === "true") return;

      const diagram = document.createElement("div");
      diagram.className = "mermaid";
      diagram.dataset.source = code.textContent.trim();
      diagram.textContent = diagram.dataset.source;

      sourceContainer.classList.add("unloaded");
      sourceContainer.dataset.mermaidProcessed = "true";
      sourceContainer.insertAdjacentElement("afterend", diagram);
    });
  };

  const renderMermaid = async (theme = determineComputedTheme()) => {
    if (typeof window.mermaid === "undefined") {
      console.error("[Mermaid] Mermaid library did not load. Check the CDN request and SRI hash.");
      return;
    }

    const diagrams = document.querySelectorAll(".mermaid");
    if (!diagrams.length) {
      console.warn("[Mermaid] No diagram elements were found on this page.");
      return;
    }

    window.mermaid.initialize({
      startOnLoad: false,
      theme: theme === "dark" ? "dark" : "default",
      securityLevel: "strict",
    });

    diagrams.forEach((diagram) => {
      if (!diagram.dataset.source) diagram.dataset.source = diagram.textContent.trim();
      diagram.removeAttribute("data-processed");
      diagram.replaceChildren(document.createTextNode(diagram.dataset.source));
    });

    try {
      await window.mermaid.run({ nodes: [...diagrams] });
      addMermaidZoom();
    } catch (error) {
      console.error("[Mermaid] Failed to render diagram:", error);
    }
  };

  const addMermaidZoom = () => {
    if (typeof window.d3 === "undefined") return;

    window.d3.selectAll(".mermaid svg").each(function () {
      const svg = window.d3.select(this);
      if (!svg.select("g.mermaid-zoom-layer").empty()) return;

      const contents = svg.html();
      svg.html('<g class="mermaid-zoom-layer">' + contents + "</g>");
      const inner = svg.select("g.mermaid-zoom-layer");
      const zoom = window.d3.zoom().on("zoom", (event) => {
        inner.attr("transform", event.transform);
      });
      svg.call(zoom);
    });
  };

  // theme.js calls this when the user changes light/dark mode.
  window.renderMermaidTheme = renderMermaid;

  const init = () => {
    findMermaidBlocks();
    renderMermaid();
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
