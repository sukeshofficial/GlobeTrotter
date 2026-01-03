import "./css/Dashboard.css";
import { useEffect, useState } from "react";
import { api } from "../services/api";
import banner from '../assets/banner.png';

import { useNavigate } from "react-router-dom";

export default function Dashboard() {
  const navigate = useNavigate();
  // ... state ...
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);

  // Data from Backend
  const [regions, setRegions] = useState([]);
  const [trips, setTrips] = useState([]);
  const [stats, setStats] = useState(null);

  // User Profile
  const [userProfile, setUserProfile] = useState(null);

  // ---------------- INITIAL LOAD ----------------
  useEffect(() => {
    // Load user profile from localStorage
    const storedUser = localStorage.getItem("userProfile");
    if (storedUser) {
      setUserProfile(JSON.parse(storedUser));
    }

    const fetchData = async () => {
      try {
        // Fetch Trip Summary (User 1 hardcoded for demo)
        const summary = await api.getTripSummary(1);
        setTrips(summary.recentTrips || []);
        // setStats(summary.budgetStats); // If we display stats

        // Fetch Top Regions
        const topRegions = await api.getTopRegions();
        setRegions(topRegions || []);
      } catch (err) {
        console.error("Failed to load dashboard data", err);
      }
    };
    fetchData();
  }, []);

  // ---------------- SEARCH (FORWARD GEOCODE) ----------------
  useEffect(() => {
    if (query.length < 3) {
      setSuggestions([]);
      return;
    }

    const t = setTimeout(async () => {
      try {
        const data = await api.geocode(query);
        // Geoapify 'features' array
        setSuggestions(data.map(f => ({
          id: f.properties.place_id,
          formatted: f.properties.formatted,
          lat: f.properties.lat,
          lon: f.properties.lon
        })) || []);
      } catch { }
    }, 300);

    return () => clearTimeout(t);
  }, [query]);

  // ---------------- HANDLERS ----------------
  const selectLocation = (loc) => {
    setQuery(loc.formatted);
    setSuggestions([]);
    console.log("Selected:", loc);
    // In future: navigate to create trip with this location
  };

  const planTrip = () => {
    navigate("/create-trip");
  };

  // ---------------- JSX ----------------
  return (
    <div className="page dashboard-page ">
      <div className="card dashboard-card">

        {/* Navbar */}
        <div className="dashboard-navbar">
          <h3>GlobeTrotter</h3>
          <div
            className="avatar dashboard-avatar"
            style={{
              width: "40px",
              height: "40px",
              backgroundImage: userProfile?.profilePhoto
                ? `url(http://localhost:5000${userProfile.profilePhoto})`
                : undefined,
              backgroundSize: "cover",
              backgroundPosition: "center"
            }}
          />
        </div>

        {/* Banner */}
        <div className="dashboard-banner">
          <img src={banner} className="dashboard-banner-img" alt="Banner" />
          <div className="banner-text">
            <h2>Plan your next journey</h2>
          </div>
        </div>

        {/* Search & Controls */}
        <div className="dashboard-controls">
          <div className="search-container">
            <input
              className="input dashboard-search"
              placeholder="Where to next?"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {suggestions.length > 0 && (
              <ul className="search-suggestions">
                {suggestions.map((s) => (
                  <li key={s.id} onClick={() => selectLocation(s)}>
                    {s.formatted}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <button className="btn">Group by</button>
          <button className="btn">Filter</button>
          <button className="btn">Sort by</button>
        </div>

        {/* Top Regional Selections */}
        <h4 className="dashboard-section-title">
          Top Regional Selections
        </h4>
        <div className="dashboard-regions">
          {regions.length === 0 ? <p>Loading regions...</p> : regions.map((r, i) => (
            <div key={i} className="region-card" style={{ backgroundImage: `url(${r.imageUrl})` }}>
              <div className="region-info">
                <h5>{r.name}</h5>
                <p>{r.placeCount} places</p>
              </div>
            </div>
          ))}
        </div>

        {/* Previous Trips */}
        <h4 className="dashboard-section-title">
          Previous Trips
        </h4>
        <div className="dashboard-trips">
          {trips.length === 0 ? <p>No recent trips found.</p> : trips.map((t, i) => (
            <div key={i} className="trip-card">
              <div className="trip-info">
                <h5>{t.destination}</h5>
                <p>{new Date(t.startDate).toLocaleDateString()} - {new Date(t.endDate).toLocaleDateString()}</p>
                {t.budget && <span className="trip-budget">${t.budget}</span>}
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="dashboard-footer">
          <button className="btn plan-btn" onClick={planTrip}>
            + Plan a trip
          </button>
        </div>

      </div>
    </div>
  );
}
