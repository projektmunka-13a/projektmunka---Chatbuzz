import { useState } from "react";
import { api } from "../Api";
import AuthLayout, { AuthForm, AuthFormActions, FormField } from "../components/AuthLayout";

const EMAIL_PATTERN = /^\S+@\S+\.\S+$/;

// Regisztráció: e-mail-cím, felhasználónév és jelszó kötelező.
export default function Register({ onShowLogin, onRegistered }) {
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const canSubmit =
    EMAIL_PATTERN.test(email.trim()) && username.trim() !== "" && password !== "" && !isSubmitting;

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      await api.register(username.trim(), email.trim(), password);
      onRegistered();
    } catch (registerError) {
      setError(registerError.message);
      setIsSubmitting(false);
    }
  }

  return (
    <AuthLayout>
      <AuthForm title="Fiók létrehozása a ChatBuzzon" error={error} onSubmit={handleSubmit}>
        <FormField
          type="email"
          placeholder="E-mail-cím"
          autoComplete="email"
          value={email}
          onChange={setEmail}
        />
        <FormField
          placeholder="Felhasználónév"
          autoComplete="username"
          value={username}
          onChange={setUsername}
        />
        <FormField
          type="password"
          placeholder="Jelszó"
          autoComplete="new-password"
          value={password}
          onChange={setPassword}
        />
        <AuthFormActions
          submitLabel={isSubmitting ? "Egy pillanat…" : "Fiók létrehozása"}
          canSubmit={canSubmit}
          switchLabel="Van már fiókom, bejelentkezem"
          onSwitch={onShowLogin}
        />
      </AuthForm>
    </AuthLayout>
  );
}