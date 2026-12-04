
export default function Modal({ title, onClose, children }) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      style={{
        position: "fixed",
        inset: 0,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        zIndex: 1000,
      }}
    >
      <div
        style={{
          maxWidth: "400px",
          border: "1px solid white"
        }}
      >
        <h2 style={{ marginTop: 0 }}>{title}</h2>

        {children}

        <button
          type="button"
          onClick={onClose}
          style={{
            cursor: "pointer",
          }}
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
