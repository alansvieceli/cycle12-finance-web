'use client';

export function WorkspaceBootstrap() {
  return (
    <main className="import-page">
      <section className="import-card">
        <div aria-hidden="true" className="brand-mark">
          12
        </div>
        <p className="eyebrow">Cycle12 Finance Web</p>
        <h1>Importar backup</h1>
        <p className="intro">
          Abra um arquivo .c12f do Cycle12 Finance para trabalhar com seus dados neste
          computador.
        </p>
        <button type="button">Selecionar arquivo .c12f</button>
        <p className="local-note">
          Seus dados ficam somente neste navegador. Exporte um novo backup ao terminar.
        </p>
      </section>
    </main>
  );
}
