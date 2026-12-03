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
      <h2 class="gallery__year">{{ year_group.name }}</h2>
      <div class="gallery__grid">
        {% assign albums = year_group.items | sort: "date" | reverse %}
        {% for album in albums %}
          {% assign cover_image = album.cover %}
          {% if cover_image == blank and album.images.size > 0 %}
            {% assign first_image = album.images | first %}
            {% assign cover_image = first_image.path %}
          {% endif %}
          <a class="gallery__album" href="{{ album.url | relative_url }}" aria-label="Open album: {{ album.title | escape }}">
            <div class="gallery__stack">
              {% if cover_image != blank %}
                <img
                  class="gallery__cover"
                  src="{{ cover_image | relative_url }}"
                  alt="{{ album.title | escape }}"
                  loading="lazy"
                >
              {% else %}
                <div class="gallery__cover" role="img" aria-label="No cover image available"></div>
              {% endif %}
            </div>
            <div class="gallery__meta">
              <h3 class="gallery__title">{{ album.title }}</h3>
              <span class="gallery__count">{{ album.images.size }} photos</span>
            </div>
            {% if album.description %}
              <p class="gallery__description">{{ album.description }}</p>
            {% endif %}
          </a>
        {% endfor %}
      </div>
    {% endfor %}
  {% else %}
    <p>No albums yet. Check back soon.</p>
  {% endif %}
</div>
