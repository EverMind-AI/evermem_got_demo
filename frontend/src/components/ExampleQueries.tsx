interface ExampleQueriesProps {
  onSelectQuery: (query: string) => void;
  disabled: boolean;
}

const EXAMPLE_QUERIES = [
  'What body parts did Gared lose to the cold in the prologue?',
  'What did Gendry make at Tobho Mott\'s forge?',
  'What ship brought Catelyn to King\'s Landing and how many oars did it have?',
  'What is Lord Beric Dondarrion\'s house sigil?',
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
