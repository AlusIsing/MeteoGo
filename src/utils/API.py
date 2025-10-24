import requests

class API:
    API_KEY = ""

    def GetData(url: str) -> dict:
        response = requests.get(url)

        if response.status_code == 200:
            return response.json()
        else:
            print("error while get data by api: ", response.status_code)
        
        return None

# load api key
with open("api.txt", 'r') as f:
    API.API_KEY = f.read()