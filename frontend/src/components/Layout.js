import React from "react";
import Navbar from "./Navbar";

export default function Layout({ children }) {
    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            {/* Common Navbar */}
            <Navbar />

            {/* Page content */}
            <main className="flex-1 max-w-5xl mx-auto w-full px-4 py-8">
                {children}
            </main>

            {/* Footer (optional) */}
            <footer className="bg-gray-800 text-gray-300 text-sm text-center py-4 mt-8">
                © {new Date().getFullYear()} My OTT Platform. All rights reserved.
            </footer>
        </div>
    );
}
