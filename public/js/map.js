console.log("Map JS Loaded");

document.addEventListener("DOMContentLoaded", () => {

    if (typeof L === "undefined") {
        console.error("Leaflet is not loaded");
        return;
    }

    const coordinates = window.coordinates;

    console.log("Coordinates:", coordinates);

    if (
        !coordinates ||
        !Array.isArray(coordinates) ||
        coordinates.length < 2
    ) {
        console.error("Invalid coordinates:", coordinates);
        return;
    }

    const longitude = coordinates[0];
    const latitude = coordinates[1];

    const map = L.map("map").setView(
        [latitude, longitude],
        13
    );

    L.tileLayer(
        "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
            attribution:
                '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
            maxZoom: 19,
        }
    ).addTo(map);

    L.marker([latitude, longitude])
        .addTo(map)
        .bindPopup(window.listingTitle || "Listing Location")
        .openPopup();

    setTimeout(() => {
        map.invalidateSize();
    }, 300);

    console.log("Map initialized successfully");
});