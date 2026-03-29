import { useLocation } from "react-router-dom";

const NotFound = () => {
  const location = useLocation();

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted">
      <div className="text-center">
        <h1 className="mb-4 text-4xl font-bold">404</h1>
        <p className="mb-4 text-xl text-muted-foreground">Page non trouvée</p>
        <p className="text-sm text-muted-foreground mb-4">{location.pathname}</p>
        <a href="/" className="text-primary underline">Retour à l'accueil</a>
      </div>
    </div>
  );
};

export default NotFound;
