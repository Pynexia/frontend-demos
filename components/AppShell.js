import Navbar from '@/components/Navbar';

export default function AppShell({ children }) {
  return (
    <div className="app-shell">
      <Navbar />
      <main className="page-shell">{children}</main>
      <footer className="site-footer">
        <p>Frontend demos for the Pynexia backend projects.</p>
        <p className="muted">Tokens are kept in HttpOnly cookies. Nothing is stored in localStorage.</p>
      </footer>
    </div>
  );
}
