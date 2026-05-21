console.log("MAIN JS LOADED");

let cities = [];
let yearlyData = [];
let extremeData = [];
let selectedCity1 = null;
let selectedCity2 = null;

async function loadCities() {
    const url = "https://storage.googleapis.com/climate-web-group6/cities_lookup.json";
    const text = await fetch(url).then(r => r.text());

    cities = JSON.parse(text);
    console.log("Loaded local cities =", cities.length);
    console.log("Example city =", cities[0]);
}

async function loadYearly() {
    // For local use, read the processed yearly data from the repo.
    const url = "https://storage.googleapis.com/climate-web-group6/yearly.json";
    // const url = "https://storage.googleapis.com/climate-data-group66/output/yearly_trends/yearly.json"; // cloud source (kept for reference)
    try {
        yearlyData = await fetch(url).then(r => r.json());
        console.log("Loaded yearly records =", yearlyData.length);
    } catch (error) {
        console.warn("Could not load yearly data:", error.message);
        yearlyData = [];
    }
}

async function loadExtreme() {
    // For local use, read the processed extreme summary from the repo.
    const url = "https://storage.googleapis.com/climate-web-group6/extreme1.json";
    // const url = "https://storage.googleapis.com/climate-data-group66/output/extreme_summary/extreme.json"; // cloud source (kept for reference)
    try {
        extremeData = await fetch(url).then(r => r.json());
        console.log("Loaded extreme records =", extremeData.length);
    } catch (error) {
        console.warn("Could not load extreme data:", error.message);
        extremeData = [];
    }
}

// getCityYearlyData and getCityExtremeData are now defined in chart_yearly.js and chart_extreme.js

function displayCityInfo(cityName, cardId) {
    const card = document.getElementById(cardId);
    const cityData = cities.find(c => c.city === cityName);

    if (!cityData) {
        card.innerHTML = '<h3>City Not Found</h3><p class="placeholder">No data available</p>';
        card.classList.remove('has-city');
        return;
    }

    card.classList.add('has-city');
    card.innerHTML = `
        <div class="city-header">
            <h3>${cityData.city}</h3>
            <span class="station-label-compact">Station ID:</span>
            <div class="station-ids-compact">
                ${cityData.stations.map(id => `<span class="station-id-compact">${id}</span>`).join('')}
            </div>
        </div>
    `;
}

function setupAutocomplete(inputId, boxId, cityNumber) {
    const input = document.getElementById(inputId);
    const box = document.getElementById(boxId);
    let currentResults = [];

    const selectCity = (cityText) => {
        if (cityNumber === 1) {
            selectedCity1 = cityText;
            displayCityInfo(cityText, 'city-card-1');
        } else {
            selectedCity2 = cityText;
            displayCityInfo(cityText, 'city-card-2');
        }

        input.value = cityText;
        box.style.display = "none";
        reloadCharts();
    };

    input.addEventListener("input", () => {
        const q = input.value.toLowerCase().trim();
        if (!q || q.length < 2) {
            box.style.display = "none";
            currentResults = [];

            // Clear the city selection if input is empty
            if (!q) {
                if (cityNumber === 1) {
                    selectedCity1 = null;
                    const card = document.getElementById('city-card-1');
                    card.classList.remove('has-city');
                    card.innerHTML = '<h3>City 1</h3><p class="placeholder">Select a city to see station information</p>';
                } else {
                    selectedCity2 = null;
                    const card = document.getElementById('city-card-2');
                    card.classList.remove('has-city');
                    card.innerHTML = '<h3>City 2</h3><p class="placeholder">Select a city to see station information</p>';
                }
                reloadCharts();
            }
            return;
        }

        // Filter cities that start with the query, limit to 50 results for performance
        currentResults = cities
            .filter(c => c.city.toLowerCase().startsWith(q))
            .slice(0, 50);

        if (currentResults.length === 0) {
            box.innerHTML = '<div class="suggest-item no-results">No cities found</div>';
            box.style.display = "block";
            return;
        }

        box.innerHTML = currentResults
            .map(c => `<div class="suggest-item">${c.city} <span style="color: #999;">(${c.stations.length} station${c.stations.length > 1 ? 's' : ''})</span></div>`)
            .join("");

        box.style.display = "block";

        document.querySelectorAll(`#${boxId} .suggest-item:not(.no-results)`).forEach(item => {
            item.onclick = () => {
                // Extract city name (remove the station count part)
                const cityText = item.textContent.split(' (')[0].trim();
                selectCity(cityText);
            };
        });
    });

    // Handle Enter key press
    input.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && currentResults.length === 1) {
            e.preventDefault();
            selectCity(currentResults[0].city);
        }
    });

    // Hide suggestions when clicking outside
    document.addEventListener("click", (e) => {
        if (!input.contains(e.target) && !box.contains(e.target)) {
            box.style.display = "none";
        }
    });
}

function setupTabs() {
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const targetTab = button.getAttribute('data-tab');

            // Remove active class from all buttons and contents
            tabButtons.forEach(btn => btn.classList.remove('active'));
            tabContents.forEach(content => content.classList.add('hidden'));

            // Add active class to clicked button and show corresponding content
            button.classList.add('active');
            document.getElementById(`tab-${targetTab}`).classList.remove('hidden');
        });
    });
}

function updateChartVisibility() {
    // Check if any city is selected
    const hasCity1 = document.getElementById('city-card-1').classList.contains('has-city');
    const hasCity2 = document.getElementById('city-card-2').classList.contains('has-city');
    const anyCitySelected = hasCity1 || hasCity2;

    // Get all placeholders and chart content sections
    const placeholders = document.querySelectorAll('.chart-placeholder');
    const chartContents = document.querySelectorAll('.chart-content');

    if (anyCitySelected) {
        // Hide placeholders, show charts
        placeholders.forEach(p => p.classList.add('hide'));
        chartContents.forEach(c => c.classList.add('show'));
    } else {
        // Show placeholders, hide charts
        placeholders.forEach(p => p.classList.remove('hide'));
        chartContents.forEach(c => c.classList.remove('show'));
    }
}

function reloadCharts() {
    // Update chart visibility based on city selection
    updateChartVisibility();

    console.log("Reloading charts for:", selectedCity1, selectedCity2);

    // Draw charts if any city is selected
    const hasCity1 = document.getElementById('city-card-1').classList.contains('has-city');
    const hasCity2 = document.getElementById('city-card-2').classList.contains('has-city');

    if (hasCity1 || hasCity2) {
        // Draw yearly trends charts
        drawYearlyCharts();

        // Draw extreme events charts
        drawExtremeCharts();
    }
}

async function init() {
    console.log("INIT START");

    await loadCities();
    await loadYearly();
    await loadExtreme();

    // Setup autocomplete for both city inputs
    setupAutocomplete('city-input-1', 'city-suggestions-1', 1);
    setupAutocomplete('city-input-2', 'city-suggestions-2', 2);

    // Setup tab switching
    setupTabs();

    // Initialize chart visibility (show placeholders initially)
    updateChartVisibility();

    console.log("INIT COMPLETE");
}

init();