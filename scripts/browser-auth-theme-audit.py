"""Compatibility launcher for the maintained admin appearance browser audit.
No production requests or credentials are used.
"""
from pathlib import Path
import runpy
runpy.run_path(str(Path(__file__).with_name('browser-admin-appearance-json.py')),run_name='__main__')
