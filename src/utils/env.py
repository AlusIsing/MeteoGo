import os

APP_NAME="MeteoGo"
HOST="0.0.0.0"
PORT=int(os.environ.get("PORT", 8080))
DEBUG=True
CWA_API_URL="https://opendata.cwa.gov.tw/api/"