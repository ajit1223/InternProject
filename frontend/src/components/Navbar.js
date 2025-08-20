import { useNavigate } from "react-router-dom";

export default function Navbar() {
    const navigate = useNavigate();
    const role = localStorage.getItem("role");

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("role");
        navigate("/"); // redirect to login
    };

    return (
        <nav className="bg-gray-800 text-white p-4 flex justify-between">
            <div className="flex gap-4">
                {role === "USER" && (
                    <button onClick={() => navigate("/user")} className="hover:underline">
                        Stores
                    </button>
                )}
                {role === "OWNER" && (
                    <button onClick={() => navigate("/owner")} className="hover:underline">
                        My Dashboard
                    </button>
                )}
                {role === "ADMIN" && (
                    <>
                        <button onClick={() => navigate("/admin")} className="hover:underline">
                            Dashboard
                        </button>
                        <button onClick={() => navigate("/admin/users")} className="hover:underline">
                            Users
                        </button>
                        <button onClick={() => navigate("/admin/stores")} className="hover:underline">
                            Stores
                        </button>
                        <button onClick={() => navigate("/admin/add-user")} className="hover:underline">
                            Add User
                        </button>
                        <button onClick={() => navigate("/admin/add-store")} className="hover:underline">
                            Add Store
                        </button>
                    </>
                )}

                {/* Common to all */}
                <button onClick={() => navigate("/change-password")} className="hover:underline">
                    Change Password
                </button>
            </div>

            <button onClick={handleLogout} className="hover:underline">
                Logout
            </button>
        </nav>
    );
}
