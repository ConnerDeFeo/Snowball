# config.py
import os

from dotenv import load_dotenv

load_dotenv()

class Config:
    EDGAR_IDENTITY = os.environ.get("EDGAR_IDENTITY")
    EDINET_API_KEY = os.environ.get("EDINET_API_KEY")
