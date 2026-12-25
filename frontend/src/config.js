const config = {
  "appName": "Imobiliária",
  "description": "Gestão Imobiliária — imóveis, clientes, contratos e visitas.",
  "tagline": "Gestão imobiliária",
  "resource": {
    "route": "/clientes",
    "listPath": "/api/clients",
    "label": "Clientes",
    "subtitle": "Clientes e leads",
    "fields": [
      {
        "name": "name",
        "label": "Nome",
        "required": true
      },
      {
        "name": "email",
        "label": "E-mail"
      },
      {
        "name": "phone",
        "label": "Telefone",
        "required": true
      },
      {
        "name": "type",
        "label": "Tipo",
        "type": "select",
        "options": [
          "comprador",
          "locatario",
          "vendedor",
          "proprietario"
        ],
        "default": "comprador"
      }
    ],
    "columns": [
      {
        "key": "name",
        "label": "Nome"
      },
      {
        "key": "email",
        "label": "E-mail"
      },
      {
        "key": "phone",
        "label": "Telefone"
      },
      {
        "key": "type",
        "label": "Tipo"
      },
      {
        "key": "status",
        "label": "Status"
      }
    ]
  },
  "dashboardCards": [
    {
      "label": "Módulos",
      "value": "4",
      "hint": "Imóveis, clientes, contratos, visitas"
    },
    {
      "label": "API",
      "value": "REST",
      "hint": "JWT + MongoDB"
    }
  ]
};

export default config;
