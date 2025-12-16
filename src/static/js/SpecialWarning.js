// Dataport:Fetch from JSON data, COMPARE data to target and respond

// PREDEFINED DATA REGION
format_selector = 1; // Modify this selector to use different image format. Default = 1(png). 
// Supports implementation of auto dectect all supported file format
const img_format = ["jpg", "png", "gif", "bmp", "svg"];
    // path to json
const data_json = ["/static/json/SpecialWarning_county.json", "/static/json/SpecialWarning_type.json"];
    // path to banner img
const base_url = "static/img/warn/" // url use for js dec
const banners = {
    typhoon: `{{ url_for('static', filename='img/warn/typhoon.${img_format[format_selector]}') }}`,
    heavy_rain:`{{ url_for('static', filename='img/warn/heavy_rain.${img_format[format_selector]}') }}`,
    rain: `{{ url_for('static', filename='img/warn/rain.${img_format[format_selector]}') }}`,
    wind: `{{ url_for('static', filename='img/warn/wind.${img_format[format_selector]}') }}`,
    //hot: `{{ url_for('static', filename='img/warn/hot.${img_format[format_selector]}') }}`,
    //cold: `{{ url_for('static', filename='img/warn/cold.${img_format[format_selector]}') }}`,
    fog: `{{ url_for('static', filename='img/warn/fog.${img_format[format_selector]}') }}`,
    clear: `{{ url_for('static', filename='img/warn/clear.${img_format[format_selector]}') }}`,
};
    // svg color overlay segments
const svg_colors = {
    white: "rgba(255, 255, 255, 1)",
    yellow: "rgba(255, 224, 45, 1)",
    orange: "rgba(255, 161, 19, 1)",
    red: "rgba(235, 47, 0, 1)",
    purple: "rgba(195, 0, 255, 1)",
    blue: "rgba(104, 215, 255, 1)",
    green: "rgba(185, 255, 99, 1)"
}
    //svg path class
const svg_pth = {
    臺北市: "taipei",
    新北市: "new_taipei",
    桃園市: "taoyuan",
    臺中市: "taichung",
    臺南市: "tainan",
    高雄市: "kaohsiung",
    基隆市: "keelung",
    新竹市: "hsinchu_city",
    嘉義市: "chiayi_city",
    新竹縣: "hsinchu_county",
    苗栗縣: "miaoli",
    彰化縣: "changhwa",
    南投縣: "nantou",
    雲林縣: "yunlin",
    嘉義縣: "chiayi_county",
    屏東縣: "pintung",
    宜蘭縣: "yilan",
    花蓮縣: "haulian",
    臺東縣: "taitung",
    澎湖縣: "penghu",
    金門縣: "kinmen",
    連江縣: "matzu",
    //translate parts 2: merge regions in same county.
}
    // defined font color
const font_colors = {
    black: "rgba(32, 32, 32, 1)",
    white: "rgba(255,255,255,1)",
    yellow: "rgba(227, 187, 26, 1)",
    orange: "rgba(255, 140, 0, 1)",
    red: "rgba(236, 0, 0, 1)",
    purple: "rgba(185, 0, 242, 1)",
    blue: "rgba(0, 171, 234, 1)",
    green: "rgba(125, 228, 0, 1)"
}
// END OF DATA SEGMENTS
  
// FUNCTIONS
async function loadWarningData() {
    try {
        const [typeRes, countyRes] = await Promise.all([
            fetch(data_json[1]),
            fetch(data_json[0])
        ]);

        Type_data = await typeRes.json();
        County_data = await countyRes.json();

        //console.log("Type data:", Type_data);
        //console.log("County data:", County_data);

    } catch (e) {
        console.error("Failed to fetch warning data:", e);
    }
}

function initSvgMap() {
    const svgObject = document.getElementById("twmap");

    if (svgObject.contentDocument) {
        svgMap = svgObject.contentDocument;
        console.log("SVG already loaded");
    } else {
        svgObject.addEventListener("load", () => {
            svgMap = svgObject.contentDocument;
            console.log("SVG loaded");
        });
    }
}

function resetMap() {
    if (!svgMap) return;

    svgMap.querySelectorAll("path.w0-4").forEach(p => {
        p.style.fill = svg_colors.white;
    });
}

function init() {
    onTypeSelected("--全部--");
    onCountySelected("臺北市");
}

function totalWarningcount() {
    let count = 0
   
    for (const warn of Object.keys(Type_data)) {
        if (warn === "last_updated_time") continue;
        count++;
    }
    document.getElementById("count").textContent = count;
}

function getBanner() {
    let target = "clear";
    for (const warn of Object.keys(Type_data)) {
        if (warn === "last_updated_time") continue;
        switch (warn) {
            case "颱風":
                target = "typhoon";
                break;
            case "超大豪雨":
            case "大豪雨":
            case "豪雨":
                if (target !== "typhoon") target = "heavy_rain";
                break;
            case "大雨":
                if (!["typhoon", "heavy_rain"].includes(target)) {
                    target = "rain";
                }
                break;
            case "陸上強風":
                if (!["typhoon", "heavy_rain", "rain"].includes(target)) {
                    target = "wind";
                }
                break;
            case "濃霧":
                if (!["typhoon", "heavy_rain", "rain", "wind"].includes(target)) {
                    target = "fog";
                }
                break;
            default:
                target = "clear";
                break;
         }
    }      
}

function onTypeSelected(selectedValue) {
    let counties = [];
    //console.log("Selected type:", selectedValue);
    resetMap();
    colorTheMap(selectedValue);
    if (selectedValue === "--全部--") {
        for (const warn in Type_data) {
            if (warn === "last_updated_time") continue;
            for (const county of Type_data[warn]["affected_locations"]) {
                if (!counties.includes(county)) {
                    counties.push(county);
                }
            }
        }
        document.getElementById("issued_time").textContent = "";
    } else {
        if (!(selectedValue in Type_data)) {
            document.getElementById("issued_time").textContent = "";
        } else if (selectedValue === "豪大雨") {
            let stromtype = ["超大豪雨", "大豪雨", "豪雨", "大雨"]
            for (const storm of stromtype) {
                for (const county of Type_data[storm]["affected_locations"]) {
                    if (!counties.includes(county)) {
                        counties.push(county);
                    }
                }
                document.getElementById("issued_time").textContent = ("發布時間: " + Type_data[storm]["validTime"]["startTime"]);
            }
        } else {
            for (const county of Type_data[selectedValue]["affected_locations"]) {
                if (!counties.includes(county)) {
                    counties.push(county);
                }
            }
            document.getElementById("issued_time").textContent = ("發布時間: " + Type_data[selectedValue]["validTime"]["startTime"]);
        }
    }
    const targetHtml = document.getElementById("warn_data");
    if (counties.length == 0) {
        targetHtml.innerHTML = "";
        const li = document.createElement("li");
        li.textContent = "無發布警報縣市"
        targetHtml.appendChild(li);
    }
    else {
        targetHtml.innerHTML = "";
        for (let str of counties) {
            const li = document.createElement("li");
            li.textContent = str;
            targetHtml.appendChild(li);
        }
    }
    
}
function onCountySelected(selectedValue) {
    document.getElementById("sel_region").textContent = selectedValue;
    const targetHtml = document.getElementById("warns");
    if (Object.keys(County_data[selectedValue]).length == 0) {
            targetHtml.innerHTML = "";
            const li = document.createElement("li");
            li.textContent = "無已發布警報";
            targetHtml.appendChild(li);
    } else {
        targetHtml.innerHTML = "";
        for (const warn in County_data[selectedValue]) { 
                    const li = document.createElement("li");
            switch (warn) {
                case "颱風":
                case "大豪雨":
                    li.style.color = font_colors["red"];             
                    break;
                case "超大豪雨":
                    li.style.color = font_colors["purple"];
                    break;
                case "豪雨":
                    li.style.color = font_colors["orange"];
                case "大雨":
                case "陸上強風":
                    li.style.color = font_colors["yellow"];
                    break;
                case "濃霧":
                    li.style.color = font_colors["green"];
                    break;
                default:
                    li.style.color = font_colors["red"];
                    li.textContent = "資料異常";
                    break;
            }
            li.textContent = warn;
            targetHtml.appendChild(li);
        }
    }   
}

function colorTheMap(warning) {
    function county_translate(county){
        if (county.includes("山區")) {
            county.replaceAll("山區", "");
            return county;
        } else if (county === "基隆北海岸") {
            return "基隆市";
        } else if (county === "恆春半島") {
            return "屏東縣";
        } else if (county === "蘭嶼綠島") {
            return "臺東縣";
        } else if (county === "金門地區") {
            return "金門縣";
        } else if (county === "馬祖地區") {
            return "連江縣";
        }
        return county;
    }
    switch (warning) {
        case "颱風":
            if (!("颱風" in Type_data)) break;
            for (const county of Type_data["颱風"]["affected_locations"]) {
                svgMap.getElementById(svg_pth[county_translate(county)]).style.fill = svg_colors["red"];
            }
            break;
        case "豪大雨":
            if ("大雨" in Type_data) {
                for (const county of Type_data["大雨"]["affected_locations"]) {
                    svgMap.getElementById(svg_pth[county_translate(county)]).style.fill = svg_colors["yellow"];
                }
            }
            if ("豪雨" in Type_data) {
                for (const county of Type_data["豪雨"]["affected_locations"]) {
                    svgMap.getElementById(svg_pth[county_translate(county)]).style.fill = svg_colors["orange"];
                }
            }
            if ("大豪雨" in Type_data) {
                for (const county of Type_data["大豪雨"]["affected_locations"]) {
                    svgMap.getElementById(svg_pth[county_translate(county)]).style.fill = svg_colors["red"];
                }
            }
            if ("超大豪雨" in Type_data) {
                for (const county of Type_data["超大豪雨"]["affected_locations"]) {
                    svgMap.getElementById(svg_pth[county_translate(county)]).style.fill = svg_colors["purple"];
                }
            }
            break;
        case "陸上強風":
            if (!("陸上強風" in Type_data)) break;
            for (const county of Type_data["陸上強風"]["affected_locations"]) {
                console.log("county:", county_translate(county));
                svgMap.getElementById(svg_pth[county_translate(county)]).style.fill = svg_colors["yellow"];
            }
            break;
        case "濃霧":
            if (!("濃霧" in Type_data)) break;
            for (const county of Type_data["濃霧"]["affected_locations"]) {
                svgMap.getElementById(svg_pth[county_translate(county)]).style.fill = svg_colors["green"];
            }
            break;   
        case "--全部--":
            for (const warn of Object.keys(Type_data)) {
                if (warn === "last_updated_time") continue;
                for (const county of Type_data[warn]["affected_locations"]) {
                    console.log(county);
                svgMap.getElementById(svg_pth[county_translate(county)]).style.fill = svg_colors["red"];
                }
            }
            break;
        default:
            resetMap();
            break;
    }
}

function UpdateTime() {
    
}

// MAIN
document.addEventListener("DOMContentLoaded", async () => {
    
    const typelabel = document.getElementById("type_selector");
    const typelist = document.getElementById("type_list");
    const countylabel = document.getElementById("county_selector");
    const countylist = document.getElementById("county_list");

    //load json data inside
    await loadWarningData();
    initSvgMap();
    console.log("Data loaded", Type_data);
    //--func. always done on load (e.g. initdata & banner)--
    init();
    totalWarningcount();
    getBanner();
    //--warning type selectable--
    const typeitems = Array.from(typelist.querySelectorAll(".dropdown_item"))
                       .filter(typeitem => !typeitem.hasAttribute("hidden"));

    typeitems.forEach(typeitem => {
        typeitem.addEventListener("click", () => {
            const value = typeitem.textContent.trim();

            // Update label
            typelabel.textContent = value;

            // Close the <details>
            typelabel.parentElement.removeAttribute("open");

            // Call on selection
            onTypeSelected(value);
        });
    });
    //
    //--warning region selectable--
    const countyitems = Array.from(countylist.querySelectorAll(".dropdown_item"))
                       .filter(countyitem => !countyitem.hasAttribute("hidden"));

    countyitems.forEach(countyitem => {
        countyitem.addEventListener("click", () => {
            const value = countyitem.textContent.trim();

            // Update label
            countylabel.textContent = value;

            // Close the <details>
            countylabel.parentElement.removeAttribute("open");

            // Call on selection
            onCountySelected(value);
        });
    });
});
