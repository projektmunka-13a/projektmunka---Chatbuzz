import { useState } from "react";
import { api } from "../Api";
import AuthLayout, { AuthForm, AuthFormActions, FormField } from "../components/AuthLayout";

// Belépés felhasználónévvel VAGY e-mail-címmel.
export default function Login({ notice, onShowRegister, onLogin }) {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const canSubmit = identifier.trim() !== "" && password !== "" && !isSubmitting;

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      onLogin(await api.login(identifier.trim(), password));
    } catch (loginError) {
      setError(loginError.message);
      setIsSubmitting(false);
    }
  }

  return (
    <AuthLayout>
      <AuthForm title="Bejelentkezés a ChatBuzzra" notice={notice} error={error} onSubmit={handleSubmit}>
        <FormField
          placeholder="Felhasználónév vagy e-mail-cím"
          autoComplete="username"
          value={identifier}
          onChange={setIdentifier}
        />
        <FormField
          type="password"
          placeholder="Jelszó"
          autoComplete="current-password"
          value={password}
          onChange={setPassword}
        />
        <AuthFormActions
          submitLabel={isSubmitting ? "Egy pillanat…" : "Bejelentkezés"}
          canSubmit={canSubmit}
          switchLabel="Új fiók létrehozása"
          onSwitch={onShowRegister}
        />
      </AuthForm>
    </AuthLayout>
  );
}