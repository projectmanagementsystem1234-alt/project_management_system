import EmployeeDashboard from "./EmployeeDashboard.jsx";
import LoginPage from "./LoginPage.jsx";
import RegisterPage from "./RegisterPage.jsx";
import "./App.css";

export default function App() {
  const session = JSON.parse(
    localStorage.getItem("manageflow.employee.session") || "null",
  );

  if (window.location.pathname === "/login") return <LoginPage />;
  if (window.location.pathname === "/dashboard") {
    return session ? (
      <EmployeeDashboard session={session} />
    ) : (
      <LoginPage message="Sign in to view your employee dashboard." />
    );
  }

  return <RegisterPage />;
}
