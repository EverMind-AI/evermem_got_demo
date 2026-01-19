interface ExampleQueriesProps {
  onSelectQuery: (query: string) => void;
  disabled: boolean;
}

const EXAMPLE_QUERIES = [
  'What happened to the Night\'s Watch rangers beyond the Wall?',
  'How did the Stark children find the direwolf pups?',
  'What news did Catelyn bring to Ned in the godswood?',
  'Who is Khal Drogo and how did Daenerys meet him?',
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
