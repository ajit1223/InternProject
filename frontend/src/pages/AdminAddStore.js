import { useState, useEffect } from "react";
import API from "../api/axios";
import Navbar from "../components/Navbar";

export default function AdminAddStore() {
    const [form, setForm] = useState({
        name: "",
        address: "",
        ownerId: "",
    });
    const [owners, setOwners] = useState([]);
    const [message, setMessage] = useState("");

    // Fetch all owners from backend
    useEffect(() => {
        const fetchOwners = async () => {
            try {
                const res = await API.get("/admin/users?role=OWNER"); // backend should support filtering by role
                setOwners(res.data.users || []);
            } catch (err) {
                console.error("Error fetching owners:", err);
            }
        };
        fetchOwners();
    }, []);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");

        try {
            await API.post("/admin/stores", form);
            setMessage("Store created successfully!");
            setForm({ name: "", address: "", ownerId: "" });
        } catch (err) {
            setMessage(err.response?.data?.error || " Failed to add store");
        }
    };

    return (
        <div>
            <Navbar />
            <div className="p-6 max-w-lg mx-auto">
                <h1 className="text-2xl font-bold mb-4">Add New Store</h1>

                {message && (
                    <p className={`mb-4 ${message.startsWith("✅") ? "text-green-600" : "text-red-600"}`}>
                        {message}
                    </p>
                )}

                <form onSubmit={handleSubmit} className="space-y-4 bg-white p-6 rounded shadow">
                    {/* Store Name */}
                    <input
                        type="text"
                        name="name"
                        placeholder="Store Name"
                        value={form.name}
                        onChange={handleChange}
                        required
                        className="w-full border p-2 rounded"
                    />

                    {/* Address */}
                    <input
                        type="text"
                        name="address"
                        placeholder="Address"
                        value={form.address}
                        onChange={handleChange}
                        required
                        className="w-full border p-2 rounded"
                    />

                    {/* Owner Select */}
                    <select
                        name="ownerId"
                        value={form.ownerId}
                        onChange={handleChange}
                        required
                        className="w-full border p-2 rounded"
                    >
                        <option value="">Select Owner</option>
                        {owners.map((owner) => (
                            <option key={owner._id} value={owner._id}>
                                {owner.name} ({owner.email})
                            </option>
                        ))}
                    </select>

                    <button type="submit" className="w-full bg-green-600 text-white p-2 rounded">
                        Add Store
                    </button>
                </form>
            </div>
        </div>
    );
}
