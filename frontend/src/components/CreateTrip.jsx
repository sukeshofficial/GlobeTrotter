import { useState, useEffect } from "react";
import { api } from "../services/api";
import "./css/CreateTrip.css";
import { useNavigate } from "react-router-dom";

export default function CreateTrip() {
    const navigate = useNavigate();

    // User Profile
    const [userProfile, setUserProfile] = useState(null);

    // Trip Details
    const [title, setTitle] = useState("");
    const [destination, setDestination] = useState("");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");

    // Search
    const [query, setQuery] = useState("");
    const [suggestions, setSuggestions] = useState([]);

    // Place Suggestions (mockup shows 6 cards)
    const [placeSuggestions, setPlaceSuggestions] = useState([]);

    // Form State
    const [loading, setLoading] = useState(false);

    // Load user profile
    useEffect(() => {
        const storedUser = localStorage.getItem("userProfile");
        if (storedUser) {
            setUserProfile(JSON.parse(storedUser));
        }
    }, []);

    // Search Handler for destination
    useEffect(() => {
        if (query.length < 3) {
            setSuggestions([]);
            return;
        }
        const t = setTimeout(async () => {
            try {
                const data = await api.geocode(query);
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

    const selectDestination = (place) => {
        setDestination(place.formatted);
        setQuery(place.formatted);
        setSuggestions([]);
        // Could fetch place suggestions here based on destination
    };

    const handleCreate = async () => {
        // Use query as destination if user typed but didn't select from dropdown
        const finalDestination = destination || query;

        if (!title || !finalDestination || !startDate) {
            alert("Please fill in Trip Name, Destination, and Start Date.");
            return;
        }
        setLoading(true);
        try {
            const trip = await api.createTrip({
                title,
                destination: finalDestination,
                startDate,
                endDate: endDate || null,
                userId: 1 // Hardcoded for demo
            });

            alert("Trip Created Successfully!");
            navigate("/dashboard");
        } catch (err) {
            console.error(err);
            alert("Failed to create trip.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="page create-trip-page">
            <div className="create-trip-container">

                {/* Header */}
                <div className="create-trip-header">
                    <h2>GlobeTrotter</h2>
                    <div
                        className="avatar"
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

                <div className="create-trip-content">

                    {/* Form Section */}
                    <div className="trip-form-section">
                        <h3 className="section-title">Plan a new trip</h3>

                        <div className="form-field">
                            <label>Trip Name:</label>
                            <input
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="Enter trip name"
                                className="input-field"
                            />
                        </div>

                        <div className="form-field relative">
                            <label>Select a Place:</label>
                            <input
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder="Search destination..."
                                className="input-field"
                            />
                            {suggestions.length > 0 && (
                                <ul className="destination-suggestions">
                                    {suggestions.map(s => (
                                        <li key={s.id} onClick={() => selectDestination(s)}>{s.formatted}</li>
                                    ))}
                                </ul>
                            )}
                        </div>

                        <div className="form-field">
                            <label>Start Date:</label>
                            <input
                                type="date"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                                className="input-field"
                            />
                        </div>

                        <div className="form-field">
                            <label>End Date:</label>
                            <input
                                type="date"
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                                className="input-field"
                            />
                        </div>
                    </div>

                    {/* Suggestions Section */}
                    <div className="suggestions-section">
                        <h3 className="section-title">Suggestion for Places to Visit/Activities to perform</h3>
                        <div className="suggestions-grid">
                            {[1, 2, 3, 4, 5, 6].map((i) => (
                                <div key={i} className="suggestion-card">
                                    {/* Placeholder for activity/place suggestions */}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="trip-actions">
                        <button onClick={() => navigate("/dashboard")} className="btn btn-cancel">
                            Cancel
                        </button>
                        <button onClick={handleCreate} disabled={loading} className="btn btn-create">
                            {loading ? "Creating..." : "Create Trip"}
                        </button>
                    </div>

                </div>
            </div>
        </div>
    );
}
