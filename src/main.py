#
# Python version 3.11
#

from .utils.env import *
from .CWA import *

from flask import Flask, render_template, request, jsonify

app = Flask(__name__)

weather_forecast_api = WeatherForecastAPI()
special_warning_api = SpecialWarningAPI()
rainfall_api = RainfallAPI()

@app.route("/")
def index_handler():
    return render_template("index.html")

@app.route("/weather_forecast.html")
def weather_forecast_handler():
    args_dict = request.args.to_dict()
    return render_template("weather_forecast.html", data=weather_forecast_api.GetData(args_dict))

@app.route("/special_warning.html")
def special_warning_handler():
    args_dict = request.args.to_dict()
    return render_template("special_warning.html", data=special_warning_api.GetData(args_dict))

@app.route("/rainfall.html")
def rainfull_handler():
    args_dict = request.args.to_dict()
    return render_template("rainfall.html", data=rainfall_api.GetData(args_dict))

@app.route("/api/rainfall_json")
def rainfall_json():
    args_dict = request.args.to_dict()
    data = rainfall_api.GetData(args_dict)
    return jsonify(data)

if __name__ == "__main__":
    app.run(host=HOST, port=PORT, debug=DEBUG)