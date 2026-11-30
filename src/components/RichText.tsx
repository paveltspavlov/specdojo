import type { ReactNode } from 'react';

function inline(text: string): ReactNode[] {
  const tokens = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g).filter((token) => token.length > 0);
  return tokens.map((token, index) => {
    if (token.startsWith('`') && token.endsWith('`')) {
      return <code key={index}>{token.slice(1, -1)}</code>;
    }
    if (token.startsWith('**') && token.endsWith('**')) {
      return <strong key={index}>{token.slice(2, -2)}</strong>;
    }
    return <span key={index}>{token}</span>;
  });
}

function blocks(text: string): ReactNode[] {
  return text
    .split(/\n\n+/)
    .filter((part) => part.trim().length > 0)
    .map((part, index) => {
      const lines = part.split('\n');
      if (lines.every((line) => line.trim().startsWith('- '))) {
        return (
          <ul key={index}>
            {lines.map((line) => (
              <li key={line}>{inline(line.trim().slice(2))}</li>
            ))}
          </ul>
        );
      }
      return <p key={index}>{inline(part)}</p>;
    });
}

export function RichText({ text }: { text: string }) {
  const parts = text.split('```');
  return (
    <div className="rich">
      {parts.map((part, index) => {
        if (index % 2 === 1) {
          const newline = part.indexOf('\n');
          const code = newline === -1 ? part : part.slice(newline + 1);
          return (
            <pre key={index}>
              <code>{code.replace(/\n$/, '')}</code>
            </pre>
          );
        }
        return <div key={index}>{blocks(part)}</div>;
      })}
    </div>
  );
}
