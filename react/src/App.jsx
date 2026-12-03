import { useState } from "react";
import ComingSoon from "./pages/ComingSoon";
import Feed from "./pages/Feed";
import Login from "./pages/Login";
import Register from "./pages/Register";
import { SECTION } from "./sections";
import { clearUser, loadUser, saveUser } from "./Session";

const PAGE = { LOGIN: "login", REGISTER: "register", APP: "app" };
const REGISTERED_NOTICE = "Sikeres regisztráció, most jelentkezz be.";

// Egyelőre állapottal váltunk az oldalak között (router nélkül).
export default function App() {
  const [user, setUser] = useState(loadUser);
  const [page, setPage] = useState(user ? PAGE.APP : PAGE.LOGIN);
  const [section, setSection] = useState(SECTION.HOME);
  const [justRegistered, setJustRegistered] = useState(false);

  function handleLogin(loggedInUser) {
    saveUser(loggedInUser);
    setUser(loggedInUser);
    setSection(SECTION.HOME);
    setPage(PAGE.APP);
  }

  function handleLogout() {
    clearUser();
    setUser(null);
    setPage(PAGE.LOGIN);
  }

  function handleRegistered() {
    setJustRegistered(true);
    setPage(PAGE.LOGIN);
  }

  if (page === PAGE.APP) {
    const navigation = { onNavigate: setSection, onLogout: handleLogout };

    return section === SECTION.HOME ? (
      <Feed user={user} {...navigation} />
    ) : (
      <ComingSoon section={section} {...navigation} />
    );
  }

  if (page === PAGE.REGISTER) {
    return <Register onShowLogin={() => setPage(PAGE.LOGIN)} onRegistered={handleRegistered} />;
  }

  return (
    <Login
      notice={justRegistered ? REGISTERED_NOTICE : ""}
      onShowRegister={() => setPage(PAGE.REGISTER)}
      onLogin={handleLogin}
    />
  );
}