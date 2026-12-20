#!/bin/bash
# מחבר את הווידאו השקט עם הפסקול + אימפקטים במעברי הסצנות
set -e
cd "$(dirname "$0")/out"
STARTS=(0 7 18 27 39 51 64 77 89 104)
ffmpeg -y -loglevel error -f lavfi -i "aevalsrc=0.9*sin(2*PI*(62-30*t)*t)*exp(-4.5*t):d=1.2:s=44100" -f lavfi -i "anoisesrc=d=0.7:c=pink:a=0.5:r=44100" \
  -filter_complex "[1]highpass=f=600,lowpass=f=5000,afade=t=in:d=0.45,afade=t=out:st=0.45:d=0.25,adelay=0|0[w];[0]adelay=450|450[b];[w][b]amix=2:normalize=0,pan=stereo|c0=c0|c1=c0[o]" -map "[o]" hit.wav
F="";M="";i=0
for s in "${STARTS[@]:1}"; do ms=$(( s*1000-450 )); F+="[1:a]adelay=${ms}|${ms},volume=0.55[h$i];"; M+="[h$i]"; i=$((i+1)); done
ffmpeg -y -loglevel error -i music.mp3 -i hit.wav -i silent.mp4 \
  -filter_complex "${F}[0:a]apad=whole_dur=114,afade=t=in:d=0.6,afade=t=out:st=110.5:d=3.5[m];[m]${M}amix=$((i+1)):normalize=0,alimiter=limit=0.95[a]" \
  -map 2:v -map "[a]" -c:v copy -c:a aac -b:a 192k -t 114 -movflags +faststart "otzar-recommendations.mp4"
ffprobe -v error -show_entries format=duration,size -of csv=p=0 otzar-recommendations.mp4
