import { CzechFlag } from "@/components/flag";
import { sections } from "@/lib/content";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-row">
        <p>
          <strong>
            Made in Czech Republic <CzechFlag />
          </strong>
          <span>© {new Date().getFullYear()} lordpipon</span>
        </p>
        <nav aria-label="Footer">
          {sections.map(({ id, label }) => (
            <a key={id} href={`#${id}`}>
              {label}
            </a>
          ))}
        </nav>
      </div>
      <div className="footer-name" aria-hidden="true">
        <p data-dots-end>lordpipon.</p>
      </div>
    </footer>
  );
}
