import time
from ..utils.API import API

class RainfallAPI(API):
    _cache_data = None
    _cache_time = 0
    _cache_interval = 3600 
    
    def __init__(self):
        pass
    
    def GetData(self, parameters: dict):
        now = time.time()

        if (
            RainfallAPI._cache_data is None or
            now - RainfallAPI._cache_time > RainfallAPI._cache_interval
        ):
            path = "O-A0002-001?"

            query = "&".join(f"{k}={v}" for k, v in parameters.items())
            url = f"{path}?{query}"

            RainfallAPI._cache_data = self.APIRequest(url)
            RainfallAPI._cache_time = now

        return RainfallAPI._cache_data