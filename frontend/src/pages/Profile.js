import { useState, useEffect } from "react";
import API from "../api/axios";
import Navbar from "../components/Navbar";

export default function Profile() {
    const [user, setUser] = useState(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [passwords, setPasswords] = useState({ currentPassword: "", newPassword: "" });

    useEffect(() => {
        const u = JSON.parse(localStorage.getItem("user"));
        setUser(u);
    }, []);

    const handlePasswordChange = async (e) => {
        e.preventDefault();
        try {
            setLoading(true);
            await API.put("/users/me/password", passwords, {
                headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
            });
            alert("Password updated successfully!");
            setPasswords({ currentPassword: "", newPassword: "" });
        } catch (err) {
            setError(err.response?.data?.error || "Failed to update password");
        } finally {
            setLoading(false);
        }
    };

    if (!user) return null;

    return (
        <div>
            <Navbar />
            <div className="p-6 max-w-lg mx-auto space-y-6">
                <h1 className="text-2xl font-bold">My Profile</h1>

                <div className="bg-white p-4 rounded shadow">
                    <p><strong>Name:</strong> {user.name}</p>
                    <p><strong>Email:</strong> {user.email}</p>
                    <p><strong>Role:</strong> {user.role}</p>
                    {user.address && <p><strong>Address:</strong> {user.address}</p>}
                </div>

                <div className="bg-white p-4 rounded shadow">
                    <h2 className="text-lg font-semibold mb-2">Change Password</h2>
                    <form onSubmit={handlePasswordChange} className="space-y-4">
                        <input
                            type="password"
                            placeholder="Current Password"
                            value={passwords.currentPassword}
                            onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
                            className="w-full border p-2 rounded"
                            required
                        />
                        <input
                            type="password"
                            placeholder="New Password"
                            value={passwords.newPassword}
                            onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
                            className="w-full border p-2 rounded"
                            required
                        />
                        <button
                            type="submit"
                            disabled={loading}
                            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
                        >
                            {loading ? "Updating..." : "Update Password"}
                        </button>
                    </form>
                    {error && <p className="text-red-500 mt-2">{error}</p>}
                </div>
            </div>
        </div>
    );
}
