import { useState } from "react";
import API from "../api/axios";
import Navbar from "../components/Navbar";

export default function ChangePassword() {
    const [form, setForm] = useState({ currentPassword: "", newPassword: "" });
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        try {
            await API.put("/users/me/password", form);
            setSuccess("Password updated successfully ✅");
            setForm({ currentPassword: "", newPassword: "" });
        } catch (err) {
            setError(err.response?.data?.error || "Failed to update password");
        }
    };

    return (
        <div>
            <Navbar />
            <div className="flex justify-center p-6">
                <form onSubmit={handleSubmit} className="bg-white p-6 rounded shadow w-96 space-y-3">
                    <h2 className="text-xl font-bold mb-3">Change Password</h2>
                    {error && <p className="text-red-500">{error}</p>}
                    {success && <p className="text-green-500">{success}</p>}

                    <input
                        type="password"
                        name="currentPassword"
                        placeholder="Current Password"
                        value={form.currentPassword}
                        onChange={handleChange}
                        className="w-full border p-2 rounded"
                        required
                    />
                    <input
                        type="password"
                        name="newPassword"
                        placeholder="New Password (8-16 chars, 1 uppercase, 1 special)"
                        value={form.newPassword}
                        onChange={handleChange}
                        className="w-full border p-2 rounded"
                        required
                    />

                    <button type="submit" className="w-full bg-blue-500 text-white p-2 rounded">
                        Update Password
                    </button>
                </form>
            </div>
        </div>
    );
}
