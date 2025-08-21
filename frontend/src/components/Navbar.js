import { useNavigate } from "react-router-dom";

export default function Navbar() {
    const navigate = useNavigate();
    const role = localStorage.getItem("role");

    const handleLogout = () => {
        localStorage.clear();
        navigate("/login");
    };

    return (
        <nav className="bg-dark text-white shadow-md">
            <div className="max-w-6xl mx-auto px-4 py-3 flex justify-between items-center">
                <div className="flex gap-4">
                    {role === "USER" && (
                        <button onClick={() => navigate("/user")} className="hover:text-primary">
                            Stores
                        </button>
                    )}
                    {role === "OWNER" && (
                        <button onClick={() => navigate("/owner")} className="hover:text-primary">
                            My Dashboard
                        </button>
                    )}
                    {role === "ADMIN" && (
                        <>
                            <button onClick={() => navigate("/admin")} className="hover:text-primary">
                                Dashboard
                            </button>
                            <button onClick={() => navigate("/admin/users")} className="hover:text-primary">
                                Users
                            </button>
                            <button onClick={() => navigate("/admin/stores")} className="hover:text-primary">
                                Stores
                            </button>
                            <button onClick={() => navigate("/admin/add-user")} className="hover:text-primary">
                                Add User
                            </button>
                            <button onClick={() => navigate("/admin/add-store")} className="hover:text-primary">
                                Add Store
                            </button>
                        </>
                    )}
                    <button onClick={() => navigate("/change-password")} className="hover:text-primary">
                        Change Password
                    </button>
                </div>
                <button
                    onClick={handleLogout}
                    className="bg-primary px-3 py-1 rounded-md hover:bg-blue-700"
                >
                    Logout
                </button>
            </div>
        </nav>
    );
}
