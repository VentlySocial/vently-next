import React from "react";

export interface SemiRtfProps {
  value: string;
  className?: string;
}

function parseLinks(text: string): (string | React.ReactElement)[] {
  const urlRegex = /((https?:\/\/|www\.)[^\s<]+)/gi;
  const parts: (string | React.ReactElement)[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = urlRegex.exec(text))) {
    if (match.index > lastIndex)
      parts.push(text.slice(lastIndex, match.index));
    const url = match[0];
    const href = url.startsWith("http") ? url : `https://${url}`;
    parts.push(
      <a
        key={href + match.index}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="text-blue-500 underline break-all"
      >
        {url}
      </a>
    );
    lastIndex = match.index + url.length;
  }
  if (lastIndex < text.length) parts.push(text.slice(lastIndex));
  return parts;
}

export function SemiRtf({ value, className }: SemiRtfProps) {
  if (!value) return null;
  return (
    <div className={className}>
      {value.split(/\r?\n/).map((line, idx) =>
        <p key={idx} className="mb-2 last:mb-0">
          {parseLinks(line)}
        </p>
      )}
    </div>
  );
}