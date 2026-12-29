const Mission = () => {
  return (
    <section className="mission-section">
      <div className="mission-card">
        <div className="mission-grid">
          <div className="mission-content">
            <p className="mission-label">NUESTRA MISIÓN</p>
            <h2 className="mission-title">Aprender arte junto a otros</h2>
            <p className="mission-description">
              En Gustarte queremos acercar el arte a más personas. Enseñamos el oficio con calidad y cercanía, en un taller donde también se conversa, se comparte y se crea junto a otros.
            </p>
          </div>

          <div className="mission-image-container">
            <img src="/gus4.jpeg" alt="Nuestro espacio" className="mission-image" loading="lazy" />
            <div className="mission-image-overlay"></div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Mission;
