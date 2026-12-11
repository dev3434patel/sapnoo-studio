import sys
R = sys.argv[1] if len(sys.argv) > 1 else "."
out = sys.argv[2] if len(sys.argv) > 2 else "handbook.md"
parts = ["CLAUDE.md", "RUNBOOK.md"] + [f".claude/skills/sapnoo-{s}/SKILL.md" for s in
         ["show-bible", "kids-qa", "trend-scout", "packaging", "growth", "episode-pipeline", "localize", "publisher"]]
hb = ["# Sapnoo Studio handbook\n\nThe rules every automated Sapnoo run follows. Dashboard: https://claude.ai/artifact/TXcycbztZQ8nspqRQ3LSmW (slug d6d416dd-a6f5-424a-94a1-01d448099c11). State files are the dashboard datasets pipeline, trends, growth, setup, channel, runlog and handbook (this file). Code: https://github.com/dev3434patel/sapnoo-studio. Blueprint: https://claude.ai/artifact/DiuV8ivskNtY7f2XEDPN4j\n"]
for p in parts:
    hb.append(f"\n\n---\n<!-- {p} -->\n\n" + open(f"{R}/{p}", encoding="utf-8").read())
open(out, "w", encoding="utf-8").write("".join(hb))
