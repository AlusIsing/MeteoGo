document.addEventListener("DOMContentLoaded", () => {
    /**
     * 區域與對應縣市的資料結構
     * regionCities: 物件，key 為區域英文名稱，value 為該區域的縣市陣列
     * 用於下拉選單的動態生成
     */
    const regionCities = {
        north: ["臺北市", "新北市", "基隆市", "桃園市", "新竹縣", "新竹市"],
        central: ["苗栗縣", "臺中市", "彰化縣", "南投縣", "雲林縣"],
        south: ["嘉義市", "嘉義縣", "臺南市", "高雄市", "屏東縣"],
        east: ["宜蘭縣", "花蓮縣", "臺東縣"],
        islands: ["澎湖縣", "金門縣", "連江縣"]
    };

    /**
     * selectedRegion: 目前選擇的區域 key (如 'north')
     * selectedCity: 目前選擇的縣市名稱 (如 '台北市')
     * rainfallData: 由 rainfall.json 取得的所有測站雨量資料
     */
    let selectedRegion = null;
    let selectedCity = null;
    let rainfallData = [];

    /**
     * 取得頁面上的主要 DOM 元素
     * regionDropdown: 區域下拉選單的 details 元素
     * cityDropdown: 縣市下拉選單的 details 元素
     * regionList: 區域選單項目容器 (div)
     * cityList: 縣市選單項目容器 (div)
     * rainfallBox: 顯示雨量資料的區塊 (div)
     */
    const regionDropdown = document.getElementById("region_dropdown");
    const cityDropdown = document.getElementById("city_dropdown");
    const regionList = document.getElementById("region_list");
    const cityList = document.getElementById("city_list");
    const rainfallBox = document.getElementById("rainfall_table");

    // 頁面載入時，先顯示「載入雨量資料中...」提示
    rainfallBox.innerHTML = "載入雨量資料中...";

    /**
     * 讀取雨量 JSON 資料
     * fetch: rainfall.json 檔案
     * 解析成功後 rainfallData 會存放所有測站資料
     * 若失敗則顯示錯誤訊息
     */
    const params = new URLSearchParams({
    RainfallElement: "Past1hr,Past6hr,Past12hr,Past24hr,Past2days",
    GeoInfo: "CountyName,TownName"
    });

    fetch(`/api/rainfall_json?${params.toString()}`)
    .then(res => {
        if (!res.ok) throw new Error("HTTP error " + res.status);
        return res.json();
    })
    .then(json => {
        // 結構仍然是氣象局原始格式
        rainfallData = (json && json.records && Array.isArray(json.records.Station))
            ? json.records.Station
            : [];

        console.log("rainfallData loaded from backend, count =", rainfallData.length);
        renderInitialState();
    })
    .catch(err => {
        console.error("讀取 rainfall API 失敗：", err);
        rainfallBox.innerHTML = "雨量資料讀取失敗，請稍後再試。";
    });

    /**
     * 區域下拉選單點擊事件
     * 1. 取得被點擊的區域項目
     * 2. 設定 selectedRegion
     * 3. 更新 summary 顯示
     * 4. 產生對應的縣市選單
     * 5. 重設 selectedCity 並更新縣市 summary
     * 6. 更新雨量資料表格
     */
    regionList.addEventListener("click", (ev) => {
        const target = ev.target.closest(".dropdown_item"); // 只處理 .dropdown_item
        if (!target) return;
        const region = target.dataset.region; // 取得 data-region 屬性
        if (!region) return;

        selectedRegion = region; // 設定目前選擇的區域
        const summary = regionDropdown.querySelector("summary");
        if (summary) summary.textContent = target.textContent.trim(); // 更新 summary 顯示

        regionDropdown.removeAttribute("open"); // 關閉下拉選單
        populateCityList(region); // 產生縣市選單

        selectedCity = null; // 重設縣市選擇
        const citySummary = cityDropdown.querySelector("summary");
        if (citySummary) citySummary.textContent = "選擇縣市";

        updateTable(); // 更新資料顯示
    });

    /**
     * 根據選擇的區域，產生縣市下拉選單
     * @param {string} regionKey 區域 key (如 'north')
     * 1. 清空 cityList
     * 2. 依照 regionCities 產生縣市選項
     * 3. 每個縣市選項都加上點擊事件，選取後更新 selectedCity 並顯示資料
     * 4. 若該區域無縣市則顯示 (無縣市)
     */
    function populateCityList(regionKey) {
        const cities = regionCities[regionKey] || [];
        cityList.innerHTML = "";
        cities.forEach(cityName => {
            const div = document.createElement("div");
            div.className = "dropdown_item";
            div.textContent = cityName;
            // 點擊縣市選項事件：
            div.addEventListener("click", () => {
                selectedCity = cityName; // 設定目前選擇的縣市
                const citySummary = cityDropdown.querySelector("summary");
                if (citySummary) citySummary.textContent = cityName; // 更新 summary 顯示
                cityDropdown.removeAttribute("open"); // 關閉下拉選單
                updateTable(); // 更新資料顯示
            });
            cityList.appendChild(div);
        });
        if (cities.length === 0) {
            cityList.innerHTML = '<div class="dropdown_item">(無縣市)</div>';
        }
    }

    /**
     * 初始渲染狀態
     * 1. 尚未選擇區域或縣市時顯示提示
     * 2. 已選擇則顯示資料表格
     */
    function renderInitialState() {
        if (!selectedRegion || !selectedCity) {
            rainfallBox.innerHTML = "請選擇區域與縣市";
        } else {
            updateTable();
        }
    }

    /**
     * 根據選擇的區域與縣市，更新雨量資料表格
     * 1. 檢查是否已選擇區域與縣市，否則顯示提示
     * 2. 檢查資料是否載入，否則顯示載入中
     * 3. 依據 selectedCity 篩選 rainfallData，取得該縣市所有測站
     * 4. 若無資料則顯示「無資料」
     * 5. 產生表格，顯示測站、鄉鎮市區、各時段雨量
     * 6. 各時段雨量欄位：過去1小時、6小時、12小時、24小時、48小時
     * 7. 使用 escapeHtml 防止 XSS，formatPrecip 處理空值
     */
    function updateTable() {
        // 尚未選擇區域或縣市
        if (!selectedRegion || !selectedCity) {
            rainfallBox.innerHTML = "請選擇區域與縣市";
            return;
        }

        // 資料尚未載入
        if (!Array.isArray(rainfallData) || rainfallData.length === 0) {
            rainfallBox.innerHTML = "資料載入中或無資料";
            return;
        }

        // 篩選出該縣市的測站資料
        const filtered = rainfallData.filter(st => {
            // st.GeoInfo.CountyName: 測站所屬縣市
            try {
                return String(st.GeoInfo?.CountyName || "").trim() === String(selectedCity).trim();
            } catch (e) {
                // 若資料結構異常則略過
                return false;
            }
        });

        // 無資料時顯示提示
        if (!filtered.length) {
            rainfallBox.innerHTML = `<h3>${selectedCity} 無資料</h3>`;
            return;
        }

        // 產生表格 HTML
        let html = `
            <h3>${selectedCity} 雨量資料</h3>
            <table class="rainfall_table">
                <thead>
                    <tr>
                        <th>測站</th>
                        <th>鄉鎮市區</th>
                        <th>過去1小時 (mm)</th>
                        <th>過去6小時 (mm)</th>
                        <th>過去12小時 (mm)</th>
                        <th>過去24小時 (mm)</th>
                        <th>過去48小時 (mm)</th>
                    </tr>
                </thead>
                <tbody>
        `;

        // 每個測站一列
        filtered.forEach(st => {
            // name: 測站名稱
            // town: 鄉鎮市區名稱
            // r: 雨量資料物件
            const name = st.StationName ?? "--";
            const town = st.GeoInfo?.TownName ?? "--";
            const r = st.RainfallElement ?? {};

            // 取得各時段雨量，若無資料則顯示 --
            // JSON 結構範例：r.Past1hr.Precipitation
            const p1  = formatPrecip(r.Past1hr?.Precipitation);    // 過去1小時
            const p6  = formatPrecip(r.Past6Hr?.Precipitation);    // 過去6小時
            const p12 = formatPrecip(r.Past12hr?.Precipitation);   // 過去12小時
            const p24 = formatPrecip(r.Past24hr?.Precipitation);   // 過去24小時
            const p48 = formatPrecip(r.Past2days?.Precipitation);  // 過去48小時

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

    /**
     * 格式化雨量數值
     * @param {any} v 雨量值 (可能為字串、數字、null、undefined)
     * @returns {string} 若無資料則回傳 "--"，否則回傳原始值 (去除空白)
     * 用於表格顯示，避免出現空欄位
     */
    function formatPrecip(v) {
        if (v === null || v === undefined || v === "") return "--";
        const num = Number(v);
        if (!isNaN(num)) return String(v).trim();
        return String(v).trim();
    }

    /**
     * 防止 XSS，將字串做 HTML escape
     * @param {string} str 任意字串
     * @returns {string} 已處理過的安全字串
     * 用於表格顯示，避免惡意字元導致網頁被攻擊
     */
    function escapeHtml(str) {
        return String(str)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }
});
