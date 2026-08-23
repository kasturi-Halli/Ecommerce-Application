import {
  Link,
  useNavigate,
} from "react-router-dom";

function Profile() {
  const navigate = useNavigate();

  const user = JSON.parse(
    localStorage.getItem("user") || "null"
  );

  const logout = () => {
    localStorage.removeItem("user");
    alert("Logged out successfully");
    navigate("/");
  };

  if (!user) {
    return (
      <section className="section">
        <div className="empty-state">
          <div>👤</div>

          <h1>Welcome to EliteCart</h1>

          <p>
            Login or create an account to
            manage your profile.
          </p>

          <div className="hero-actions">
            <Link
              to="/login"
              className="primary-button"
            >
              Login
            </Link>

            <Link
              to="/register"
              className="secondary-button"
            >
              Register
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="section">
      <div className="profile-page">
        <div className="profile-card">
          <div className="profile-avatar">
            {user.name
              ?.charAt(0)
              .toUpperCase()}
          </div>

          <h1>{user.name}</h1>

          <p>{user.email}</p>

          <div className="profile-actions">
            <Link
              to="/orders"
              className="primary-button"
            >
              My Orders
            </Link>

            <button
              className="danger-button"
              onClick={logout}
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Profile;