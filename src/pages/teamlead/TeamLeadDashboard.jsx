import { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    FolderKanban,
    Users,
    Clock,
    CheckCircle,
    Plus,
    ClipboardCheck,
    UserPlus,
    Headset,
    BookOpen,
    MessageCircle,
    CircleHelp
} from "lucide-react";

import Navbar from "../../components/Navbar";
import Sidebar from "../../components/Sidebar";

import "./TeamLeadDashboard.css";

function TeamLeadDashboard() {

    const navigate = useNavigate();

    const [activePage, setActivePage] =
        useState("Dashboard");

    const userName =
        localStorage.getItem("userName") || "Team Lead";

    // Logout Function

    const handleLogout = () => {

        localStorage.removeItem("accountRole");
        localStorage.removeItem("userName");

        navigate("/", { replace: true });
    };

    // Sample Project Data

    const projects = [

        {
            name: "Project Management System",
            progress: 20
        }

    ];

    // Module Features

    const pageFeatures = {

        "My Projects": [
            "Create Projects",
            "Assign Team Members",
            "View Project Progress"
        ],

        "Task Management": [
            "Create Tasks",
            "Create Subtasks",
            "Assign Tasks",
            "Set Task Priorities",
            "Set Deadlines",
            "Review Submitted Work"
        ],

        "My Team": [
            "View Team Members",
            "Assign Team Members",
            "Monitor Employee Performance"
        ],

        "Calendar & Deadlines": [
            "Project Deadlines",
            "Task Deadlines",
            "Upcoming Schedules"
        ],

        "Team Discussions": [
            "Project Discussions",
            "Team Communication"
        ],

        "Notifications": [
            "Task Updates",
            "Deadline Reminders",
            "Submitted Work Alerts"
        ],

        "Reports": [
            "Project Progress Reports",
            "Task Reports",
            "Employee Performance Reports",
            "Generate Reports"
        ],

        "Settings": [
            "My Profile",
            "Change Password",
            "Account Preferences"
        ]

    };

    return (

        <div className="teamlead-page">

            {/* Navbar */}

            <Navbar
                userName={userName}
                role="Team Lead"
                onNotifications={() =>
                    setActivePage("Notifications")
                }
            />

            <div className="tl-layout">

                {/* Sidebar */}

                <Sidebar
                    activePage={activePage}
                    setActivePage={setActivePage}
                    onLogout={handleLogout}
                />

                {/* Main Dashboard Content */}

                <main className="tl-content">

                    {activePage === "Dashboard" ? (

                        <>

                            <h1>Team Lead Dashboard</h1>

                            <p className="tl-welcome">

                                Welcome, {userName}!
                                Manage your projects,
                                tasks and team.

                            </p>

                            {/* Dashboard Statistics */}

                            <div className="tl-stats">

                                <div className="tl-card">

                                    <FolderKanban size={30} />

                                    <p>Total Projects</p>

                                    <h2>{projects.length}</h2>

                                </div>

                                <div className="tl-card">

                                    <Users size={30} />

                                    <p>Team Members</p>

                                    <h2>4</h2>

                                </div>

                                <div className="tl-card">

                                    <Clock size={30} />

                                    <p>Pending Tasks</p>

                                    <h2>0</h2>

                                </div>

                                <div className="tl-card">

                                    <CheckCircle size={30} />

                                    <p>Completed Tasks</p>

                                    <h2>0</h2>

                                </div>

                            </div>

                            {/* Quick Actions */}

                            <section className="tl-section">

                                <h2>Quick Actions</h2>

                                <div className="tl-actions">

                                    <button
                                        onClick={() =>
                                            setActivePage(
                                                "My Projects"
                                            )
                                        }
                                    >

                                        <Plus size={18} />

                                        Create Project

                                    </button>

                                    <button
                                        onClick={() =>
                                            setActivePage(
                                                "Task Management"
                                            )
                                        }
                                    >

                                        <Plus size={18} />

                                        Create Task

                                    </button>

                                    <button
                                        onClick={() =>
                                            setActivePage(
                                                "My Team"
                                            )
                                        }
                                    >

                                        <UserPlus size={18} />

                                        Assign Members

                                    </button>

                                    <button
                                        onClick={() =>
                                            setActivePage(
                                                "Task Management"
                                            )
                                        }
                                    >

                                        <ClipboardCheck size={18} />

                                        Review Work

                                    </button>

                                </div>

                            </section>

                            {/* Project Progress */}

                            <section className="tl-section">

                                <h2>Project Progress</h2>

                                {projects.map((project) => (

                                    <div
                                        className="tl-project"
                                        key={project.name}
                                    >

                                        <div className="tl-project-info">

                                            <span>
                                                {project.name}
                                            </span>

                                            <span>
                                                {project.progress}%
                                            </span>

                                        </div>

                                        <div className="tl-progress">

                                            <div
                                                style={{
                                                    width:
                                                        `${project.progress}%`
                                                }}
                                            />

                                        </div>

                                    </div>

                                ))}

                            </section>

                            {/* Upcoming Deadlines */}

                            <section className="tl-section">

                                <h2>Upcoming Deadlines</h2>

                                <p>No upcoming deadlines.</p>

                            </section>

                            {/* Submitted Work */}

                            <section className="tl-section">

                                <h2>Submitted Work</h2>

                                <p>No work submitted for review.</p>

                            </section>

                            {/* Employee Performance */}

                            <section className="tl-section">

                                <h2>Employee Performance</h2>

                                <p>
                                    No performance records available.
                                </p>

                            </section>

                        </>

                    ) : activePage === "Help & Support" ? (

                        <>

                            {/* Help and Support Page */}

                            <h1>Help & Support</h1>

                            <p className="tl-welcome">
                                How can we help you today?
                            </p>

                            <div className="tl-help-banner">

                                <Headset size={45} />

                                <div>

                                    <h2>Welcome to ManageFlow Support</h2>

                                    <p>
                                        Find answers and learn how
                                        to manage your workspace.
                                    </p>

                                </div>

                            </div>

                            <div className="tl-help-grid">

                                <section className="tl-help-card">

                                    <BookOpen size={30} />

                                    <h3>User Guide</h3>

                                    <p>
                                        Use My Projects to manage projects,
                                        Task Management to organize tasks,
                                        and My Team to manage team members.
                                    </p>

                                </section>

                                <section className="tl-help-card">

                                    <CircleHelp size={30} />

                                    <h3>Frequently Asked Questions</h3>

                                    <p>
                                        Find answers to common questions
                                        about ManageFlow.
                                    </p>

                                </section>

                                <section className="tl-help-card">

                                    <MessageCircle size={30} />

                                    <h3>Contact Support</h3>

                                    <p>
                                        Contact your organization
                                        administrator for assistance.
                                    </p>

                                </section>

                            </div>

                            {/* FAQs */}

                            <section className="tl-section">

                                <h2>Frequently Asked Questions</h2>

                                <details className="tl-faq">

                                    <summary>
                                        How do I create a project?
                                    </summary>

                                    <p>
                                        Open My Projects from the sidebar.
                                        Project creation functionality
                                        will be available after implementation.
                                    </p>

                                </details>

                                <details className="tl-faq">

                                    <summary>
                                        How do I assign tasks?
                                    </summary>

                                    <p>
                                        Open Task Management.
                                        Task assignment functionality
                                        is currently under development.
                                    </p>

                                </details>

                                <details className="tl-faq">

                                    <summary>
                                        How do I reset my password?
                                    </summary>

                                    <p>
                                        Use the Forgot Password option
                                        on the login page. Sending reset
                                        links requires backend integration.
                                    </p>

                                </details>

                                <details className="tl-faq">

                                    <summary>
                                        How do I logout?
                                    </summary>

                                    <p>
                                        Click the Logout button
                                        at the bottom of the sidebar.
                                    </p>

                                </details>

                            </section>

                        </>

                    ) : (

                        <>

                            {/* Other Modules */}

                            <h1>{activePage}</h1>

                            <p className="tl-welcome">

                                Manage {activePage.toLowerCase()}

                            </p>

                            <section className="tl-section">

                                <h2>Available Features</h2>

                                <div className="tl-feature-grid">

                                    {pageFeatures[activePage]?.map(
                                        (feature) => (

                                            <div
                                                className="tl-feature"
                                                key={feature}
                                            >

                                                <CheckCircle size={20} />

                                                <span>{feature}</span>

                                            </div>

                                        )
                                    )}

                                </div>

                                <p className="tl-module-note">

                                    Module functionality will be
                                    implemented in the next
                                    development step.

                                </p>

                            </section>

                        </>

                    )}

                </main>

            </div>

        </div>
    );
}

export default TeamLeadDashboard;