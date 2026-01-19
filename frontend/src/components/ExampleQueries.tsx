interface ExampleQueriesProps {
  onSelectQuery: (query: string) => void;
  disabled: boolean;
}

const EXAMPLE_QUERIES = [
  'Why did Ned Stark execute the deserter from the Night\'s Watch?',
  'What happened at the tournament of the Hand in King\'s Landing?',
  'How did Daenerys transform from a timid girl to a Khaleesi?',
  'What secrets did Ned uncover about Jon Arryn\'s death?',
];

export function ExampleQueries({ onSelectQuery, disabled }: ExampleQueriesProps) {
  return (
    <div className="example-queries">
      <h3>Example Questions:</h3>
      <div className="example-queries-list">
        {EXAMPLE_QUERIES.map((query, index) => (
          <button
            key={index}
            className="example-query-button"
            onClick={() => onSelectQuery(query)}
            disabled={disabled}
          >
            {query}
          </button>
        ))}
      </div>
    </div>
  );
}
