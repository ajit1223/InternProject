import { useEffect, useState } from "react";
import API from "../api/axios";
import Navbar from "../components/Navbar";

export default function UserDashboard() {
    const [stores, setStores] = useState([]);
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    //   Fetch stores on mount and when page changes
    const fetchStores = async () => {
        const res = await API.get(`/stores?q=${search}&page=${page}&limit=5&sort=name&order=asc`);
        setStores(res.data.stores || []);
        setTotalPages(res.data.pages || 1);
    };

    useEffect(() => {
        fetchStores();
        // eslint-disable-next-line
    }, [page]);

    const handleSearch = (e) => {
        e.preventDefault();
        setPage(1);
        fetchStores();
    };

    const handleRate = async (storeId, score) => {
        try {
            await API.post(`/stores/${storeId}/rating`, { score });
            fetchStores(); // refresh after rating
        } catch (err) {
            alert(err.response?.data?.error || "Error submitting rating");
        }
    };

    return (
        <div>
            <Navbar />
            <div className="p-6">
                <h1 className="text-2xl font-bold mb-4">Stores</h1>

                {/* Search */}
                <form onSubmit={handleSearch} className="mb-4 flex gap-2">
                    <input
                        type="text"
                        placeholder="Search by store name or address"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="border p-2 rounded w-64"
                    />
                    <button type="submit" className="bg-blue-500 text-white px-4 py-2 rounded">
                        Search
                    </button>
                </form>

                {/* Store List */}
                <ul className="space-y-3">
                    {stores.map((s) => (
                        <li key={s._id} className="bg-white p-4 rounded shadow">
                            <h2 className="text-lg font-semibold">{s.name}</h2>
                            <p>{s.address}</p>
                            <p>Avg Rating: {s.avgRating ? s.avgRating.toFixed(1) : "No ratings yet"}</p>
                            <p>Your Rating: {s.userRating || "Not rated yet"}</p>

                            <div className="flex gap-2 mt-2">
                                {[1, 2, 3, 4, 5].map((n) => (
                                    <button
                                        key={n}
                                        onClick={() => handleRate(s._id, n)}
                                        className="px-2 py-1 border rounded hover:bg-blue-100"
                                    >
                                        {n}
                                    </button>
                                ))}
                            </div>
                        </li>
                    ))}
                </ul>

                {/* Pagination */}
                <div className="flex justify-center gap-2 mt-4">
                    <button
                        disabled={page === 1}
                        onClick={() => setPage((p) => p - 1)}
                        className="px-3 py-1 border rounded disabled:opacity-50"
                    >
                        Prev
                    </button>
                    <span className="px-3 py-1">Page {page} of {totalPages}</span>
                    <button
                        disabled={page === totalPages}
                        onClick={() => setPage((p) => p + 1)}
                        className="px-3 py-1 border rounded disabled:opacity-50"
                    >
                        Next
                    </button>
                </div>
            </div>
        </div>
    );
}
