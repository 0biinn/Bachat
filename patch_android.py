"""Run after `npx cap add android` + `npx cap sync android`.
Adds alarm permissions, the notification sound, and launcher icons."""
import os, re, shutil, sys
from PIL import Image

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
app = os.path.join(root, "android", "app", "src", "main")

# 1) Permissions
mpath = os.path.join(app, "AndroidManifest.xml")
m = open(mpath, encoding="utf-8").read()
perms = [
    "android.permission.POST_NOTIFICATIONS",
    "android.permission.SCHEDULE_EXACT_ALARM",
    "android.permission.RECEIVE_BOOT_COMPLETED",
    "android.permission.VIBRATE",
    "android.permission.WAKE_LOCK",
]
add = ""
for p in perms:
    if p not in m:
        add += f'    <uses-permission android:name="{p}" />\n'
m = m.replace("</manifest>", add + "</manifest>")
open(mpath, "w", encoding="utf-8").write(m)

# 2) Notification sound -> res/raw/warning_tone.mp3
raw = os.path.join(app, "res", "raw")
os.makedirs(raw, exist_ok=True)
shutil.copy(os.path.join(root, "www", "assets", "warning-tone.mp3"),
            os.path.join(raw, "warning_tone.mp3"))

# 3) Launcher icons from the logo (legacy PNGs; drop adaptive xml so they are used)
logo = Image.open(os.path.join(root, "www", "assets", "bachat-logo.png")).convert("RGBA")
sizes = {"mdpi": 48, "hdpi": 72, "xhdpi": 96, "xxhdpi": 144, "xxxhdpi": 192}
for d, px in sizes.items():
    folder = os.path.join(app, "res", f"mipmap-{d}")
    os.makedirs(folder, exist_ok=True)
    img = logo.resize((px, px), Image.LANCZOS)
    for name in ("ic_launcher.png", "ic_launcher_round.png", "ic_launcher_foreground.png"):
        img.save(os.path.join(folder, name))
any26 = os.path.join(app, "res", "mipmap-anydpi-v26")
if os.path.isdir(any26):
    shutil.rmtree(any26)
print("Android project patched.")
