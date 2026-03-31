import { useState } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { 
  User, 
  GraduationCap, 
  ShieldCheck, 
  Users,
  Mail,
  Lock,
  Loader2,
  ChevronRight,
  CheckCircle2
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

type UserRole = "etudiant" | "enseignant" | "admin" | "parent";

// --- Sophisticated Abstract Background Pattern ---
const BackgroundPattern = () => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none z-0 bg-[#FDFDFD]">
    {/* Radial Gradient for depth */}
    <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(0,133,66,0.02)_0%,rgba(255,255,255,0)_100%)]" />
    
    {/* Geometric Texture (Lignes et points type Stripe/Notion) */}
    <svg className="absolute inset-0 w-full h-full opacity-[0.05]" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#E2E8F0" strokeWidth="1" />
        </pattern>
        <pattern id="dots" width="20" height="20" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1" fill="#CBD5E1" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#grid)" />
      <rect width="100%" height="100%" fill="url(#dots)" />
    </svg>

    {/* Abstract Large Shapes */}
    <motion.div 
      animate={{ 
        rotate: [0, 360],
        scale: [1, 1.1, 1]
      }}
      transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
      className="absolute -top-[20%] -right-[10%] w-[60%] h-[60%] border-[0.5px] border-slate-200 rounded-full opacity-20"
    />
    <motion.div 
      animate={{ 
        rotate: [360, 0],
        scale: [1.1, 1, 1.1]
      }}
      transition={{ duration: 80, repeat: Infinity, ease: "linear" }}
      className="absolute -bottom-[20%] -left-[10%] w-[50%] h-[50%] border-[0.5px] border-slate-200 rounded-full opacity-20"
    />
  </div>
);

export default function Login() {
  const { login, isAuthenticated, loading, user } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("admin@emsi.ma");
  const [password, setPassword] = useState("admin123");
  const [error, setError] = useState("");
  const [selectedRole, setSelectedRole] = useState<UserRole>("etudiant");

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
      setError(err.message || "Identifiants invalides ou erreur serveur.");
    }
  };

  const roles = [
    { id: "etudiant" as UserRole, label: "Étudiant", icon: GraduationCap, help: "Accès réservé aux étudiants de l'EMSI." },
    { id: "enseignant" as UserRole, label: "Enseignant", icon: Users, help: "Portail réservé au corps professoral." },
    { id: "admin" as UserRole, label: "Direction", icon: ShieldCheck, help: "Espace de pilotage administratif." },
    { id: "parent" as UserRole, label: "Tuteur", icon: User, help: "Suivi académique pour les parents." },
  ];

  return (
    <div className="min-h-screen flex items-start justify-center relative bg-[#FDFDFD] font-sans selection:bg-[#008542]/10 selection:text-[#008542] overflow-x-hidden pt-8 lg:pt-16 pb-16 px-6">
      <BackgroundPattern />

      {/* Main Container - Perfect Top Alignment Grid */}
      <div className="relative z-10 w-full max-w-7xl grid lg:grid-cols-2 gap-16 lg:gap-24 items-start">
        
        {/* Left Column: Presentation */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="flex flex-col items-start"
        >
          {/* Identity Header */}
          <div className="flex items-center gap-3 mb-10">
            <div className="w-12 h-12 bg-[#008542] rounded-xl flex items-center justify-center shadow-lg shadow-[#008542]/20">
              <GraduationCap className="text-white h-7 w-7" />
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-bold text-slate-900 tracking-tight leading-none">EarlyDrop <span className="text-[#008542]">AI</span></span>
            </div>
          </div>

          <div className="max-w-xl">
            <h1 className="text-4xl lg:text-5xl xl:text-6xl font-extrabold text-slate-900 leading-[1.1] mb-8">
              Votre partenaire pour un <br />
              <span className="text-[#008542]">suivi d'excellence.</span>
            </h1>
            
            <p className="text-lg text-slate-600 leading-relaxed mb-10 font-medium">
              Pilotage intelligent de la réussite académique : analyse prédictive, accompagnement sur mesure et prévention proactive.
            </p>

            <div className="space-y-6 mb-12">
              {[
                "Suivi en temps réel des performances",
                "Alertes précoces et accompagnement",
                "Tableaux de bord centralisés EMSI"
              ].map((text, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + (i * 0.1) }}
                  className="flex items-center gap-4 text-slate-700 font-semibold"
                >
                  <div className="flex-shrink-0 w-6 h-6 rounded-full bg-[#008542]/10 flex items-center justify-center">
                    <CheckCircle2 className="h-4 w-4 text-[#008542]" />
                  </div>
                  <span>{text}</span>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Right Column: Login Portal */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="w-full flex justify-center lg:justify-end"
        >
          {/* 3D Black Effect Container */}
          <div className="relative group w-full max-w-[500px]">
            {/* Dark 3D-like glow/shadow layer */}
            <div className="absolute -inset-1 bg-gradient-to-br from-black/20 via-black/5 to-transparent rounded-[2.6rem] blur-xl opacity-75 group-hover:opacity-100 transition duration-1000 group-hover:duration-200" />
            
            <div className="relative w-full bg-white rounded-[2.5rem] shadow-[0_30px_60px_-12px_rgba(0,0,0,0.25)] border border-slate-100 overflow-hidden">
              <div className="p-8 lg:p-12">
                <div className="mb-10 text-center lg:text-left">
                  <h2 className="text-3xl font-bold text-slate-900 mb-2">Accès Portail</h2>
                  <p className="text-slate-500 text-sm font-medium">Identifiez-vous pour accéder à vos outils.</p>
                </div>

                {/* Status Selector */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                  {roles.map((role) => (
                    <motion.button
                      key={role.id}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setSelectedRole(role.id)}
                      className={`flex flex-col items-center justify-center p-3 rounded-2xl border transition-all duration-300 ${
                        selectedRole === role.id 
                          ? "bg-[#008542]/5 border-[#008542] text-[#008542] shadow-sm" 
                          : "bg-white border-slate-200 text-slate-400 hover:border-slate-300 hover:bg-slate-50"
                      }`}
                    >
                      <role.icon className={`h-6 w-6 mb-2 ${selectedRole === role.id ? "text-[#008542]" : "text-slate-400"}`} />
                      <span className="text-[10px] font-bold uppercase tracking-wider">{role.label}</span>
                    </motion.button>
                  ))}
                </div>

                {/* Contextual Help */}
                <div className="h-6 mb-10 text-center">
                  <AnimatePresence mode="wait">
                    <motion.p
                      key={selectedRole}
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -5 }}
                      className="text-[11px] font-bold text-slate-400 italic"
                    >
                      {roles.find(r => r.id === selectedRole)?.help}
                    </motion.p>
                  </AnimatePresence>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-xs uppercase tracking-[0.1em] font-bold text-slate-500 ml-1">Email Professionnel</label>
                    <div className="relative group">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 group-focus-within:text-[#008542] transition-colors" />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="nom.prenom@emsi.ma"
                        required
                        className="block w-full pl-12 pr-4 py-4 bg-slate-50/50 border border-slate-200 rounded-2xl text-slate-900 text-sm focus:outline-none focus:ring-4 focus:ring-[#008542]/5 focus:border-[#008542] transition-all"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between items-center px-1">
                      <label className="text-xs uppercase tracking-[0.1em] font-bold text-slate-500">Mot de passe</label>
                      <button type="button" className="text-[11px] font-bold text-[#008542] hover:underline">Mot de passe oublié ?</button>
                    </div>
                    <div className="relative group">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 group-focus-within:text-[#008542] transition-colors" />
                      <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        required
                        className="block w-full pl-12 pr-4 py-4 bg-slate-50/50 border border-slate-200 rounded-2xl text-slate-900 text-sm focus:outline-none focus:ring-4 focus:ring-[#008542]/5 focus:border-[#008542] transition-all"
                      />
                    </div>
                  </div>

                  <AnimatePresence>
                    {error && (
                      <motion.div 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        className="p-4 rounded-xl bg-red-50 border border-red-100 text-red-600 text-xs font-bold flex items-center gap-3"
                      >
                        <div className="w-1.5 h-1.5 rounded-full bg-red-500" />
                        {error}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <motion.button
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    disabled={loading}
                    className="w-full flex items-center justify-center gap-3 py-5 px-6 bg-[#008542] hover:bg-[#007038] text-white rounded-2xl font-black uppercase tracking-widest text-sm transition-all shadow-[0_20px_40px_rgba(0,133,66,0.15)] hover:shadow-[0_25px_50px_rgba(0,133,66,0.2)] disabled:opacity-70 group"
                  >
                    {loading ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      <>
                        <span>Accéder au Portail</span>
                        <ChevronRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
                      </>
                    )}
                  </motion.button>
                </form>
              </div>
              
              <div className="bg-slate-50/80 border-t border-slate-100 p-6 text-center">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  Portail sécurisé EMSI • SSL 256-bit
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Decorative floating dots/elements */}
      <div className="absolute top-20 right-10 w-24 h-24 bg-gradient-to-br from-[#008542]/10 to-transparent rounded-full blur-2xl" />
      <div className="absolute bottom-20 left-10 w-32 h-32 bg-gradient-to-tr from-[#008542]/5 to-transparent rounded-full blur-3xl" />
    </div>
  );
}
