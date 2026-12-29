"""Rebuild website/index.html from index.base.html and the files in parts/."""
import os, subprocess, sys

here = os.path.dirname(os.path.abspath(__file__)).replace(os.sep, '/')
site = sys.argv[1] if len(sys.argv) > 1 else here + '/../website'
subprocess.run([sys.executable, here + '/patch.py', here, site], check=True)
