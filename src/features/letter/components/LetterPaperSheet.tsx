export default function LetterPaperSheet({ text }: { text: string }) {
  const lines = text.replace(/\r\n/g, "\n").split("\n");

  return (
    <div className="paper-sheet-frame">
      <article className="paper-sheet" aria-label="Formatted A4 Letter Preview">
        {lines.map((line, index) => {
          const trimmed = line.trim();
          if (!trimmed) {
            return <div key={index} className="paper-spacer" aria-hidden="true" />;
          }

          if (trimmed.startsWith("Sub:")) {
            return (
              <p key={index} className="paper-line paper-subject">
                {line}
              </p>
            );
          }

          return (
            <p key={index} className="paper-line">
              {line}
            </p>
          );
        })}
      </article>
    </div>
  );
}
