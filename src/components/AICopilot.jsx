import { useState } from "react";

function AICopilot({ analysis }) {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");

  function askAI() {
    if (!analysis) {
      setAnswer("Upload inventory first so I can analyze it.");
      return;
    }

    const q = question.toLowerCase();

    if (q.includes("cash")) {
      setAnswer(
        `You currently have approximately $${analysis.recoverableCash.toLocaleString()} tied up in inventory. I recommend discounting slow movers first to recover cash.`
      );
    } else if (q.includes("discount")) {
      setAnswer(
        `Focus on your ${analysis.deadStock} dead-stock products. Start with a 10–20% discount before larger markdowns.`
      );
    } else if (q.includes("reorder")) {
      setAnswer(
        "Only reorder products that consistently sell. Avoid restocking slow-moving inventory until existing stock decreases."
      );
    } else {
      setAnswer(
        "I recommend reviewing your dead stock, bundling slow movers, and improving inventory turnover."
      );
    }
  }

  return (
    <div
      style={{
        background: "white",
        borderRadius: "24px",
        padding: "35px",
        marginTop: "30px",
        boxShadow: "0 15px 45px rgba(0,0,0,.08)",
      }}
    >
      <h2>🤖 AI Inventory Copilot</h2>

      <input
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
        placeholder="Ask me anything about your inventory..."
        style={{
          width: "100%",
          padding: "15px",
          marginTop: "20px",
          borderRadius: "10px",
          border: "1px solid #ddd",
        }}
      />

      <button
        onClick={askAI}
        style={{
          marginTop: "20px",
          background: "var(--vorixo-purple)",
          color: "white",
          border: "none",
          padding: "14px 24px",
          borderRadius: "10px",
          cursor: "pointer",
        }}
      >
        Ask AI
      </button>

      {answer && (
        <div
          style={{
            marginTop: "25px",
            padding: "20px",
            background: "var(--vorixo-purple-surface)",
            borderRadius: "12px",
          }}
        >
          {answer}
        </div>
      )}
    </div>
  );
}

export default AICopilot;