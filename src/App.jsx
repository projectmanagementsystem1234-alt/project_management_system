import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from "react-router-dom";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import ForgotPassword from "./pages/auth/ForgotPassword";
import TeamLeadDashboard from "./pages/teamlead/TeamLeadDashboard";

function App() {

    return (

        <BrowserRouter>

            <Routes>

                {/* Login Page */}

                <Route
                    path="/"
                    element={<Login />}
                />

                {/* Registration Page */}

                <Route
                    path="/register"
                    element={<Register />}
                />

                {/* Forgot Password Page */}

                <Route
                    path="/forgot-password"
                    element={<ForgotPassword />}
                />

                {/* Team Lead Dashboard */}

                <Route
                    path="/teamlead-dashboard"
                    element={
                        localStorage.getItem("accountRole") === "teamlead"
                            ? <TeamLeadDashboard />
                            : <Navigate to="/" replace />
                    }
                />

                {/* Invalid URL */}

                <Route
                    path="*"
                    element={<Navigate to="/" replace />}
                />

            </Routes>

        </BrowserRouter>

    );
}

export default App;