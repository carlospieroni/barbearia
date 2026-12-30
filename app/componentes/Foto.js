// Foto enquadrada pelo foco e pelo zoom. Sem foto, fica um quadro vazio no lugar.
// urgente: para a foto da capa, que deve carregar antes das outras.
export default function Foto({ foto, urgente = false }) {
  if (!foto) return <span className="foto" />;

  return (
    <span className="foto">
      <img
        src={foto.url}
        alt={foto.descricao}
        loading={urgente ? "eager" : "lazy"}
        fetchPriority={urgente ? "high" : undefined}
        style={{
          objectPosition: foto.foco,
          transformOrigin: foto.foco,
          transform: `scale(${foto.zoom ?? 1})`,
        }}
      />
    </span>
  );
}
