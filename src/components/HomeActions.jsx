import { useEffect, useRef, useState } from 'react';

/**
 * Email action for the home page: copy the email address to the clipboard.
 */
export default function HomeActions({ email }) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  };

  return (
    <div className="home-actions">
      <button type="button" className="resume-link" onClick={copyEmail}>
        <span className="resume-link-prompt" aria-hidden="true">$</span>
        {copied ? 'email copied' : 'copy email'}
        <span className="resume-link-arrow" aria-hidden="true">{copied ? '✓' : '⧉'}</span>
      </button>
    </div>
  );
}
