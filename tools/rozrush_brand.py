"""Add the RozRush mark (top left) and a 1.5 s closing card. Run 'rozrush_brand.py assets' once, then 'rozrush_brand.py IN OUT'."""
import subprocess,sys,os
from PIL import Image,ImageDraw,ImageFont
L='/mnt/project-files/rozrush/A-play-logo-800.png'
F='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def assets():
    lg=Image.open(L).convert('RGBA')
    bg=lg.getpixel((20,20))
    m=Image.new('RGBA',(220,64),(0,0,0,0));d=ImageDraw.Draw(m)
    d.rounded_rectangle((0,0,219,63),32,fill=bg[:3]+(225,))
    s=lg.resize((52,52));k=Image.new('L',(52,52),0);ImageDraw.Draw(k).ellipse((0,0,51,51),fill=255);m.paste(s,(8,6),k)
    d.text((70,17),'RozRush',font=ImageFont.truetype(F,27),fill='white');m.save('/tmp/rozrush_mark.png')
    c=Image.new('RGB',(720,1280),bg[:3]);c.paste(lg.resize((400,400)),(160,340),lg.resize((400,400)))
    d=ImageDraw.Draw(c)
    for t,y,z in (('RozRush',790,76),('A new story every day',900,38)):
        f=ImageFont.truetype(F,z);d.text((360,y),t,font=f,fill='white',anchor='mt')
    c.save('/tmp/rozrush_end.png')
if sys.argv[1]=='assets': assets(); sys.exit()
i,o=sys.argv[1:]
fps=subprocess.run(['ffprobe','-v','error','-select_streams','v','-show_entries','stream=avg_frame_rate','-of','csv=p=0',i],capture_output=True,text=True).stdout.strip()
subprocess.run(['ffmpeg','-v','error','-y','-threads','2','-i',i,'-i','/tmp/rozrush_mark.png','-loop','1','-framerate',fps,'-t','1.5','-i','/tmp/rozrush_end.png','-f','lavfi','-t','1.5','-i','anullsrc=r=44100:cl=stereo',
 '-filter_complex',f'[0:v][1:v]overlay=24:40,fps={fps},setsar=1,format=yuv420p[a];[2:v]setsar=1,format=yuv420p[b];[0:a]aresample=44100,aformat=channel_layouts=stereo[x];[a][x][b][3:a]concat=n=2:v=1:a=1[v][s]',
 '-map','[v]','-map','[s]','-c:v','libx264','-preset','fast','-crf','18','-c:a','aac','-b:a','160k','-movflags','+faststart',o],check=True)
