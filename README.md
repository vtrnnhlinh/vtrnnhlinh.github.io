# vtrnnhlinh.github.io

This blog uses the template from: [alshdivat/al-folio](https://github.com/alshedivat/al-folio).

## Formatting Notes

### Image with caption

```markdown
{% include figure.liquid loading="eager" path="" class="img-fluid rounded z-depth-1" %}
<div class="caption"> My two controllers! </div>
```

### Footnote

Wrap: `The number of the footnote will be automatically generated.<d-footnote>This will become a hoverable footnote.</d-footnote>` 


### Citations

- Use shared publications, add `yaml` format: `related_publications: true` 
- Use separated bib files: `bibliography: 2018-12-22-distill.bib`
- Use when want to cite: `<d-cite key="gregor2015draw"></d-cite>`

## New post template

```yaml
---
layout: post
title: 
date: 2026-05-04 17:30:00 +0700
description: 
tags: vietnamese hobbies gaming
categories: Stories-of-Culture
giscus_comments: true
related_posts: true
toc:
  sidebar: right
---
```
