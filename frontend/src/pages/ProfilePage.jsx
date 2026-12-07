import { useAuth } from "../context/AuthContext.jsx";

function ProfilePage() {
  const { user } = useAuth();

  return (
    <section>
      <div className="page-heading">
        <p className="eyebrow">ACCOUNT</p>
        <h1>Your profile</h1>
        <p>Your account information and access level.</p>
      </div>
      <div className="panel profile-card">
        <div className="profile-avatar">{user.name.charAt(0).toUpperCase()}</div>
        <div className="profile-details">
          <div className="profile-heading">
            <div>
              <h2>{user.name}</h2>
              <p>{user.email}</p>
            </div>
            <span className={`role-pill role-${user.role}`}>{user.role}</span>
          </div>
          <div className="profile-information">
            <div>
              <span>Full name</span>
              <strong>{user.name}</strong>
            </div>
            <div>
              <span>Email address</span>
              <strong>{user.email}</strong>
            </div>
            <div>
              <span>Account type</span>
              <strong>{user.role === "admin" ? "Business administrator" : "Customer"}</strong>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default ProfilePage;
