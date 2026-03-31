#!/usr/bin/env python3
"""Add Variant 5 (Light Enterprise) to the wireframes index page."""
import re

INDEX = "wireframes/index.html"

with open(INDEX, "r", encoding="utf-8") as f:
    content = f.read()

# 1. Add V5 font class
content = content.replace(
    ".v4-font { font-family: 'Work Sans', sans-serif; }",
    ".v4-font { font-family: 'Work Sans', sans-serif; }\n  .v5-font { font-family: 'Sora', sans-serif; }"
)

# 2. Add V5 dot color
content = content.replace(
    ".pv-dot-v4 { background: #FF6B00; }",
    ".pv-dot-v4 { background: #FF6B00; }\n  .pv-dot-v5 { background: #2ba88e; }"
)

# 3. Add V5 animation
content = content.replace(
    ".variant-card:nth-child(4) { animation: fadeUp 0.5s ease both 0.5s; }",
    ".variant-card:nth-child(4) { animation: fadeUp 0.5s ease both 0.5s; }\n  .variant-card:nth-child(5) { animation: fadeUp 0.5s ease both 0.6s; }"
)

# 4. Update stats: 4 variants → 5, 260 pages → 325
content = content.replace(
    '<div class="stat"><div class="stat-num">4</div><div class="stat-label">Variants</div></div>',
    '<div class="stat"><div class="stat-num">5</div><div class="stat-label">Variants</div></div>'
)
content = content.replace(
    '<div class="stat"><div class="stat-num">260</div><div class="stat-label">Total Pages</div></div>',
    '<div class="stat"><div class="stat-num">325</div><div class="stat-label">Total Pages</div></div>'
)

# 5. Update header text
content = content.replace(
    "Four distinct design directions",
    "Five distinct design directions"
)

# 6. Add V5 variant card after V4
v5_card = """
    <!-- V5: Light Enterprise -->
    <a href="variant-5/01-home.html" class="variant-card">
      <div class="variant-preview">
        <iframe src="variant-5/01-home.html" loading="lazy" tabindex="-1"></iframe>
        <div class="variant-preview-overlay"></div>
        <div class="variant-number">Variant 5</div>
      </div>
      <div class="variant-body">
        <div class="variant-title">Light Enterprise</div>
        <div class="variant-desc">White mode inversion of Dark Enterprise. Same Sora geometric headlines, glass-morphism cards, and grid overlays — now on clean white with refined shadows. Crisp, modern SaaS feel.</div>
        <div class="variant-tokens">
          <div class="variant-token">
            <div class="token-colors">
              <div class="token-swatch" style="background:#ffffff; border-color: #ddd;"></div>
              <div class="token-swatch" style="background:#f4f6f9; border-color: #ddd;"></div>
              <div class="token-swatch" style="background:#2ba88e;"></div>
              <div class="token-swatch" style="background:#2570a3;"></div>
              <div class="token-swatch" style="background:#d47f2e;"></div>
            </div>
          </div>
          <div class="variant-token">
            <span class="token-font v5-font">Sora</span> + Montserrat
          </div>
        </div>
        <div class="variant-cta">Explore Variant 5 <span class="variant-cta-arrow">&rarr;</span></div>
      </div>
    </a>"""

content = content.replace(
    "  </div>\n\n  <!-- PAGE INDEX -->",
    v5_card + "\n\n  </div>\n\n  <!-- PAGE INDEX -->"
)

# 7. Add V5 link to every page dropdown
# Pattern: after each V4 Bold Industrial line, add V5 Light Enterprise
content = content.replace(
    '<span class="pv-dot pv-dot-v4"></span>V4 Bold Industrial</a>',
    '<span class="pv-dot pv-dot-v4"></span>V4 Bold Industrial</a>\n        <a href="PLACEHOLDER" class="pv-link"><span class="pv-dot pv-dot-v5"></span>V5 Light Enterprise</a>'
)

# Now fix the V5 links — each page dropdown has the V4 link with the correct filename
# We need to find each V4 link and derive the V5 link from it
import re

# Find all v4 links and their corresponding v5 placeholders
# Pattern: href="variant-4/XX-name.html"...V4...followed by...PLACEHOLDER
lines = content.split('\n')
new_lines = []
for i, line in enumerate(lines):
    if 'PLACEHOLDER' in line:
        # Look back to find the v4 href
        for j in range(i-1, max(i-5, 0), -1):
            m = re.search(r'href="variant-4/([^"]+)"', lines[j])
            if m:
                filename = m.group(1)
                line = line.replace('PLACEHOLDER', f'variant-5/{filename}')
                break
    new_lines.append(line)

content = '\n'.join(new_lines)

with open(INDEX, "w", encoding="utf-8") as f:
    f.write(content)

print("Updated index.html with Variant 5")
