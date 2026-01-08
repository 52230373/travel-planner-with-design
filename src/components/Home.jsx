import { useEffect, useState } from "react";

export default function Home() {
  const user = JSON.parse(localStorage.getItem("user"));
  const [trips, setTrips] = useState([]);

  const [destination, setDestination] = useState("");
  const [start_date, setStart] = useState("");
  const [end_date, setEnd] = useState("");

  const loadTrips = async () => {
    const res = await fetch("http://localhost:5000/api/trips");
    const data = await res.json();
    setTrips(data);
  };

  useEffect(() => {
    loadTrips();
  }, []);

  const logout = () => {
    localStorage.removeItem("user");
    window.location.href = "/login";
  };

  const addTrip = async (e) => {
    e.preventDefault();

    const res = await fetch("http://localhost:5000/api/trips", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        user_id: user.id,
        destination,
        start_date,
        end_date,
      }),
    });

    const data = await res.json();
    if (!res.ok) return alert(data.error || "Trip not saved");

    setDestination("");
    setStart("");
    setEnd("");
    loadTrips();
  };

  const likeTrip = async (tripId) => {
    const res = await fetch("http://localhost:5000/api/like-trip", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_id: user.id, trip_id: tripId }),
    });

    const data = await res.json();
    if (!res.ok) return alert(data.error || "Like failed");

    alert("Liked!");
  };

  return (
    <div style={{ padding: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <h2>Welcome {user.name}</h2>
        <button onClick={logout}>Logout</button>
      </div>

      <h3>Add Trip</h3>
      <form onSubmit={addTrip}>
        <input
          placeholder="Destination"
          value={destination}
          onChange={(e) => setDestination(e.target.value)}
          style={{ display: "block", marginBottom: 10 }}
        />

        <input
          type="date"
          value={start_date}
          onChange={(e) => setStart(e.target.value)}
          style={{ display: "block", marginBottom: 10 }}
        />

        <input
          type="date"
          value={end_date}
          onChange={(e) => setEnd(e.target.value)}
          style={{ display: "block", marginBottom: 10 }}
        />

        <button type="submit">Save Trip</button>
      </form>

      <h3 style={{ marginTop: 30 }}>All Trips</h3>
      {trips.map((t) => (
        <div key={t.id} style={{ border: "1px solid #ccc", padding: 10, marginBottom: 10 }}>
          <b>{t.destination}</b>
          <div>{t.start_date} → {t.end_date}</div>
          <button onClick={() => likeTrip(t.id)} style={{ marginTop: 8 }}>
            Like
          </button>
        </div>
      ))}
    </div>
  );
}
