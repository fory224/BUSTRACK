import { createContext, useContext, useState } from "react";
import { traducciones } from "./idioma";

const IdiomaContext = createContext<any>(null);

export function IdiomaProvider({ children }: any) {
  const [idioma, setIdiomaState] = useState("es");

  const cambiarIdioma = (lang: string) => {
    setIdiomaState(lang);
  };

  const t = (seccion: string, clave: string) => {
    return traducciones[idioma]?.[seccion]?.[clave] || clave;
  };

  return (
    <IdiomaContext.Provider value={{ idioma, cambiarIdioma, t }}>
      {children}
    </IdiomaContext.Provider>
  );
}

export function useIdioma() {
  return useContext(IdiomaContext);
}
