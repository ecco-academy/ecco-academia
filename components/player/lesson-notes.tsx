import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn } from "@/lib/utils/utils";

/**
 * Contenido escrito de la clase (Markdown). El HTML incrustado se ignora. Los
 * títulos bajan un nivel: el h1 de la página es el nombre de la clase.
 */
export function LessonNotes({ markdown }: { markdown: string }) {
  return (
    <div className="space-y-4 text-base leading-relaxed text-gray-dark [&_li>ol]:mt-2 [&_li>ul]:mt-2 [&>:first-child]:mt-0">
      <Markdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => (
            <h2 className="mt-10 text-2xl font-semibold text-heading">
              {children}
            </h2>
          ),
          h2: ({ children }) => (
            <h2 className="mt-10 text-xl font-semibold text-heading">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="mt-8 text-lg font-semibold text-heading">
              {children}
            </h3>
          ),
          ul: ({ className, children }) => (
            <ul
              className={cn(
                "space-y-2",
                // Lista de tareas (- [ ]): lleva casilla en vez de punto.
                className?.includes("contains-task-list")
                  ? "list-none [&_input]:mr-2.5 [&_input]:size-4 [&_input]:align-[-2px]"
                  : "list-disc pl-6 marker:text-primary-dark",
              )}
            >
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="list-decimal space-y-2 pl-6 marker:font-semibold marker:text-primary-deep">
              {children}
            </ol>
          ),
          a: ({ href, children }) => (
            <a
              href={href}
              target="_blank"
              rel="noreferrer"
              className="font-medium text-primary-deep underline underline-offset-2"
            >
              {children}
            </a>
          ),
          blockquote: ({ children }) => (
            <blockquote className="rounded-r-lg border-l-4 border-primary-dark bg-primary/10 px-5 py-4">
              {children}
            </blockquote>
          ),
          hr: () => <hr className="my-8" />,
          table: ({ children }) => (
            <div className="overflow-x-auto rounded-lg border bg-card">
              <table className="w-full text-left">{children}</table>
            </div>
          ),
          th: ({ children }) => (
            <th className="bg-primary/10 px-4 py-2.5 font-semibold text-heading">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="border-t px-4 py-2.5">{children}</td>
          ),
        }}
      >
        {markdown}
      </Markdown>
    </div>
  );
}
