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

# Constructor: Creates jkson files if not exist.
# Timer init: init to 24hrs before to ensure initial update of jsonm data.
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
    
# Get data main: call by main API, auto updates data if needed,
# no need to pass / return parameters, as js scripts reads all data from stored json and process it.
# Update interval: default 60 mins.
    def GetData(self, parameters: dict) -> dict:

        ignoreTimeCheck = False # set to True for testing purpose

        if ignoreTimeCheck:
            status = self.__updateJson()
        elif (self.last_updated_time <= datetime.datetime.now(tz=datetime.timezone(datetime.timedelta(hours=8))) - datetime.timedelta(minutes=60) 
            or not os.path.getsize("./src/static/json/SpecialWarning_county.json") > 0
            or not os.path.getsize("./src/static/json/SpecialWarning_type.json") > 0):
            self.last_updated_time = datetime.datetime.now(tz=datetime.timezone(datetime.timedelta(hours=8)))
            status = self.__updateJson()       
        return {"status": status}

    #Update json (temp files) from API
    def __updateJson(self):

        status = True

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
            status = False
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
            status = False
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
        return status
    
    def __del__(self):
        pass