function VTC([...items]) {
      const container = document.getElementById('VTC') || document.body;

      // 轉成數字陣列
      const nums = items.map(v => parseFloat(v));
      const min = Math.min(...nums);
      const max = Math.max(...nums);

      // 設定縮放範圍
      const minHeight = 50;
      const maxHeight = 200;

      nums.forEach(value => {
        const div = document.createElement('div');

        let height;
        if (max === min) {
          height = (minHeight + maxHeight) / 2; // 如果都一樣，取平均
        } else {
          height = ((value - min) / (max - min)) * (maxHeight - minHeight) + minHeight;
        }

        // 設定內容與樣式
        div.textContent = value;
        div.dataset.value = value;
        div.style.border = '1px solid #ccc';
        div.style.margin = '4px';
        div.style.width = '50px';
        div.style.background = '#6cf';
        div.style.textAlign = 'center';
        div.style.display = 'inline-block';
        div.style.verticalAlign = 'bottom';
        div.style.height = `${height}px`;

        container.appendChild(div);
      });
    }

VTC([50, 100, 150, 200,300]);
