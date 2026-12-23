#!/usr/bin/env bash
# SFX sintetis milik sendiri (aman lisensi), dibuat ffmpeg. Dasar: make-sfx.sh skill bapak-pajak-sinematik + 5 tambahan.
# Pakai: bash sumber/sfx.sh aset/sfx
set -euo pipefail
OUT=${1:?folder output}; mkdir -p "$OUT"
gen() { ffmpeg -loglevel error -y -f lavfi -i "$1" -af "$2" -ar 48000 -ac 2 "$OUT/$3"; }
gen "aevalsrc=0.7*sin(2*PI*1900*t)*exp(-t*90):d=0.08" "volume=0.8" tick.wav
gen "aevalsrc=0.8*sin(2*PI*(520+1800*exp(-t*38))*t)*exp(-t*22):d=0.3" "volume=0.9" pop.wav
gen "aevalsrc=0.9*sin(2*PI*(48+140*exp(-t*14))*t)*exp(-t*3.5)+0.25*(random(0)*2-1)*exp(-t*60):d=1.4" "lowpass=f=3000,volume=1.0" hit.wav
gen "anoisesrc=d=0.7:c=pink:a=0.7" "highpass=f=350,lowpass=f=5000,afade=t=in:d=0.32,afade=t=out:st=0.32:d=0.38" whoosh.wav
gen "aevalsrc=0.35*sin(2*PI*(180+520*t*t)*t)*t+0.12*(random(0)*2-1)*t*t:d=1.0" "highpass=f=120,afade=t=out:st=0.9:d=0.1" rise.wav
gen "aevalsrc=0.5*sin(2*PI*1320*t)*exp(-t*6)+0.3*sin(2*PI*1980*t)*exp(-t*8):d=0.9" "volume=0.8" ding.wav
gen "aevalsrc=0.7*sin(2*PI*(220+260*sin(2*PI*7*t)*exp(-t*4))*t)*exp(-t*5):d=0.6" "volume=0.8" boing.wav
gen "aevalsrc=0.5*sin(2*PI*(900-700*t)*t)*exp(-t*2.5):d=0.7" "volume=0.7" turun.wav
gen "aevalsrc=0.6*sin(2*PI*2400*t)*exp(-t*40)+0.4*sin(2*PI*3100*t)*exp(-(t-0.09)*40)*gte(t\\,0.09):d=0.25" "volume=0.7" ketik.wav
gen "aevalsrc=0.45*(sin(2*PI*660*t)*lt(t\\,0.12)+sin(2*PI*990*t)*gte(t\\,0.12))*exp(-mod(t\\,0.12)*10):d=0.3" "volume=0.7" notif.wav
gen "aevalsrc=0.07*(sin(2*PI*110*t)+0.7*sin(2*PI*164.81*t)+0.5*sin(2*PI*220*t)+0.35*sin(2*PI*261.63*t))*(0.8+0.2*sin(2*PI*0.25*t)):d=60" "lowpass=f=1800,afade=t=in:d=1.5" bed.wav
echo "SFX: $(ls "$OUT" | tr '\n' ' ')"
