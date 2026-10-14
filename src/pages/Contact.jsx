import { useState } from "react";
import { Link } from "react-router-dom";
import "./Contact.css";

function Contact() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  function handleSubmit(event) {
    event.preventDefault();

    /*
      This is only the front-end contact form for now.
      Later we can connect this to a real email service.
    */

    setSent(true);
  }

  return (
    <div className="contact-page">
      <header className="contact-nav">
        <Link to="/" className="contact-logo">
          <span>Vori</span>
          <strong>x</strong>
          <span>o</span>
          <strong>AI</strong>
        </Link>

        <Link to="/" className="contact-home">
          Back to home
        </Link>
      </header>

      <main className="contact-layout">
        <section className="contact-intro">
          <span>CONTACT</span>

          <h1>
            Talk to
            <br />
            Vorixo.
          </h1>

          <p>
            Have a question about Vorixo, your account, inventory analysis,
            or a potential business deployment? Send us a message.
          </p>

          <div className="contact-detail">
            <strong>Product support</strong>
            <span>Questions about using Vorixo</span>
          </div>

          <div className="contact-detail">
            <strong>Business inquiries</strong>
            <span>Teams, partnerships, and larger deployments</span>
          </div>

          <div className="contact-detail">
            <strong>Privacy & account questions</strong>
            <span>Questions about your information or account</span>
          </div>
        </section>

        <section className="contact-card">
          {sent ? (
            <div className="contact-success">
              <div className="contact-success-icon">✓</div>

              <span>MESSAGE READY</span>

              <h2>Thanks for reaching out.</h2>

              <p>
                The contact form design is working. We'll connect actual
                email delivery before launch.
              </p>

              <button
                type="button"
                onClick={() => {
                  setSent(false);
                  setName("");
                  setEmail("");
                  setMessage("");
                }}
              >
                Send another message
              </button>
            </div>
          ) : (
            <>
              <div className="contact-card-heading">
                <span>SEND A MESSAGE</span>
                <h2>How can we help?</h2>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="contact-field">
                  <label htmlFor="contact-name">Name</label>

                  <input
                    id="contact-name"
                    type="text"
                    placeholder="Your name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    required
                  />
                </div>

                <div className="contact-field">
                  <label htmlFor="contact-email">Email</label>

                  <input
                    id="contact-email"
                    type="email"
                    placeholder="you@company.com"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    required
                  />
                </div>

                <div className="contact-field">
                  <label htmlFor="contact-message">Message</label>

                  <textarea
                    id="contact-message"
                    placeholder="Tell us how we can help..."
                    value={message}
                    onChange={(event) => setMessage(event.target.value)}
                    required
                  />
                </div>

                <button className="contact-submit" type="submit">
                  <span>Send message</span>
                  <span>→</span>
                </button>

                <p className="contact-form-note">
                  Email delivery will be connected before public launch.
                </p>
              </form>
            </>
          )}
        </section>
      </main>

      <footer className="contact-footer">
        <span>© 2026 Vorixo AI</span>

        <div>
          <Link to="/terms">Terms</Link>
          <Link to="/privacy">Privacy</Link>
        </div>
      </footer>
    </div>
  );
}

export default Contact;