import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./components/Login";
import Register from "./components/Register";
import Dashboard from "./components/Dashboard";
import CreateTrip from "./components/CreateTrip";
import TripsList from "./components/TripsList";
import Itinerary from "./components/Itinerary";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/create-trip" element={<CreateTrip />} />
      <Route path="/trips" element={<TripsList />} />
      <Route path="/trips/:tripId" element={<Itinerary />} />
    </Routes>
  );
}
