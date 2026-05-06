mapboxgl.accessToken = mapToken;

const map = new mapboxgl.Map({
    container: 'map',
    style: 'mapbox://styles/mapbox/streets-v12', // Use the standard style for the map
    projection: 'globe', // display the map as a globe
    zoom: 12, // initial zoom level, 0 is the world view, higher values zoom in
    center: listing.geometry.coordinates // center the map on this longitude and latitude
});

map.addControl(new mapboxgl.NavigationControl());
map.scrollZoom.disable();

map.on('style.load', () => {
    map.setFog({}); // Set the default atmosphere style
});

const marker = new mapboxgl.Marker({ color: '#fe424d' })
    .setLngLat(listing.geometry.coordinates) // listing.geometry.coordinates
    .setPopup(
        new mapboxgl.Popup({ offset: 25 })
            .setHTML(`<p>${listing.title}</p><h4>${listing.location}</h4><p>Exact Location provided after payment</p>`)
            .setMaxWidth("300px")
    )
    .addTo(map);
