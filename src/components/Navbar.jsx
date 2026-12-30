import './Navbar.css'
import logo from '../assets/manageflow-logo.png'

export default function Navbar({ session }) {
  return (
    <header className="employee-header">
      <a aria-label="ManageFlow home" className="employee-brand" href="/dashboard">
        <img src={logo} alt="" />
        <span>ManageFlow</span>
      </a>
      <div className="employee-user">
        <div className="employee-user-info">
          <strong>{session.name}</strong>
          <span>{session.employeeId}</span>
        </div>
        <span aria-hidden="true" className="employee-avatar">
          {session.name.slice(0, 1).toUpperCase()}
        </span>
      </div>
    </header>
  )
}
