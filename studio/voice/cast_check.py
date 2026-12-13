"""Render every character's test line with the CAST in sapnoo_tts.py into /home/claude/voice/cast/
and print median F0, spectral centroid, words per minute, syllables/s, gaps and clipping."""
import runpy, sys
sys.argv = [sys.argv[0], *sys.argv[1:], "--tag", "cast"]
runpy.run_path("/home/claude/voice/cast_eval.py", run_name="__main__")
