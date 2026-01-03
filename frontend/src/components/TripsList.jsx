import { useState, useEffect } from "react";
import { api } from "../services/api";
import { useNavigate } from "react-router-dom";
import "./css/TripsList.css";

export default function TripsList() {
    const navigate = useNavigate();
    const [userProfile, setUserProfile] = useState(null);
    const [allTrips, setAllTrips] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");

    useEffect(() => {
        const storedUser = localStorage.getItem("userProfile");
        if (storedUser) {
            setUserProfile(JSON.parse(storedUser));
        }
    }, []);

    useEffect(() => {
        fetchAllTrips();
    }, []);

    const fetchAllTrips = async () => {
        setLoading(true);
        try {
            const data = await api.getUserTrips(1, null, 1, 100); // Fetch all trips
            setAllTrips(data.trips);
        } catch (err) {
            console.error("Failed to fetch trips:", err);
        } finally {
            setLoading(false);
        }
    };

    // Group trips by status
    const groupedTrips = {
        ongoing: allTrips.filter(t => t.status === 'ongoing'),
        upcoming: allTrips.filter(t => t.status === 'upcoming'),
        completed: allTrips.filter(t => t.status === 'completed')
    };

    return (
        <div className="page trips-listing-page">
            <div className="trips-listing-container">

                {/* Header */}
                <div className="trips-listing-header">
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

                {/* Search and Controls */}
                <div className="trips-controls">
                    <input
                        type="text"
                        placeholder="Search bar ......"
                        className="search-input"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                    <button className="control-btn">Group by</button>
                    <button className="control-btn">Filter</button>
                    <button className="control-btn">Sort by...</button>
                </div>

                {/* Content */}
                <div className="trips-listing-content">
                    {loading ? (
                        <p className="loading-text">Loading trips...</p>
                    ) : (
                        <>
                            {/* Ongoing Section */}
                            {groupedTrips.ongoing.length > 0 && (
                                <div className="trips-section">
                                    <h3 className="section-heading">Ongoing</h3>
                                    {groupedTrips.ongoing.map(trip => (
                                        <div
                                            key={trip.id}
                                            className="trip-overview-card"
                                            onClick={() => navigate(`/trips/${trip.id}`)}
                                        >
                                            <h4>{trip.title || trip.destination}</h4>
                                            <p className="trip-preview">
                                                {new Date(trip.startDate).toLocaleDateString()} - {trip.endDate ? new Date(trip.endDate).toLocaleDateString() : 'TBD'}
                                            </p>
                                            {trip.budget && <p className="trip-budget-preview">Budget: ${trip.budget}</p>}
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Upcoming Section */}
                            {groupedTrips.upcoming.length > 0 && (
                                <div className="trips-section">
                                    <h3 className="section-heading">Up-coming</h3>
                                    {groupedTrips.upcoming.map(trip => (
                                        <div
                                            key={trip.id}
                                            className="trip-overview-card"
                                            onClick={() => navigate(`/trips/${trip.id}`)}
                                        >
                                            <h4>{trip.title || trip.destination}</h4>
                                            <p className="trip-preview">
                                                {new Date(trip.startDate).toLocaleDateString()} - {trip.endDate ? new Date(trip.endDate).toLocaleDateString() : 'TBD'}
                                            </p>
                                            {trip.budget && <p className="trip-budget-preview">Budget: ${trip.budget}</p>}
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Completed Section */}
                            {groupedTrips.completed.length > 0 && (
                                <div className="trips-section">
                                    <h3 className="section-heading">Completed</h3>
                                    {groupedTrips.completed.map(trip => (
                                        <div
                                            key={trip.id}
                                            className="trip-overview-card"
                                            onClick={() => navigate(`/trips/${trip.id}`)}
                                        >
                                            <h4>{trip.title || trip.destination}</h4>
                                            <p className="trip-preview">
                                                {new Date(trip.startDate).toLocaleDateString()} - {trip.endDate ? new Date(trip.endDate).toLocaleDateString() : 'TBD'}
                                            </p>
                                            {trip.budget && <p className="trip-budget-preview">Budget: ${trip.budget}</p>}
                                        </div>
                                    ))}
                                </div>
                            )}

                            {allTrips.length === 0 && (
                                <p className="no-trips-text">No trips found. Create your first trip!</p>
                            )}
                        </>
                    )}
                </div>

            </div>
        </div>
    );
}
