import { useEffect, useId, useRef, useState } from "react";
import { workspaceRequest } from "../services/workspace";
import "./WorkspaceConversation.css";

function demoAnswer(question) {
  if (/restock|reorder|bestsell|best sell|top product/i.test(question)) {
    return "The USB-C Cable Pack leads the sample catalog with 41 units sold. Check its weekly sales and supplier lead time before committing to a reorder.";
  }
  if (/discount|margin|price|markdown/i.test(question)) {
    return "Start with the Classic Canvas Backpack. The sample inventory shows 48 in stock and 4 sold. Check your margin before testing a small markdown, then compare sales over equal periods.";
  }
  return "Start with the five sample products flagged as slow-moving or at risk. Review the Classic Canvas Backpack first: it has 48 units in stock and only 4 sold. Test a small markdown or bundle and compare sales before and after.";
}

function ConversationTurn({ turn }) {
  return (
    <>
      <div className="workspace-message workspace-message-user">
        <span className="workspace-conversation-hidden-label">You</span>
        <p>{turn.question}</p>
      </div>
      <div className="workspace-message workspace-message-assistant">
        <span>Vorixo</span>
        <p>{turn.answer}</p>
      </div>
    </>
  );
}

export default function WorkspaceConversation({ overview = false, name, demo = false }) {
  const headingId = useId();
  const fieldId = useId();
  const [turns, setTurns] = useState([]);
  const [question, setQuestion] = useState("");
  const [busy, setBusy] = useState(false);
  const [loaded, setLoaded] = useState(demo);
  const [error, setError] = useState("");
  const [pendingQuestion, setPendingQuestion] = useState("");
  const transcript = useRef(null);

  useEffect(() => {
    if (demo) return;
    let mounted = true;
    workspaceRequest("conversation", { action: "history" })
      .then((result) => {
        if (!mounted) return;
        setTurns(result.turns);
        setLoaded(true);
      })
      .catch((err) => { if (mounted) setError(err.message); });
    return () => { mounted = false; };
  }, [demo]);

  useEffect(() => {
    if (transcript.current) transcript.current.scrollTop = transcript.current.scrollHeight;
  }, [turns, pendingQuestion]);

  async function ask(event) {
    event.preventDefault();
    const prompt = question.trim();
    if (!loaded || busy || !prompt) return;
    if (demo) {
      setTurns((history) => [...history, { id: history.length, question: prompt, answer: demoAnswer(prompt) }]);
      setQuestion("");
      return;
    }
    setBusy(true);
    setPendingQuestion(prompt);
    setError("");
    try {
      const result = await workspaceRequest("conversation", { question: prompt });
      setTurns(result.turns);
      setQuestion("");
    } catch (err) {
      setError(err.message);
    } finally {
      setPendingQuestion("");
      setBusy(false);
    }
  }

  const inputProps = {
    id: fieldId,
    value: question,
    maxLength: 600,
    required: true,
    disabled: busy || !loaded,
    onChange: (event) => setQuestion(event.target.value),
  };

  return (
    <section className={overview ? "workspace-conversation workspace-conversation-overview" : "workspace-conversation"} aria-labelledby={headingId} aria-busy={busy}>
      <h2 id={headingId}>{overview ? `Hello, ${name || "there"}. How can I help?` : "Ask Vorixo"}</h2>
      <p>{demo ? "Try a question about the sample store." : overview
        ? "Ask Vorixo how to improve your store."
        : "Ask about your inventory. Vorixo saves the latest 30 exchanges in this workspace."}</p>
      {(turns.length > 0 || pendingQuestion) && (
        <div role="log" aria-label="Chat with Vorixo" className="workspace-conversation-turns" ref={transcript} tabIndex={0}>
          {turns.map((turn) => <ConversationTurn key={turn.id} turn={turn} />)}
          {pendingQuestion && (
            <>
              <div className="workspace-message workspace-message-user">
                <span className="workspace-conversation-hidden-label">You</span>
                <p>{pendingQuestion}</p>
              </div>
              <div className="workspace-message workspace-message-assistant">
                <span>Vorixo</span>
                <p className="workspace-conversation-thinking">Thinking…</p>
              </div>
            </>
          )}
        </div>
      )}
      <form className="workspace-composer" onSubmit={ask}>
        <label htmlFor={fieldId} className="workspace-conversation-hidden-label">Ask about your store</label>
        <textarea {...inputProps} rows={2} placeholder="How can I improve my store?"
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault();
              event.currentTarget.form.requestSubmit();
            }
          }} />
        <button type="submit" aria-label="Ask Vorixo" disabled={!loaded || busy || !question.trim()}>
          <span aria-hidden="true">↑</span>
        </button>
      </form>
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
