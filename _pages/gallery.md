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

    galleries.forEach((grid) => {
      const tiles = grid.querySelectorAll(".gallery__album");

      const layoutTiles = () => {
        tiles.forEach((tile) => {
          const image = tile.querySelector(".gallery__cover");
          if (!image || !image.naturalWidth || !image.naturalHeight) return;

          const isLandscape = image.naturalWidth > image.naturalHeight;
          tile.classList.toggle("gallery__album--landscape", isLandscape);

          const rowHeight = 8;
          const rowGap = parseFloat(getComputedStyle(grid).rowGap) || 6;
          const imageHeight = image.getBoundingClientRect().height;
          const rowSpan = Math.ceil((imageHeight + rowGap) / (rowHeight + rowGap));

          tile.style.gridRowEnd = `span ${rowSpan}`;
        });
      };

      tiles.forEach((tile) => {
        const image = tile.querySelector(".gallery__cover");
        if (!image) return;
        image.addEventListener("load", layoutTiles);
      });

      if ("ResizeObserver" in window) {
        new ResizeObserver(layoutTiles).observe(grid);
      } else {
        window.addEventListener("resize", layoutTiles);
      }

      layoutTiles();
    });
  })();
</script>
