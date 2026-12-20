# Run a test/*.py browser check in Firefox (#506): python3 tools/firefox/run.py test/<name>.py [args]
# p.chromium is p.firefox, and launch drops Chrome's path and flags (Chrome's autoplay flag becomes Firefox's prefs).
# Playwright's own Firefox (PLAYWRIGHT_BROWSERS_PATH). The checks main.txt lists are the ones run for #506.
# Not testable here: sound (headless Firefox in the build container has no audio output: an AudioContext never runs) and
# device scales (the checks set them with a Chrome flag).
import sys, runpy
from playwright.async_api._generated import Playwright, BrowserType
Playwright.chromium = property(lambda self: self.firefox)
_orig = BrowserType.launch
async def launch(self, *a, **kw):
    args = kw.pop('args', None) or []; kw.pop('executable_path', None); kw.pop('channel', None)
    prefs = dict(kw.pop('firefox_user_prefs', None) or {})
    if any('autoplay-policy=no-user-gesture-required' in a for a in args):   # Chrome's autoplay flag, as Firefox prefs
        prefs.update({'media.autoplay.default': 0, 'media.autoplay.blocking_policy': 0, 'media.autoplay.block-webaudio': False})
    if prefs: kw['firefox_user_prefs'] = prefs
    return await _orig(self, *a, **kw)
BrowserType.launch = launch
sys.argv = sys.argv[1:]; import os; sys.path.insert(0, os.path.dirname(os.path.abspath(sys.argv[0])))
runpy.run_path(sys.argv[0], run_name='__main__')
