import os
import subprocess

# 1. Create .url Internet Shortcut
url_content = """[InternetShortcut]
URL=http://127.0.0.1:8899/
IconIndex=14
IconFile=C:\\Windows\\System32\\shell32.dll
"""

with open(r'd:\AI_tools\china-geoecon-pulse\打开网页.url', 'w', encoding='ascii') as f:
    f.write(url_content)

print('Created 打开网页.url')

# 2. Create Windows .lnk Shortcut pointing to 启动地图.cmd
ps_script = """
$WshShell = New-Object -ComObject WScript.Shell
$Shortcut = $WshShell.CreateShortcut('d:\\AI_tools\\china-geoecon-pulse\\一键启动地图.lnk')
$Shortcut.TargetPath = 'd:\\AI_tools\\china-geoecon-pulse\\启动地图.cmd'
$Shortcut.WorkingDirectory = 'd:\\AI_tools\\china-geoecon-pulse'
$Shortcut.Description = '山河与生计 - 一键启动本地服务并打开浏览器'
$Shortcut.IconLocation = 'C:\\Windows\\System32\\shell32.dll, 13'
$Shortcut.Save()
"""

subprocess.run(["powershell", "-Command", ps_script], check=True)
print('Created 一键启动地图.lnk')
