const serviceAreas = [
  {
    city: "Jabalpur",
    state: "Madhya Pradesh",
    pincode: "482001",
    localities: ["Civil Lines", "Napier Town", "Wright Town", "Russell Chowk", "Malviya Chowk"],
  },
  {
    city: "Jabalpur",
    state: "Madhya Pradesh",
    pincode: "482002",
    localities: ["Vijay Nagar", "Madan Mahal", "Adhartal", "Damoh Naka"],
  },
  {
    city: "Jabalpur",
    state: "Madhya Pradesh",
    pincode: "482003",
    localities: ["Garha", "Sanjivani Nagar", "Tripuri Chowk", "Medical College"],
  },
  {
    city: "Jabalpur",
    state: "Madhya Pradesh",
    pincode: "482004",
    localities: ["Adhartal", "Kanchanpur", "Maharajpur"],
  },
  {
    city: "Jabalpur",
    state: "Madhya Pradesh",
    pincode: "483336",
    localities: ["Khamaria", "Ranjhi", "Barela"],
  },
  {
    city: "Bhopal",
    state: "Madhya Pradesh",
    pincode: "465683",
    localities: ["Serviceable Zone"],
  },
];

const allowedPincodes = serviceAreas.map((a) => a.pincode);

module.exports = {
  allowedPincodes,
  serviceAreas,
  defaultLocation: {
    country: "India",
    city: "Jabalpur",
    state: "Madhya Pradesh",
    locality: "Civil Lines",
    pincode: "482001",
  },
};
