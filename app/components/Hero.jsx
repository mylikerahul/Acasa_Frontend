import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import {
  Search,
  ChevronDown,
  MapPin,
  Navigation,
  X,
  Loader2,
} from "lucide-react";

// Property Type Modal Component
function PropertyTypeModal({ isOpen, onClose, selectedTypes, onToggleType }) {
  const types = ["Villa", "Apartment", "Penthouse", "Townhouse", "Studio", "Duplex"];

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} className="modal-close" aria-label="Close modal">
          <X size={20} />
        </button>
        <h3 className="modal-title">Select Property Types</h3>
        <div className="property-types-grid">
          {types.map((type) => (
            <button
              key={type}
              onClick={() => onToggleType(type)}
              className={`property-type-btn ${selectedTypes.includes(type) ? 'selected' : ''}`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Hero() {
  const dropdownRef = useRef(null);

  const words = useMemo(() => ["Apartment", "Villa", "Penthouse", "Townhouse"], []);
  const [currentWordIndex, setCurrentWordIndex] = useState(0);

  const [searchData, setSearchData] = useState({
    location: "",
    bedrooms: "",
    price: "",
  });

  const [showLocationModal, setShowLocationModal] = useState(false);
  const [locationSaved, setLocationSaved] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationError, setLocationError] = useState("");
  const [, setUserLocation] = useState(null);

  const [searchSuggestions, setSearchSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const popularLocations = useMemo(
    () => [
      "Dubai Marina",
      "Downtown Dubai",
      "Palm Jumeirah",
      "Business Bay",
      "JBR",
      "Arabian Ranches",
      "Dubai Hills Estate",
      "Meydan City",
    ],
    []
  );

  const [showTypeModal, setShowTypeModal] = useState(false);
  const [selectedTypes, setSelectedTypes] = useState([]);

  // Word rotation logic
  useEffect(() => {
    const interval = setInterval(
      () => setCurrentWordIndex((prev) => (prev + 1) % words.length),
      2500
    );
    return () => clearInterval(interval);
  }, [words.length]);

  // Location search suggestions logic
  useEffect(() => {
    const q = searchData.location.trim();
    if (q.length > 0) {
      const filtered = popularLocations.filter((loc) =>
        loc.toLowerCase().includes(q.toLowerCase())
      );
      setSearchSuggestions(filtered);
      setShowSuggestions(filtered.length > 0);
    } else {
      setSearchSuggestions([]);
      setShowSuggestions(false);
    }
  }, [searchData.location, popularLocations]);

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleInputChange = useCallback((field, value) => {
    setSearchData((prev) => ({ ...prev, [field]: value }));
    if (field === "location") setLocationSaved(false);
  }, []);

  const toggleType = useCallback((type) => {
    setSelectedTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    );
  }, []);

  const handleFetchLocation = async () => {
    setLocationLoading(true);
    setLocationError("");
    try {
      if (!navigator.geolocation) throw new Error("Geolocation not supported");
      const position = await new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          timeout: 10000,
          enableHighAccuracy: true,
        });
      });
      const { latitude, longitude } = position.coords;
      const displayLoc = `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
      setUserLocation({ latitude, longitude });
      setSearchData((prev) => ({ ...prev, location: displayLoc }));
      setLocationSaved(true);
      setShowLocationModal(false);
    } catch (error) {
      setLocationError("Permission denied or location unavailable.");
    } finally {
      setLocationLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const result = {
      ...searchData,
      types: selectedTypes,
    };
    console.log("Search Results:", result);
    alert(
      `Searching for: ${searchData.location || "Anywhere"} with ${
        selectedTypes.length
      } property types`
    );
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&family=Inter:wght@400;500;600&display=swap');

        /* Reset */
        * {
          box-sizing: border-box;
        }

        /* Base Styles */
        .hero-section {
          position: relative;
          background-color: #ffffff;
          padding: 1.5rem 0; 
          overflow: visible;
          z-index: 10;
          font-family: 'Inter', sans-serif;
        }

        .hero-container {
          margin: 0 auto;
          display: flex;
          max-width: 85rem;
          flex-direction: column;
          align-items: center;
          gap: 2rem;
          padding: 0 1.5rem;
        }

        /* Text Section Styling */
        .hero-text {
          flex: 1;
          width: 100%;
          text-align: left;
        }

        .hero-heading {
          font-family: 'Playfair Display', serif;
          font-size: 2.25rem; 
          line-height: 1.3;
          color: #000000;
          font-weight: 700;
          margin: 0;
        }

        /* Helper classes for lines */
        .hero-line-1 {
          display: block;
        }

        .hero-line-2 {
          display: block;
          margin-top: 0.25rem;
        }

        .word-wrapper {
          display: inline-flex;
          height: 1.4em;
          overflow: hidden;
          vertical-align: bottom;
          color: #D4AF37;
          margin-left: 0.4rem;
          margin-bottom: -0.2em;
        }

        .rotating-word {
          display: inline-block;
          animation: slideUp 0.5s cubic-bezier(0.16, 1, 0.3, 1);
          white-space: nowrap; 
          padding-bottom: 5px;
        }

        @keyframes slideUp {
          from {
            transform: translateY(100%);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }

        .hero-description {
          margin-top: 1rem;
          max-width: 95%;
          font-size: 0.95rem; 
          color: #4B4B4B;
          line-height: 1.6;
        }

        .learn-more-btn {
          margin-top: 1.5rem;
          border-radius: 9999px;
          border: 1px solid #E5E7EB;
          padding: 0.65rem 1.75rem;
          font-size: 0.9rem;
          font-weight: 600;
          background: #ffffff;
          color: #111827;
          transition: all 0.2s;
          cursor: pointer;
        }

        .learn-more-btn:hover {
          border-color: #000000;
          background-color: #F9FAFB;
        }

        /* Search Card Styling */
        .search-card-wrapper {
          width: 100%;
          flex: 1;
          display: flex;
          justify-content: center;
          align-items: center;
        }

        .search-card {
          background: #ffffff;
          border-radius: 12px;
          padding: 1.75rem;
          width: 100%;
          max-width: 480px;
          box-shadow: 0 20px 60px -10px rgba(0, 0, 0, 0.15), 0 0 1px rgba(0,0,0,0.1); 
          border: 1px solid rgba(0,0,0,0.02);
        }

        .search-card-title {
          margin-bottom: 1.25rem;
          font-size: 1.15rem;
          font-weight: 600;
          color: #111111;
          font-family: 'Inter', sans-serif;
        }

        .search-form {
          display: flex;
          flex-direction: column;
          gap: 0.875rem;
        }

        /* Input Styling */
        .input-wrapper {
          position: relative;
        }

        .search-icon {
          position: absolute;
          left: 14px;
          top: 50%;
          transform: translateY(-50%);
          color: #9CA3AF;
          pointer-events: none;
        }

        .search-input {
          height: 48px;
          width: 100%;
          border-radius: 6px;
          border: 1px solid #E5E7EB;
          padding-left: 44px;
          padding-right: 16px;
          font-size: 0.875rem;
          transition: all 0.2s;
          background: #ffffff;
          color: #374151;
        }

        .search-input:focus {
          outline: none;
          border-color: #000000;
        }

        /* Suggestions Dropdown */
        .suggestions-dropdown {
          position: absolute;
          z-index: 50;
          margin-top: 4px;
          width: 100%;
          border-radius: 8px;
          border: 1px solid #e5e7eb;
          background-color: #ffffff;
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
          max-height: 160px;
          overflow-y: auto;
        }

        .suggestion-item {
          padding: 10px 16px;
          font-size: 0.875rem;
          cursor: pointer;
        }

        .suggestion-item:hover {
          background-color: #f3f4f6;
        }

        /* Form Row for split inputs */
        .form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 0.75rem;
        }

        .property-type-btn-trigger {
          display: flex;
          height: 48px;
          width: 100%;
          align-items: center;
          justify-content: space-between;
          border-radius: 6px;
          border: 1px solid #E5E7EB;
          padding: 0 12px;
          font-size: 0.875rem;
          color: #374151;
          background-color: #ffffff;
          cursor: pointer;
        }

        .select-wrapper {
          position: relative;
        }

        .custom-select {
          height: 48px;
          width: 100%;
          appearance: none;
          border-radius: 6px;
          border: 1px solid #E5E7EB;
          background-color: #ffffff;
          padding: 0 32px 0 12px;
          font-size: 0.875rem;
          color: #374151;
          outline: none;
          cursor: pointer;
        }

        .chevron-icon {
          position: absolute;
          right: 12px;
          top: 50%;
          transform: translateY(-50%);
          color: #9CA3AF;
          pointer-events: none;
        }

        /* Search Button */
        .search-submit-btn {
          margin-top: 0.25rem;
          display: flex;
          height: 48px;
          width: 100%;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          border-radius: 8px;
          background-color: #111111;
          font-size: 0.9rem;
          font-weight: 500;
          color: #ffffff;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
          transition: all 0.2s;
          cursor: pointer;
          border: none;
        }

        .search-submit-btn:hover {
          background-color: #000000;
          transform: translateY(-1px);
        }

        /* Modal Styles */
        .modal-overlay {
          position: fixed;
          inset: 0;
          z-index: 60;
          display: flex;
          align-items: center;
          justify-content: center;
          background-color: rgba(0, 0, 0, 0.4);
          backdrop-filter: blur(4px);
          padding: 1rem;
        }

        .modal-content {
          position: relative;
          width: 100%;
          max-width: 24rem;
          border-radius: 16px;
          background-color: #ffffff;
          padding: 1.5rem;
          box-shadow: 0 25px 50px rgba(0, 0, 0, 0.2);
        }

        .modal-close {
          position: absolute;
          right: 16px;
          top: 16px;
          color: #9ca3af;
          background: none;
          border: none;
          cursor: pointer;
        }

        .property-types-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 0.75rem;
          margin-top: 1rem;
        }

        .property-type-btn {
          padding: 0.75rem;
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          background-color: #ffffff;
          cursor: pointer;
        }

        .property-type-btn.selected {
          background-color: #111111;
          color: #ffffff;
          border-color: #111111;
        }

        .location-btn {
            width: 100%;
            background-color: #000;
            color: #fff;
            padding: 10px;
            border-radius: 6px;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
            border:none;
            margin-bottom: 8px;
            cursor: pointer;
        }

        .manual-search-btn {
             width: 100%;
             background-color: #fff;
             border: 1px solid #ddd;
             padding: 10px;
             border-radius: 6px;
             cursor: pointer;
        }

        /* Desktop Breakpoints */
        @media (min-width: 1024px) {
          .hero-section {
             padding: 2rem 0; 
          }
          .hero-container {
            flex-direction: row;
            justify-content: space-between;
          }
          .hero-text {
            /* Width enough to hold "Source the Best Penthouse" */
            max-width: 58%; 
          }
          .hero-heading {
            font-size: 3.25rem; 
          }
          .search-card-wrapper {
             justify-content: flex-end;
          }
        }
      `}</style>

      <section className="hero-section">
        {/* Location Modal */}
        {showLocationModal && (
          <div className="modal-overlay" onClick={() => setShowLocationModal(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <button
                onClick={() => setShowLocationModal(false)}
                className="modal-close"
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
              <div style={{display:'flex', justifyContent:'center', marginBottom: '1rem'}}>
                 <div style={{background:'black', padding:'10px', borderRadius:'50%', color:'white'}}>
                    <MapPin size={24} />
                 </div>
              </div>
              <h3 className="modal-title" style={{textAlign:'center', marginBottom:'0.5rem'}}>Enable Location?</h3>
              {locationError && <p style={{color:'red', fontSize:'0.875rem', textAlign:'center'}}>{locationError}</p>}
              <div style={{marginTop:'1.5rem'}}>
                <button
                  onClick={handleFetchLocation}
                  disabled={locationLoading}
                  className="location-btn"
                >
                  {locationLoading ? (
                    <Loader2 className="animate-spin" size={18} />
                  ) : (
                    <Navigation size={18} />
                  )}
                  Use My Location
                </button>
                <button
                  onClick={() => setShowLocationModal(false)}
                  className="manual-search-btn"
                >
                  Manual Search
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Property Type Modal */}
        <PropertyTypeModal
          isOpen={showTypeModal}
          onClose={() => setShowTypeModal(false)}
          selectedTypes={selectedTypes}
          onToggleType={toggleType}
        />

        <div className="hero-container">
          {/* Left Side: Text Section */}
          <div className="hero-text">
            <h1 className="hero-heading">
              <div className="hero-line-1">We're Happy To Help You</div>
              <div className="hero-line-2">
                Source the Best
                <span className="word-wrapper">
                  <span key={currentWordIndex} className="rotating-word">
                    {words[currentWordIndex]}
                  </span>
                </span>
              </div>
            </h1>

            <p className="hero-description">
              A Casa is all set to help you find a dream home in Dubai. Get your
              favourite
              <span style={{ fontWeight: 600, color: "#111111" }}>
                {" "}
                Luxury Apartments, Villas, Penthouses, Plot.
              </span>
            </p>
            <button className="learn-more-btn">Learn More</button>
          </div>

          {/* Right Side: Search Card */}
          <div className="search-card-wrapper">
            <div className="search-card">
              <h2 className="search-card-title">Search your Favourite Home</h2>

              <div className="search-form">
                {/* Location Input */}
                <div ref={dropdownRef} className="input-wrapper">
                  <Search className="search-icon" size={18} />
                  <input
                    type="text"
                    placeholder="Enter project name or location"
                    value={searchData.location}
                    onClick={() =>
                      !searchData.location && setShowLocationModal(true)
                    }
                    onChange={(e) =>
                      handleInputChange("location", e.target.value)
                    }
                    className={`search-input ${locationSaved ? "saved" : ""}`}
                  />
                  {showSuggestions && (
                    <div className="suggestions-dropdown">
                      {searchSuggestions.map((loc, i) => (
                        <div
                          key={i}
                          onClick={() => {
                            handleInputChange("location", loc);
                            setShowSuggestions(false);
                          }}
                          className="suggestion-item"
                        >
                          {loc}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Row: Property Type & Bedrooms */}
                <div className="form-row">
                  {/* Property Type Button */}
                  <button
                    type="button"
                    onClick={() => setShowTypeModal(true)}
                    className="property-type-btn-trigger"
                  >
                    <span
                      style={{
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {selectedTypes.length > 0
                        ? `${selectedTypes.length} selected`
                        : "Type"}
                    </span>
                    <ChevronDown size={16} color="#9CA3AF" />
                  </button>

                  {/* Bedrooms Select */}
                  <div className="select-wrapper">
                    <select
                      value={searchData.bedrooms}
                      onChange={(e) =>
                        handleInputChange("bedrooms", e.target.value)
                      }
                      className="custom-select"
                    >
                      <option value="">Bedrooms</option>
                      <option value="1">1 Bedroom</option>
                      <option value="2">2 Bedrooms</option>
                      <option value="3">3 Bedrooms</option>
                      <option value="4">4+ Bedrooms</option>
                    </select>
                    <ChevronDown className="chevron-icon" size={16} />
                  </div>
                </div>

                {/* Price Select */}
                <div className="select-wrapper">
                  <select
                    value={searchData.price}
                    onChange={(e) => handleInputChange("price", e.target.value)}
                    className="custom-select"
                  >
                    <option value="">Select Price</option>
                    <option value="1m">Under 1M AED</option>
                    <option value="5m">1M - 5M AED</option>
                    <option value="10m">5M - 10M AED</option>
                    <option value="10m+">10M+ AED</option>
                  </select>
                  <ChevronDown className="chevron-icon" size={16} />
                </div>

                {/* Search Button */}
                <button onClick={handleSearch} className="search-submit-btn">
                  Search your Property
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}