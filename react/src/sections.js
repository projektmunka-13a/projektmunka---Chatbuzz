// Az alkalmazás főbb részei: ezekből épül a bal oldali (és mobilon az alsó) menü.
export const SECTION = {
  HOME: "home",
  SEARCH: "search",
  MESSAGES: "messages",
  NOTIFICATIONS: "notifications",
  PROFILE: "profile",
};

export const NAV_ITEMS = [
  { id: SECTION.HOME, label: "Főoldal", icon: "home" },
  { id: SECTION.SEARCH, label: "Keresés", icon: "search" },
  { id: SECTION.MESSAGES, label: "Üzenetek", icon: "message" },
  { id: SECTION.NOTIFICATIONS, label: "Értesítések", icon: "bell" },
  { id: SECTION.PROFILE, label: "Profil", icon: "user" },
];