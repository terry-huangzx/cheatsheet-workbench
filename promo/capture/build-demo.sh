#!/bin/sh
# Builds the workbench the video records: the English demo at 5.85pt instead of 5.6pt,
# so it starts slightly over one page and the cuts in the video bring it back under.
set -e
cd "$(dirname "$0")"
REPO=../..
sed 's#body{font:5.6pt/1.17#body{font:5.85pt/1.17#' $REPO/examples/demo-en/cheatsheet.html > cheatsheet.html
python3 $REPO/tools/wb.py build cheatsheet.html workbench.html --doc picks/promo --cols 4 --pages 1 --lang zh --title "Statistics cheatsheet · workbench"
python3 $REPO/tools/wb.py measure workbench.html
