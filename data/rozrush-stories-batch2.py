"""Kids story packages for RozRush, batch 1 (11 passed) + batch 2 (27), in posting order.
Usage: rozrush-stories-batch2.py BATCH1.json OUT.json. Adds series, next-story line and slots (3 a day from 2 Jan 2027)."""
import json,sys
from datetime import datetime,timedelta
SER={'K':'Kind Hearts','A':'Animal Tales','D':'Dino Valley','M':'Magic Tales'}
S1={'R-001':'K','R-002':'K','R-003':'D','R-004':'A','R-006':'A','R-007':'A','R-008':'K','R-009':'M','R-010':'A','R-011':'K','R-015':'A'}
# source, series, title, phrase, line 1, line 2, first hashtag, extra tags
N=[
('101','A','Daisy the Cow Leads Rabbits Out of the Mud','animal stories for kids','Animal stories for kids: a storm floods the path, and a family of rabbits is stuck on the wrong side.','Daisy the cow is big, calm and ready to walk in front.','animalstories',['cow story for kids','rabbit story for kids','kindness story']),
('108','K','Leo Finds a Tiny Button That Says Sorry','stories about saying sorry','Leo knocks down his friend\'s tower, in one of our stories about saying sorry.','The word is hard to say, until he spots a little red button on the floor.','sayingsorry',['apology story for kids','friendship story for kids','school story for kids']),
('135','M','Leo and the Kingdom of Honesty','honesty story for kids','An honesty story for kids: a golden door in the forest opens into a shining kingdom.','Then Leo finds a diamond that belongs to someone else.','honesty',['moral story about honesty','fairy tale for kids','magic story for kids']),
('112','K','Mia Tries One Day Without Complaining','gratitude story for kids','A gratitude story for kids: each time Mia wants to complain, she has to find one thing to be thankful for.','Breakfast, lunch and a rainy walk home all put her to the test.','gratitude',['thankful story for kids','being thankful','mindfulness for kids']),
('118','A','Percy the Peacock Gets Caught in the Rain','peacock story','A peacock story for kids about Percy, who thinks he is the most beautiful animal in the forest.','One heavy storm soaks his feathers, and he sees what the smaller animals are doing.','peacock',['animal stories for kids','story about pride','kindness story for kids']),
('110','M','Lina Finds a Wand That Makes Her Wait','stories about patience','One of our stories about patience: Lina finds a silver wand, waves it, and nothing happens.','A quiet voice tells her the one rule it follows.','patience',['patience story for kids','magic wand story','magic story for kids']),
('117','K','Oliver and the Three Magic Words','good manners for kids','Good manners for kids, in one short story: Oliver shouts for everything he wants.','His grandmother knows three words that work much better.','goodmanners',['please and thank you','manners story for kids','polite words for kids']),
('128','A','Oliver the Baby Owl Asks His Friends','owl story for kids','An owl story for kids about Oliver, who wants to learn everything by himself.','After a bumpy landing, a rabbit, a squirrel and a deer each teach him something.','owl',['animal stories for kids','baby owl','story about asking for help']),
('114','K','Mimi Finds a Star in Her Lunchbox','sharing story for kids','A sharing story for kids: Mimi splits her lunch with a new girl who forgot hers.','The next day there is a tiny silver star inside her lunchbox.','sharing',['lunchbox story','new friend story','kindness story for kids']),
('139','M','Eli and the Door That Opens With Kindness','kindness story for kids','A kindness story for kids: Eli finds a tiny golden door between two old trees.','It opens a little wider each time he does something kind.','kindness',['magic door story','magic story for kids','stories about kindness']),
('130','A','Benny the Bear Cub Never Cleans Up','clean up story for kids','A clean up story for kids: Benny the bear cub leaves his toys everywhere.','Then his friend Leo comes over to play and trips.','cleanup',['bear story for kids','tidy up story','animal stories for kids']),
('140','K','Jake Saves a Seat for the New Boy','new kid at school story','A new kid at school story: Daniel stands outside the classroom and doesn\'t know where to sit.','Jake walks over and says hi.','friendship',['first day of school story','making friends story','kindness story for kids']),
('138','M','Leo Finds the Magic Crystal of Patience','patience story for kids','A patience story for kids: Leo wants everything right now, even the flowers.','A sparkling crystal under an old tree offers to help, if he can wait.','patience',['stories about patience','crystal story','magic story for kids']),
('132','A','Benny and Sammy Share a Berry Basket','friendship story for kids','A friendship story for kids: Sammy the squirrel finds a basket full of red berries.','Nobody is watching, and he could eat them all himself.','friendship',['sharing story for kids','rabbit and squirrel','animal stories for kids']),
('105','K','Sam Waits and Waits for One Tomato','gardening story for kids','A gardening story for kids: Sam plants one tomato seed and learns that wishing won\'t make it grow.','Water, weeds and bugs come first.','gardening',['planting a seed story','never give up story','patience story for kids']),
('126','A','Benny the Bunny and the Fallen Bird','bunny story for kids','A bunny story for kids: Benny hears a tiny cry behind a bush while he is playing.','A little bird has fallen from its nest and can\'t get back up.','bunny',['rabbit story for kids','animal stories for kids','helping others story']),
('124','K','Emma\'s Favorite Toy Just Broke','stories about forgiveness','Her little brother steps on Emma\'s best toy, in one of our stories about forgiveness.','She feels the anger coming, and then she sees his face.','forgiveness',['brother and sister story','managing anger for kids','feelings story for kids']),
('146','K','Liam Won\'t Ask for Help With His Puzzle','asking for help story','An asking for help story: Liam wants to finish a tricky puzzle all alone.','He is about to give up when his teacher gives him one small clue.','askingforhelp',['school story for kids','growth mindset for kids','puzzle story']),
('134','K','Adam Shares Everything He Has','stories about sharing','Cookies, then crayons: one of our stories about sharing, with a boy who always gives half away.','Then Adam misses a week of school, and something surprising is waiting.','sharing',['sharing story for kids','school story for kids','kindness story for kids']),
('149','K','Ben\'s Toy Car Is Lost in a Messy Room','cleaning room story for kids','A cleaning room story for kids: Ben can\'t find his favorite toy car anywhere.','It is not under the bed or behind the chair, so there is only one thing left to try.','tidyup',['clean up story for kids','messy room','responsibility story for kids']),
('143','K','Jack Knocked Over Mom\'s Plant','telling the truth story','A telling the truth story: Jack plays football indoors, and the plant tips over.','His mom asks what happened, and he says he doesn\'t know.','honesty',['honesty story for kids','story about lying','moral stories for kids']),
('148','K','Jake Forgot to Feed the Dog','responsibility story for kids','A responsibility story for kids: Jake promises to feed the family dog every morning.','On the very first day he runs out to play instead.','responsibility',['dog story for kids','pet care for kids','chores for kids']),
('144','K','Sam Wants Apples Now','apple tree story for kids','An apple tree story for kids: Sam plants a seed and looks for the tree the next morning.','His grandfather laughs and hands him a watering can.','appletree',['planting a seed story','patience story for kids','grandfather story']),
('145','K','Tommy Always Says Later','time management for kids','Time management for kids, in one short story: Tommy\'s homework can always wait.','Then he looks at the clock, and it is already night.','homework',['homework story for kids','school story for kids','good habits for kids']),
('141','K','Tommy Helps the Whole Village in a Day','helping others story for kids','A helping others story for kids: a heavy basket, a lost toy and a hurt bird, all before dinner.','His mother asks why he helps everyone, even when he is busy.','helpingothers',['kindness story for kids','village story','moral stories for kids']),
('150','K','Ben Skips Step One in Art Class','following instructions story','A following instructions story: Ben grabs his crayons before he puts his books away.','Soon his desk is a mess, and the paper he needs is gone.','listening',['listening skills for kids','school story for kids','classroom rules for kids']),
('106','K','Sophie Can\'t Find Her Favorite Book','being organized for kids','Being organized for kids starts with one missing storybook and one very messy room.','Sophie looks under the bed, behind the sofa and even in the toy box.','tidyup',['messy room','clean up story for kids','responsibility story for kids']),
]
H=dict(clean='responsibility',listen='listening',sharing='sharing',giveup='nevergiveup',believe='believeinyourself',sorry='apology',forgive='forgiveness',team='teamwork',work='hardwork',friend='friendship',thanks='gratitude',brave='courage',calm='calm',different='beyourself',helping='helpingothers',happy='happiness',mistake='mistakes',grow='growingup',words='kindwords',sport='sportsmanship',waste='dontwastefood',promise='keepyourpromise',manners='goodmanners')
for l in [x for n in ('batch3.txt','batch4.txt') for x in open(__file__.replace('batch2.py',n))]:  # batch4 = Kids Tales PLR (src KT-...), still pictures
    src,s_,th,t,ph,a,c=l.rstrip('\n').split('|'); h=H.get(th,th)
    N.append((src,s_,t,ph,a,c,h,[{'K':'short moral story','A':'animal story','D':'dinosaur story','M':'magic story'}[s_],'story about '+{'giveup':'not giving up','team':'teamwork','believe':'believing in yourself','work':'hard work','friend':'friendship','thanks':'gratitude','brave':'courage','calm':'staying calm','different':'being different','sorry':'saying sorry','forgive':'forgiveness','clean':'responsibility','listen':'listening','grow':'growing up','happy':'happiness','mistake':'mistakes','words':'kind words','sport':'losing well','waste':'not wasting food','promise':'keeping promises','manners':'good manners','helping':'helping others'}.get(th,th),'picture story' if src.startswith('KT-') else '3d animated story']))
b=[o for o in json.load(open(sys.argv[1])) if o['qa']=='pass']
for o in b: o['series']=SER[S1[o['id']]]; o['lines']=o['description'].split('\n')[:2]
for i,(src,s,t,ph,a,c,h,tg) in enumerate(N):
    b.append(dict(id=f'R-{16+i:03d}',src=src,file=f'R-{16+i:03d}.mp4',kind='short',phrase=ph,originality='as-is',title=t,thumbText='',lines=[a,c],hashtags=['#'+h,'#storytime','#shorts'],tags=[ph]+tg+['rozrush'],audience='Made for kids',qa='pass',series=SER[s]))
R=[('One of our short stories for kids: ','A short story with a heart: '),('stories about kindness for young children','stories about kindness'),('Animal stories for kids: ','An animal story: '),('Bedtime stories for kids: ','A bedtime story: '),(' for kids','')]
def adult(t):  # Dev, 2 Jan 2027: no "for kids" wording in titles or descriptions (the audience setting stays Made for kids)
    for x,y in R: t=t.replace(x,y)
    return t
for o in b:
    o['lines']=[adult(x) for x in o['lines']]
    o['phrase']={'animal stories for kids':'animal story','bedtime stories for kids':'bedtime story','short stories for kids':'short story'}.get(o['phrase'],adult(o['phrase']))
    o['hashtags']=['#shortstory' if h=='#kidsstories' else h for h in o['hashtags']]
# Closer look, 2 Jan 2027 (see /mnt/project-files/daily-three/review/closer.tsv): 14 stories and 19 Kids Tales dropped.
DROP={f'R-{x}' for x in '023 040 051 070 084 109 127 144 162 167 176 177 186 195'.split()}|{f'R-{x}' for x in range(198,219) if x not in (205,216)}
SWAP=dict(zip(('R-023','R-040','R-051','R-070','R-084'),('R-192','R-193','R-194','R-196','R-197')))  # already scheduled: keep everyone else's slot
by={o['id']:o for o in b}
b=[by[SWAP.get(o['id'],o['id'])] for o in b if (o['id'] in SWAP or o['id'] not in DROP) and o['id'] not in SWAP.values()]
for n,o in enumerate(b):
    nx=[f"Next story: {b[n+1]['title']}."] if n+1<len(b) else []
    o['description']='\n'.join(o.pop('lines')+['',f"Series: {o['series']}"]+nx+['','A new story at 8 AM, 1 PM and 8 PM US Eastern time.','New videos every day on RozRush.',' '.join(o['hashtags'])])
    et=datetime(2027,1,2)+timedelta(days=n//3,hours=[8,13,20][n%3]);ist=et+timedelta(hours=10,minutes=30)
    o['slot_et']=et.strftime('%a %d %b %Y, %I:%M %p');o['slot_ist']=ist.strftime('%d %b %Y, %H:%M')
json.dump(b,open(sys.argv[2],'w'),indent=1,ensure_ascii=False)
print(len(b),b[-1]['id'],b[-1]['slot_ist'])
