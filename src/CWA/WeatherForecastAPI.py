from ..utils.API import API
import json

class WeatherForecastAPI(API):
    def __init__(self):
        # 建立縣市名稱對應 API 編號的字典
        # 這裡使用的是 3 天預報的編號 (F-D0047-0xx)
        # 若要取得 1 週預報，則將編號加 2 (例如 001 -> 003)
        self.city_map = {
            "宜蘭縣": "F-D0047-001",
            "桃園市": "F-D0047-005",
            "新竹縣": "F-D0047-009",
            "苗栗縣": "F-D0047-013",
            "彰化縣": "F-D0047-017",
            "南投縣": "F-D0047-021",
            "雲林縣": "F-D0047-025",
            "嘉義縣": "F-D0047-029",
            "屏東縣": "F-D0047-033",
            "臺東縣": "F-D0047-037",
            "花蓮縣": "F-D0047-041",
            "澎湖縣": "F-D0047-045",
            "基隆市": "F-D0047-049",
            "新竹市": "F-D0047-053",
            "嘉義市": "F-D0047-057",
            "臺北市": "F-D0047-061",
            "高雄市": "F-D0047-065",
            "新北市": "F-D0047-069",
            "臺中市": "F-D0047-073",
            "臺南市": "F-D0047-077",
            "連江縣": "F-D0047-081",
            "金門縣": "F-D0047-085",
        }

    def GetData(self, parameters: dict) -> dict:
        """
        取得天氣預報資料 (改用 F-C0032-001 一般天氣預報-36小時)
        因為縣市鄉鎮預報 (F-D0047-xxx) 可能因權限或資料問題無法存取。
        """
        target_city = parameters.get("city", "宜蘭縣") # 預設
        
        # 統一使用 F-C0032-001 (全台縣市預報)
        # 包含 Wx, PoP, MinT, MaxT
        url_snippet = "F-C0032-001?format=JSON&ElementName=Wx,PoP,MinT,MaxT"

        try:
            raw_data = self.APIRequest(url_snippet)
            if not raw_data:
                return {"error": "無法從氣象局取得資料"}
            
            clean_data = self._process_raw_data(raw_data, target_city)
            return clean_data
        except Exception as e:
             return {"error": str(e)}

    def _process_raw_data(self, raw_data, city_name):
        result = {
            "city": city_name,
            "locations_data": []
        }

        try:
            records = raw_data.get("records", {})
            location_list = records.get("location", []) # F-C0032-001 structure

            target_loc = next((x for x in location_list if x["locationName"] == city_name), None)
            
            if target_loc:
                forecasts = []
                weather_elements = target_loc.get("weatherElement", [])
                
                # Helper
                def get_element(name):
                    return next((x for x in weather_elements if x["elementName"] == name), None)

                wx_data = get_element("Wx")
                pop_data = get_element("PoP")
                mint_data = get_element("MinT")
                maxt_data = get_element("MaxT")

                if wx_data:
                    # Helper to handle different API structures
                    def get_value(slot):
                        if "elementValue" in slot:
                            return slot["elementValue"][0]["value"]
                        elif "parameter" in slot:
                            return slot["parameter"]["parameterName"]
                        return ""

                    for i, time_slot in enumerate(wx_data["time"]):
                        start_time = time_slot.get("startTime", "")
                        try:
                            # 格式化: 12/14 18:00
                            display_time = start_time[5:16].replace("-", "/")
                        except:
                            display_time = start_time
                        
                        # Wx
                        wx_val = get_value(time_slot)
                        
                        # Icon
                        icon_url = "img/weather/cloudy.png"
                        if "雨" in wx_val or "雷" in wx_val:
                            icon_url = "img/weather/rain.png"
                        elif "晴" in wx_val:
                             icon_url = "img/weather/sunny.png"
                        elif "雲" in wx_val or "陰" in wx_val:
                             icon_url = "img/weather/cloudy.png"

                        # Temp (Min - Max)
                        t_val = "N/A"
                        if mint_data and maxt_data and i < len(mint_data["time"]) and i < len(maxt_data["time"]):
                             min_val = get_value(mint_data["time"][i])
                             max_val = get_value(maxt_data["time"][i])
                             t_val = f"{min_val}-{max_val}"
                        
                        # PoP
                        pop_val = "0%"
                        if pop_data and i < len(pop_data["time"]):
                            val = get_value(pop_data["time"][i])
                            pop_val = val + "%" if val.strip() != "" else "0%"

                        forecasts.append({
                            "start_time": display_time,
                            "wx": wx_val,
                            "t": t_val,
                            "pop_percentage": pop_val,
                            "icon": icon_url
                        })

                # 將結果包裝成 locations_data
                # 由於 F-C0032 只有全縣市資料，我們顯示為 "全縣市"
                result["locations_data"].append({
                    "district": f"{city_name} (全區)", 
                    "forecasts": forecasts
                })

        except Exception as e:
            print(f"Data processing error: {e}")
            return {"error": "資料解析失敗"}

        return result