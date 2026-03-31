#!/usr/bin/env python3
"""
Create Variant 5 (Light Enterprise) from Variant 2 (Dark Enterprise).
Inverts the color scheme to white/light mode while preserving the exact design system.
"""

import os
import re
import shutil

SRC = "wireframes/variant-2"
DST = "wireframes/variant-5"

# ─── CSS Variable Replacements (dark → light) ───
CSS_VAR_REPLACEMENTS = [
    # Backgrounds: dark → light
    ("--bg-primary: #09101a", "--bg-primary: #ffffff"),
    ("--bg-secondary: #0f1923", "--bg-secondary: #f4f6f9"),
    ("--bg-card: #141e2b", "--bg-card: #ffffff"),
    ("--bg-card-hover: #1a2736", "--bg-card-hover: #f0f2f5"),
    # Borders: white transparency → black transparency
    ("--border: rgba(255,255,255,0.06)", "--border: rgba(0,0,0,0.08)"),
    # Glow stays aqua-based but slightly stronger for light bg
    ("--glow: rgba(54,198,170,0.08)", "--glow: rgba(54,198,170,0.06)"),
    # Accent colors: slightly deeper for contrast on white
    ("--aqua: #36c6aa", "--aqua: #2ba88e"),
    ("--aqua-bright: #4df0ce", "--aqua-bright: #36c6aa"),
    ("--accent: #36c6aa", "--accent: #2ba88e"),
    ("--accent-bright: #4df0ce", "--accent-bright: #36c6aa"),
    ("--accent-glow: rgba(54,198,170,0.12)", "--accent-glow: rgba(43,168,142,0.08)"),
    ("--blue: #2d80b9", "--blue: #2570a3"),
    ("--blue-bright: #4da3e0", "--blue-bright: #2d80b9"),
    ("--amber: #E8913A", "--amber: #d47f2e"),
    ("--amber-bright: #f5a554", "--amber-bright: #E8913A"),
    # Text: light → dark
    ("--text-primary: #e8ecf1", "--text-primary: #111827"),
    ("--text-secondary: rgba(232,236,241,0.55)", "--text-secondary: rgba(17,24,39,0.6)"),
    ("--text-muted: rgba(232,236,241,0.35)", "--text-muted: rgba(17,24,39,0.4)"),
]

# ─── Regex-based replacements for hardcoded inline colors ───
REGEX_REPLACEMENTS = [
    # Nav background: dark translucent → light translucent
    (r"rgba\(9,16,26,0\.85\)", "rgba(255,255,255,0.9)"),
    (r"rgba\(9,16,26,0\.9\)", "rgba(255,255,255,0.92)"),
    (r"rgba\(9,16,26,0\.95\)", "rgba(255,255,255,0.95)"),

    # White transparency overlays → black transparency (for borders, hovers, grid lines)
    # These are used for subtle overlay effects — in light mode they should be dark overlays
    (r"rgba\(255,255,255,0\.015\)", "rgba(0,0,0,0.03)"),
    (r"rgba\(255,255,255,0\.02\)", "rgba(0,0,0,0.03)"),
    (r"rgba\(255,255,255,0\.03\)", "rgba(0,0,0,0.04)"),
    (r"rgba\(255,255,255,0\.04\)", "rgba(0,0,0,0.05)"),
    (r"rgba\(255,255,255,0\.05\)", "rgba(0,0,0,0.06)"),
    (r"rgba\(255,255,255,0\.06\)", "rgba(0,0,0,0.08)"),
    (r"rgba\(255,255,255,0\.08\)", "rgba(0,0,0,0.06)"),
    (r"rgba\(255,255,255,0\.1\b\)", "rgba(0,0,0,0.08)"),
    (r"rgba\(255,255,255,0\.12\)", "rgba(0,0,0,0.1)"),
    (r"rgba\(255,255,255,0\.15\)", "rgba(0,0,0,0.1)"),
    (r"rgba\(255,255,255,0\.2\b\)", "rgba(0,0,0,0.12)"),
    (r"rgba\(255,255,255,0\.25\)", "rgba(0,0,0,0.15)"),
    (r"rgba\(255,255,255,0\.3\b\)", "rgba(0,0,0,0.15)"),
    (r"rgba\(255,255,255,0\.4\b\)", "rgba(0,0,0,0.2)"),
    (r"rgba\(255,255,255,0\.5\b\)", "rgba(0,0,0,0.25)"),
    (r"rgba\(255,255,255,0\.6\b\)", "rgba(0,0,0,0.3)"),
    (r"rgba\(255,255,255,0\.7\b\)", "rgba(0,0,0,0.4)"),
    (r"rgba\(255,255,255,0\.8\b\)", "rgba(0,0,0,0.5)"),
    (r"rgba\(255,255,255,0\.9\b\)", "rgba(0,0,0,0.6)"),

    # Black shadows: reduce intensity for light mode (already dark on white)
    (r"rgba\(0,0,0,0\.5\)", "rgba(0,0,0,0.08)"),
    (r"rgba\(0,0,0,0\.4\)", "rgba(0,0,0,0.06)"),
    (r"rgba\(0,0,0,0\.35\)", "rgba(0,0,0,0.06)"),
    (r"rgba\(0,0,0,0\.3\b\)", "rgba(0,0,0,0.05)"),
    (r"rgba\(0,0,0,0\.25\)", "rgba(0,0,0,0.05)"),
    (r"rgba\(0,0,0,0\.2\b\)", "rgba(0,0,0,0.04)"),

    # Hardcoded dark background colors used inline
    (r"background:\s*#09101a", "background: #ffffff"),
    (r"background:\s*#0f1923", "background: #f4f6f9"),
    (r"background:\s*#141e2b", "background: #ffffff"),
    (r"background:\s*#1a2736", "background: #f0f2f5"),
    (r"background-color:\s*#09101a", "background-color: #ffffff"),
    (r"background-color:\s*#0f1923", "background-color: #f4f6f9"),

    # Text color overrides using light colors → dark
    (r"color:\s*#e8ecf1", "color: #111827"),
    (r"color:\s*#fff\b", "color: #111827"),
    (r'color:\s*#ffffff\b', "color: #111827"),
    (r"color:\s*white\b", "color: #111827"),

    # Gradient text: ensure it's still visible on white
    # The gradient text uses aqua/blue which works on both, but ensure bg-clip text stays visible

    # Trust logos: were very faint white → make faint dark
    (r"color:\s*rgba\(255,255,255,0\.12\)", "color: rgba(0,0,0,0.15)"),
    (r"color:\s*rgba\(255,255,255,0\.15\)", "color: rgba(0,0,0,0.2)"),
    (r"color:\s*rgba\(255,255,255,0\.2\)", "color: rgba(0,0,0,0.2)"),

    # Button text that referenced dark bg color
    (r"color:\s*var\(--bg-primary\)", "color: #ffffff"),

    # Noise overlay: reduce for light mode
    (r"opacity:\s*0\.04'/%3E", "opacity: 0.02'/%3E"),
]

# ─── Specific string replacements for structural elements ───
STRING_REPLACEMENTS = [
    # Footer typically has dark bg — keep it dark as a contrast element
    # Actually, let's invert it too for consistency

    # Any "Variant 2" text references → "Variant 5"
    ("Variant 2", "Variant 5"),
    ("variant-2/", "variant-5/"),

    # Noise texture opacity adjustment (the body::before pseudo-element)
    ("opacity: 0.3;", "opacity: 0.15;"),
]


def process_file(src_path, dst_path):
    with open(src_path, "r", encoding="utf-8") as f:
        content = f.read()

    # Step 1: CSS variable replacements (exact string match)
    for old, new in CSS_VAR_REPLACEMENTS:
        content = content.replace(old, new)

    # Step 2: String replacements
    for old, new in STRING_REPLACEMENTS:
        content = content.replace(old, new)

    # Step 3: Regex replacements (order matters — do these after string replacements)
    for pattern, replacement in REGEX_REPLACEMENTS:
        content = re.sub(pattern, replacement, content)

    # Step 4: Fix button colors — primary buttons that use amber on dark bg
    # The btn-primary used `color: var(--bg-primary)` which we changed to white,
    # but the amber button text should be white on the amber background
    # Already handled by the var(--bg-primary) → #ffffff replacement

    # Step 5: Fix the gradient text to ensure visibility on white
    # The aqua/blue gradient works on white, but we need to make sure
    # the stat numbers gradient is adjusted
    content = content.replace(
        "background: linear-gradient(135deg, var(--text-primary) 30%, var(--aqua))",
        "background: linear-gradient(135deg, var(--text-primary) 30%, var(--aqua))"
    )

    # Step 6: Fix hero step numbers and other elements that use bg-primary as text on colored bg
    # These should stay white/light on colored backgrounds
    # The how-step-num uses `color: var(--bg-primary)` which is now white — that's correct
    # since the circle has aqua/blue gradient bg

    with open(dst_path, "w", encoding="utf-8") as f:
        f.write(content)


def main():
    base = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    src_dir = os.path.join(base, SRC)
    dst_dir = os.path.join(base, DST)

    # Create destination directory
    os.makedirs(dst_dir, exist_ok=True)

    # Copy assets directory if it exists
    src_assets = os.path.join(src_dir, "assets")
    dst_assets = os.path.join(dst_dir, "assets")
    if os.path.isdir(src_assets) and not os.path.isdir(dst_assets):
        shutil.copytree(src_assets, dst_assets)
        print(f"Copied assets directory")

    # Process all HTML files
    count = 0
    for filename in sorted(os.listdir(src_dir)):
        if not filename.endswith(".html"):
            continue
        src_path = os.path.join(src_dir, filename)
        dst_path = os.path.join(dst_dir, filename)
        process_file(src_path, dst_path)
        count += 1
        print(f"  ✓ {filename}")

    print(f"\nCreated {count} light-mode pages in {DST}/")


if __name__ == "__main__":
    main()
