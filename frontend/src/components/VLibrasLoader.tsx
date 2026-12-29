import { useRef, useState } from "react";

type LoadStatus = "idle" | "loading" | "loaded" | "error";

export default function VLibrasLoader() {
  const [status, setStatus] = useState<LoadStatus>("idle");
  const scriptRef = useRef<HTMLScriptElement | null>(null);

  function loadWidget() {
    if (scriptRef.current) return;

    setStatus("loading");
    const script = document.createElement("script");
    script.src = "https://vlibras.gov.br/app/vlibras-plugin.js";
    script.async = true;
    script.onload = () => setStatus("loaded");
    script.onerror = () => {
      script.remove();
      scriptRef.current = null;
      setStatus("error");
    };
    scriptRef.current = script;
    document.body.append(script);
  }

  return (
    <div className="vlibras-control">
      <button
        className="button button-outline"
        type="button"
        disabled={status === "loading" || status === "loaded"}
        onClick={loadWidget}
      >
        {status === "loaded" ? "VLibras ativado" : status === "loading" ? "Carregando VLibras…" : "Ativar VLibras"}
      </button>
      <p role="status" aria-live="polite">
        {status === "loaded"
          ? "Script do VLibras carregado. Use o botão flutuante se ele aparecer na página."
          : status === "error"
            ? "Não foi possível carregar o VLibras. Verifique a conexão e tente novamente."
            : "O widget oficial será carregado somente quando você o ativar."}
      </p>
    </div>
  );
}
