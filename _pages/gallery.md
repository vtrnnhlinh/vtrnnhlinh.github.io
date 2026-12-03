---
layout: page
title: Gallery
permalink: /gallery/
description: A collection of photographs and little moments.
nav: true
nav_order: 3
---

<div class="gallery">
  {% assign gallery_years = site.gallery | group_by_exp: "album", "album.date | date: '%Y'" | sort: "name" | reverse %}

  {% if gallery_years.size > 0 %}
    {% for year_group in gallery_years %}
      <section class="gallery__year-group" aria-label="{{ year_group.name }}">
        <div class="gallery__year-divider">
          <span>{{ year_group.name }}</span>
        </div>
        <div class="gallery__grid">
          {% assign albums = year_group.items | sort: "date" | reverse %}
          {% for album in albums %}
            {% assign cover_image = album.cover %}
            {% if cover_image == blank and album.images.size > 0 %}
              {% assign first_image = album.images | first %}
              {% assign cover_image = first_image.path %}
            {% endif %}
            {% if cover_image != blank %}
              <a
                class="gallery__album{% if album.images.size > 1 %} gallery__album--stacked{% endif %}"
                href="{{ album.url | relative_url }}"
                aria-label="Open {{ album.title | escape }}{% if album.images.size > 1 %}, {{ album.images.size }} photos{% endif %}"
              >
                <img
                  class="gallery__cover"
                  src="{{ cover_image | relative_url }}"
                  alt="{{ album.title | escape }}"
                  loading="lazy"
                >
              </a>
            {% endif %}
          {% endfor %}
        </div>
      </section>
    {% endfor %}
  {% else %}
    <p>No photographs yet.</p>
  {% endif %}
</div>

<script>
  (() => {
    document.querySelectorAll(".gallery__grid").forEach((grid) => {
      const albums = Array.from(grid.querySelectorAll(".gallery__album"));
      if (!albums.length) return;

      const images = albums.map((album) => album.querySelector(".gallery__cover"));
      images.forEach((image) => {
        if (image) image.loading = "eager";
      });

      let lastWidth = 0;
      let resizeObserver;

      const isMobile = () => window.matchMedia("(max-width: 575.98px)").matches;

      const renderMasonry = () => {
        const width = grid.clientWidth;
        if (!width) return;

        const mobile = isMobile();
        const gap = mobile ? 4 : 6;
        const minColumnWidth = mobile ? 140 : 220;
        const maxColumns = mobile ? 2 : 3;
        const columnCount = Math.max(
          1,
          Math.min(maxColumns, Math.floor((width + gap) / (minColumnWidth + gap)))
        );
        const columnWidth = (width - gap * (columnCount - 1)) / columnCount;

        const fragment = document.createDocumentFragment();
        const columns = Array.from({ length: columnCount }, () => {
          const element = document.createElement("div");
          element.className = "gallery__column";
          fragment.appendChild(element);
          return { element, height: 0 };
        });

        albums.forEach((album, index) => {
          const image = images[index];
          const ratio = image && image.naturalWidth && image.naturalHeight
            ? image.naturalHeight / image.naturalWidth
            : 1;
          const estimatedHeight = columnWidth * ratio + gap;
          const shortest = columns.reduce((best, column) =>
            column.height < best.height ? column : best
          );

          shortest.element.appendChild(album);
          shortest.height += estimatedHeight;
        });

        grid.replaceChildren(fragment);
        lastWidth = width;
      };

      images.forEach((image) => {
        if (!image) return;
        image.addEventListener("load", renderMasonry);
        image.addEventListener("error", renderMasonry);
      });

      // Render immediately with a square fallback ratio; refine each tile as
      // its real image dimensions become available. One failed image won't
      // prevent the rest of the gallery or page footer from laying out.
      renderMasonry();

      if ("ResizeObserver" in window) {
        resizeObserver = new ResizeObserver((entries) => {
          const width = entries[0].contentRect.width;
          if (Math.abs(width - lastWidth) > 1) renderMasonry();
        });
        resizeObserver.observe(grid);
      } else {
        window.addEventListener("resize", renderMasonry);
      }
    });
  })();
</script>
