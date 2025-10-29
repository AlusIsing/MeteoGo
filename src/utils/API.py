from .env import *
import requests

class API:
    API_KEY = ""

    def APIRequest(self, url: str) -> dict:
        url = f"{CWA_API_URL}{url}&Authorization={self.API_KEY}"
        response = requests.get(url)

        if response.status_code == 200:
            return response.json()
        else:
            print("error while get data by api: ", response.status_code)
        
        return None

# load api key
if API_KEY == "":
    with open("api.txt", 'r') as f:
        API.API_KEY = f.read()
        
        print("Use API KEY with api.txt")
else:
    API.API_KEY = API_KEY

    print("Use API KEY with variable")

