// script.js
// Handles all interaction: loading locations, calling the backend,
// and displaying/drawing the results.

let allLocations = [];

// Fixed x,y positions for drawing each building on our simple SVG map.
// These are hand-placed to roughly resemble a campus layout.
const MAP_POSITIONS = {
    "Hostel": { x: 60, y: 60 },
    "Main Gate": { x: 180, y: 60 },
    "Parking": { x: 180, y: 160 },
    "Admin Block": { x: 300, y: 60 },
    "Library": { x: 420, y: 60 },
    "Canteen": { x: 300, y: 180 },
    "Auditorium": { x: 420, y: 180 },
    "APJ Kalam Block": { x: 420, y: 280 },
    "Sports Complex": { x: 60, y: 220 },
    "Health Center": { x: 180, y: 300 },
};

// ---------- Load locations into all dropdowns ----------

async function loadLocations() {
    const response = await fetch("/api/locations");
    allLocations = await response.json();

    fillDropdown("start-select", allLocations);
    fillDropdown("end-select", allLocations);
    fillDropdown("blocked-select", allLocations, true);

    drawBaseMap();
}

function fillDropdown(elementId, locations, includeNoneOption) {
    const select = document.getElementById(elementId);
    select.innerHTML = "";

    if (includeNoneOption) {
        const noneOption = document.createElement("option");
        noneOption.value = "";
        noneOption.textContent = "None";
        select.appendChild(noneOption);
    }

    for (const location of locations) {
        const option = document.createElement("option");
        option.value = location;
        option.textContent = location;
        select.appendChild(option);
    }
}

// ---------- Result display ----------

function showResultBox(html) {
    const box = document.getElementById("result-box");
    box.innerHTML = html;
    box.classList.remove("hidden");
}

function buildRouteHTML(result) {
    return `
        <div class="route-line">Algorithm used: <b>${result.algorithm}</b></div>
        <div class="route-line">Route: <span class="route-path">${result.path.join(" → ")}</span></div>
        <div class="route-line">Total distance: <b>${result.distance} meters</b></div>
        <div class="route-line">Number of stops: <b>${result.stops}</b></div>
    `;
}

// ---------- Find Route button ----------

async function findRoute() {
    const start = document.getElementById("start-select").value;
    const end = document.getElementById("end-select").value;
    const algorithm = document.getElementById("algorithm-select").value;
    const blocked = document.getElementById("blocked-select").value;

    const response = await fetch("/api/route", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ start, end, algorithm, blocked }),
    });

    const data = await response.json();

    if (data.error) {
        showResultBox(`<div class="error-text">${data.error}</div>`);
        drawBaseMap();
        return;
    }

    showResultBox(buildRouteHTML(data));
    drawBaseMap(data.path);
}

// ---------- Compare button ----------

async function compareRoutes() {
    const start = document.getElementById("start-select").value;
    const end = document.getElementById("end-select").value;
    const blocked = document.getElementById("blocked-select").value;

    const response = await fetch("/api/compare", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ start, end, blocked }),
    });

    const data = await response.json();

    let html = "<h3>Comparison</h3>";

    if (data.bfs) {
        html += `<p><b>BFS</b> — Route: ${data.bfs.path.join(" → ")} | Distance: ${data.bfs.distance}m | Stops: ${data.bfs.stops}</p>`;
    } else {
        html += "<p><b>BFS</b> — No route found.</p>";
    }

    if (data.dijkstra) {
        html += `<p><b>Dijkstra</b> — Route: ${data.dijkstra.path.join(" → ")} | Distance: ${data.dijkstra.distance}m | Stops: ${data.dijkstra.stops}</p>`;
    } else {
        html += "<p><b>Dijkstra</b> — No route found.</p>";
    }

    showResultBox(html);

    if (data.dijkstra) {
        drawBaseMap(data.dijkstra.path);
    } else if (data.bfs) {
        drawBaseMap(data.bfs.path);
    } else {
        drawBaseMap();
    }
}

// ---------- Reachable locations button ----------

async function showReachable() {
    const start = document.getElementById("start-select").value;
    const blocked = document.getElementById("blocked-select").value;

    const response = await fetch("/api/reachable", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ start, blocked }),
    });

    const data = await response.json();

    if (data.error) {
        showResultBox(`<div class="error-text">${data.error}</div>`);
        return;
    }

    const html = `<h3>Reachable from ${start}</h3><p>${data.join(", ")}</p>`;
    showResultBox(html);
    drawBaseMap();
}

// ---------- Draw the campus map (SVG) ----------

function drawBaseMap(highlightPath) {
    const svg = document.getElementById("campus-map");
    svg.innerHTML = "";

    const highlightSet = new Set();
    const highlightEdges = new Set();

    if (highlightPath) {
        for (const name of highlightPath) {
            highlightSet.add(name);
        }
        for (let i = 0; i < highlightPath.length - 1; i++) {
            highlightEdges.add(highlightPath[i] + "|" + highlightPath[i + 1]);
            highlightEdges.add(highlightPath[i + 1] + "|" + highlightPath[i]);
        }
    }

    // Draw all edges first (so they sit behind the building circles)
    drawEdges(highlightEdges);

    // Draw building circles and labels
    for (const [building, position] of Object.entries(MAP_POSITIONS)) {
        const isHighlighted = highlightSet.has(building);

        const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        circle.setAttribute("cx", position.x);
        circle.setAttribute("cy", position.y);
        circle.setAttribute("r", 10);
        circle.setAttribute("fill", isHighlighted ? "#e67e22" : "#1a3c6e");
        svg.appendChild(circle);

        const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
        text.setAttribute("x", position.x + 14);
        text.setAttribute("y", position.y + 4);
        text.setAttribute("font-size", "11");
        text.setAttribute("fill", "#222");
        text.textContent = building;
        svg.appendChild(text);
    }
}

// Mirror of graph.py edges, used only for drawing lines on the map.
// If you change distances or connections in graph.py, update this too.
const MAP_EDGES = [
    ["Hostel", "Main Gate"],
    ["Hostel", "Sports Complex"],
    ["Main Gate", "Admin Block"],
    ["Main Gate", "Parking"],
    ["Admin Block", "Library"],
    ["Admin Block", "Canteen"],
    ["Admin Block", "Parking"],
    ["Library", "APJ Kalam Block"],
    ["Library", "Sports Complex"],
    ["Canteen", "Auditorium"],
    ["Canteen", "Health Center"],
    ["Auditorium", "APJ Kalam Block"],
    ["Sports Complex", "Health Center"],
];

function drawEdges(highlightEdges) {
    const svg = document.getElementById("campus-map");

    for (const [a, b] of MAP_EDGES) {
        const posA = MAP_POSITIONS[a];
        const posB = MAP_POSITIONS[b];
        if (!posA || !posB) continue;

        const isHighlighted = highlightEdges.has(a + "|" + b);

        const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
        line.setAttribute("x1", posA.x);
        line.setAttribute("y1", posA.y);
        line.setAttribute("x2", posB.x);
        line.setAttribute("y2", posB.y);
        line.setAttribute("stroke", isHighlighted ? "#e67e22" : "#bbb");
        line.setAttribute("stroke-width", isHighlighted ? 4 : 2);
        svg.appendChild(line);
    }
}

// ---------- Button event listeners ----------

document.getElementById("find-route-btn").addEventListener("click", findRoute);
document.getElementById("compare-btn").addEventListener("click", compareRoutes);
document.getElementById("reachable-btn").addEventListener("click", showReachable);

// ---------- Run on page load ----------

loadLocations();