import { useEffect, useState } from "react";
import API from "../api/axios";
import Navbar from "../components/Navbar";

export default function OwnerDashboard() {
    const [stores, setStores] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchOwnerStores = async () => {
            try {
                const res = await API.get("/owner/stores");
                setStores(res.data.stores || []);
            } catch (err) {
                console.error("Error fetching owner stores:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchOwnerStores();
    }, []);

    if (loading) return <p className="p-6">Loading...</p>;

    return (
        <div>
            <Navbar />
            <div className="p-6">
                <h1 className="text-2xl font-bold mb-6">My Store Dashboard</h1>

                {stores.length === 0 ? (
                    <p>No stores assigned to you yet.</p>
                ) : (
                    <div className="space-y-6">
                        {stores.map((store) => (
                            <div key={store._id} className="bg-white shadow p-4 rounded">
                                <h2 className="text-xl font-semibold">{store.name}</h2>
                                <p className="text-gray-600">{store.address}</p>
                                <p className="mt-2">Average Rating: {store.avgRating ? store.avgRating.toFixed(1) : "No ratings yet"}</p>

                                <h3 className="mt-4 font-bold">Users who rated:</h3>
                                {store.ratings && store.ratings.length > 0 ? (
                                    <ul className="list-disc list-inside">
                                        {store.ratings.map((r) => (
                                            <li key={r._id}>
                                                {r.user?.name || "Unknown"} — {r.score}⭐
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <p className="text-gray-500">No ratings yet</p>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
