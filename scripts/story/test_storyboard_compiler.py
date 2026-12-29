#!/usr/bin/env python3
"""Unit tests for AGY Story Direction compiler & Whisper script aligner."""
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts" / "story"))
sys.path.insert(0, str(ROOT / "scripts" / "audio"))

from compile_storyboard import StoryError, compile_story
from align_script import align_words_to_script


class TestStoryboardCompiler(unittest.TestCase):
    def test_valid_story_compiles_ast(self):
        src = '''
title: Scarf Protocol
fps: 30
---
character: sora preset=sora voice=en-US-AndrewNeural
character: yuki preset=yuki accent=#e03a62

[scene=apartment_day time=morning cam=push_in hud="SCARF 0%"]
[actor=yuki expr=deredere act=wave pos=right]
[actor=sora expr=embarrassed act=step_back pos=left sfx=pop fx=hearts]
yuki: "Good morning, sleepyhead!"

[scene=kitchen_indigo time=night cam=close_up hud="WAIT..."]
[actor=yuki expr=yandere act=hold_prop pos=center sfx=sting]
yuki: "Where is my scarf?"

[scene=sunset_balcony time=sunset cam=wide hold=1.2]
'''
        ast = compile_story(src)
        self.assertEqual(ast["meta"]["title"], "Scarf Protocol")
        self.assertEqual(len(ast["characters"]), 2)
        self.assertEqual(len(ast["beats"]), 3)
        b0 = ast["beats"][0]
        self.assertEqual(b0["background"], "apartment_day")
        self.assertEqual(b0["hud"], "SCARF 0%")
        self.assertEqual(b0["actors"][0]["expression"], "deredere")
        self.assertEqual(b0["actors"][1]["action"], "step_back")
        self.assertIn("pop", b0["sfx"])
        self.assertIn("hearts", b0["fx"])
        # New scene resets actor staging cleanly
        self.assertEqual(len(ast["beats"][1]["actors"]), 1)
        self.assertEqual(ast["beats"][1]["actors"][0]["expression"], "yandere")
        self.assertEqual(ast["beats"][2]["durationS"], 1.2)

    def test_unknown_expression_raises_with_line_number(self):
        src = '---\n[scene=park_sunny]\n[actor=sora expr=laser_eyes]\nsora: "Hi"'
        with self.assertRaises(StoryError) as ctx:
            compile_story(src)
        self.assertEqual(ctx.exception.line_no, 3)

    def test_unterminated_quote_raises(self):
        src = '---\n[scene=cafe_mint hud="broken]\nsora: "Hi"'
        with self.assertRaises(StoryError) as ctx:
            compile_story(src)
        self.assertEqual(ctx.exception.line_no, 2)

    def test_invalid_hold_raises(self):
        src = '---\n[scene=park_sunny hold=99]'
        with self.assertRaises(StoryError) as ctx:
            compile_story(src)
        self.assertEqual(ctx.exception.line_no, 2)

    def test_align_script_fixes_homophones_and_preserves_timing(self):
        heard = [
            {"w": "Two", "t": 1.0, "end": 1.2},
            {"w": "seconds", "t": 1.2, "end": 1.5},
            {"w": "later,", "t": 1.5, "end": 1.8},
            {"w": "I'll", "t": 2.0, "end": 2.15},
            {"w": "test", "t": 2.15, "end": 2.35},
            {"w": "green.", "t": 2.35, "end": 2.7},
        ]
        aligned = align_words_to_script(heard, "Two seconds later, All tests green.")
        self.assertEqual([w["w"] for w in aligned], ["Two", "seconds", "later,", "All", "tests", "green."])
        self.assertEqual(aligned[0]["t"], 1.0)
        self.assertEqual(aligned[-1]["end"], 2.7)
        # Ensure monotonic non-decreasing timestamps
        for a, b in zip(aligned, aligned[1:]):
            self.assertLessEqual(a["t"], b["t"])


if __name__ == "__main__":
    unittest.main()
