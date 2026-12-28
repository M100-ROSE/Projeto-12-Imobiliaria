const config = {
  appName: "Imobiliária",
  description: "Imobiliária — imóveis, clientes, contratos, visitas e estoque.",
  tagline: "Negócios imobiliários",
  resource: {
    route: "/imoveis",
    listPath: "/api/imoveis",
    label: "Imóveis",
    subtitle: "Catálogo de imóveis",
    fields: [
      { name: "title", label: "Título", required: true },
      { name: "description", label: "Descrição" },
      {
        name: "type",
        label: "Tipo",
        type: "select",
        options: [
          "casa",
          "apartamento",
          "sobrado",
          "lote",
          "sala_comercial",
          "loja",
          "outro"
        ],
        default: "casa"
      },
      {
        name: "status",
        label: "Status",
        type: "select",
        options: ["disponivel", "alugado", "vendido", "reservado", "manutencao"],
        default: "disponivel"
      },
      { name: "address.city", label: "Cidade", required: true },
      { name: "address.state", label: "Estado (UF)", required: true },
      { name: "address.street", label: "Rua" },
      { name: "salePrice", label: "Preço de venda (R$)", type: "number" },
      { name: "rentPrice", label: "Preço de aluguel (R$)", type: "number" },
      { name: "bedrooms", label: "Quartos", type: "number" }
    ],
    columns: [
      { key: "title", label: "Título" },
      { key: "type", label: "Tipo" },
      { key: "status", label: "Status" },
      { key: "address.city", label: "Cidade" },
      { key: "salePrice", label: "Venda (R$)" },
      { key: "rentPrice", label: "Aluguel (R$)" }
    ]
  },
  dashboardCards: [
    { label: "Módulos", value: "5", hint: "Imóveis, clientes, contratos, visitas e estoque" },
    { label: "Diferencial", value: "Fastify", hint: "API REST com autenticação JWT" }
  ]
};
export default config;
