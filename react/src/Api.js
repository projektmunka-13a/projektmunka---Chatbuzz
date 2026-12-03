// A backenddel (ASP.NET) való kommunikáció egy helyen.
// A "/api" előtagot a Vite proxy (vite.config.js) továbbítja a backendnek,
// így a böngésző számára nincs cross-origin kérés, és nincs szükség CORS-ra.
const API_BASE_URL = "/api";
const JSON_HEADERS = { "Content-Type": "application/json" };
const SERVER_UNREACHABLE_MESSAGE = "A szerver nem érhető el. Fut a backend?";

// A backend hol JSON-t, hol sima szöveget ("Sikeres regisztráció") ad vissza.
function parseJsonOrText(text) {
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

// Hiba esetén a szerver üzenete lesz a hibaüzenet (pl. "Hibás felhasználónév vagy jelszó").
async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: { ...JSON_HEADERS, ...options.headers },
    });
  } catch {
    throw new Error(SERVER_UNREACHABLE_MESSAGE);
  }

  const text = await response.text();
  if (!response.ok) throw new Error(text || `Hiba történt (${response.status})`);
  return parseJsonOrText(text);
}

const postJson = (path, body) => request(path, { method: "POST", body: JSON.stringify(body) });

// A backend a bejelentkezési adatokat az útvonalban várja: /Auth/Login/{username}&{password}
const loginPath = (identifier, password) =>
  `/Auth/Login/${encodeURIComponent(identifier)}&${encodeURIComponent(password)}`;

export const api = {
  // Hitelesítés
  login: (identifier, password) => request(loginPath(identifier, password)),
  register: (username, email, password) => postJson("/Auth/Register", { username, email, password }),

  // Posztok. A PostInputDTO.ImageUrl nem nullázható, ezért kép nélkül is üres szöveget küldünk.
  // A mediaUrl a kép vagy videó (lásd utils/media.js).
  getPosts: () => request("/Posts/GetAll"),
  createPost: (userId, content, mediaUrl = "") => postJson("/Posts/Post", { userId, content, imageUrl: mediaUrl }),

  // Kedvelések
  likePost: (postId, userId) => postJson("/Likes/Post", { postId, userId }),
  unlikePost: (postId, userId) => request(`/Likes/Delete/${postId}/${userId}`, { method: "DELETE" }),

  // Hozzászólások
  getComments: (postId) => request(`/Comments/GetByPost/${postId}`),
  createComment: (postId, userId, content) => postJson("/Comments/Post", { postId, userId, content }),

  // Felhasználók
  getUsers: () => request("/Users/GetAll"),
};