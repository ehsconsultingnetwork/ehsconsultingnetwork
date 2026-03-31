#!/usr/bin/env python3
"""Fix remaining dark-mode colors in variant-5 files that weren't caught by the initial script.
Handles minified CSS, inline styles, and edge cases."""

import os
import re
import glob

DIR = "wireframes/variant-5"

# Minified CSS var replacements (no spaces around colons)
MINIFIED_REPLACEMENTS = [
    ("--bg-primary:#09101a", "--bg-primary:#ffffff"),
    ("--bg-secondary:#0f1923", "--bg-secondary:#f4f6f9"),
    ("--bg-card:#141e2b", "--bg-card:#ffffff"),
    ("--bg-card-hover:#1a2736", "--bg-card-hover:#f0f2f5"),
    ("--border:rgba(255,255,255,0.06)", "--border:rgba(0,0,0,0.08)"),
    ("--glow:rgba(54,198,170,0.08)", "--glow:rgba(54,198,170,0.06)"),
    ("--aqua:#36c6aa", "--aqua:#2ba88e"),
    ("--aqua-bright:#4df0ce", "--aqua-bright:#36c6aa"),
    ("--accent:#36c6aa", "--accent:#2ba88e"),
    ("--accent-bright:#4df0ce", "--accent-bright:#36c6aa"),
    ("--accent-glow:rgba(54,198,170,0.12)", "--accent-glow:rgba(43,168,142,0.08)"),
    ("--blue:#2d80b9", "--blue:#2570a3"),
    ("--blue-bright:#4da3e0", "--blue-bright:#2d80b9"),
    ("--amber:#E8913A", "--amber:#d47f2e"),
    ("--amber-bright:#f5a554", "--amber-bright:#E8913A"),
    ("--text-primary:#e8ecf1", "--text-primary:#111827"),
    ("--text-secondary:rgba(232,236,241,0.55)", "--text-secondary:rgba(17,24,39,0.6)"),
    ("--text-muted:rgba(232,236,241,0.35)", "--text-muted:rgba(17,24,39,0.4)"),
]

# Inline style hardcoded color fixes
# Button text on colored backgrounds: dark bg color → white
INLINE_FIXES = [
    # color:#09101a on buttons (text on amber/aqua backgrounds) → white
    (r'color:#09101a', 'color:#ffffff'),
    # color:#0f1923 as text → dark
    (r'color:#0f1923', 'color:#111827'),
    # background:#09101a inline → white
    (r'background:#09101a', 'background:#ffffff'),
    (r'background:#0f1923', 'background:#f4f6f9'),
    (r'background:#141e2b', 'background:#ffffff'),
    (r'background:#1a2736', 'background:#f0f2f5'),
    # Remaining rgba(255,255,255,...) in minified CSS
    (r'rgba\(255,255,255,0\.06\)', 'rgba(0,0,0,0.08)'),
    (r'rgba\(255,255,255,0\.04\)', 'rgba(0,0,0,0.05)'),
    (r'rgba\(255,255,255,0\.03\)', 'rgba(0,0,0,0.04)'),
    (r'rgba\(255,255,255,0\.02\)', 'rgba(0,0,0,0.03)'),
    (r'rgba\(255,255,255,0\.015\)', 'rgba(0,0,0,0.03)'),
    (r'rgba\(255,255,255,0\.08\)', 'rgba(0,0,0,0.06)'),
    (r'rgba\(255,255,255,0\.1\b\)', 'rgba(0,0,0,0.08)'),
    (r'rgba\(255,255,255,0\.12\)', 'rgba(0,0,0,0.1)'),
    (r'rgba\(255,255,255,0\.15\)', 'rgba(0,0,0,0.1)'),
    (r'rgba\(255,255,255,0\.2\b\)', 'rgba(0,0,0,0.12)'),
    (r'rgba\(255,255,255,0\.25\)', 'rgba(0,0,0,0.15)'),
    (r'rgba\(255,255,255,0\.3\b\)', 'rgba(0,0,0,0.15)'),
    (r'rgba\(255,255,255,0\.4\b\)', 'rgba(0,0,0,0.2)'),
    (r'rgba\(255,255,255,0\.5\b\)', 'rgba(0,0,0,0.25)'),
    # Nav bg with minified rgba
    (r'rgba\(9,16,26,0\.85\)', 'rgba(255,255,255,0.9)'),
    (r'rgba\(9,16,26,0\.9\)', 'rgba(255,255,255,0.92)'),
    # Text colors
    (r'color:#e8ecf1', 'color:#111827'),
    (r'color:#fff\b(?!f)', 'color:#111827'),
    (r'color:#ffffff', 'color:#111827'),
    (r'color:white\b', 'color:#111827'),
    # Shadow fixes for minified
    (r'rgba\(0,0,0,0\.5\)', 'rgba(0,0,0,0.08)'),
    (r'rgba\(0,0,0,0\.4\)', 'rgba(0,0,0,0.06)'),
    (r'rgba\(0,0,0,0\.35\)', 'rgba(0,0,0,0.06)'),
    (r'rgba\(0,0,0,0\.3\b\)', 'rgba(0,0,0,0.05)'),
    (r'rgba\(0,0,0,0\.25\)', 'rgba(0,0,0,0.05)'),
    (r'rgba\(0,0,0,0\.2\b\)', 'rgba(0,0,0,0.04)'),
    # Hardcoded #1a2433 (dropdown bg)
    (r'#1a2433', '#ffffff'),
]

def fix_file(filepath):
    with open(filepath, "r", encoding="utf-8") as f:
        content = f.read()

    original = content

    # Apply minified CSS var replacements
    for old, new in MINIFIED_REPLACEMENTS:
        content = content.replace(old, new)

    # Apply regex inline fixes
    for pattern, replacement in INLINE_FIXES:
        content = re.sub(pattern, replacement, content)

    if content != original:
        with open(filepath, "w", encoding="utf-8") as f:
            f.write(content)
        return True
    return False

def main():
    base = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    target_dir = os.path.join(base, DIR)

    fixed = 0
    for filepath in sorted(glob.glob(os.path.join(target_dir, "*.html"))):
        if fix_file(filepath):
            fixed += 1
            print(f"  Fixed: {os.path.basename(filepath)}")

    print(f"\nFixed {fixed} files")

if __name__ == "__main__":
    main()
