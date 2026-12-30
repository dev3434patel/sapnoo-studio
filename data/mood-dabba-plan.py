import json,datetime as D
from openpyxl import Workbook
from openpyxl.styles import Font,PatternFill,Alignment
from openpyxl.utils import get_column_letter as L
from openpyxl.worksheet.datavalidation import DataValidation
MO={'H':('Hasi (comedy)','Ghar Ghar Ki Comedy','FFE08A'),'M':('Himmat (motivation)','Chacha Ki Chai','F9B4B0'),'D':('Dum (gym)','Nikku Ka Gym Diary','A9E3CB'),'K':('Kahani (stories)','Dadi Ki Twist Kahani','B5D8FA')}
T={'H':[
("Mummy ka 5 minute","Mummy says guests come in 5 minutes. The whole house goes into emergency mode; the guest is only the gas cylinder delivery."),
("Remote kiske paas hai?","Papa sleeps holding the TV remote. Nikku plans a silent heist and the channel changes itself."),
("WiFi band, parivar chalu","WiFi stops for ten minutes and the family discovers who lives in the house."),
("Papa ka 'bas nikal rahe hain'","Everyone is ready at the door for an hour because Papa is 'just leaving'."),
("Dahi lene bheja tha","Nikku goes out for curd and returns with everything except curd."),
("Mummy vs online shopping","The parcel says 250 rupees. Mummy tries to bargain with the app."),
("Aadha cup chai","Every guest says 'only half a cup'. Mummy finally serves exactly half."),
("Sharma ji ka beta mil gaya","Nikku finally meets the perfect neighbour's son, who has been compared to Nikku all his life."),
("Biscuit ka dabba","The biscuit tin has needles, thread, buttons, and one 1998 mystery."),
("AC 27 par","A silent family war over one degree, fought only with the remote."),
("Family photo ek baar","One photo takes 43 tries. The first was the best."),
("Papa ne group banaya","Papa starts a family group and sends 60 good mornings before breakfast."),
("Dadi ka phone lock","Dadi forgets the PIN but remembers every birthday since 1960."),
("Mehmaan ja rahe hain","The goodbye at the door lasts longer than the visit."),
("Steel ka gilaas gira","A glass falls at 2 am. Everyone knows who did it, and everyone is wrong."),
("Lift mein padosi","Four floors, one neighbour, and nothing to say."),
("Mummy Papa ka Valentine","Papa forgets the day, then saves it with one well-timed cup of chai."),
("Fridge mein kya hai?","Nikku opens the fridge five times hoping the food has changed. The sixth time it has."),
("Kal se pakka","The whole family promises an early morning. Only the alarm keeps it."),
],'K':[
("Aakhri bus ka chacha","A driver waits every night for one passenger. The twist is who the passenger is."),
("Khoya hua tiffin","A tiffin reaches the wrong desk and starts a friendship between two strangers."),
("Kiraye ka kamra","A new tenant finds letters under the bed, all addressed to the next tenant."),
("Do rupaye ka udhaar","A shopkeeper keeps a tiny debt open for twenty years, on purpose."),
("Number galat tha","A daily wrong-number call that an old man secretly looks forward to."),
("Purani scooter","A son sells his father's scooter, then learns where it went every morning."),
("Barish wali chhatri","One umbrella passes through six hands and returns to the first."),
("Darzi ka hisaab","A tailor sews a secret pocket in every shirt. One customer finds it."),
("Khidki wali seat","Two people fight for a window seat until one explains why."),
("Diary ka panna 12","Dadi's diary has one torn page. It is framed in the neighbour's house."),
("Valentine ka ped","A tree planted by two friends, and the promise it kept."),
],'M':[
("Pehla din sabko dar lagta hai","A new worker burns the first chai. Chacha shows a shelf of his own burnt pans."),
("26 January: chhota kaam, poora dil","The colony flag-hoisting is saved by the person nobody noticed."),
("Dheere chal, ruk mat","A slow cyclist reaches the hill first because nobody told them it was a race."),
("Fail hua, khatam nahi","A failed result meets the rickshaw driver who has failed four times and now teaches."),
("Mobile neeche, nazar upar","Ten minutes without a phone changes one evening."),
("Log kya kahenge","Chacha asks for the full list of 'log'. It turns out to be three people."),
("Ek aur baar","A kite falls nine times. The tenth try is a different kite."),
("Thakna mana nahi hai","Rest is part of the work: a story of two porters."),
("Apni speed","Two friends, one exam, two timelines, and one shop opened together."),
],'D':[
("Gym ka pehla din","Nikku knows no machine by name and greets a mirror."),
("Selfie set, reps zero","One hour, forty selfies, one push-up."),
("Mummy ka diet plan","Nikku wants a light dinner. Mummy hears 'just four parathas'."),
("Leg day ke baad seedhiyan","The morning after leg day, against one flight of stairs."),
("Papa vs plank","Papa accepts a ten second plank. Time slows down."),
("Warm-up mat bhoolo","Nikku skips the warm-up and the dumbbell refuses to be lifted."),
("Dadi ka squat","Dadi has done it for sixty years, picking up what others drop."),
]}
pat="HKHMDHKHMHKDHMKHDHKM"
months=[
("Jan–Feb 2027","Launch and learn","Makar Sankranti memories, Republic Day (26 Jan), Valentine's Day",
 dict(H="Family rules nobody wrote down",M="First day, first failure",D="Nikku joins the gym",K="Strangers who help")),
("Mar 2027","Exam season, Eid and Holi","Eid (about 10 Mar), Holi (22 Mar; date varies by state)",
 dict(H="Holi stains and the sofa cover",M="Exam pressure, one day at a time",D="Working out during exams",K="The colour that never washed off")),
("Apr 2027","Heat, holidays, cricket evenings","Ram Navami holiday (15 Apr), summer starts",
 dict(H="AC, cooler and one matka",M="Result day",D="Morning walk gang",K="Train journeys")),
("May 2027","Mummy month","Mother's Day (9 May), summer holidays",
 dict(H="Mummy's kitchen court",M="Mummy starts something new",D="Mummy's 10-minute workout",K="A letter to Mummy")),
("Jun 2027","Papa and the first rain","Father's Day (20 Jun), Yoga Day (21 Jun)",
 dict(H="Papa repairs everything",M="Starting late",D="Papa's yoga mat",K="Papa's old scooter")),
("Jul 2027","Monsoon","Rain, chai, pakode, college starts",
 dict(H="Wet clothes, one balcony",M="New city, new room",D="Home workout, rain outside",K="Rainy night mysteries, no horror")),
("Aug 2027","Bhai-behen month","Independence Day (15 Aug), Raksha Bandhan (17 Aug)",
 dict(H="Brother versus sister",M="Small acts for the colony",D="Sister out-lifts brother",K="Rakhi by post")),
("Sep 2027","Friends and teachers","Teachers' Day (5 Sep), colony celebrations",
 dict(H="The school group chat",M="A teacher who waited",D="Gym buddy problems",K="Last bench friends")),
("Oct 2027","Diwali peak","Navratri from 1 Oct, Dussehra (9 Oct), Karwa Chauth (18 Oct), Diwali (29 Oct)",
 dict(H="Diwali cleaning finds",M="The small shop's big day",D="Mithai and leg day",K="One diya, two houses")),
("Nov 2027","Wedding season","Bhai Dooj has just passed, weddings",
 dict(H="Wedding buffet strategy",M="Saving money, slowly",D="Fit for the sherwani",K="The uninvited guest")),
("Dec 2027","Winter and year end","Razai mornings, Christmas (25 Dec), year recap",
 dict(H="Nobody leaves the razai",M="This year I tried",D="Winter 6 am challenge",K="A New Year's Eve promise")),
("Jan 2028","New year, year-one finale","New Year, best-of-year sequels",
 dict(H="Resolutions by 5 January",M="Day one, again",D="The January gym crowd",K="Everyone returns: finale")),
]
def mi(d): 
    return 0 if (d.year,d.month) in((2027,1),(2027,2)) else (11 if d.year==2028 else d.month-2)
S=D.date(2027,1,18);rows=[];cnt=dict.fromkeys('HMDK',0);n=0
for i in range(365):
    d=S+D.timedelta(i)
    for t in (['19:30'] if i<14 else ['12:30','19:30']):
        k=pat[n%20];n+=1;c=cnt[k];cnt[k]+=1;m=months[mi(d)]
        if i<30: ti,p=T[k][c];stt='Idea ready'
        else: ti='';p=f"{m[3][k]} (month theme)";stt='Theme set'
        rows.append((n,d,d.strftime('%a'),t,MO[k][0],MO[k][1],ti,p,stt,'','',k,i))
f=[r for r in rows if r[12]<30]
assert all(sum(r[11]==k for r in f)==len(T[k]) for k in T),{k:sum(r[11]==k for r in f) for k in T}
print(len(rows),len(f),cnt,rows[-1][1])
print([ (r[1].isoformat(),r[6]) for r in f if '26 Jan' in r[6] or 'Valentine' in r[6]])
wb=Workbook();w=wb.active;w.title='Calendar'
hd=['#','Date','Day','Time (IST)','Mood','Series','Title','What happens','Status','Views at 7 days','Stayed to watch %']
w.append(hd)
for r in rows:
    w.append(r[:11]);x=w.max_row;w.cell(x,2).number_format='dd mmm yyyy';w.cell(x,5).fill=PatternFill('solid',fgColor=MO[r[11]][2])
    for c in (7,8):w.cell(x,c).alignment=Alignment(wrap_text=True,vertical='top')
for a,b in zip('ABCDEFGHIJK',[6,13,6,11,21,24,32,62,14,16,18]):w.column_dimensions[a].width=b
w.freeze_panes='C2';w.auto_filter.ref=f"A1:K{len(rows)+1}"
dv=DataValidation(type='list',formula1='"Theme set,Idea ready,Scripted,Rendered,Checked,Scheduled,Live,Hold"');w.add_data_validation(dv);dv.add(f"I2:I{len(rows)+1}")
v=wb.create_sheet('Months');v.append(['Month','Focus','Moments','Hasi theme','Himmat theme','Dum theme','Kahani theme','Shorts planned'])
for j,m in enumerate(months):v.append([m[0],m[1],m[2],m[3]['H'],m[3]['M'],m[3]['D'],m[3]['K'],sum(mi(r[1])==j for r in rows)])
v.append(['Total']+['']*6+[f'=SUM(H2:H{len(months)+1})'])
z=wb.create_sheet('Mood totals');z.append(['Mood','Shorts in year','Share','Average views at 7 days'])
for i,k in enumerate('HKMD',2):z.append([MO[k][0],f'=COUNTIF(Calendar!E:E,A{i})',f'=B{i}/SUM(B$2:B$5)',f'=IFERROR(AVERAGEIF(Calendar!E:E,A{i},Calendar!J:J),"No data yet")']);z.cell(i,3).number_format='0%'
for s in wb:
    for c in s[1]:c.font=Font(bold=True,color='FFFFFF');c.fill=PatternFill('solid',fgColor='4A1A8C')
for s in (v,z):
    for c in range(1,9):s.column_dimensions[L(c)].width=30
    for r in s.iter_rows(min_row=2):
        for c in r:c.alignment=Alignment(wrap_text=True,vertical='top')
wb.save('out/mood-dabba-year-calendar.xlsx')
json.dump(dict(first=[[r[1].strftime('%a %-d %b'),r[3],r[11],r[6],r[7]] for r in f],months=[[*m[:3],m[3],sum(mi(r[1])==j for r in rows)] for j,m in enumerate(months)],cnt=cnt,total=len(rows)),open('plan.json','w'),ensure_ascii=False)
