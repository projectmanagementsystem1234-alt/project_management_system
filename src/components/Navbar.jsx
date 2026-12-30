import { Bell, UserCircle } from "lucide-react";

import logo from "../assets/logo.webp";
import "./Navbar.css";

function Navbar({ userName, role, onNotifications }) {

    return (

        <header className="navbar">

            {/* Logo and Application Name */}

            <div className="navbar-brand">

                <img
                    src={logo}
                    alt="ManageFlow Logo"
                    className="navbar-logo"
                />

                <h2>
                    Manage<span>Flow</span>
                </h2>

            </div>

            {/* Right Section */}

            <div className="navbar-right">

                <button
                    type="button"
                    className="navbar-bell"
                    aria-label="Notifications"
                    onClick={onNotifications}
                >
                    <Bell size={22} />
                </button>

                <UserCircle size={34} />

                <div className="user-info">

                    <strong>{userName}</strong>

                    <span>{role}</span>

                </div>

            </div>

        </header>
    );
}

export default Navbar;