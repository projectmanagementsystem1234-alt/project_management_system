import {
    LayoutDashboard,
    FolderKanban,
    ListChecks,
    Users,
    CalendarDays,
    MessagesSquare,
    Bell,
    ChartBar,
    Settings,
    Headset,
    ArrowRight,
    LogOut
} from "lucide-react";

import "./Sidebar.css";

function Sidebar({
    activePage,
    setActivePage,
    onLogout
}) {

    const menuItems = [

        {
            name: "Dashboard",
            icon: LayoutDashboard
        },

        {
            name: "My Projects",
            icon: FolderKanban
        },

        {
            name: "Task Management",
            icon: ListChecks
        },

        {
            name: "My Team",
            icon: Users
        },

        {
            name: "Calendar & Deadlines",
            icon: CalendarDays
        },

        {
            name: "Team Discussions",
            icon: MessagesSquare
        },

        {
            name: "Notifications",
            icon: Bell
        },

        {
            name: "Reports",
            icon: ChartBar
        },

        {
            name: "Settings",
            icon: Settings
        }

    ];

    return (

        <aside className="sidebar">

            {/* Sidebar Heading */}

            <h3>Team Lead Panel</h3>

            {/* Main Navigation */}

            <nav className="sidebar-menu">

                {menuItems.map((item) => {

                    const Icon = item.icon;

                    return (

                        <button
                            type="button"
                            key={item.name}
                            className={`menu-item ${
                                activePage === item.name
                                    ? "active"
                                    : ""
                            }`}
                            aria-current={
                                activePage === item.name
                                    ? "page"
                                    : undefined
                            }
                            onClick={() =>
                                setActivePage(item.name)
                            }
                        >

                            <Icon size={20} />

                            <span>{item.name}</span>

                        </button>
                    );
                })}

            </nav>

            {/* Sidebar Bottom Section */}

            <div className="sidebar-bottom">

                {/* Help and Support */}

                <div className="sidebar-help">

                    <div className="help-heading">

                        <Headset size={22} />

                        <h4>Help & Support</h4>

                    </div>

                    <p>Need assistance?</p>

                    <button
                        type="button"
                        className="help-btn"
                        onClick={() =>
                            setActivePage("Help & Support")
                        }
                    >

                        Get Help

                        <ArrowRight size={16} />

                    </button>

                </div>

                {/* Logout Button */}

                <button
                    type="button"
                    className="sidebar-logout"
                    onClick={onLogout}
                >

                    <LogOut size={20} />

                    <span>Logout</span>

                </button>

            </div>

        </aside>
    );
}

export default Sidebar;
