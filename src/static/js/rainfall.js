document.addEventListener("DOMContentLoaded", () => {
    const regionCities = {
        north: ["台北市", "新北市", "基隆市", "桃園市", "新竹縣", "新竹市"],
        central: ["苗栗縣", "台中市", "彰化縣", "南投縣", "雲林縣"],
        south: ["嘉義市", "嘉義縣", "台南市", "高雄市", "屏東縣"],
        east: ["宜蘭縣", "花蓮縣", "台東縣"],
        islands: ["澎湖縣", "金門縣", "連江縣"]
    };

    let selectedRegion = null;
    let selectedCity = null;
    let rainfallData = [];

    const regionDropdown = document.getElementById("region_dropdown");
    const cityDropdown = document.getElementById("city_dropdown");
    const regionList = document.getElementById("region_list");
    const cityList = document.getElementById("city_list");
    const rainfallBox = document.getElementById("rainfall_table");

    rainfallBox.innerHTML = "載入雨量資料中...";

    fetch("/static/json/rainfall.json")
        .then(res => {
            if (!res.ok) throw new Error("HTTP error " + res.status);
            return res.json();
        })
        .then(json => {
            rainfallData = (json && json.records && Array.isArray(json.records.Station)) 
                ? json.records.Station 
                : [];
            console.log("rainfallData loaded, count =", rainfallData.length);
            renderInitialState();
        })
        .catch(err => {
            console.error("讀取 rainfall.json 失敗：", err);
            rainfallBox.innerHTML = "雨量資料讀取失敗，請稍後再試。";
        });

    regionList.addEventListener("click", (ev) => {
        const target = ev.target.closest(".dropdown_item");
        if (!target) return;
        const region = target.dataset.region;
        if (!region) return;

        selectedRegion = region;
        const summary = regionDropdown.querySelector("summary");
        if (summary) summary.textContent = target.textContent.trim();

        regionDropdown.removeAttribute("open");
        populateCityList(region);

        selectedCity = null;
        const citySummary = cityDropdown.querySelector("summary");
        if (citySummary) citySummary.textContent = "選擇縣市";

        updateTable();
    });

    function populateCityList(regionKey) {
        const cities = regionCities[regionKey] || [];
        cityList.innerHTML = "";
        cities.forEach(cityName => {
            const div = document.createElement("div");
            div.className = "dropdown_item";
            div.textContent = cityName;
            div.addEventListener("click", () => {
                selectedCity = cityName;
                const citySummary = cityDropdown.querySelector("summary");
                if (citySummary) citySummary.textContent = cityName;
                cityDropdown.removeAttribute("open");
                updateTable();
            });
            cityList.appendChild(div);
        });
        if (cities.length === 0) {
            cityList.innerHTML = '<div class="dropdown_item">(無縣市)</div>';
        }
    }

    function renderInitialState() {
        if (!selectedRegion || !selectedCity) {
            rainfallBox.innerHTML = "請選擇區域與縣市";
        } else {
            updateTable();
        }
    }

    function updateTable() {
        if (!selectedRegion || !selectedCity) {
            rainfallBox.innerHTML = "請選擇區域與縣市";
            return;
        }

        if (!Array.isArray(rainfallData) || rainfallData.length === 0) {
            rainfallBox.innerHTML = "資料載入中或無資料";
            return;
        }

        const filtered = rainfallData.filter(st => {
            try {
                return String(st.GeoInfo?.CountyName || "").trim() === String(selectedCity).trim();
            } catch (e) {
                return false;
            }
        });

        if (!filtered.length) {
            rainfallBox.innerHTML = `<h4>${selectedCity} 無資料</h4>`;
            return;
        }

        let html = `
            <h4>${selectedCity} 雨量資料</h4>
            <table class="rainfall_table">
                <thead>
                    <tr>
                        <th>測站</th>
                        <th>區</th>
                        <th>過去1小時 (mm)</th>
                        <th>過去6小時 (mm)</th>
                        <th>過去12小時 (mm)</th>
                        <th>過去24小時 (mm)</th>
                        <th>過去48小時 (mm)</th>
                    </tr>
                </thead>
                <tbody>
        `;

        filtered.forEach(st => {
            const name = st.StationName ?? "--";
            const town = st.GeoInfo?.TownName ?? "--";
            const r = st.RainfallElement ?? {};

            // 修改為符合新 JSON 的欄位名稱
            const p1  = formatPrecip(r.Past1hr?.Precipitation);
            const p6  = formatPrecip(r.Past6Hr?.Precipitation);
            const p12 = formatPrecip(r.Past12hr?.Precipitation);
            const p24 = formatPrecip(r.Past24hr?.Precipitation);
            const p48 = formatPrecip(r.Past2days?.Precipitation);

            html += `
                <tr>
                    <td>${escapeHtml(name)}</td>
                    <td>${escapeHtml(town)}</td>
                    <td>${p1}</td>
                    <td>${p6}</td>
                    <td>${p12}</td>
                    <td>${p24}</td>
                    <td>${p48}</td>
                </tr>
            `;
        });

        html += `</tbody></table>`;
        rainfallBox.innerHTML = html;
    }

    function formatPrecip(v) {
        if (v === null || v === undefined || v === "") return "--";
        const num = Number(v);
        if (!isNaN(num)) return String(v).trim();
        return String(v).trim();
    }

    function escapeHtml(str) {
        return String(str)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }
});
