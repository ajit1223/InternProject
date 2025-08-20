import { useEffect, useState } from "react";
import API from "../api/axios";
import Navbar from "../components/Navbar";

export default function AdminStores() {
    const [stores, setStores] = useState([]);
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    const fetchStores = async () => {
        const res = await API.get(`/admin/stores?q=${search}&page=${page}&limit=5&sort=name&order=asc`);
        setStores(res.data.stores);
        setTotalPages(res.data.pages);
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

    return (
        <div>
            <Navbar />
            <div className="p-6">
                <h1 className="text-xl font-bold mb-4">All Stores</h1>

                {/* Search */}
                <form onSubmit={handleSearch} className="mb-4 flex gap-2">
                    <input
                        type="text"
                        placeholder="Search by name/address"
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
                            <h2 className="font-semibold">{s.name}</h2>
                            <p>{s.email}</p>
                            <p>{s.address}</p>
                            <p>Avg Rating: {s.avgRating ? s.avgRating.toFixed(1) : "No ratings"}</p>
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
