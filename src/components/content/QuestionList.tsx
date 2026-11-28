/** Questions to ask: the most useful thing education can give before the details. */
export function QuestionList({ heading, questions }: { heading: string; questions: readonly string[] }) {
  return (
    <div>
      <h3 className="type-h3">{heading}</h3>
      <ul className="mt-5 grid max-w-(--measure-body) gap-3">
        {questions.map((q) => (
          <li key={q} className="flex gap-4">
            <span aria-hidden="true" className="mt-[0.8em] h-px w-4 shrink-0 bg-hairline-emphasis" />
            {q}
          </li>
        ))}
      </ul>
    </div>
  );
}
