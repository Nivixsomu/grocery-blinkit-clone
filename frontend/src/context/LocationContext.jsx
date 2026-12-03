import { createContext, useContext, useState, useEffect } from "react";
import API from "../utils/api";

const LocationContext = createContext(null);

const DEFAULT_LOCATION = {
  country: "India",
  city: "Jabalpur",
  state: "Madhya Pradesh",
  locality: "Civil Lines",
  pincode: "482001",
  serviceable: true,
};

export function LocationProvider({ children }) {
  const [location, setLocation] = useState(() => {
    try {
      const saved = localStorage.getItem("freshkart_location");
      return saved ? JSON.parse(saved) : DEFAULT_LOCATION;
    } catch {
      return DEFAULT_LOCATION;
    }
  });

  const [serviceAreas, setServiceAreas] = useState([]);

  useEffect(() => {
    API.get("/location/serviceable")
      .then((res) => {
        if (res.data?.serviceAreas) setServiceAreas(res.data.serviceAreas);
      })
      .catch(() => {});
  }, []);

  const updateLocation = async (nextLoc) => {
    const cleanPin = (nextLoc.pincode || "").trim();
    let serviceable = true;
    let message = "";
    let city = nextLoc.city || location.city;
    let state = nextLoc.state || location.state;

    if (cleanPin) {
      try {
        const res = await API.get(`/location/check-pincode/${cleanPin}`);
        serviceable = Boolean(res.data.serviceable);
        message = res.data.message || "";
        if (res.data.city) city = res.data.city;
        if (res.data.state) state = res.data.state;
      } catch (err) {
        serviceable = false;
        message = err.response?.data?.message || "Invalid PIN code";
      }
    }

    const updated = {
      country: "India",
      city,
      state,
      locality: nextLoc.locality || "",
      pincode: cleanPin,
      serviceable,
      message,
    };

    setLocation(updated);
    localStorage.setItem("freshkart_location", JSON.stringify(updated));
    return updated;
  };

  return (
    <LocationContext.Provider value={{ location, serviceAreas, updateLocation }}>
      {children}
    </LocationContext.Provider>
  );
}

export function useLocationContext() {
  return useContext(LocationContext);
}

