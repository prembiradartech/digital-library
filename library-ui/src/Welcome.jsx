/** @format */

export default function Welcome({ onEnter }) {
  return (
    <div className="welcome">
      <div className="welcome-box">
        <div style={{ fontSize: "4rem" }}>📚</div>
        <h1>Welcome to Digital Library</h1>
        <p>Discover, borrow and enjoy books from anywhere, anytime.</p>
        <button className="btn" onClick={onEnter}>
          Get Started
        </button>
      </div>
    </div>
  );
}
