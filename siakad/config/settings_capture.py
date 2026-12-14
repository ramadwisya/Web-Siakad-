"""Pengaturan khusus untuk capture UI lokal (tidak dipakai untuk produksi).

Menyimpan media dan file statis hasil collectstatic di drive D: karena drive C:
hampir penuh. Pakai dengan:

    set DJANGO_SETTINGS_MODULE=config.settings_capture
"""
from __future__ import annotations

from pathlib import Path

from .settings import *  # noqa: F401,F403

MEDIA_ROOT = Path(r"D:\siakad-tmp\media")
STATIC_ROOT = Path(r"D:\siakad-tmp\staticfiles")

MEDIA_ROOT.mkdir(parents=True, exist_ok=True)
STATIC_ROOT.mkdir(parents=True, exist_ok=True)
