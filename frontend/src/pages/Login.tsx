import { useState } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Activity } from "lucide-react";

export default function Login() {
  const { login, isAuthenticated, loading, user } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("admin@emsi.ma");
  const [password, setPassword] = useState("admin123");
  const [error, setError] = useState("");

  const getRedirectPath = (role?: string) => {
    if (role === "parent") return "/parent-dashboard";
    if (role === "enseignant") return "/teacher-dashboard";
    if (role === "etudiant") return "/student-dashboard";
    return "/dashboard";
  };

  if (isAuthenticated && user) {
    return <Navigate to={getRedirectPath(user.role)} replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      const loggedInUser = await login(email, password);
      navigate(getRedirectPath(loggedInUser.role));
    } catch (err: any) {
      setError(err.message || "Erreur de connexion");
    }
  };

  return (
    <div className="flex min-h-screen">
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between bg-primary p-12">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-foreground/10">
            <Activity className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="text-lg font-bold text-primary-foreground">EarlyDrop AI</span>
        </div>
        <div>
          <h2 className="text-4xl font-bold leading-tight text-primary-foreground">
            Predict.<br />Prevent.<br />Succeed.
          </h2>
          <p className="mt-4 text-lg text-primary-foreground/70 max-w-md">
            Système de prédiction du risque d'abandon scolaire pour l'EMSI
          </p>
        </div>
        <p className="text-sm text-primary-foreground/40">© 2026 EarlyDrop AI</p>
      </div>

      <div className="flex flex-1 items-center justify-center p-8 bg-background">
        <div className="w-full max-w-sm">
          <div className="lg:hidden flex items-center gap-3 mb-8">
            <Activity className="h-6 w-6 text-primary" />
            <span className="text-lg font-bold text-foreground">EarlyDrop AI</span>
          </div>

          <h1 className="text-2xl font-bold text-foreground">Connexion</h1>
          <p className="mt-1 text-sm text-muted-foreground">Entrez vos identifiants</p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Mot de passe</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary text-primary-foreground py-2.5 rounded-lg font-medium hover:opacity-90 disabled:opacity-50"
            >
              {loading ? "Connexion..." : "Se connecter"}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-muted-foreground">
            Test: admin@emsi.ma / password
          </p>
        </div>
      </div>
    </div>
  );
}
