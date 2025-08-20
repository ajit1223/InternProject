import { useEffect, useState } from "react";
import API from "../api/axios";
import Navbar from "../components/Navbar";

export default function AdminDashboard() {
    const [dashboard, setDashboard] = useState(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    // Forms state
    const [storeName, setStoreName] = useState("");
    const [userData, setUserData] = useState({ name: "", email: "", password: "", role: "USER" });

    useEffect(() => {
        fetchDashboard();
    }, []);

    const fetchDashboard = async () => {
        try {
            const user = JSON.parse(localStorage.getItem("user"));
            if (!user?.token) {
                setError("Unauthorized. Please login again.");
                return;
            }

            const res = await API.get("/admin/dashboard", {
                headers: { Authorization: `Bearer ${user.token}` },
            });
            setDashboard(res.data);
        } catch (err) {
            setError(err.response?.data?.message || "Failed to load dashboard");
        }
    };

    // Add store
    const handleAddStore = async (e) => {
        e.preventDefault();
        try {
            setLoading(true);
            const user = JSON.parse(localStorage.getItem("user"));
            await API.post(
                "/admin/add-store",
                { name: storeName },
                { headers: { Authorization: `Bearer ${user.token}` } }
            );
            alert("Store added successfully!");
            setStoreName("");
            fetchDashboard(); // refresh stats
        } catch (err) {
            alert(err.response?.data?.message || "Failed to add store");
        } finally {
            setLoading(false);
        }
    };

    // Add user (normal/admin)
    const handleAddUser = async (e) => {
        e.preventDefault();
        try {
            setLoading(true);
            const user = JSON.parse(localStorage.getItem("user"));
            await API.post(
                "/admin/add-user",
                userData,
                { headers: { Authorization: `Bearer ${user.token}` } }
            );
            alert("User added successfully!");
            setUserData({ name: "", email: "", password: "", role: "USER" });
            fetchDashboard();
        } catch (err) {
            alert(err.response?.data?.message || "Failed to add user");
        } finally {
            setLoading(false);
        }
    };

    if (error) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen">
                <p className="text-red-500 text-lg font-semibold">{error}</p>
            </div>
        );
    }

    if (!dashboard) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <p className="text-gray-600">Loading...</p>
            </div>
        );
    }

    return (
        <div>
            <Navbar />
            <div className="p-6 space-y-8">
                <h1 className="text-2xl font-bold mb-4">Admin Dashboard</h1>

                {/* Dashboard Stats */}
                <div className="grid grid-cols-3 gap-4">
                    <div className="bg-white p-4 shadow rounded">
                        Users: {dashboard.totalUsers}
                    </div>
                    <div className="bg-white p-4 shadow rounded">
                        Stores: {dashboard.totalStores}
                    </div>
                    <div className="bg-white p-4 shadow rounded">
                        Ratings: {dashboard.totalRatings}
                    </div>
                </div>

                {/* Add Store */}
                <div className="bg-white p-6 shadow rounded">
                    <h2 className="text-xl font-semibold mb-4">Add New Store</h2>
                    <form onSubmit={handleAddStore} className="space-y-4">
                        <input
                            type="text"
                            placeholder="Store Name"
                            value={storeName}
                            onChange={(e) => setStoreName(e.target.value)}
                            className="w-full border p-2 rounded"
                            required
                        />
                        <button
                            type="submit"
                            disabled={loading}
                            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
                        >
                            {loading ? "Adding..." : "Add Store"}
                        </button>
                    </form>
                </div>

                {/* Add User */}
                <div className="bg-white p-6 shadow rounded">
                    <h2 className="text-xl font-semibold mb-4">Add New User</h2>
                    <form onSubmit={handleAddUser} className="space-y-4">
                        <input
                            type="text"
                            placeholder="Name"
                            value={userData.name}
                            onChange={(e) => setUserData({ ...userData, name: e.target.value })}
                            className="w-full border p-2 rounded"
                            required
                        />
                        <input
                            type="email"
                            placeholder="Email"
                            value={userData.email}
                            onChange={(e) => setUserData({ ...userData, email: e.target.value })}
                            className="w-full border p-2 rounded"
                            required
                        />
                        <input
                            type="password"
                            placeholder="Password"
                            value={userData.password}
                            onChange={(e) => setUserData({ ...userData, password: e.target.value })}
                            className="w-full border p-2 rounded"
                            required
                        />
                        <select
                            value={userData.role}
                            onChange={(e) => setUserData({ ...userData, role: e.target.value })}
                            className="w-full border p-2 rounded"
                        >
                            <option value="USER">Normal User</option>
                            <option value="ADMIN">Admin</option>
                            <option value="ADMIN">Owner</option>
                        </select>
                        <button
                            type="submit"
                            disabled={loading}
                            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 disabled:opacity-50"
                        >
                            {loading ? "Adding..." : "Add User"}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
