// Props: judul (string), subjudul (string), user (object atau null), onLogout (function)
function Header({ judul, subjudul, user, onLogout }) {
  return (
    <header className="header">
      <h1>{judul}</h1>
      <p>{subjudul}</p>
      {user && (
        <div className="header-user">
          <span>Halo, {user.nama} ({user.email})</span>
          <button type="button" className="btn btn-logout" onClick={onLogout}>
            Keluar
          </button>
        </div>
      )}
    </header>
  );
}

export default Header;
