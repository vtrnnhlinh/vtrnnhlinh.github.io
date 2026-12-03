---
layout: page
title: pic.jpg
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
      let columns = [];

      const getColumnCount = (width) => {
        const isMobile = window.matchMedia("(max-width: 575.98px)").matches;
        const minColumnWidth = isMobile ? 140 : 220;
        const maxColumns = isMobile ? 2 : 3;
        return Math.max(1, Math.min(maxColumns, Math.floor((width + 6) / (minColumnWidth + 6))));
      };

      const renderMasonry = () => {
        if (images.some((image) => !image || !image.complete || !image.naturalWidth || !image.naturalHeight)) return;

        const width = grid.clientWidth;
        if (!width) return;

        const columnCount = getColumnCount(width);
        const gap = window.matchMedia("(max-width: 575.98px)").matches ? 4 : 6;
        const columnWidth = (width - gap * (columnCount - 1)) / columnCount;

        const fragment = document.createDocumentFragment();
        columns = Array.from({ length: columnCount }, () => {
          const column = document.createElement("div");
          column.className = "gallery__column";
          fragment.appendChild(column);
          return { element: column, height: 0 };
        });

        // Greedy shortest-column placement: put the next photo where it
        // produces the smallest total column height.
        albums.forEach((album, index) => {
          const image = images[index];
          const shortest = columns.reduce((best, column) =>
            column.height < best.height ? column : best
          );
          const ratio = image.naturalHeight / image.naturalWidth;
          const estimatedHeight = columnWidth * ratio + 6;
          shortest.element.appendChild(album);
          shortest.height += estimatedHeight;
        });

        grid.replaceChildren(fragment);
        lastWidth = width;
      };

      images.forEach((image) => {
        if (image && !image.complete) image.addEventListener("load", renderMasonry, { once: true });
        if (image) image.addEventListener("error", renderMasonry, { once: true });
      });

      renderMasonry();

      if ("ResizeObserver" in window) {
        const observer = new ResizeObserver((entries) => {
          const width = entries[0].contentRect.width;
          if (Math.abs(width - lastWidth) > 1) renderMasonry();
        });
        observer.observe(grid);
      } else {
        window.addEventListener("resize", renderMasonry);
      }
    });
  })();
</script>