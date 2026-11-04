import { useEffect, useRef, useState } from 'react';
import { links } from '../data/profile.js';
import { FLAG_SHA256 } from '../data/ctf.js';

const HINTS = [
  'Every page has a source. Read it.',
  'The comment points at a file crawlers are asked to avoid.',
  'The exhibit is hex. Inside it, the cipher and the key are both named.',
];

const sha256 = async (text) => {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, '0')).join('');
};

const HELP = ['help          list commands', 'hint          get the next hint', 'submit <flag> check a flag, format KKV{...}', 'whoami        who is on this port', 'clear         clear the screen', 'exit          close the connection'];

// The hidden port from the Contact scan: where solvers of the CTF submit their flag.
export default function Terminal({ onClose }) {
  const input = useRef(null);
  const end = useRef(null);
  const hintAt = useRef(0);
  const [lines, setLines] = useState([
    { text: 'Connected to 1337/tcp.' },
    { text: 'A flag is hidden on this site. Find it, submit it here.' },
    { text: 'Type help to begin.' },
  ]);
  const [value, setValue] = useState('');
  const [proof, setProof] = useState(null);

  useEffect(() => { input.current?.focus(); }, []);
  useEffect(() => { end.current?.scrollIntoView({ block: 'nearest' }); }, [lines, proof]);
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const print = (...rows) => setLines((l) => [...l, ...rows.map((text) => ({ text }))]);

  const submit = async (flag) => {
    if (!flag) { print('Usage: submit KKV{...}'); return; }
    if (!crypto.subtle) { print('This browser needs HTTPS to check flags.'); return; }
    if ((await sha256(flag)) !== FLAG_SHA256) { print('Flag rejected. Keep digging.'); return; }
    const code = (await sha256(`${flag}|proof`)).slice(0, 12);
    print('Flag accepted.');
    setProof(code);
  };

  const run = async (raw) => {
    const text = raw.trim();
    setLines((l) => [...l, { text, cmd: true }]);
    const [cmd, ...rest] = text.split(/\s+/);
    switch (cmd.toLowerCase()) {
      case '': break;
      case 'help': print(...HELP); break;
      case 'hint': {
        const i = hintAt.current;
        print(i < HINTS.length ? `Hint ${i + 1}/${HINTS.length}: ${HINTS[i]}` : 'No more hints. You have everything you need.');
        hintAt.current += 1;
        break;
      }
      case 'submit': await submit(rest.join(' ')); break;
      case 'whoami': print('Kishore K V. IT student. Builds tools, breaks assumptions.'); break;
      case 'clear': setLines([]); break;
      case 'exit': onClose(); break;
      default: print(`${cmd}: command not found. Try help.`);
    }
  };

  const onSubmit = (e) => {
    e.preventDefault();
    run(value);
    setValue('');
  };

  return (
    <div className="term" role="dialog" aria-label="Hidden terminal on port 1337" data-lenis-prevent>
      <div className="term-bar mono">
        <span>1337/tcp</span>
        <button type="button" onClick={onClose} aria-label="Close terminal">Close</button>
      </div>
      <div className="term-body mono" onClick={() => input.current?.focus()}>
        {lines.map((l, i) => (
          <p key={i} className={l.cmd ? 'term-cmd' : ''}>{l.cmd ? `$ ${l.text}` : l.text}</p>
        ))}
        {proof && (
          <div className="term-win">
            <p className="term-win-title">You found it. Let’s talk.</p>
            <p>Proof code: <b>{proof}</b></p>
            <a href={`mailto:${links.email}?subject=${encodeURIComponent(`I solved your CTF (${proof})`)}`}>Send me the proof ↗</a>
          </div>
        )}
        <form onSubmit={onSubmit}>
          <label>
            <span aria-hidden="true">$</span>
            <input
              ref={input}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              aria-label="Terminal command"
              autoComplete="off"
              autoCapitalize="off"
              spellCheck="false"
            />
          </label>
        </form>
        <div ref={end} />
      </div>
    </div>
  );
}
