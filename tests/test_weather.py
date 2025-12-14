import sys
import os
import unittest

# Add project root to path
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from src.CWA.WeatherForecastAPI import WeatherForecastAPI

class TestWeatherForecast(unittest.TestCase):
    def setUp(self):
        self.api = WeatherForecastAPI()

    def test_get_data_structure(self):
        """Test if GetData returns the correct structure for F-C0032-001"""
        # Test default (Yilan)
        data = self.api.GetData({"city": "宜蘭縣"})
        
        self.assertNotIn("error", data, f"API returned error: {data.get('error')}")
        self.assertIn("locations_data", data)
        self.assertGreater(len(data["locations_data"]), 0)
        
        first_loc = data["locations_data"][0]
        self.assertIn("district", first_loc)
        self.assertIn("forecasts", first_loc)
        
        # Check Forecast Structure
        if first_loc["forecasts"]:
            fc = first_loc["forecasts"][0]
            self.assertIn("t", fc)
            self.assertIn("pop_percentage", fc)
            self.assertIn("icon", fc)
            self.assertIn("wx", fc)

if __name__ == "__main__":
    unittest.main()
