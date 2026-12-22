# Prompt latar Gemini · Cerita Bapak Pajak #1 (10 slide)

Cara pakai: buka Gemini, tempel PROMPT DASAR lalu tambahkan baris ADEGAN dan RUANG KOSONG slide itu.
Simpan hasilnya sebagai `latar/latar-01.png` sampai `latar/latar-10.png` (rasio 3:4, minimal 1080 x 1440).
Jangan minta Gemini menggambar Bapak Pajak: tokoh ditempel dari stiker supaya wajahnya selalu sama.

## PROMPT DASAR (sama untuk semua slide)

```
Line-art illustration, clean black ink lines on a plain cream background (#F4F1E8), editorial sketch style like a hand-drawn comic panel, no shading, no colour fill, portrait 3:4.
Keep the top 40% of the image almost empty (light sky, plain wall) so speech bubbles can be placed there.
Do NOT draw any main character or large person in the empty standing space described below. Small background people are fine, drawn in the same black line style.
Colour only ONE object in jade green #126B50, everything else black lines on cream.
No text, no letters, no logos, no brand names, no watermarks.
```

## Per slide

| Slide | Ruang kosong untuk tokoh | ADEGAN | Objek jade |
|---|---|---|---|
| 01 | kanan bawah | A cluttered HR desk at night: stacks of paper files, a wall clock showing late evening, a desk lamp, crumpled papers on the floor, a dark office window. | the computer monitor |
| 02 | kiri bawah | A neat, calm office desk in daytime: tidy folders, a calendar on the wall, a potted plant, a coffee mug, sunlight from a window. | the calendar |
| 03 | kanan bawah | An office notice board with a new document pinned on it, small office workers in the background looking surprised, papers flying lightly. | the new document on the board |
| 04 | tengah bawah | A study desk buried in thick regulation books and printed form pages, a laptop showing an online form with many empty fields, sticky notes everywhere, a whiteboard full of arrows and question marks. | the laptop screen |
| 05 | kiri bawah | Front view of an office building cut open like a dollhouse, 4 rooms: an HR person at a desk, a payroll admin with a calculator, a finance staff with spreadsheets, a small shop owner counting cash. | one computer screen |
| 06 | kanan bawah | A training room seen from the back: rows of chairs with small employees, one hand raised with a question, a blank presentation screen in front. | the raised hand's payslip paper |
| 07 | tengah bawah | A quiet, almost empty room at night with one desk lamp shining on an old open notebook and a few old books. | the notebook |
| 08 | kiri bawah | A fork in a path: the left road leads to a stormy cloud over a pile of paperwork, the right road leads to a sunny small study corner with a laptop; a wooden signpost at the fork (no text on the signs). | the right-hand signpost |
| 09 | kanan bawah | A bright modern workspace: laptop on a desk, a calculator, a few sticky notes, a window with plants. Leave a second empty spot just left of the standing space (for a small companion figure). | the laptop screen |
| 10 | kanan bawah | A relaxed rooftop terrace at sunset with string lights, two bean bags, a low table with two cups of tea, city roofs in the background. Keep the left bottom area simple (for text). | one cup of tea |

## Setelah semua latar ada

```
python3 sumber/compose.py naskah-cerita-bapak-pajak-01.json png/
```
