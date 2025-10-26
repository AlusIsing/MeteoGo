#
#
# Python version 3.11
#

from .utils.env import *
from .CWA import *

from flask import Flask, render_template

app = Flask(__name__)

@app.route("/")
def index_handler():
    return render_template("index.html")

@app.route("/weather_forecast.html")
def weather_forecast_handler():
    return render_template("weather_forecast.html")

@app.route("/special_warning.html")
def special_warning_handler():
    return render_template("special_warning.html")

@app.route("/rainfall.html")
def rainfull_handler():
    return render_template("rainfall.html")

if __name__ == "__main__":
    app.run(host=HOST, port=PORT, debug=DEBUG)