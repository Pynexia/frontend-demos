import Link from 'next/link';

const demos = [
  {
    href: '/todo',
    title: 'To-Do List',
    description:
      'Create, filter, search, update and complete tasks against the Express and MongoDB API.',
    tags: ['Express', 'Mongoose', 'MongoDB', 'CRUD'],
    status: 'Task 1',
  },
  {
    href: '/login',
    title: 'Secure Login',
    description:
      'Register, sign in, refresh sessions, call the protected profile route and revoke every session.',
    tags: ['RS256 JWT', 'bcrypt', 'CSRF', 'HttpOnly cookies'],
    status: 'Task 2',
  },
  {
    href: '/crud',
    title: 'Product Inventory',
    description:
      'Manage products with filters, price ranges, sorting, pagination and full CRUD workflows.',
    tags: ['Express', 'Sequelize', 'PostgreSQL', 'CRUD'],
    status: 'Task 3',
  },
];

export default function HomePage() {
  return (
    <>
      <section className="hero">
        <div>
          <p className="eyebrow">Three APIs. One secure frontend.</p>
          <h1 className="hero-title">
            Demo every backend from a <span>single protected app</span>.
          </h1>
          <p className="hero-text">
            Each backend keeps its own API and database. This Next.js frontend talks to them through a
            server-side proxy so browser code never handles access tokens or talks to the APIs directly.
          </p>
          <div className="hero-actions">
            <Link href="/todo" className="btn btn-primary">
              Open To-Do demo
            </Link>
            <Link href="/login" className="btn btn-secondary">
              Open Login demo
            </Link>
            <Link href="/crud" className="btn btn-ghost">
              Open Inventory demo
            </Link>
          </div>
        </div>

        <aside className="hero-panel" aria-label="Security model">
          <h2>Security model</h2>
          <ul className="hero-panel-list">
            <li>Access, refresh and CSRF tokens stay in HttpOnly, SameSite=Strict cookies.</li>
            <li>No localStorage or sessionStorage is used anywhere in the browser.</li>
            <li>State-changing requests require same-origin checks and a custom request header.</li>
            <li>React escaping, a restrictive CSP and no raw HTML rendering reduce XSS risk.</li>
            <li>Backend APIs are reached only by the Next.js server proxy.</li>
          </ul>
        </aside>
      </section>

      <section className="section">
        <div className="section-head">
          <div>
            <h2 className="section-title">Choose a demo</h2>
            <p className="section-subtitle">Each demo is a separate route with its own components and detail page.</p>
          </div>
        </div>

        <div className="grid grid-3">
          {demos.map((demo) => (
            <article key={demo.href} className="card">
              <span className="badge badge-accent">{demo.status}</span>
              <h3 className="card-title" style={{ marginTop: 14 }}>
                {demo.title}
              </h3>
              <p className="card-text">{demo.description}</p>
              <ul className="feature-list">
                {demo.tags.map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
              </ul>
              <Link href={demo.href} className="card-link">
                Launch demo
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="grid grid-2">
          <article className="card">
            <h2 className="card-title">How the proxy works</h2>
            <p className="card-text">
              Browser requests go to <span className="code">/api/backend/...</span>. The Next.js route
              handler validates the origin and request header, forwards the request to the correct backend,
              and keeps authentication tokens inside HttpOnly cookies.
            </p>
          </article>
          <article className="card">
            <h2 className="card-title">Run the demo</h2>
            <p className="card-text">
              Start the three backend stacks, then run this frontend on port 8080. The README includes
              local, Docker and production build commands.
            </p>
          </article>
        </div>
      </section>
    </>
  );
}
