import { useContent } from '../content/contentContext';
import useLatestCommit from '../hooks/useLatestCommit';
import SpotifyNow from './SpotifyNow';

/**
 * Home "now" strip: current focus, the latest git commit as a fun one-liner,
 * and the Spotify card beside it. The now line follows the newest project.
 */
export default function NowPanel() {
  const { personal } = useContent();
  const { status, commit, line, time } = useLatestCommit();

  return (
    <section className="now-panel" aria-label="Now">
      <div className="now-panel-main">
        <p className="now-line">
          <span className="now-line-key" aria-hidden="true">$</span>
          <span className="field-label">now</span>
          <span>{personal.now}</span>
        </p>

        <p className="now-commit">
          <span className="now-line-key" aria-hidden="true">$</span>
          <span className="field-label">git</span>
          {line ? (
            <>
              <span className="now-commit-text">{line}</span>
              <span className="now-commit-meta">
                {commit.url ? (
                  <a href={commit.url} target="_blank" rel="noreferrer">
                    commit <span aria-hidden="true">↗</span>
                  </a>
                ) : null}
                {time ? (
                  <span className="now-commit-time">
                    {commit.url ? ' · ' : ''}
                    {time}
                  </span>
                ) : null}
              </span>
            </>
          ) : (
            <span className="now-commit-pending">
              {status === 'error' ? 'could not read the latest commit' : 'reading git log ...'}
            </span>
          )}
        </p>
      </div>

      <SpotifyNow />
    </section>
  );
}
