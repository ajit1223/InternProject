import { useState } from "react";
import API from "../api/axios";
import Navbar from "../components/Navbar";

export default function AdminAddUser() {
    const [form, setForm] = useState({
        name: "",
        email: "",
        address: "",
        password: "",
        role: "USER",
    });
    const [message, setMessage] = useState("");

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");

        try {
            await API.post("/admin/users", form);
            setMessage(" User created successfully!");
            setForm({ name: "", email: "", address: "", password: "", role: "USER" });
        } catch (err) {
            setMessage(err.response?.data?.error || " Failed to add user");
        }
    };

    return (
        <div>
            <Navbar />
            <div className="p-6 max-w-lg mx-auto">
                <h1 className="text-2xl font-bold mb-4">Add New User</h1>

                {message && (
                    <p className={`mb-4 ${message.startsWith("✅") ? "text-green-600" : "text-red-600"}`}>
                        {message}
                    </p>
                )}

                <form onSubmit={handleSubmit} className="space-y-4 bg-white p-6 rounded shadow">
                    <input
                        type="text"
                        name="name"
                        placeholder="Full Name"
                        value={form.name}
                        onChange={handleChange}
                        required
                        className="w-full border p-2 rounded"
                    />

                    <input
                        type="email"
                        name="email"
                        placeholder="Email"
                        value={form.email}
                        onChange={handleChange}
                        required
                        className="w-full border p-2 rounded"
                    />

                    <input
                        type="text"
                        name="address"
                        placeholder="Address"
                        value={form.address}
                        onChange={handleChange}
                        required
                        className="w-full border p-2 rounded"
                    />

                    <input
                        type="password"
                        name="password"
                        placeholder="Password"
                        value={form.password}
                        onChange={handleChange}
                        required
                        className="w-full border p-2 rounded"
                    />

                    <select
                        name="role"
                        value={form.role}
                        onChange={handleChange}
                        className="w-full border p-2 rounded"
                    >
                        <option value="USER">User</option>
                        <option value="OWNER">Owner</option>
                        <option value="ADMIN">Admin</option>
                    </select>

                    <button type="submit" className="w-full bg-blue-500 text-white p-2 rounded">
                        Add User
                    </button>
                </form>
            </div>
        </div>
    );
}
