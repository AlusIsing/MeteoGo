from src.utils.API import API

def test_APIRequest():
    api = API()
    response = api.APIRequest("F-C0032-001?format=JSON")

    assert response is not None
