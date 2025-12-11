import React, { useState, useCallback, useRef } from "react";
import {
  GoogleMap,
  LoadScript,
  Marker,
  InfoWindow,
  Autocomplete,
} from "@react-google-maps/api";

const containerStyle = {
  width: "100%",
  height: "600px",
};

const center = { lat: 12.9716, lng: 77.5946 }; // Bangalore

// Example predefined markers
const locations = [
  { id: 1, name: "MG Road", position: { lat: 12.9752, lng: 77.605 } },
  {
    id: 2,
    name: "Lalbagh Botanical Garden",
    position: { lat: 12.9507, lng: 77.5848 },
  },
  { id: 3, name: "Bangalore Palace", position: { lat: 12.9987, lng: 77.5921 } },
];

export default function MyMap() {
  const [selected, setSelected] = useState(null);
  const [map, setMap] = useState(null);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [places, setPlaces] = useState([]);
  const [searchedPlace, setSearchedPlace] = useState(null); // <-- moved inside component
  const autocompleteRef = useRef(null);

  // Map load
  const onLoad = useCallback((mapInstance) => {
    setMap(mapInstance);
  }, []);

  // Search place from autocomplete
  const onPlaceChanged = () => {
    if (!autocompleteRef.current) return;

    const place = autocompleteRef.current.getPlace();

    if (!place || !place.geometry || !place.geometry.location) {
      console.warn("Invalid place selected");
      return;
    }

    if (!map) {
      console.warn("Map not loaded yet");
      return;
    }

    const newPos = {
      lat: place.geometry.location.lat(),
      lng: place.geometry.location.lng(),
    };

    // Move map
    map.panTo(newPos);
    map.setZoom(14);

    // Add marker for searched place
    setSearchedPlace({
      name: place.name,
      position: newPos,
      info: place.formatted_address || "No address",
    });
  };

  // Current location
  const handleLocateMe = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        const position = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        };
        setCurrentLocation(position);
        if (map) {
          map.panTo(position);
          map.setZoom(14);
        }
      });
    }
  };

  // Nearby search
  const handleSearchNearby = (type = "restaurant") => {
    if (!map) return;
    const service = new window.google.maps.places.PlacesService(map);
    const request = {
      location: map.getCenter(),
      radius: "2000",
      type: [type],
    };

    service.nearbySearch(request, (results, status) => {
      if (status === window.google.maps.places.PlacesServiceStatus.OK) {
        setPlaces(results);
      }
    });
  };

  return (
    <LoadScript
      googleMapsApiKey="Your API Key"
      libraries={["places"]}
    >
      <div
        style={{
          marginBottom: "10px",
          display: "flex",
          gap: "10px",
          flexWrap: "wrap",
        }}
      >
        {/* Autocomplete Search */}
        <Autocomplete
          onLoad={(ref) => (autocompleteRef.current = ref)}
          onPlaceChanged={onPlaceChanged}
        >
          <input
            type="text"
            placeholder="Search a place..."
            disabled={!map}
            style={{
              width: "250px",
              height: "40px",
              padding: "5px",
              fontSize: "16px",
            }}
          />
        </Autocomplete>

        {/* Nearby Search Buttons */}
        <button onClick={() => handleSearchNearby("restaurant")}>
          🍽️ Restaurants
        </button>
        <button onClick={() => handleSearchNearby("cafe")}>☕ Cafes</button>
        <button onClick={() => handleSearchNearby("park")}>🌳 Parks</button>

        {/* Locate Me */}
        <button onClick={handleLocateMe}>📍 Locate Me</button>
      </div>

      <GoogleMap
        mapContainerStyle={containerStyle}
        center={center}
        zoom={12}
        onLoad={onLoad}
      >
        {/* Predefined Markers */}
        {locations.map((loc) => (
          <Marker
            key={loc.id}
            position={loc.position}
            onClick={() =>
              setSelected({ ...loc, info: "Popular spot in Bangalore 🚀" })
            }
            icon={{
              url: "http://maps.google.com/mapfiles/ms/icons/red-dot.png",
            }}
          />
        ))}

        {/* Nearby Places Markers */}
        {places.map((place) => (
          <Marker
            key={place.place_id}
            position={{
              lat: place.geometry.location.lat(),
              lng: place.geometry.location.lng(),
            }}
            onClick={() =>
              setSelected({
                name: place.name,
                position: {
                  lat: place.geometry.location.lat(),
                  lng: place.geometry.location.lng(),
                },
                info: `${place.vicinity} | Rating: ${place.rating || "N/A"}`,
              })
            }
            icon={{
              url: "http://maps.google.com/mapfiles/ms/icons/green-dot.png",
            }}
          />
        ))}

        {/* Marker for searched place */}
        {searchedPlace && (
          <Marker
            position={searchedPlace.position}
            onClick={() => setSelected(searchedPlace)}
            icon={{
              url: "http://maps.google.com/mapfiles/ms/icons/orange-dot.png",
            }}
          />
        )}

        {/* Current Location Marker */}
        {currentLocation && (
          <Marker
            position={currentLocation}
            icon={{
              url: "http://maps.google.com/mapfiles/ms/icons/blue-dot.png",
            }}
          />
        )}

        {/* InfoWindow */}
        {selected && (
          <InfoWindow
            position={selected.position}
            onCloseClick={() => setSelected(null)}
          >
            <div>
              <h3>{selected.name}</h3>
              <p>{selected.info}</p>
            </div>
          </InfoWindow>
        )}
      </GoogleMap>
    </LoadScript>
  );
}
