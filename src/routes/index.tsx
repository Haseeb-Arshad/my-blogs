import { createFileRoute } from '@tanstack/react-router'
import posts from '../../content/posts/index.json'
import { site } from '../site'

export const Route = createFileRoute('/')({
  component: Home,
})

const shortDate = (iso: string) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

function Home() {
  return (
    <main className="page">
      <header className="masthead">
        <a className="mark" href={site.home} aria-label={`${site.name}, home`}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
            <rect x="1.5" y="1.5" width="21" height="21" />
            <path d="M6 17 L12 6 L18 17 Z" fill="currentColor" stroke="none" />
          </svg>
          {site.name}
        </a>
        <p className="intro">{site.description}</p>
      </header>

      <section aria-label="Posts">
        {posts.length === 0 ? (
          <p className="empty">Nothing published yet.</p>
        ) : (
          <ol className="posts">
            {posts.map((p) => (
              // A plain <a>: each post is a complete, self-contained page, so this is a full page load.
              <li key={p.slug}>
                <a className="post" href={`/blog/${p.slug}`}>
                  <time dateTime={p.iso}>{shortDate(p.iso)}</time>
                  <span className="post-body">
                    <span className="post-title">{p.title}</span>
                    <span className="post-meta">
                      {[p.eyebrow, p.readTime].filter(Boolean).join(' · ')}
                    </span>
                  </span>
                </a>
              </li>
            ))}
          </ol>
        )}
      </section>

      <footer className="foot">
        <span>© {new Date().getFullYear()} {site.name}</span>
        <a href={site.home}>haseebarshad.me</a>
      </footer>
    </main>
  )
}
