import { useState } from 'react';
import { useContent } from '../content/contentContext';

const RESUME_URL = `${import.meta.env.BASE_URL}resume.pdf`;

const HELP = 'commands: about · work · contact · off-screen · resume · email · now · help';

/**
 * Small terminal prompt in the footer. It is an extra way to move through the
 * site, not the main navigation.
 */
export default function CommandLine() {
  const { personal } = useContent();
  const [value, setValue] = useState('');
  const [output, setOutput] = useState('');

  const run = (event) => {
    event.preventDefault();
    const command = value.trim().toLowerCase();
    setValue('');
    if (!command) return;

    switch (command) {
      case 'about':
      case 'work':
      case 'contact':
        window.location.hash = `#/${command}`;
        setOutput('');
        break;
      case 'gallery':
      case 'off-screen':
      case 'art':
        window.location.hash = '#/gallery';
        setOutput('');
        break;
      case 'resume':
      case 'cv':
        window.open(RESUME_URL, '_blank', 'noreferrer');
        setOutput('opening resume.pdf ...');
        break;
      case 'email':
      case 'contact-me':
        navigator.clipboard?.writeText(personal.email).catch(() => {});
        setOutput(`copied ${personal.email}`);
        break;
      case 'now':
        setOutput(personal.now);
        break;
      case 'help':
      case '?':
        setOutput(HELP);
        break;
      case 'clear':
        setOutput('');
        break;
      default:
        setOutput(`${command}: command not found. type "help".`);
    }
  };

  return (
    <div className="command-line">
      <form className="command-form" onSubmit={run}>
        <label className="command-label" htmlFor="site-command">
          <span className="footer-user">zeeshaan@portfolio</span>
          <span className="footer-prompt">:~$</span>
        </label>
        <input
          id="site-command"
          className="command-input"
          type="text"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder="type a command (try: work)"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck="false"
        />
      </form>
      <p className="command-output" aria-live="polite">
        {output || HELP}
      </p>
    </div>
  );
}
