"""Build the 90-slot RozRush calendar (30 days x 3). Usage: python3 data/rozrush-daily-three.py OUT.xlsx"""
import sys
from datetime import date, datetime, timedelta
from zoneinfo import ZoneInfo
from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.datavalidation import DataValidation

START = date(2027, 1, 5)
ET, IST = ZoneInfo("America/New_York"), ZoneInfo("Asia/Kolkata")
SLOTS = [("Morning", 8, "Stickman", "DDF3E4"),
         ("Afternoon", 13, "2D / 3D animation", "FFF1CC"),
         ("Night", 20, "GTA gameplay story (US Shorts pick until GTA files arrive)", "DCE6FF")]
wb = Workbook(); ws = wb.active; ws.title = "Calendar"
head = ["ID", "Day", "Slot", "US Eastern", "India (IST)", "Type", "Source file", "Title (English)", "Description (English)", "Audience", "Status", "Video ID"]
ws.append(head)
n = 0
for d in range(30):
    for slot, hour, kind, colour in SLOTS:
        n += 1
        t = datetime(START.year, START.month, START.day, hour, tzinfo=ET) + timedelta(days=d)
        i = t.astimezone(IST)
        ws.append([f"R-{n:03d}", d + 1, slot, t.strftime("%a %d %b, %I:%M %p"), i.strftime("%a %d %b, %I:%M %p"), kind, "", "", "", "Not made for kids (check each clip)", "Needs file", ""])
        for c in ws[ws.max_row]: c.fill = PatternFill("solid", fgColor=colour)
for i, w in enumerate([8, 6, 11, 21, 21, 30, 34, 44, 50, 22, 13, 15], 1): ws.column_dimensions[get_column_letter(i)].width = w
dv = DataValidation(type="list", formula1='"Needs file,File chosen,Checked,Scheduled,Live,Blocked"'); ws.add_data_validation(dv); dv.add(f"K2:K{n+1}")
ws.freeze_panes = "D2"; ws.auto_filter.ref = ws.dimensions
s = wb.create_sheet("Steps per video"); s.append(["Step", "What must be true before the next step"])
for r in [
 ("1. Pick", "Clip is on the shortlist, its source and licence are noted, and it was not used before."),
 ("2. Check", "tools/check_clips.py says ok: vertical, 8 s to 3 min, 720p or better, has sound, not a duplicate."),
 ("3. Watch", "Watched in full. No watermark, other brand's character, real person, gore or adult content."),
 ("4. Keep as is", "Dev chose on 2 Jan 2027 to post the clips unedited. Re-editing stays an option if reach is low."),
 ("5. Package", "English title under 60 characters that says what happens; 2 to 3 line description; at most 3 hashtags."),
 ("6. Audience", "Cartoons aimed at children must be set to Made for kids on that video, or left out."),
 ("7. Upload", "YouTube Studio on the Mac, RozRush channel checked first. Stop on any copyright claim."),
 ("8. Schedule", "Set to the slot time, at least 24 hours ahead. Never Publish now."),
 ("9. Record", "Video ID and status written back to the calendar.")]: s.append(r)
s.column_dimensions["A"].width = 16; s.column_dimensions["B"].width = 105
for sh in wb:
    for c in sh[1]: c.font = Font(bold=True, color="FFFFFF"); c.fill = PatternFill("solid", fgColor="2B1B52")
    for row in sh.iter_rows(min_row=2):
        for c in row: c.alignment = Alignment(wrap_text=True, vertical="top")
wb.save(sys.argv[1]); print(n, ws["D2"].value, ws["E2"].value, "->", ws.cell(n+1, 4).value)
