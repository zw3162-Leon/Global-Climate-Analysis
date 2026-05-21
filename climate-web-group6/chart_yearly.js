
function getCityYearlyData(cityName) {
    if (!cityName) return [];

    const cityInfo = cities.find(c => c.city === cityName);
    if (!cityInfo) return [];

    const stationIds = cityInfo.stations;

    const filtered = yearlyData.filter(d => stationIds.includes(d.station_id));

    const byYear = {};

    filtered.forEach(rec => {
        if (!byYear[rec.year]) {
            byYear[rec.year] = {
                year: rec.year,
                count: 0,
                temp_max: 0,
                temp_min: 0,
                temp_mean: 0,
                precip: 0,
                snowfall: 0,
                snow_depth: 0
            };
        }

        const y = byYear[rec.year];
        y.count++;

        if (rec.avg_temp_max != null) y.temp_max += rec.avg_temp_max;
        if (rec.avg_temp_min != null) y.temp_min += rec.avg_temp_min;
        if (rec.avg_temp_mean != null) y.temp_mean += rec.avg_temp_mean;
        if (rec.avg_precip != null) y.precip += rec.avg_precip;
        if (rec.avg_snowfall != null) y.snowfall += rec.avg_snowfall;
        if (rec.avg_snow_depth != null) y.snow_depth += rec.avg_snow_depth;
    });

    return Object.values(byYear).map(y => {
        return {
            year: y.year,
            temp_max: y.temp_max / y.count,
            temp_min: y.temp_min / y.count,
            temp_mean: y.temp_mean / y.count,
            precip: y.precip / y.count,
            snowfall: y.snowfall / y.count,
            snow_depth: y.snow_depth / y.count
        };
    }).sort((a, b) => a.year - b.year);
}

function drawYearlyCharts() {
    const data1 = selectedCity1 ? getCityYearlyData(selectedCity1) : [];
    const data2 = selectedCity2 ? getCityYearlyData(selectedCity2) : [];

    drawTemperatureChart(data1, data2);

    drawPrecipitationChart(data1, data2);

    drawSnowfallChart(data1, data2);
}

function drawTemperatureChart(data1, data2) {
    const traces = [];

    if (data1.length > 0) {
        traces.push({
            x: data1.map(d => d.year),
            y: data1.map(d => d.temp_max),
            name: `${selectedCity1} - Max Temp`,
            type: 'scatter',
            mode: 'lines+markers',
            line: { color: '#FF6B6B', width: 2 },
            marker: { size: 4 }
        });

        traces.push({
            x: data1.map(d => d.year),
            y: data1.map(d => d.temp_min),
            name: `${selectedCity1} - Min Temp`,
            type: 'scatter',
            mode: 'lines+markers',
            line: { color: '#4ECDC4', width: 2 },
            marker: { size: 4 }
        });
    }

    if (data2.length > 0) {
        traces.push({
            x: data2.map(d => d.year),
            y: data2.map(d => d.temp_max),
            name: `${selectedCity2} - Max Temp`,
            type: 'scatter',
            mode: 'lines+markers',
            line: { color: '#FF8E53', width: 2, dash: 'dash' },
            marker: { size: 4 }
        });

        traces.push({
            x: data2.map(d => d.year),
            y: data2.map(d => d.temp_min),
            name: `${selectedCity2} - Min Temp`,
            type: 'scatter',
            mode: 'lines+markers',
            line: { color: '#95E1D3', width: 2, dash: 'dash' },
            marker: { size: 4 }
        });
    }

    const layout = {
        title: {
            text: 'Yearly Temperature Trends',
            font: { color: '#E5E7EB', size: 18 }
        },
        xaxis: {
            title: 'Year',
            color: '#9CA3AF',
            gridcolor: '#374151'
        },
        yaxis: {
            title: 'Temperature (鎺矯)',
            color: '#9CA3AF',
            gridcolor: '#374151'
        },
        paper_bgcolor: '#12161F',
        plot_bgcolor: '#12161F',
        font: { color: '#E5E7EB' },
        legend: {
            orientation: 'h',
            y: -0.2,
            font: { color: '#E5E7EB' }
        },
        hovermode: 'x unified'
    };

    const config = { responsive: true };

    Plotly.newPlot('chart-yearly-temp', traces, layout, config);
}

function drawPrecipitationChart(data1, data2) {
    const traces = [];

    if (data1.length > 0) {
        traces.push({
            x: data1.map(d => d.year),
            y: data1.map(d => d.precip),
            name: selectedCity1,
            type: 'bar',
            marker: { color: '#36A7C9' }
        });
    }

    if (data2.length > 0) {
        traces.push({
            x: data2.map(d => d.year),
            y: data2.map(d => d.precip),
            name: selectedCity2,
            type: 'bar',
            marker: { color: '#7FB3D5' }
        });
    }

    const layout = {
        title: {
            text: 'Yearly Precipitation',
            font: { color: '#E5E7EB', size: 18 }
        },
        xaxis: {
            title: 'Year',
            color: '#9CA3AF',
            gridcolor: '#374151'
        },
        yaxis: {
            title: 'Precipitation (mm)',
            color: '#9CA3AF',
            gridcolor: '#374151'
        },
        paper_bgcolor: '#12161F',
        plot_bgcolor: '#12161F',
        font: { color: '#E5E7EB' },
        barmode: 'group',
        legend: {
            orientation: 'h',
            y: -0.2,
            font: { color: '#E5E7EB' }
        },
        hovermode: 'x unified'
    };

    const config = { responsive: true };

    Plotly.newPlot('chart-yearly-rain', traces, layout, config);
}

function drawSnowfallChart(data1, data2) {
    const traces = [];

    if (data1.length > 0) {
        traces.push({
            x: data1.map(d => d.year),
            y: data1.map(d => d.snowfall),
            name: selectedCity1,
            type: 'scatter',
            mode: 'lines+markers',
            fill: 'tozeroy',
            line: { color: '#A8DADC', width: 2 },
            marker: { size: 4 }
        });
    }

    if (data2.length > 0) {
        traces.push({
            x: data2.map(d => d.year),
            y: data2.map(d => d.snowfall),
            name: selectedCity2,
            type: 'scatter',
            mode: 'lines+markers',
            fill: 'tozeroy',
            line: { color: '#C9ADA7', width: 2 },
            marker: { size: 4 }
        });
    }

    const layout = {
        title: {
            text: 'Yearly Snowfall',
            font: { color: '#E5E7EB', size: 18 }
        },
        xaxis: {
            title: 'Year',
            color: '#9CA3AF',
            gridcolor: '#374151'
        },
        yaxis: {
            title: 'Snowfall (mm)',
            color: '#9CA3AF',
            gridcolor: '#374151'
        },
        paper_bgcolor: '#12161F',
        plot_bgcolor: '#12161F',
        font: { color: '#E5E7EB' },
        legend: {
            orientation: 'h',
            y: -0.2,
            font: { color: '#E5E7EB' }
        },
        hovermode: 'x unified'
    };

    const config = { responsive: true };

    Plotly.newPlot('chart-yearly-snow', traces, layout, config);
}