import { Link } from "react-router-dom";

const NotFound = () => {
  return (
    <div className="flex min-h-screen items-center justify-center bg-black text-white">
      <div className="text-center">
        <h1 className="text-5xl font-bold mb-4">404</h1>
        <p className="mb-4">Page not found</p>
        <Link to="/" className="text-blue-400 underline">
          Go Home
        </Link>
      </div>
    </div>
  );
};

export default NotFound;