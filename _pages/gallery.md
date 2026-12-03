---
layout: page
title: Gallery
permalink: /gallery/
description: A collection of photographs and little moments.
nav: true
nav_order: 4
---

<div class="gallery">
  {% assign gallery_years = site.gallery | group_by_exp: "album", "album.date | date: '%Y'" | sort: "name" | reverse %}

  {% if gallery_years.size > 0 %}
    {% for year_group in gallery_years %}
      <section class="gallery__year-group" aria-label="{{ year_group.name }}">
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
                class="gallery__album"
                href="{{ album.url | relative_url }}"
                aria-label="Open {{ album.title | escape }}"
              >
                <img
                  class="gallery__cover"
                  src="{{ cover_image | relative_url }}"
                  alt="{{ album.title | escape }}"
                  loading="lazy"
                >
                <time class="gallery__year-tag" datetime="{{ album.date | date: '%Y-%m-%d' }}">
                  {{ album.date | date: '%Y' }}
                </time>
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
