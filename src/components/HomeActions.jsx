import { useEffect, useRef, useState } from 'react';

/**
 * Resume and email actions for the home page: open the PDF, download it, or
 * copy the email address to the clipboard.
 */
export default function HomeActions({ email }) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef(null);
  const resumeUrl = `${import.meta.env.BASE_URL}resume.pdf`;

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
      <a
        className="resume-link"
        href={resumeUrl}
        target="_blank"
        rel="noreferrer"
        aria-label="Open resume PDF in a new tab"
      >
        <span className="resume-link-prompt" aria-hidden="true">$</span>
        open resume.pdf
        <span className="resume-link-arrow" aria-hidden="true">↗</span>
      </a>

      <a
        className="resume-link"
        href={resumeUrl}
        download="Shaik-Zeeshaan-Suhail-Resume.pdf"
        aria-label="Download resume PDF"
      >
        <span className="resume-link-prompt" aria-hidden="true">$</span>
        download resume
        <span className="resume-link-arrow" aria-hidden="true">↓</span>
      </a>

      <button type="button" className="resume-link" onClick={copyEmail}>
        <span className="resume-link-prompt" aria-hidden="true">$</span>
        {copied ? 'email copied' : 'copy email'}
        <span className="resume-link-arrow" aria-hidden="true">{copied ? '✓' : '⧉'}</span>
      </button>
    </div>
  );
}
