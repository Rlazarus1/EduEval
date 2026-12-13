function login(email, password) {
  const cleanEmail = String(email || "").trim().toLowerCase();
  const cleanPassword = String(password || "");
  const users = getUsers();
  const user = users.find(
    (u) => String(u.email || "").toLowerCase() === cleanEmail && String(u.password || "") === cleanPassword
  );
  if (!user) return { success: false, user: null };
  setCurrentUser(user);
  return { success: true, user };
}

function register(name, email, password) {
  const cleanName = String(name || "").trim();
  const cleanEmail = String(email || "").trim().toLowerCase();
  const cleanPassword = String(password || "");
  if (!cleanName || !cleanEmail || !cleanPassword) return { success: false, reason: "invalid" };

  const users = getUsers();
  const exists = users.some((u) => String(u.email || "").toLowerCase() === cleanEmail);
  if (exists) return { success: false, reason: "exists" };

  const newUser = {
    name: cleanName,
    email: cleanEmail,
    password: cleanPassword,
    role: "student"
  };
  users.push(newUser);
  saveUsers(users);
  return { success: true, user: newUser };
}

function logout() {
  logoutUser();
}
