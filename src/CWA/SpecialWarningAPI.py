from ..utils.API import API
import os
import json
import time
import datetime

### for API callers:
# Timezone: UTC+8
# 
###

# Exception for API loading errors
class SpecialWarningAPI_error(Exception):
    pass

class SpecialWarningAPI(API):

    def __init__(self):
        self.last_updated_time = datetime.datetime.now(tz=datetime.timezone(datetime.timedelta(hours=8))) - datetime.timedelta(hours=24)
        if not os.path.exists("./src/static/json/"):
            os.makedirs("./src/static/json/")
        if not os.path.exists("./src/static/json/SpecialWarning_county.json"):
            with open("./src/static/json/SpecialWarning_county.json", "w", encoding="utf-8"):
                    pass
        if not os.path.exists("./src/static/json/SpecialWarning_type.json"):
            with open("./src/static/json/SpecialWarning_type.json", "w", encoding="utf-8"):
                    pass
        pass
    
    ##
    # API callers pass parameters in dict format
    # parameters:
    #   sort_by:
    # return data read in json(temp files), if file over 1 hr old, call API to get new data
    ##
    def GetData(self, parameters: dict) -> dict:

        ignoreTimeCheck = False # set to True for testing purpose

        if ignoreTimeCheck:
            self.__updateJson(parameters)
        elif (self.last_updated_time <= datetime.datetime.now(tz=datetime.timezone(datetime.timedelta(hours=8))) - datetime.timedelta(minutes=60) 
            or not os.path.getsize("./src/static/json/SpecialWarning_county.json") > 0
            or not os.path.getsize("./src/static/json/SpecialWarning_type.json") > 0):
            self.last_updated_time = datetime.datetime.now(tz=datetime.timezone(datetime.timedelta(hours=8)))
            self.__updateJson(parameters)

        data = self.__DataProcessing(parameters)
        
        return data
    
    #Get selected data from json (temp files) according to parameters
    def __DataProcessing(self, parameters: dict) -> dict:
        data = {}
        if parameters.get("sort_by") == "county":
            with open("./src/static/json/SpecialWarning_county.json", "r", encoding="utf-8") as f:
                file_data = json.load(f)
            loc = parameters.get("location_name", "嘉義縣")
            for hazard in file_data[loc]:
                data[hazard] = {}
                for dat in file_data[loc][hazard]:
                    data[hazard][dat] = file_data[loc][hazard][dat]
            data["last_updated_time"] = file_data["last_updated_time"]
            return data
        elif parameters.get("sort_by") == "type":
                with open("./src/static/json/SpecialWarning_type.json", "r", encoding="utf-8") as f:
                    file_data = json.load(f)
                haz = parameters.get("warning_type", "")
                data["warning_type"] = haz
                data["valid_time"] = file_data.get(haz, {}).get("validTime", {})
                data["affected_locations"] = file_data.get(haz, {}).get("affectedAreas", [])
                data["last_updated_time"] = file_data["last_updated_time"]
                return data
        pass

    #Update json (temp files) from API
    def __updateJson(self, parameters: dict):

        #generate SpecialWarning_county.json
        result = {}
        url = "W-C0033-001?"
        try:
            data = self.APIRequest(url)
            if not data or data["success"] != "true":
                raise SpecialWarningAPI_error("Invalid data received from CWA API: ", url)
        except Exception as e:
            print("Special Warning API error: ", e)
            print("Using existing Special Warning data.")
        else:
            if os.path.exists("./src/static/json/SpecialWarning_county.json"):
                with open("./src/static/json/SpecialWarning_county.json", "w", encoding="utf-8") as f:
                    f.seek(0)
                    f.truncate(0)
        finally:
            pass
        for loc in data["records"]["location"]:
            name = loc["locationName"]
            hazards = loc["hazardConditions"].get("hazards", [])
            # Ensure location exists
            result[name] = {}
            for haz in hazards:
                info = haz.get("info", {})
                valid = haz.get("validTime", {})

                phenomena = info.get("phenomena")

                # store phenomena inside the location
                result[name][phenomena] = {
                    "significance": info.get("significance"),
                    "startTime": valid.get("startTime"),
                    "endTime": valid.get("endTime")
                }
        result["last_updated_time"] = self.last_updated_time.strftime("%Y-%m-%d %H:%M:%S")
        with open("./src/static/json/SpecialWarning_county.json", "w", encoding="utf-8") as f:
            json.dump(result, f, ensure_ascii=False, indent=4)
        
        #generate SpecialWarning_type.json
        result = {}
        url = "W-C0033-002?"
        try:
            data = self.APIRequest(url)
            if not data or data["success"] != "true":
                raise SpecialWarningAPI_error("Invalid data received from CWA API: ", url)
        except Exception as e:
            print("Special Warning API error: ", e)
            print("Using existing Special Warning data.")
        else:
            if os.path.exists("/temp/SpecialWarning_type.json"):
                with open("./src/static/json/SpecialWarning_type.json", "w", encoding="utf-8") as f:
                    f.seek(0)
                    f.truncate(0)
        finally:
            pass
        for haz in data["records"]["record"]:
            if not "hazardConditions" in haz:
                continue
            name = haz["hazardConditions"]["hazards"]["hazard"][0]["info"]["phenomena"]
            result[name] = {}
            result[name]["validTime"] = haz["datasetInfo"].get("validTime", {})
            loc = []
            for location in haz["hazardConditions"]["hazards"]["hazard"][0]["info"]["affectedAreas"]["location"]:
                loc.append(location.get("locationName", []))
            result[name]["affected_locations"] = loc
        
        result["last_updated_time"] = self.last_updated_time.strftime("%Y-%m-%d %H:%M:%S")
        with open("./src/static/json/SpecialWarning_type.json", "w", encoding="utf-8") as f:
            json.dump(result, f, ensure_ascii=False, indent=4)
        return
    
    def __del__(self):
        pass