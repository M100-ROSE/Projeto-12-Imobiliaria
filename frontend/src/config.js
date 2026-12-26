const config = {
  appName: "Imobiliária",
  description: "Imobiliária — imóveis, visitas e cálculo de comissão.",
  tagline: "Negócios imobiliários",
  resource: {
    route: "/imoveis",
    listPath: "/api/imoveis",
    label: "Imóveis",
    subtitle: "Catálogo de imóveis",
    fields: [
      { name: "titulo", label: "Título", required: true },
      { name: "tipo", label: "Tipo", required: true },
      { name: "valor", label: "Valor (R$)", type: "number" },
      { name: "cidade", label: "Cidade" }
    ],
    columns: [
      { key: "titulo", label: "Título" },
      { key: "tipo", label: "Tipo" },
      { key: "valor", label: "Valor" },
      { key: "cidade", label: "Cidade" }
    ],
    cards: [
      { label: "Módulos", value: "3", hint: "Imóveis, visitas, comissões" },
      { label: "Diferencial", value: "Comissão", hint: "cálculo automático de comissão" }
    ]
  }
};
export default config;