import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import Layout from "../components/Layout";

const StoreList = () => {
    const [stores, setStores] = useState([]);
    const [loading, setLoading] = useState(true);
    const [q, setQ] = useState("");
    const [page, setPage] = useState(1);
    const [pages, setPages] = useState(1);

    const fetchStores = async () => {
        try {
            setLoading(true);
            const res = await axios.get("http://localhost:5000/api/stores", {
                params: { q, page },
            });
            setStores(res.data.stores);
            setPages(res.data.pages);
            setLoading(false);
        } catch (err) {
            console.error(err);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStores();
    }, [q, page]);

    return (
        <Layout>
            {loading ? (
                <p className="text-center py-6">Loading stores...</p>
            ) : (
                <>
                    {/* Search */}
                    <div className="mb-6 flex">
                        <input
                            type="text"
                            placeholder="Search stores..."
                            value={q}
                            onChange={(e) => {
                                setQ(e.target.value);
                                setPage(1);
                            }}
                            className="flex-1 border rounded-l-lg p-2"
                        />
                        <button
                            onClick={fetchStores}
                            className="bg-blue-600 text-white px-4 py-2 rounded-r-lg hover:bg-blue-700"
                        >
                            Search
                        </button>
                    </div>

                    {/* Stores */}
                    {stores.length === 0 ? (
                        <p className="text-gray-500">No stores found</p>
                    ) : (
                        <ul className="space-y-4">
                            {stores.map((store) => (
                                <li
                                    key={store._id}
                                    className="bg-white shadow rounded-xl p-4 flex justify-between items-center"
                                >
                                    <div>
                                        <h2 className="text-lg font-bold">{store.name}</h2>
                                        <p className="text-gray-600">{store.address}</p>
                                        {store.owner && (
                                            <p className="text-sm text-gray-500">
                                                Owner: {store.owner.name} ({store.owner.email})
                                            </p>
                                        )}
                                        {store.avgRating && (
                                            <p className="text-yellow-600 font-medium">
                                                ⭐ {store.avgRating.toFixed(2)}
                                            </p>
                                        )}
                                    </div>
                                    <Link
                                        to={`/stores/${store._id}`}
                                        className="bg-green-600 text-white px-3 py-1 rounded-lg hover:bg-green-700"
                                    >
                                        View Details
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    )}

                    {/* Pagination */}
                    <div className="flex justify-center mt-6 space-x-2">
                        {[...Array(pages).keys()].map((p) => (
                            <button
                                key={p}
                                onClick={() => setPage(p + 1)}
                                className={`px-3 py-1 rounded-lg ${page === p + 1
                                        ? "bg-blue-600 text-white"
                                        : "bg-gray-200 hover:bg-gray-300"
                                    }`}
                            >
                                {p + 1}
                            </button>
                        ))}
                    </div>
                </>
            )}
        </Layout>
    );
};

export default StoreList;
