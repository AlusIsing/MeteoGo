from src.CWA import *

def test_WeatherForecasst():
    weather_forecast_api = WeatherForecastAPI()
    data = weather_forecast_api.GetData({})
    
    assert data is not None

def test_SpecialWarning():
    special_warning_api = SpecialWarningAPI()
    data = special_warning_api.GetData({})

    status = data["status"]
    
    assert status

def test_Rainfall():
    rainfall_api = RainfallAPI()
    data = rainfall_api.GetData({})

    assert data is not None
