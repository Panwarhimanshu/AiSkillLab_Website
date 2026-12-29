from common_live import *
import subprocess
def cpu(tag):
    o=subprocess.run(['powershell','-NoProfile','-Command',"(Get-CimInstance Win32_Process -Filter \"Name='chrome.exe'\" | ? {$_.CommandLine -like '*playwright_chromiumdev_profile*' -or $_.CommandLine -like '*--headless*'} | % {($_.KernelModeTime+$_.UserModeTime)/1e7} | Measure-Object -Sum).Sum"],capture_output=True,text=True).stdout.strip(); return float(o or 0)
import time
with sync_playwright() as p:
    b,pg=open_page(p); pg.wait_for_timeout(1500)
    for name,js in (('playing','setPlayerPaused(false)'),('paused','setPlayerPaused(true)')):
        pg.evaluate(js); pg.wait_for_timeout(500); a=cpu(0); t=time.time(); pg.wait_for_timeout(7000); print(name,'CPU: %.0f%% of one core'%((cpu(0)-a)/(time.time()-t)*100))
    b.close()
