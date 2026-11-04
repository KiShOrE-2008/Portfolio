export default function SectionHead({ n, title, kicker }) {
  return (
    <header className="sec-head">
      <p className="sec-n mono">{n}</p>
      <h2 className="sec-title">
        <span className="line"><span>{title}</span></span>
      </h2>
      {kicker && <p className="sec-kicker" data-reveal>{kicker}</p>}
    </header>
  );
}
