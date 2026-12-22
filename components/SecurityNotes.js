export default function SecurityNotes() {
  return (
    <aside className="hero-panel" aria-label="Frontend security notes">
      <h2>Security notes</h2>
      <ul className="hero-panel-list">
        <li>Access, refresh and CSRF tokens are HttpOnly, SameSite=Strict cookies managed by the server proxy.</li>
        <li>Browser JavaScript never reads tokens and never uses localStorage or sessionStorage.</li>
        <li>Every state-changing request checks the origin and requires X-Requested-With.</li>
        <li>React escapes rendered values and the app never uses dangerouslySetInnerHTML.</li>
        <li>CSP restricts scripts, connections and frames to the same origin.</li>
        <li>The protected /users/me route demonstrates bearer-token access without exposing the token.</li>
      </ul>
    </aside>
  );
}
