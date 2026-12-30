import { Link } from "react-router-dom";

function NotFound() {
  return (
    <section className="page not-found">
      <h2>404</h2>
      <h3>Page Not Found</h3>
      <p>Sorry, the page you are looking for does not exist.</p>

      <Link to="/" className="home-button">
        Back to Home
      </Link>
    </section>
  );
}

export default NotFound;