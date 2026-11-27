import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';

export function NotFoundPage() {
  return (
    <div className="container-x flex flex-col items-center py-28 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-3xl bg-verify-50 text-verify-700">
        <Compass className="h-8 w-8" />
      </span>
      <h1 className="mt-6 font-display text-4xl font-extrabold tracking-tight">Page not found</h1>
      <p className="prose-ts mt-3 max-w-md">
        The page you are looking for does not exist. Try searching for a product, or head back to the homepage.
      </p>
      <div className="mt-8 flex gap-3">
        <Link to="/" className="btn-primary px-6 py-3 text-sm">Go home</Link>
        <Link to="/search" className="btn-ghost px-6 py-3 text-sm">Search products</Link>
      </div>
    </div>
  );
}
