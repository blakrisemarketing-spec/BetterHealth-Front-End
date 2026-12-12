#!/usr/bin/env bash
# Phone versions of the hero photos that ad landing pages open on.
#
# On a phone each hero shows only the middle of its photo: the box is about
# 400 px tall and object-cover crops the sides. The full 1280 px photo was
# 70-130 KB, most of it pixels the phone never shows, and on mobile data it
# was half the wait before the page's main picture appeared. These crops are
# exactly the part a phone shows, at the same pixel height, so they look the
# same and weigh 22-59 KB. The pages pick them with <picture> below 640 px
# (Tailwind's sm breakpoint, where the hero's shape changes).
#
# Re-run after replacing a photo. Needs cwebp (brew install webp).
set -euo pipefail
cd "$(dirname "$0")/.."

# Package pages: 1280x720 photo, centred box -> the middle 720x720.
for src in src/assets/screening-bundles/*-bundle.webp; do
  cwebp -quiet -q 75 -m 6 -crop 280 0 720 720 "$src" -o "${src%.webp}-phone.webp"
done

# /book-tests: 1536x1024 photo shown at object-[70%_center] in a box about
# 400x580 -> a 700 px wide strip, 70% of the way across.
cwebp -quiet -q 75 -m 6 -crop 585 0 700 1024 public/photos/page-book.webp -o public/photos/page-book-phone.webp

ls -l src/assets/screening-bundles/*-phone.webp public/photos/page-book-phone.webp
