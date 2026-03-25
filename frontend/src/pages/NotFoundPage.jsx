import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center text-center px-4">
      <div className="space-y-4">
        <div className="text-8xl font-display font-bold text-green-200">404</div>
        <h2 className="text-2xl font-display font-bold text-green-800">Page Not Found</h2>
        <p className="text-green-600">The page you are looking for does not exist.</p>
        <Link to="/" className="btn-primary inline-flex mt-4">Go Home</Link>
      </div>
    </div>
  );
}
