// Initialize map
let map = L.map('map').setView([10.8505, 76.2711], 13);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap'
}).addTo(map);

let markersLayer = L.layerGroup().addTo(map);

// Main function
function processImage() {
    let file = document.getElementById("upload").files[0];

    if (!file) {
        alert("Upload an image first!");
        return;
    }

    document.getElementById("loading").style.display = "block";
    document.getElementById("count").innerText = "";
    document.getElementById("resultList").innerHTML = "";

    let reader = new FileReader();

    reader.onload = function(e) {
        let img = document.getElementById("inputImage");

        // Simulate live feed flicker
        let flicker = setInterval(() => {
            img.style.opacity = (img.style.opacity == 0.5) ? 1 : 0.5;
        }, 200);

        img.src = e.target.result;

        setTimeout(() => {
            clearInterval(flicker);
            img.style.opacity = 1;

            let detections = generateDetections(img);

            drawOutput(img, detections);
            showResults(detections);
            animateCount(detections.length);
            showAnalytics(detections);
            updateInteractiveMap(detections);

            document.getElementById("loading").style.display = "none";
        }, 2500);
    };

    reader.readAsDataURL(file);
}

// Generate detections
function generateDetections(image) {
    let count = Math.floor(Math.random() * 3) + 1;
    let detections = [];

    for (let i = 0; i < count; i++) {
        let x = Math.random() * (image.width - 120);
        let y = Math.random() * (image.height - 150);
        let conf = Math.floor(Math.random() * 15) + 85;

        detections.push({
            x, y,
            w: 100,
            h: 150,
            conf,
            color: conf > 92 ? "red" : "orange",
            priority: conf > 92 ? "High" : "Medium"
        });
    }

    return detections;
}

// Draw boxes
function drawOutput(image, detections) {
    let canvas = document.getElementById("canvas");
    let ctx = canvas.getContext("2d");

    canvas.width = image.width;
    canvas.height = image.height;

    ctx.drawImage(image, 0, 0);

    detections.forEach(d => {
        ctx.strokeStyle = d.color;
        ctx.lineWidth = 3;
        ctx.strokeRect(d.x, d.y, d.w, d.h);

        ctx.fillStyle = d.color;
        ctx.fillText(`Person (${d.conf}%)`, d.x, d.y - 5);
    });

    // Click detection
    canvas.onclick = function(e) {
        let rect = canvas.getBoundingClientRect();
        let x = e.clientX - rect.left;
        let y = e.clientY - rect.top;

        detections.forEach(d => {
            if (x >= d.x && x <= d.x + d.w &&
                y >= d.y && y <= d.y + d.h) {

                alert(`Person detected\nConfidence: ${d.conf}%\nPriority: ${d.priority}`);
            }
        });
    };
}

// Results list
function showResults(detections) {
    let list = document.getElementById("resultList");
    list.innerHTML = "";

    detections.forEach(d => {
        list.innerHTML += `
            <li style="color:${d.color};">
            👤 Person (${d.conf}%) - ${d.priority} Priority
            </li>
        `;
    });
}

// Counter
function animateCount(num) {
    let count = document.getElementById("count");
    let i = 0;

    let interval = setInterval(() => {
        i++;
        count.innerText = "👥 Victims Detected: " + i;
        if (i >= num) clearInterval(interval);
    }, 400);
}

// Analytics
function showAnalytics(detections) {
    let high = detections.filter(d => d.priority === "High").length;
    let medium = detections.filter(d => d.priority === "Medium").length;

    document.getElementById("high").innerText = "🔴 High Priority: " + high;
    document.getElementById("medium").innerText = "🟠 Medium Priority: " + medium;
    document.getElementById("safe").innerText = "🟢 Safe Zones: Estimated";
}

// Map update
function updateInteractiveMap(detections) {
    markersLayer.clearLayers();

    let baseLat = 10.8505;
    let baseLng = 76.2711;

    detections.forEach((d, index) => {
        let lat = baseLat + (Math.random() - 0.5) * 0.02;
        let lng = baseLng + (Math.random() - 0.5) * 0.02;

        let marker = L.marker([lat, lng]).addTo(markersLayer);

        marker.bindPopup(
            `<b>Person ${index+1}</b><br>
             Confidence: ${d.conf}%<br>
             Priority: ${d.priority}`
        );
    });
}
