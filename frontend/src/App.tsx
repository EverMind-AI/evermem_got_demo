import { useChat } from './hooks/useChat';
import { ChatInterface } from './components/ChatInterface';
import { MemoryPanel } from './components/MemoryPanel';
import './App.css';

function App() {
  const {
    messages,
    currentMemories,
    isLoading,
    isRetrievingMemories,
    error,
    streamingContent,
    sendMessage,
    clearChat,
  } = useChat();

  return (
    <div className="app">
      <ChatInterface
        messages={messages}
        streamingContent={streamingContent}
        isLoading={isLoading}
        isRetrievingMemories={isRetrievingMemories}
        error={error}
        memories={currentMemories}
        onSendMessage={sendMessage}
        onClearChat={clearChat}
      />
      <MemoryPanel memories={currentMemories} isLoading={isLoading} />
    </div>
  );
}

export default App;
