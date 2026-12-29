"use client";

import { BrandIcon, brandColours } from "@/components/brand-icon";
import { CopyButton } from "@/components/copy-button";
import { socials } from "@/lib/content";

/** The little row of social buttons. */
export function SocialButtons() {
  return (
    <ul className="social-buttons">
      {socials.map((social) => (
        <li key={social.name}>
          {social.href ? (
            <a
              className="social-button branded"
              style={brandColours(social.brand)}
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${social.name}: ${social.handle}`}
            >
              <BrandIcon name={social.brand} size={20} />
              <span className="tip" aria-hidden="true">
                {social.name}
              </span>
            </a>
          ) : (
            <CopyButton
              className="social-button branded"
              style={brandColours(social.brand)}
              value={social.handle}
              label={`Copy my ${social.name} name, ${social.handle}`}
            >
              {(_, done) => (
                <>
                  <BrandIcon name={social.brand} size={20} />
                  <span className="tip" aria-hidden="true">
                    {done ? "Copied!" : social.handle}
                  </span>
                </>
              )}
            </CopyButton>
          )}
        </li>
      ))}
    </ul>
  );
}
