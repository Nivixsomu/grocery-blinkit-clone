import { useState } from "react";
import { FiMapPin, FiX, FiCheckCircle, FiAlertCircle, FiNavigation } from "react-icons/fi";
import { useLocationContext } from "../context/LocationContext";
import { toast } from "react-hot-toast";

export default function LocationModal({ isOpen, onClose }) {
  const { location, serviceAreas, updateLocation } = useLocationContext();
  const [pincode, setPincode] = useState(location.pincode || "482001");
  const [locality, setLocality] = useState(location.locality || "Civil Lines");
  const [city, setCity] = useState(location.city || "Jabalpur");
  const [checking, setChecking] = useState(false);
  const [statusMsg, setStatusMsg] = useState(null);

  if (!isOpen) return null;

  const handleApply = async (e) => {
    e.preventDefault();
    if (!/^[1-9][0-9]{5}$/.test(pincode.trim())) {
      toast.error("Enter a valid 6-digit Indian PIN code");
      return;
    }
    setChecking(true);
    const res = await updateLocation({ pincode: pincode.trim(), locality: locality.trim(), city });
    setChecking(false);
    setStatusMsg(res);
    if (res.serviceable) {
      toast.success(`Delivery location set to ${res.city} (${res.pincode})`);
      onClose();
    } else {
      toast.error(res.message || "Area not serviceable yet");
    }
  };

  const handleQuickSelect = async (area, locName) => {
    setChecking(true);
    const res = await updateLocation({
      pincode: area.pincode,
      locality: locName || area.localities?.[0] || "",
      city: area.city,
      state: area.state,
    });
    setChecking(false);
    setPincode(area.pincode);
    setCity(area.city);
    setLocality(locName || area.localities?.[0] || "");
    if (res.serviceable) {
      toast.success(`Location updated to ${res.locality}, ${res.city}`);
      onClose();
    }
  };

  const handleDeviceLocation = () => {
    if (!navigator.geolocation) {
      toast.error("Geolocation is not supported by your browser");
      return;
    }
    toast("Requesting device location permission...", { icon: "📍" });
    navigator.geolocation.getCurrentPosition(
      () => {
        toast.success("Device location detected! Please confirm your 6-digit PIN code below.");
      },
      () => {
        toast.error("Location permission denied. Please enter your PIN code manually.");
      }
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl animate-slideUp max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 bg-green-100 text-green-600 rounded-xl flex items-center justify-center">
              <FiMapPin size={18} />
            </div>
            <div>
              <h3 className="font-bold text-gray-900">Select Delivery Location</h3>
              <p className="text-xs text-gray-500">India • 6-digit PIN code delivery</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-100">
            <FiX size={18} />
          </button>
        </div>

        <button
          type="button"
          onClick={handleDeviceLocation}
          className="w-full mb-4 py-2.5 px-4 rounded-xl border border-green-200 bg-green-50 text-green-700 font-semibold text-sm flex items-center justify-center gap-2 hover:bg-green-100 transition"
        >
          <FiNavigation size={15} /> Use Current Device Location
        </button>

        <form onSubmit={handleApply} className="space-y-3 mb-5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">City</label>
              <input
                type="text"
                className="form-input h-10"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Jabalpur"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">PIN Code</label>
              <input
                type="text"
                maxLength={6}
                inputMode="numeric"
                className="form-input h-10"
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
                placeholder="482001"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Locality / Area</label>
            <input
              type="text"
              className="form-input h-10"
              value={locality}
              onChange={(e) => setLocality(e.target.value)}
              placeholder="Civil Lines, Vijay Nagar..."
            />
          </div>

          {statusMsg && (
            <div
              className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
                statusMsg.serviceable
                  ? "bg-green-50 text-green-700 border border-green-200"
                  : "bg-red-50 text-red-700 border border-red-200"
              }`}
            >
              {statusMsg.serviceable ? <FiCheckCircle /> : <FiAlertCircle />}
              <span>{statusMsg.message}</span>
            </div>
          )}

          <button type="submit" disabled={checking} className="btn-primary w-full py-2.5 text-sm">
            {checking ? "Checking Serviceability..." : "Confirm Location"}
          </button>
        </form>

        {serviceAreas.length > 0 && (
          <div>
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
              Popular Serviceable Areas (Jabalpur & MP)
            </p>
            <div className="space-y-2">
              {serviceAreas.map((area) => (
                <button
                  key={area.pincode}
                  type="button"
                  onClick={() => handleQuickSelect(area, area.localities?.[0])}
                  className={`w-full text-left p-3 rounded-xl border transition flex items-center justify-between ${
                    location.pincode === area.pincode
                      ? "border-green-500 bg-green-50/70"
                      : "border-gray-100 hover:border-green-200 hover:bg-gray-50"
                  }`}
                >
                  <div>
                    <p className="text-sm font-semibold text-gray-900">
                      {area.city} — {area.pincode}
                    </p>
                    <p className="text-xs text-gray-500 truncate max-w-[260px]">
                      {area.localities?.join(", ")}
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-green-600">Select</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

