import React from 'react'
import Markdown from 'react-markdown'

interface ChatMessageTextProps {
  text: string
}

export function ChatMessageText({ text }: ChatMessageTextProps) {
  return (
    <span>
      <Markdown
        components={{
          a: ({ ...props }) => (
            <a
              {...props}
              className="text-purple-200 underline hover:text-purple-300 transition-colors"
              target="_blank"
              rel="noopener noreferrer"
            >
            </a>
          ),
          p: ({ ...props }) => (
            <p {...props} className="mb-3 last:mb-0 break-words">
            </p>
          ),
          ol: ({ ...props }) => (
            <ol {...props} className="list-decimal pl-2 mb-4 last:mb-0 break-words">
            </ol>
          ),
          ul: ({ ...props }) => (
            <ul {...props} className="list-disc pl-5 mb-3 last:mb-0 break-words">
            </ul>
          ),
          li: ({ ...props }) => (
            <li {...props} className="mb-4 last:mb-0 break-words list-inside">
            </li>
          ),
          h1: ({ ...props }) => (
            <h1 {...props} className="mb-3 last:mb-0 break-words">
            </h1>
          ),
          h2: ({ ...props }) => (
            <h2 {...props} className="mb-3 last:mb-0 break-words">
            </h2>
          ),
          h3: ({ ...props }) => (
            <h3 {...props} className="mb-3 last:mb-0 break-words">
            </h3>
          ),
          h4: ({ ...props }) => (
            <h4 {...props} className="mb-3 last:mb-0 break-words">
            </h4>
          ),
          h5: ({ ...props }) => (
            <h5 {...props} className="mb-3 last:mb-0 break-words">
            </h5>
          ),
          h6: ({ ...props }) => (
            <h6 {...props} className="mb-3 last:mb-0 break-words">
            </h6>
          ),
          strong: ({ ...props }) => (
            <strong {...props} className="font-semibold">
            </strong>
          ),
          em: ({ ...props }) => (
            <em {...props} className="italic">
            </em>
          ),
          code: ({ ...props }) => (
            <code {...props} className="bg-gray-800 text-white px-1 py-0.5 rounded">
            </code>
          ),
          blockquote: ({ ...props }) => (
            <blockquote {...props} className="border-l-4 border-gray-300 pl-4 py-2 my-2">
            </blockquote>
          ),
          hr: ({ ...props }) => (
            <hr {...props} className="my-4 border-t border-gray-300" />
          ),
          pre: ({ ...props }) => (
            <pre {...props} className="bg-gray-800 text-white p-4 rounded">
            </pre>
          ),
          table: ({ ...props }) => (
            <table {...props} className="w-full border-collapse">
            </table>
          ),
          tbody: ({ ...props }) => (
            <tbody {...props} className="bg-white">
            </tbody>
          ),
          td: ({ ...props }) => (
            <td {...props} className="border border-gray-300 p-2">
            </td>
          ),
          th: ({ ...props }) => (
            <th {...props} className="border border-gray-300 p-2">
            </th>
          ),
          tr: ({ ...props }) => (
            <tr {...props} className="bg-white">
            </tr>
          ),
          thead: ({ ...props }) => (
            <thead {...props} className="bg-gray-200">
            </thead>
          ),
        }}
      >
        {text}
      </Markdown>
    </span>
  )
}
