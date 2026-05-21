
function getCityExtremeData(cityName) {
    if (!cityName) return [];

    const cityInfo = cities.find(c => c.city === cityName);
    if (!cityInfo) return [];

    const stationIds = cityInfo.stations;

    const filtered = extremeData.filter(d => stationIds.includes(d.station_id));

    const byYear = {};

    filtered.forEach(rec => {
        if (!byYear[rec.year]) {
            byYear[rec.year] = {
                year: rec.year,
                count: 0,
                extreme_heat_days: 0,
                extreme_cold_days: 0,
                heavy_rain_days: 0,
                temp_spike_days: 0,
                avg_tmax: 0,
                avg_tmin: 0
            };
        }

        const y = byYear[rec.year];
        y.count++;

        if (rec.extreme_heat_days != null) y.extreme_heat_days += rec.extreme_heat_days;
        if (rec.extreme_cold_days != null) y.extreme_cold_days += rec.extreme_cold_days;
        if (rec.heavy_rain_days != null) y.heavy_rain_days += rec.heavy_rain_days;
        if (rec.temp_spike_days != null) y.temp_spike_days += rec.temp_spike_days;
        if (rec.avg_yearly_tmax != null) y.avg_tmax += rec.avg_yearly_tmax;
        if (rec.avg_yearly_tmin != null) y.avg_tmin += rec.avg_yearly_tmin;
    });

    return Object.values(byYear).map(y => {
        return {
            year: y.year,
            extreme_heat_days: y.extreme_heat_days / y.count,
            extreme_cold_days: y.extreme_cold_days / y.count,
            heavy_rain_days: y.heavy_rain_days / y.count,
            temp_spike_days: y.temp_spike_days / y.count,
            avg_tmax: y.avg_tmax / y.count,
            avg_tmin: y.avg_tmin / y.count
        };
    }).sort((a, b) => a.year - b.year);
}

function drawExtremeCharts() {
    const data1 = selectedCity1 ? getCityExtremeData(selectedCity1) : [];
    const data2 = selectedCity2 ? getCityExtremeData(selectedCity2) : [];

    drawExtremeEventsChart(data1, data2);
}

function drawExtremeEventsChart(data1, data2) {
    const traces = [];

    if (data1.length > 0) {
        traces.push({
            x: data1.map(d => d.year),
            y: data1.map(d =>
                d.extreme_heat_days +
                d.extreme_cold_days +
                d.heavy_rain_days +
                d.temp_spike_days
            ),
            name: selectedCity1,
            type: 'scatter',
            mode: 'lines+markers',
            line: { color: '#FF6B6B', width: 3 },
            marker: { size: 6 }
        });
    }

    if (data2.length > 0) {
        traces.push({
            x: data2.map(d => d.year),
            y: data2.map(d =>
                d.extreme_heat_days +
                d.extreme_cold_days +
                d.heavy_rain_days +
                d.temp_spike_days
            ),
            name: selectedCity2,
            type: 'scatter',
            mode: 'lines+markers',
            line: { color: '#36A7C9', width: 3, dash: 'dash' },
            marker: { size: 6 }
        });
    }

    const layout = {
        title: {
            text: 'Total Extreme Weather Events Over Time',
            font: { color: '#E5E7EB', size: 18 }
        },
        xaxis: {
            title: 'Year',
            color: '#9CA3AF',
            gridcolor: '#374151'
        },
        yaxis: {
            title: 'Total Extreme Event Days',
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
        hovermode: 'x unified',
        showlegend: true
    };

    const config = { responsive: true };

    Plotly.newPlot('chart-extreme', traces, layout, config);
}