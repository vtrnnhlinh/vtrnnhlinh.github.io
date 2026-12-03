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
    const galleries = document.querySelectorAll(".gallery__grid");
    const targetRowHeight = 230;

    galleries.forEach((gallery) => {
      const tiles = Array.from(gallery.querySelectorAll(".gallery__album"));
      if (!tiles.length) return;

      const images = tiles.map((tile) => tile.querySelector(".gallery__cover"));
      images.forEach((image) => {
        if (image) image.loading = "eager";
      });

      let resizeObserver;

      const renderRows = () => {
        if (images.some((image) => !image || !image.complete || !image.naturalWidth || !image.naturalHeight)) return;

        const availableWidth = gallery.clientWidth;
        const rowGap = parseFloat(getComputedStyle(gallery).rowGap) || 6;
        if (!availableWidth) return;

        const items = tiles.map((tile, index) => ({
          tile,
          ratio: images[index].naturalWidth / images[index].naturalHeight
        }));

        const rows = [];
        let currentRow = [];

        const rowHeight = (row, width) => {
          const gaps = rowGap * Math.max(0, row.length - 1);
          const ratioSum = row.reduce((sum, item) => sum + item.ratio, 0);
          return (width - gaps) / ratioSum;
        };

        items.forEach((item) => {
          if (currentRow.length) {
            const currentHeight = rowHeight(currentRow, availableWidth);
            const candidateHeight = rowHeight([...currentRow, item], availableWidth);

            if (Math.abs(currentHeight - targetRowHeight) <= Math.abs(candidateHeight - targetRowHeight)) {
              rows.push(currentRow);
              currentRow = [];
            }
          }

          currentRow.push(item);
        });

        if (currentRow.length) rows.push(currentRow);

        const fragment = document.createDocumentFragment();

        rows.forEach((row, index) => {
          const isLastRow = index === rows.length - 1;
          const naturalHeight = rowHeight(row, availableWidth);
          const height = isLastRow
            ? Math.min(targetRowHeight, naturalHeight)
            : Math.min(300, naturalHeight);

          const rowElement = document.createElement("div");
          rowElement.className = "gallery__row";
          rowElement.style.height = `${height}px`;

          row.forEach((item) => {
            item.tile.style.width = `${height * item.ratio}px`;
            item.tile.style.height = `${height}px`;
            rowElement.appendChild(item.tile);
          });

          fragment.appendChild(rowElement);
        });

        gallery.replaceChildren(fragment);
      };

      images.forEach((image) => {
        if (image && !image.complete) image.addEventListener("load", renderRows, { once: true });
        if (image) image.addEventListener("error", renderRows, { once: true });
      });

      if ("ResizeObserver" in window) {
        resizeObserver = new ResizeObserver(renderRows);
        resizeObserver.observe(gallery);
      } else {
        window.addEventListener("resize", renderRows);
      }

      renderRows();
    });
  })();
</script>
