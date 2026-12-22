import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="empty-state">
      <strong>Page not found</strong>
      <p>The demo route you requested does not exist.</p>
      <div style={{ marginTop: 16 }}>
        <Link href="/" className="btn btn-primary">
          Back to overview
        </Link>
      </div>
    </div>
  );
}
