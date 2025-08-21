// frontend/src/pages/StoreDetails.js
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";

const StoreDetails = () => {
    const { id } = useParams();
    const [store, setStore] = useState(null);
    const [ratings, setRatings] = useState([]);
    const [avgRating, setAvgRating] = useState(null);
    const [loading, setLoading] = useState(true);

    const [score, setScore] = useState(0);
    const [review, setReview] = useState("");

    const fetchStore = async () => {
        try {
            setLoading(true);
            const res = await axios.get(`http://localhost:5000/api/stores/${id}`);
            setStore(res.data.store);
            setRatings(res.data.ratings);
            setAvgRating(res.data.avgRating);
            setLoading(false);
        } catch (err) {
            console.error(err);
            setLoading(false);
        }
    };

    const handleSubmitRating = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem("token");
            await axios.post(
                `http://localhost:5000/api/stores/${id}/rating`,
                { score, review },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setScore(0);
            setReview("");
            fetchStore(); // refresh ratings
        } catch (err) {
            alert(err.response?.data?.error || "Failed to submit rating");
        }
    };

    useEffect(() => {
        fetchStore();
    }, [id]);

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <p className="text-gray-500 text-lg">Loading store details...</p>
            </div>
        );
    }

    if (!store) {
        return (
            <div className="flex justify-center items-center h-64">
                <p className="text-red-500 text-lg">Store not found</p>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto px-4 py-10">
            {/* Store info */}
            <div className="bg-white rounded-xl shadow-md p-6 mb-8">
                <h1 className="text-2xl font-bold text-gray-800 mb-2">{store.name}</h1>
                <p className="text-gray-600 mb-2">{store.address}</p>
                {store.owner && (
                    <p className="text-sm text-gray-500 mb-2">
                        Owner: <span className="font-medium">{store.owner.name}</span> (
                        {store.owner.email})
                    </p>
                )}
                {avgRating && (
                    <p className="text-yellow-600 font-semibold text-lg">
                        ⭐ Average Rating: {avgRating}
                    </p>
                )}
            </div>

            {/* Rating form */}
            <div className="bg-white rounded-xl shadow-md p-6 mb-8">
                <h2 className="text-xl font-semibold mb-4">Leave a Rating</h2>
                <form onSubmit={handleSubmitRating} className="space-y-4">
                    <div>
                        <label className="block mb-1 text-sm font-medium text-gray-700">
                            Score (1–5)
                        </label>
                        <input
                            type="number"
                            min="1"
                            max="5"
                            value={score}
                            onChange={(e) => setScore(Number(e.target.value))}
                            className="w-full border px-3 py-2 rounded-lg focus:ring focus:ring-blue-300 focus:outline-none"
                            required
                        />
                    </div>
                    <div>
                        <label className="block mb-1 text-sm font-medium text-gray-700">
                            Review
                        </label>
                        <textarea
                            value={review}
                            onChange={(e) => setReview(e.target.value)}
                            className="w-full border px-3 py-2 rounded-lg focus:ring focus:ring-blue-300 focus:outline-none"
                            rows="3"
                            placeholder="Write your review..."
                        />
                    </div>
                    <button
                        type="submit"
                        className="bg-green-600 text-white px-5 py-2 rounded-lg hover:bg-green-700 transition"
                    >
                        Submit Rating
                    </button>
                </form>
            </div>

            {/* Ratings list */}
            <div className="bg-white rounded-xl shadow-md p-6">
                <h2 className="text-xl font-semibold mb-4">User Ratings</h2>
                {ratings.length === 0 ? (
                    <p className="text-gray-500">No ratings yet</p>
                ) : (
                    <ul className="space-y-4">
                        {ratings.map((r) => (
                            <li
                                key={r._id}
                                className="border-b last:border-b-0 pb-3"
                            >
                                <p className="font-medium text-gray-800">
                                    {r.user?.name || "Anonymous"} –{" "}
                                    <span className="text-yellow-600">⭐ {r.score}</span>
                                </p>
                                {r.review && (
                                    <p className="text-gray-600 mt-1">{r.review}</p>
                                )}
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
};

export default StoreDetails;
