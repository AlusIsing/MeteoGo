from src.utils.API import API

def test_APIRequest():
    api = API()
    response = api.APIRequest("F-C0032-001?format=JSON")

    print(response)
    
    assert response is not None
