#!/bin/bash
# rozrush_render.sh IN OUT : RozRush mark + closing card, -14 LUFS, HEVC under 9.4 MB (Claude in Chrome uploads stop at 10 MB).
# Needs 'rozrush_brand.py assets' first.
i=$1; o=$2
fps=$(ffprobe -v error -select_streams v -show_entries stream=avg_frame_rate -of csv=p=0 "$i")
d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$i")
br=$(python3 -c "print(min(1600,int(9.2*8000/($d+1.5)-135)))")
F="[0:v]scale=720:1280[z];[z][1:v]overlay=24:40,fps=$fps,setsar=1,format=yuv420p[a];[2:v]setsar=1,format=yuv420p[b];[0:a]loudnorm=I=-14:TP=-1:LRA=11,aresample=48000,aformat=channel_layouts=stereo[x];[a][x][b][3:a]concat=n=2:v=1:a=1[v][s]"
IN=(-i "$i" -i /tmp/rozrush_mark.png -loop 1 -framerate $fps -t 1.5 -i /tmp/rozrush_end.png -f lavfi -t 1.5 -i anullsrc=r=48000:cl=stereo -filter_complex "$F" -map '[v]' -map '[s]')
E="-c:v libx265 -preset fast -b:v ${br}k -tag:v hvc1"
ffmpeg -v error -y "${IN[@]}" $E -x265-params "vbv-maxrate=$((br*3)):vbv-bufsize=$((br*4)):log-level=none" -c:a aac -b:a 128k -movflags +faststart "$o.part.mp4" && mv "$o.part.mp4" "$o"
