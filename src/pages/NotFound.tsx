import { Link } from "react-router-dom";
import { Button } from "../components/ui";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-canvas text-center px-4">
      <p className="text-5xl font-semibold text-navy-900">404</p>
      <p className="text-ink-700">Axtardığınız səhifə tapılmadı.</p>
      <Link to="/dashboard"><Button>Ana səhifəyə qayıt</Button></Link>
    </div>
  );
}
