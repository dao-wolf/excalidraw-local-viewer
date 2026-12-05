"""Checks on viewer/app.js, the page script that loads a board into Excalidraw."""
import os
import re
import unittest

APP = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "viewer", "app.js")


class LoadsTheWholeBoard(unittest.TestCase):
    def test_embedded_pictures_are_passed_to_excalidraw(self):
        # A board keeps picture data in its top-level "files" object; without it, image elements show as broken icons.
        src = open(APP, encoding="utf-8").read()
        call = re.search(r"render\(\{\s*elements:\s*data\.elements[^;]*\}\);", src, re.S)
        self.assertIsNotNone(call, "the board-loading render call was not found")
        self.assertRegex(call.group(0), r"files:\s*data\.files\b")

    def test_canvas_colour_comes_from_the_board(self):
        # A board's own appState.viewBackgroundColor is used, with white when it has none.
        src = open(APP, encoding="utf-8").read()
        self.assertRegex(src, r"data\.appState\s*&&\s*data\.appState\.viewBackgroundColor\)\s*\|\|\s*'#ffffff'")
        call = re.search(r"render\(\{\s*elements:\s*data\.elements[^;]*\}\);", src, re.S)
        self.assertRegex(call.group(0), r"viewBackgroundColor:\s*canvas\b")


if __name__ == "__main__":
    unittest.main()
