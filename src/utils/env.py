import os

APP_NAME="MeteoGo"
HOST="0.0.0.0"
PORT=int(os.environ.get("PORT", 8080))
DEBUG=True
API_KEY=os.environ.get("API_KEY", "")
CWA_API_URL="https://opendata.cwa.gov.tw/api/v1/rest/datastore/"