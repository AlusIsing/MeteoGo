from ..utils.API import API
import json
from datetime import datetime

class WeatherForecastAPI(API):
    def __init__(self):
        # 建立縣市名稱對應 API 編號的字典
        # 使用 1 週鄉鎮預報 (F-D0047-003, 007...) 以符合 12h 區間 UI
        self.city_map = {
            "宜蘭縣": "F-D0047-003",
            "桃園市": "F-D0047-007",
            "新竹縣": "F-D0047-011",
            "苗栗縣": "F-D0047-015",
            "彰化縣": "F-D0047-019",
            "南投縣": "F-D0047-023",
            "雲林縣": "F-D0047-027",
            "嘉義縣": "F-D0047-031",
            "屏東縣": "F-D0047-035",
            "臺東縣": "F-D0047-039",
            "花蓮縣": "F-D0047-043",
            "澎湖縣": "F-D0047-047",
            "基隆市": "F-D0047-051",
            "新竹市": "F-D0047-055",
            "嘉義市": "F-D0047-059",
            "臺北市": "F-D0047-063",
            "高雄市": "F-D0047-067",
            "新北市": "F-D0047-071",
            "臺中市": "F-D0047-075",
            "臺南市": "F-D0047-079",
            "連江縣": "F-D0047-083",
            "金門縣": "F-D0047-087",
        }

    def GetData(self, parameters: dict) -> dict:
        """
        取得天氣預報資料 (Hybrid Mode)
        - 若指定 district: 使用 F-D0047 (鄉鎮預報)
        - 若無 district: 使用 F-C0032-001 (一般預報)
        """
        target_city = parameters.get("city", "臺北市")
        target_district = parameters.get("district", "").strip()
        duration_param = str(parameters.get("duration", "36h")) # Frontend sends '36h' or '7d'
        
        # 決定 API ID
        # 使用 F-D0047 (1週/鄉鎮) 的條件:
        # 1. 有指定 District (需精確資料)
        # 2. 或 指定 7 天預報 (F-C0032 只有 36hr)
        is_week_forecast = "7" in duration_param
        use_district_api = (target_district != "") or is_week_forecast

        if use_district_api and target_city in self.city_map:
            # 使用鄉鎮預報 (District Level: F-D0047-XXX)
            api_id = self.city_map[target_city]
            url_snippet = f"{api_id}?format=JSON&ElementName=Wx,PoP12h,MinT,MaxT"
            if target_district:
                url_snippet += f"&locationName={target_district}"
        else:
            # 使用一般預報 (City Level: F-C0032-001)
            api_id = "F-C0032-001"
            url_snippet = "F-C0032-001?format=JSON&ElementName=Wx,PoP,MinT,MaxT"

        try:
            raw_data = self.APIRequest(url_snippet)
            if not raw_data:
                return {"error": "無法從氣象局取得資料"}
            
            # Limit logic: If user wants 36h but we used District API (1 Week), we slice.
            limit_36h = not is_week_forecast
            clean_data = self._process_raw_data(raw_data, target_city, target_district, limit_36h)
            
            # Add Duration Label for Frontend Title
            title_text = "一週" if is_week_forecast else "36小時"
            clean_data["title_duration"] = title_text
            
            return clean_data
        except Exception as e:
             return {"error": str(e)}

    def _process_raw_data(self, raw_data, city_name, district_name="", limit_36h=False):
        result = {
            "city": city_name,
            "locations_data": []
        }

        try:
            records = raw_data.get("records", {})
            location_list = []
            
            # 1. 判斷資料結構 (City API vs District API)
            is_district_api = False
            
            if "Locations" in records: 
                # F-D0047 Structure (District)
                is_district_api = True
                if len(records["Locations"]) > 0:
                    location_list = records["Locations"][0]["Location"]
            elif "location" in records:
                # F-C0032 Structure (City)
                location_list = records["location"]
            
            # 2. 尋找目標地區
            target_loc = None
            
            if is_district_api:
                # F-D0047: location_list 包含該市所有區 (即使有設 locationName 參數，API 仍可能回傳全部)
                # 因此必須在回傳列表中尋找目標 District
                if district_name:
                    # 嘗試比對 LocationName (PascalCase) 或 locationName (camelCase)
                    target_loc = next((x for x in location_list if x.get("LocationName") == district_name or x.get("locationName") == district_name), None)
                
                # 若找不到 (或沒指定 district)，預設取第一個 (Fallsafe)
                if not target_loc and location_list:
                    target_loc = location_list[0]
            else:
                # F-C0032: location_list 包含全臺所有縣市
                # 需找到對應 city_name
                target_loc = next((x for x in location_list if x["locationName"] == city_name), None)

            # 3. 解析數據
            if target_loc:
                forecasts = []
                
                # Handle Key Case Sensitivity (LocationName vs locationName, etc)
                # F-D0047 uses PascalCase, F-C0032 uses camelCase
                # Normalize:
                we1 = target_loc.get("weatherElement", [])
                we2 = target_loc.get("WeatherElement", [])
                weather_elements = we1 + we2 if isinstance(we1, list) and isinstance(we2, list) else (we1 if isinstance(we1, list) else we2)
                
                def get_element(names):
                    if isinstance(names, str): names = [names]
                    for x in weather_elements:
                        e_name = x.get("elementName", x.get("ElementName"))
                        if e_name in names:
                            return x
                    return None

                # Map Elements (Support both English codes and Chinese names for F-D0047)
                # Use Unicode escapes to avoid file encoding issues
                # Wx: 天氣現象
                wx_data = get_element(["Wx", "\u5929\u6c23\u73fe\u8c61"])
                # PoP: 12小時降雨機率
                pop_data = get_element(["PoP", "PoP12h", "12\u5c0f\u6642\u964d\u96e8\u6a5f\u7387"])
                # MinT: 最低溫度
                mint_data = get_element(["MinT", "\u6700\u4f4e\u6eab\u5ea6"])
                # MaxT: 最高溫度
                maxt_data = get_element(["MaxT", "\u6700\u9ad8\u6eab\u5ea6"])
                
                # Time Array
                time_arr = wx_data.get("time", wx_data.get("Time", [])) if wx_data else []

                if time_arr:
                    for i, time_slot in enumerate(time_arr):
                        start_time = time_slot.get("startTime", time_slot.get("StartTime", ""))
                        try:
                            # Parse "YYYY-MM-DD HH:MM:SS"
                            dt = datetime.strptime(start_time, "%Y-%m-%d %H:%M:%S")
                            # Map Weekday
                            weekdays = ["\u4e00", "\u4e8c", "\u4e09", "\u56db", "\u4e94", "\u516d", "\u65e5"] # 一二三四五六日
                            wd = weekdays[dt.weekday()]
                            # Format "MM/DD (週X) HH:MM"
                            display_time = f"{dt.month:02d}/{dt.day:02d} (\u9031{wd}) {dt.hour:02d}:{dt.minute:02d}"
                        except Exception as e:
                            # Fallback if parse fails
                            try:
                                display_time = start_time[5:16].replace("-", "/")
                            except:
                                display_time = start_time
                        
                        # Helper to get value
                        def get_val(slot):
                            if "elementValue" in slot: return slot["elementValue"][0]["value"]
                            if "ElementValue" in slot: return slot["ElementValue"][0]["value"]
                            if "parameter" in slot: return slot["parameter"]["parameterName"]
                            return ""
                            
                        # Wx
                        wx_val = get_val(time_slot)
                        
                        # Icon
                        icon_url = "img/weather/cloudy.png"
                        if "雨" in wx_val or "雷" in wx_val:
                            icon_url = "img/weather/rain.png"
                        elif "晴" in wx_val:
                             icon_url = "img/weather/sunny.png"
                        elif "雲" in wx_val or "陰" in wx_val:
                             icon_url = "img/weather/cloudy.png"

                        # Temp & Class
                        t_val = "N/A"
                        temp_class = "temp-comfort"
                        
                        # Sync Time Indices (Assuming aligned)
                        min_slot = mint_data["time"][i] if mint_data and "time" in mint_data else (mint_data["Time"][i] if mint_data else None)
                        max_slot = maxt_data["time"][i] if maxt_data and "time" in maxt_data else (maxt_data["Time"][i] if maxt_data else None)
                        
                        if min_slot and max_slot:
                             min_val = get_val(min_slot)
                             max_val = get_val(max_slot)
                             t_val = f"{min_val}-{max_val}"
                             
                             try:
                                 avg = (int(min_val) + int(max_val)) / 2
                                 if avg >= 30: temp_class = "temp-hot"
                                 elif avg >= 25: temp_class = "temp-warm"
                                 elif avg >= 20: temp_class = "temp-comfort"
                                 else: temp_class = "temp-cool"
                             except: pass

                        # PoP
                        pop_val = "0%"
                        pop_slot = pop_data["time"][i] if pop_data and "time" in pop_data else (pop_data["Time"][i] if pop_data else None)
                        if pop_slot:
                            val = get_val(pop_slot)
                            pop_val = val + "%" if val.strip() != "" and val != " " else "0%"

                        forecasts.append({
                            "start_time": display_time,
                            "wx": wx_val,
                            "t": t_val,
                            "pop_percentage": pop_val,
                            "icon": icon_url,
                            "temp_class": temp_class
                        })

                # Limit to 36h (first 3 slots) if requested and source is District API (which returns 1 week)
                # F-C0032 (City) already returns 3 slots (36h), so slicing [:3] is safe for both.
                if limit_36h and len(forecasts) > 3:
                    forecasts = forecasts[:3]

                # loc_name display
                loc_name = district_name if district_name else f"{city_name} (全區)"
                result["locations_data"].append({
                    "district": loc_name, 
                    "forecasts": forecasts
                })

        except Exception as e:
            print(f"Data processing error: {e}")
            return {"error": "資料解析失敗"}

        return result