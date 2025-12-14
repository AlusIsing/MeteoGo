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
    white: "fill:rgba(255, 255, 255, 1);",
    yellow: "fill:rgba(255, 224, 45, 1);",
    orange: "fill:rgba(255, 161, 19, 1);",
    red: "fill:rgba(255, 51, 0, 1);",
    purple: "fill:rgba(195, 0, 255, 1);",
    blue: "fill:rgba(104, 215, 255, 1);",
}
    //svg path class
const svg_pth = {
    台北市: "taipei",
    新北市: "new_taipei",
    桃園市: "taoyuan",
    台中市: "taichung",
    高雄市: "kaohsiung",
    基隆市: "keelung",
    新竹市: "hsinchu_city",
    嘉義市: "chiayi_city",
    新竹縣: "hsinchu_county",
    苗栗縣: "miaopli",
    彰化縣: "changhwa",
    南投縣: "nantou",
    雲林縣: "yunlin",
    嘉義縣: "chiayi_county",
    屏東縣: "pintung",
    宜蘭縣: "yilan",
    花蓮縣: "haulian",
    台東縣: "taitung",
    澎湖縣: "penghu",
    金門縣: "kinmen",
    連江縣: "matsu"
}
    // defined font color
const font_colors = {
    black: "rgba(32, 32, 32, 1);",
    white: "rgba(255,255,255,1);",
    yellow: "rgba(227, 187, 26, 1);",
    orange: "rgba(255, 140, 0, 1);",
    red: "rgba(236, 0, 0, 1);",
    purple: "rgba(185, 0, 242, 1);",
    blue: "rgba(0, 171, 234, 1);"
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

function init() {
    onTypeSelected("--全部--");
    onCountySelected("台北市");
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
    console.log("Selected type:", selectedValue);
    if (selectedValue === "--全部--") {
        
    } else {
        if (selectedValue in Type_data) {
            
        } else {
            
        }
    }
}
function onCountySelected(selectedValue) {
    console.log("Selected County:", selectedValue);

}

function colorTheMap(warning) {
    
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
