import { ItemProps } from ".";
export const MENU_MOCK: ItemProps[] = [
  {
    label: {
      text: "Novidades",
      url: "/novidades?sort=release%3Adesc",
      highlightType: "new",
    },
  },
  {
    label: {
      text: "Dia das Mães",
      url: "/presente-dia-das-maes",
    },
  },
  {
    label: {
      text: "Inverno",
      url: "/5599?PS=36&map=productClusterIds&O=OrderByReleaseDateDESC&sort=release%3Adesc&page=1",
    },
  },
  {
    label: {
      text: "Feminino",
      url: "/feminino",
    },
    children: [
      {
        children: [
          {
            label: {
              text: "Moletons",
              url: "/feminino/moletons",
            },
          },
          {
            label: {
              text: "Casacos e jaquetas",
              url: "/feminino/casacos-e-jaquetas",
            },
          },
          {
            label: {
              text: "Cardigans e suéteres",
              url: "/feminino/cardigans-e-sueteres",
            },
          },
          {
            label: {
              text: "Blusas",
              url: "/feminino/blusas",
            },
          },
          {
            label: {
              text: "Vestidos e macacões",
              url: "/feminino/vestidos-e-macacoes",
            },
          },
          {
            label: {
              text: "Calças",
              url: "/feminino/calcas",
            },
          },
          {
            label: {
              text: "Shorts e bermudas",
              url: "/feminino/shorts-e-bermudas",
            },
          },
          {
            label: {
              text: "Saias",
              url: "/feminino/saias",
            },
          },
          {
            label: {
              text: "Calçados",
              url: "/calcados/feminino-calcados",
            },
          },
          {
            label: {
              text: "Camisas",
              url: "/feminino/camisas",
            },
          },
          {
            label: {
              text: "Cintos, Bolsas e Chapéus",
              url: "/acessorios/feminino",
            },
          },
          {
            label: {
              text: "Relógios",
              url: "/relogios/femininos",
            },
          },
        ],
      },
      {
        label: {
          text: "Coleções Especiais",
          url: "/basicos/feminino",
        },
        children: [
          {
            label: {
              text: "Básicos",
              url: "/basicos/feminino",
            },
          },
          {
            label: {
              text: "Jeans",
              url: "/jeans/feminino-jeans",
            },
          },
          {
            label: {
              text: "Personagens",
              url: "/personagens/feminino-personagens",
            },
          },
          {
            label: {
              text: "Esporte e Fitness",
              url: "/esporte/esporte-feminino",
            },
          },
          {
            label: {
              text: "Moda praia",
              url: "/feminino/moda-praia",
            },
          },
        ],
      },
      {
        label: {
          text: "Moda Íntima",
          url: "/moda-intima/feminino",
        },
        children: [
          {
            label: {
              text: "Pijamas",
              url: "/moda-intima/feminino/pijamas",
            },
          },
          {
            label: {
              text: "Camisolas",
              url: "/moda-intima/feminino/camisolas",
            },
          },
          {
            label: {
              text: "Sutiãs",
              url: "/moda-intima/feminino/sutias",
            },
          },
          {
            label: {
              text: "Calcinhas",
              url: "/moda-intima/feminino/calcinhas",
            },
          },
          {
            label: {
              text: "Body sensual",
              url: "/moda-intima/feminino",
            },
          },
          {
            label: {
              text: "Lingerie",
              url: "/lingerie",
            },
          },
          {
            label: {
              text: "Meias",
              url: "/moda-intima/feminino/meias",
            },
          },
          {
            label: {
              text: "Meia calça",
              url: "/moda-intima/feminino/meia-calca",
            },
          },
          {
            label: {
              text: "Cintas e modeladores",
              url: "/moda-intima/feminino/cintas-e-modeladores",
            },
          },
        ],
      },
      {
        label: {
          text: "Plus Size",
          url: "/plus-size/feminino-plus-size",
        },
        children: [
          {
            label: {
              text: "Moletons",
              url: "/plus-size/feminino-plus-size/moletons",
            },
          },
          {
            label: {
              text: "Casacos e jaquetas",
              url: "/plus-size/feminino-plus-size",
            },
          },
          {
            label: {
              text: "Cardigans e suéteres",
              url: "/plus-size/feminino-plus-size/cardigans-e-sueteres",
            },
          },
          {
            label: {
              text: "Vestidos e macacões 💫",
              url: "/plus-size/feminino-plus-size/vestidos-e-macacoes",
            },
          },
          {
            label: {
              text: "Camisas",
              url: "/plus-size/feminino-plus-size/camisas",
            },
          },
          {
            label: {
              text: "Blusas",
              url: "/plus-size/feminino-plus-size/blusas",
            },
          },
          {
            label: {
              text: "Jeans",
              url: "/jeans/feminino-plus-size-jeans",
            },
          },
          {
            label: {
              text: "Saias",
              url: "/plus-size/feminino-plus-size/saias",
            },
          },
          {
            label: {
              text: "Shorts e bermudas",
              url: "/plus-size/feminino-plus-size/shorts-e-bermudas",
            },
          },
          {
            label: {
              text: "Calças",
              url: "/plus-size/feminino-plus-size/calcas",
            },
          },
          {
            label: {
              text: "Esporte e fitness",
              url: "/esporte/esporte-plus-feminino",
            },
          },
          {
            label: {
              text: "Moda praia",
              url: "/plus-size/feminino-plus-size/moda-praia",
            },
          },
        ],
      },
      {
        label: {
          text: "Marcas",
          url: "/feminino",
        },
        children: [
          {
            label: {
              text: "Demillus",
              url: "/demillus",
            },
          },
          {
            label: {
              text: "Delcotton",
              url: "/delcotton",
            },
          },
          {
            label: {
              text: "DelRio",
              url: "/feminino/delrio",
            },
          },
          {
            label: {
              text: "Dilady",
              url: "/dilady",
            },
          },
          {
            label: {
              text: "Disney",
              url: "/feminino/disney",
            },
          },
          {
            label: {
              text: "Trifil",
              url: "/trifil",
            },
          },
          {
            label: {
              text: "Warner",
              url: "/feminino/warner",
            },
          },
          {
            label: {
              text: "Zee Rucci",
              url: "/feminino/zee-rucci",
            },
          },
        ],
      },
    ],
  },
  {
    label: {
      text: "Masculino",
      url: "/masculino",
    },
    children: [
      {
        children: [
          {
            label: {
              text: "Moletons",
              url: "/masculino/moletons",
            },
          },
          {
            label: {
              text: "Casacos e jaquetas",
              url: "/masculino/casacos-e-jaquetas",
            },
          },
          {
            label: {
              text: "Suéteres e tricôs",
              url: "/masculino/sueteres-e-tricos",
            },
          },
          {
            label: {
              text: "Camisetas",
              url: "/masculino/camisetas",
            },
          },
          {
            label: {
              text: "Calças",
              url: "/masculino/calcas",
            },
          },
          {
            label: {
              text: "Polos",
              url: "/masculino/polos",
            },
          },
          {
            label: {
              text: "Shorts e bermudas",
              url: "/masculino/shorts-e-bermudas",
            },
          },
          {
            label: {
              text: "Regatas",
              url: "/masculino/regatas",
            },
          },
          {
            label: {
              text: "Camisas",
              url: "/masculino/camisas",
            },
          },
          {
            label: {
              text: "Calçados",
              url: "/calcados/masculino-calcados",
            },
          },
          {
            label: {
              text: "Cintos, Bolsas e Chapéus",
              url: "/acessorios/masculino?sort=price%3Aasc&page=1",
            },
          },
          {
            label: {
              text: "Relógios",
              url: "/relogios/masculinos",
            },
          },
        ],
      },
      {
        label: {
          text: "Coleções Especiais",
          url: "/jeans/masculino-jeans",
        },
        children: [
          {
            label: {
              text: "Jeans",
              url: "/jeans/masculino-jeans",
            },
          },
          {
            label: {
              text: "Básicos",
              url: "/basicos/masculino",
            },
          },
          {
            label: {
              text: "Personagens",
              url: "/personagens/masculino-personagens",
            },
          },
          {
            label: {
              text: "Esporte e Fitness",
              url: "/esporte/esporte-masculino",
            },
          },
          {
            label: {
              text: "Surf e Praia",
              url: "/masculino/surf-e-praia",
            },
          },
        ],
      },
      {
        label: {
          text: "Moda Íntima",
          url: "/moda-intima/masculino",
        },
        children: [
          {
            label: {
              text: "Pijamas",
              url: "/moda-intima/masculino/pijamas",
            },
          },
          {
            label: {
              text: "Cuecas e Samba Canção",
              url: "/moda-intima/masculino/cuecas-e-samba-cancao",
            },
          },
          {
            label: {
              text: "Meias",
              url: "/moda-intima/masculino/meias",
            },
          },
        ],
      },
      {
        label: {
          text: "Plus Size",
          url: "/plus-size/masculino-plus-size",
        },
        children: [
          {
            label: {
              text: "Moletons",
              url: "/plus-size/masculino-plus-size/moletons",
            },
          },
          {
            label: {
              text: "Suéteres e Tricôs",
              url: "/plus-size/masculino-plus-size/sueteres-e-tricos",
            },
          },
          {
            label: {
              text: "Camisetas",
              url: "/plus-size/masculino-plus-size/camisetas",
            },
          },
          {
            label: {
              text: "Jeans",
              url: "/jeans/masculino-plus-size-jeans",
            },
          },
          {
            label: {
              text: "Regatas",
              url: "/plus-size/masculino-plus-size/regatas",
            },
          },
          {
            label: {
              text: "Shorts e bermudas",
              url: "/plus-size/masculino-plus-size/shorts-e-bermudas",
            },
          },
          {
            label: {
              text: "Camisas",
              url: "/plus-size/masculino-plus-size/camisas",
            },
          },
          {
            label: {
              text: "Calças",
              url: "/plus-size/masculino-plus-size/calcas",
            },
          },
          {
            label: {
              text: "Casacos e Jaquetas",
              url: "/plus-size/masculino-plus-size/casacos-e-jaquetas",
            },
          },
          {
            label: {
              text: "Esporte e fitness",
              url: "/esporte/esporte-plus-masculino",
            },
          },
          {
            label: {
              text: "Personagens",
              url: "/plus-size/masculino-plus-size/personagens",
            },
          },
          {
            label: {
              text: "Polos",
              url: "/plus-size/masculino-plus-size/polos",
            },
          },
          {
            label: {
              text: "Surf e Praia",
              url: "/plus-size/masculino-plus-size/surf-e-praia",
            },
          },
        ],
      },
      {
        label: {
          text: "Marcas",
          url: "/masculino",
        },
        children: [
          {
            label: {
              text: "Gangster",
              url: "/gangster",
            },
          },
          {
            label: {
              text: "Fatal",
              url: "/fatal",
            },
          },
          {
            label: {
              text: "Ecko",
              url: "/ecko",
            },
          },
          {
            label: {
              text: "Analogy",
              url: "/analogy",
            },
          },
          {
            label: {
              text: "Unique",
              url: "/masculino/unique",
            },
          },
          {
            label: {
              text: "Mash",
              url: "/mash",
            },
          },
          {
            label: {
              text: "Lupo",
              url: "/masculino/lupo",
            },
          },
        ],
      },
    ],
  },
  {
    label: {
      text: "Infantil",
      url: "/infantil",
    },
    children: [
      {
        label: {
          text: "Bebê Menina (0 - 3 anos)",
          url: "/infantil/bebe-menina--0---3-anos-",
        },
        children: [
          {
            label: {
              text: "Moletons",
              url: "/infantil/bebe-menina--0---3-anos-/moletons",
            },
          },
          {
            label: {
              text: "Casacos e Jaquetas",
              url: "/infantil/bebe-menina--0---3-anos-/casacos-e-jaquetas",
            },
          },
          {
            label: {
              text: "Blusas e Regatas",
              url: "/infantil/bebe-menina--0---3-anos-/blusas-e-regatas",
            },
          },
          {
            label: {
              text: "Shorts e Saias",
              url: "/infantil/bebe-menina--0---3-anos-/shorts-e-saias",
            },
          },
          {
            label: {
              text: "Bodies",
              url: "/infantil/bebe-menina--0---3-anos-/bodies",
            },
          },
          {
            label: {
              text: "Conjuntos",
              url: "/infantil/bebe-menina--0---3-anos-/conjuntos",
            },
          },
          {
            label: {
              text: "Vestidos e Macacões",
              url: "/infantil/bebe-menina--0---3-anos-/vestidos-e-macacoes",
            },
          },
          {
            label: {
              text: "Calças e Leggings",
              url: "/infantil/bebe-menina--0---3-anos-/calcas-e-leggings",
            },
          },
          {
            label: {
              text: "Jeans",
              url: "/jeans/bebes--0---3-anos--jeans?sort=release%3Adesc&filter.category-1=jeans&filter.category-2=bebes--0---3-anos--jeans&filter.genero=menina",
            },
          },
          {
            label: {
              text: "Moda Praia",
              url: "/infantil/bebe-menina--0---3-anos-/moda-praia",
            },
          },
          {
            label: {
              text: "Personagens",
              url: "/personagens?sort=release%3Adesc&filter.c=421&filter.category-2=bebe-menina--0---3-anos-",
            },
          },
          {
            label: {
              text: "Calçados",
              url: "/calcados/bebes-calcados",
            },
          },
          {
            label: {
              text: "Pijamas e Camisolas",
              url: "/moda-intima/infantil-menina-moda-intima/pijamas-e-camisolas",
            },
          },
          {
            label: {
              text: "Moda Íntima",
              url: "/moda-intima/infantil-menina-moda-intima?sort=release%3Adesc&filter.category-1=moda-intima&filter.category-2=infantil-menina-moda-intima&filter.idade=0-a-12-meses&page=1",
            },
          },
        ],
      },
      {
        label: {
          text: "Bebê Menino (0 - 3 anos)",
          url: "/infantil/bebe-menino--0---3-anos-",
        },
        children: [
          {
            label: {
              text: "Moletons",
              url: "/infantil/bebe-menino--0---3-anos-/moletons",
            },
          },
          {
            label: {
              text: "Casacos e Jaquetas",
              url: "/infantil/bebe-menino--0---3-anos-/casacos-e-jaquetas",
            },
          },
          {
            label: {
              text: "Camisetas e Regatas",
              url: "/infantil/bebe-menino--0---3-anos-/camisetas-e-regatas",
            },
          },
          {
            label: {
              text: "Bermudas",
              url: "/infantil/bebe-menino--0---3-anos-/bermudas",
            },
          },
          {
            label: {
              text: "Calças",
              url: "https://www.lojastorra.com.br/infantil/bebe-menino--0---3-anos-/calcas",
            },
          },
          {
            label: {
              text: "Conjuntos",
              url: "/infantil/bebe-menino--0---3-anos-/conjuntos?page=1",
            },
          },
          {
            label: {
              text: "Camisas e Polos",
              url: "/infantil/bebe-menino--0---3-anos-/camisas-e-polos",
            },
          },
          {
            label: {
              text: "Jeans",
              url: "/jeans/bebes--0---3-anos--jeans?sort=release%3Adesc&filter.category-1=jeans&filter.category-2=bebes--0---3-anos--jeans&filter.genero=menino",
            },
          },
          {
            label: {
              text: "Moda Praia",
              url: "/infantil/bebe-menino--0---3-anos-/moda-praia",
            },
          },
          {
            label: {
              text: "Bodies",
              url: "https://www.lojastorra.com.br/infantil/bebe-menino--0---3-anos-/bodies",
            },
          },
          {
            label: {
              text: "Macacões",
              url: "https://www.lojastorra.com.br/infantil/bebe-menino--0---3-anos-/macacoes",
            },
          },
          {
            label: {
              text: "Personagens",
              url: "/personagens?sort=release%3Adesc&filter.c=421&filter.category-2=bebe-menino--0---3-anos-",
            },
          },
          {
            label: {
              text: "Calçados",
              url: "/calcados/bebes-calcados",
            },
          },
          {
            label: {
              text: "Pijamas",
              url: "/moda-intima/infantil-menino-moda-intima/pijamas",
            },
          },
          {
            label: {
              text: "Moda Íntima ",
              url: "/moda-intima/infantil-menino-moda-intima?sort=release%3Adesc&filter.category-1=moda-intima&filter.category-2=infantil-menino-moda-intima&filter.idade=1-a-3-anos",
            },
          },
        ],
      },
      {
        label: {
          text: "Meninas (4 - 8 anos)",
          url: "/infantil/meninas--4---8-anos-",
        },
        children: [
          {
            label: {
              text: "Moletons",
              url: "/infantil/meninas--4---8-anos-/moletons",
            },
          },
          {
            label: {
              text: "Casacos e Jaquetas",
              url: "/infantil/meninas--4---8-anos-/casacos-e-jaquetas",
            },
          },
          {
            label: {
              text: "Blusas e Regatas",
              url: "/infantil/meninas--4---8-anos-/blusas-e-regatas",
            },
          },
          {
            label: {
              text: "Bermudas e Shorts",
              url: "/infantil/meninas--4---8-anos-/bermudas-e-shorts",
            },
          },
          {
            label: {
              text: "Saias e Shorts Saias",
              url: "/infantil/meninas--4---8-anos-/saias-e-shortsaias",
            },
          },
          {
            label: {
              text: "Calças e Leggings",
              url: "/infantil/meninas--4---8-anos-/calcas-e-leggings",
            },
          },
          {
            label: {
              text: "Conjuntos",
              url: "/infantil/meninas--4---8-anos-/conjuntos",
            },
          },
          {
            label: {
              text: "Vestidos e Macacões",
              url: "/infantil/meninas--4---8-anos-/vestidos-e-macacoes",
            },
          },
          {
            label: {
              text: "Jeans",
              url: "/jeans/infantil--4--8-anos--jeans?sort=release%3Adesc&filter.category-1=jeans&filter.category-2=infantil--4--8-anos--jeans&filter.genero=menina",
            },
          },
          {
            label: {
              text: "Moda Praia",
              url: "/infantil/meninas--4---8-anos-/moda-praia",
            },
          },
          {
            label: {
              text: "Personagens",
              url: "/infantil/meninas--4---8-anos-/personagens/personagens?sort=release%3Adesc&filter.c=421&filter.category-2=meninas--4---8-anos-",
            },
          },
          {
            label: {
              text: "Calçados",
              url: "/calcados/meninas-calcados",
            },
          },
          {
            label: {
              text: "Pijamas e Camisolas",
              url: "/moda-intima/infantil-menina-moda-intima/pijamas-e-camisolas",
            },
          },
          {
            label: {
              text: "Moda Íntima",
              url: "/moda-intima/infantil-menina-moda-intima?sort=release%3Adesc&filter.category-1=moda-intima&filter.category-2=infantil-menina-moda-intima&filter.idade=4-a-8-anos",
            },
          },
          {
            label: {
              text: "Acessórios",
              url: "/acessorios/meninas",
            },
          },
        ],
      },
      {
        label: {
          text: "Meninos (4 - 8 anos)",
          url: "/infantil/meninos--4---8-anos-",
        },
        children: [
          {
            label: {
              text: "Moletons",
              url: "/infantil/meninos--4---8-anos-/moletons",
            },
          },
          {
            label: {
              text: "Casacos e Jaquetas",
              url: "/infantil/meninos--4---8-anos-/casacos-e-jaquetas",
            },
          },
          {
            label: {
              text: "Camisetas e Regatas",
              url: "/infantil/meninos--4---8-anos-/camisetas-e-regatas",
            },
          },
          {
            label: {
              text: "Bermudas e Shorts",
              url: "/infantil/meninos--4---8-anos-/bermudas-e-shorts",
            },
          },
          {
            label: {
              text: "Calças",
              url: "/infantil/meninos--4---8-anos-/calcas",
            },
          },
          {
            label: {
              text: "Conjuntos",
              url: "/infantil/meninos--4---8-anos-/conjuntos",
            },
          },
          {
            label: {
              text: "Camisas e Polos",
              url: "/infantil/meninos--4---8-anos-/camisas-e-polos",
            },
          },
          {
            label: {
              text: "Jeans",
              url: "/jeans/infantil--4--8-anos--jeans?sort=release%3Adesc&filter.category-1=jeans&filter.category-2=infantil--4--8-anos--jeans&filter.genero=menino",
            },
          },
          {
            label: {
              text: "Moda Praia",
              url: "/infantil/meninos--4---8-anos-/moda-praia",
            },
          },
          {
            label: {
              text: "Personagens",
              url: "/personagens?sort=release%3Adesc&filter.c=421&filter.category-2=meninos--4---8-anos-",
            },
          },
          {
            label: {
              text: "Calçados",
              url: "/calcados/meninos-calcados",
            },
          },
          {
            label: {
              text: "Moda Íntima",
              url: "/moda-intima/infantil-menino-moda-intima?sort=release%3Adesc&filter.category-1=moda-intima&filter.category-2=infantil-menino-moda-intima&filter.idade=4-a-8-anos",
            },
          },
          {
            label: {
              text: "Pijamas",
              url: "/moda-intima/infantil-menino-moda-intima/pijamas",
            },
          },
          {
            label: {
              text: "Acessórios",
              url: "/acessorios/meninos",
            },
          },
        ],
      },
      {
        label: {
          text: "Juvenil Feminino (10 - 16 anos)",
          url: "/infantil/juvenil-feminino--10---16-anos-",
        },
        children: [
          {
            label: {
              text: "Moletons",
              url: "/infantil/juvenil-feminino--10---16-anos-/moletons",
            },
          },
          {
            label: {
              text: "Casacos e Jaquetas",
              url: "/infantil/juvenil-feminino--10---16-anos-/casacos-e-jaquetas",
            },
          },
          {
            label: {
              text: "Blusas e Regatas",
              url: "/infantil/juvenil-feminino--10---16-anos-/blusas-e-regatas?",
            },
          },
          {
            label: {
              text: "Bermudas, Shorts e Saias",
              url: "/infantil/juvenil-feminino--10---16-anos-/bermudas-shorts-e-saias",
            },
          },
          {
            label: {
              text: "Calças e Leggings",
              url: "/infantil/juvenil-feminino--10---16-anos-/calcas-e-leggings",
            },
          },
          {
            label: {
              text: "Vestidos e Macacões",
              url: "/infantil/juvenil-feminino--10---16-anos-/vestidos-e-macacoes",
            },
          },
          {
            label: {
              text: "Jeans",
              url: "/jeans/juvenil---10---16-anos--jeans?sort=release%3Adesc&filter.category-1=jeans&filter.category-2=juvenil---10---16-anos--jeans&filter.genero=menina",
            },
          },
          {
            label: {
              text: "Moda Praia",
              url: "/infantil/juvenil-feminino--10---16-anos-/moda-praia",
            },
          },
          {
            label: {
              text: "Personagens",
              url: "/personagens?sort=release%3Adesc&filter.c=421&filter.category-2=juvenil-feminino--10---16-anos-",
            },
          },
          {
            label: {
              text: "Pijamas e Camisolas",
              url: "/moda-intima/infantil-menina-moda-intima/pijamas-e-camisolas",
            },
          },
          {
            label: {
              text: "Moda Íntima",
              url: "/moda-intima/infantil-menina-moda-intima?sort=release%3Adesc&filter.category-1=moda-intima&filter.category-2=infantil-menina-moda-intima&filter.idade=10-a-16-anos",
            },
          },
        ],
      },
      {
        label: {
          text: "Juvenil Masculino (10 - 16 anos)",
          url: "/infantil/juvenil-masculino--10---16-anos-",
        },
        children: [
          {
            label: {
              text: "Moletons",
              url: "/infantil/juvenil-masculino--10---16-anos-/moletons",
            },
          },
          {
            label: {
              text: "Casacos e Jaquetas",
              url: "/infantil/juvenil-masculino--10---16-anos-/casacos-e-jaquetas",
            },
          },
          {
            label: {
              text: "Camisetas e Regatas",
              url: "/infantil/juvenil-masculino--10---16-anos-/camisetas-e-regatas",
            },
          },
          {
            label: {
              text: "Bermudas e Shorts",
              url: "/infantil/juvenil-masculino--10---16-anos-/bermudas-e-shorts",
            },
          },
          {
            label: {
              text: "Calças",
              url: "/infantil/juvenil-masculino--10---16-anos-/calcas",
            },
          },
          {
            label: {
              text: "Camisas e Polos",
              url: "/infantil/juvenil-masculino--10---16-anos-/camisas-e-polos",
            },
          },
          {
            label: {
              text: "Jeans",
              url: "/jeans/juvenil---10---16-anos--jeans?sort=release%3Adesc&filter.category-1=jeans&filter.category-2=juvenil---10---16-anos--jeans&filter.genero=menino",
            },
          },
          {
            label: {
              text: "Moda Praia",
              url: "/infantil/juvenil-masculino--10---16-anos-/moda-praia",
            },
          },
          {
            label: {
              text: "Personagens",
              url: "/personagens?sort=release%3Adesc&filter.c=421&filter.category-2=juvenil-masculino--10---16-anos-",
            },
          },
          {
            label: {
              text: "Pijamas",
              url: "/moda-intima/infantil-menino-moda-intima/pijamas",
            },
          },
          {
            label: {
              text: "Moda Íntima",
              url: "/moda-intima/infantil-menino-moda-intima?sort=release%3Adesc&filter.category-1=moda-intima&filter.category-2=infantil-menino-moda-intima&filter.idade=10-a-16-anos",
            },
          },
        ],
      },
    ],
  },
  {
    label: {
      text: "Plus Size",
      url: "/plus-size",
    },
    children: [
      {
        label: {
          text: "Plus Size Feminino ",
          url: "/plus-size/feminino-plus-size",
        },
        children: [
          {
            label: {
              text: "Moletons",
              url: "/plus-size/feminino-plus-size/moletons",
            },
          },
          {
            label: {
              text: "Casacos e Jaquetas",
              url: "/plus-size/feminino-plus-size/casacos-e-jaquetas",
            },
          },
          {
            label: {
              text: "Cardigans e Suéteres",
              url: "/plus-size/feminino-plus-size/cardigans-e-sueteres",
            },
          },
          {
            label: {
              text: "Blusas",
              url: "/plus-size/feminino-plus-size/blusas",
            },
          },
          {
            label: {
              text: "Vestidos e Macacões 💫",
              url: "/plus-size/feminino-plus-size/vestidos-e-macacoes",
            },
          },
          {
            label: {
              text: "Calças",
              url: "/plus-size/feminino-plus-size/calcas",
            },
          },
          {
            label: {
              text: "Shorts e Bermudas",
              url: "/plus-size/feminino-plus-size/shorts-e-bermudas",
            },
          },
          {
            label: {
              text: "Saias",
              url: "/plus-size/feminino-plus-size/saias",
            },
          },
          {
            label: {
              text: "Camisas",
              url: "/plus-size/feminino-plus-size/camisas",
            },
          },
          {
            label: {
              text: "Jeans",
              url: "/jeans/feminino-plus-size-jeans",
            },
          },
          {
            label: {
              text: "Esporte e Fitness",
              url: "/esporte/esporte-plus-feminino",
            },
          },
          {
            label: {
              text: "Moda Praia",
              url: "/plus-size/feminino-plus-size/moda-praia",
            },
          },
        ],
      },
      {
        label: {
          text: "Moda Íntima Feminina",
          url: "/moda-intima/feminino-plus-size-moda-intima",
        },
        children: [
          {
            label: {
              text: "Sutiãs",
              url: "/moda-intima/feminino-plus-size-moda-intima/sutias",
            },
          },
          {
            label: {
              text: "Calcinhas",
              url: "/moda-intima/feminino-plus-size-moda-intima/calcinhas",
            },
          },
          {
            label: {
              text: "Pijamas",
              url: "/moda-intima/feminino-plus-size-moda-intima/pijamas-feminino",
            },
          },
        ],
      },
      {
        label: {
          text: "Plus Size Masculino ",
          url: "/plus-size/masculino-plus-size",
        },
        children: [
          {
            label: {
              text: "Moletons",
              url: "/plus-size/masculino-plus-size/moletons",
            },
          },
          {
            label: {
              text: "Casacos e Jaquetas",
              url: "/plus-size/masculino-plus-size/casacos-e-jaquetas",
            },
          },
          {
            label: {
              text: "Suéteres e Tricôs",
              url: "/plus-size/masculino-plus-size/sueteres-e-tricos",
            },
          },
          {
            label: {
              text: "Camisetas",
              url: "/plus-size/masculino-plus-size/camisetas",
            },
          },
          {
            label: {
              text: "Calças",
              url: "/plus-size/masculino-plus-size/calcas",
            },
          },
          {
            label: {
              text: "Polos",
              url: "/plus-size/masculino-plus-size/polos",
            },
          },
          {
            label: {
              text: "Shorts e Bermudas",
              url: "/plus-size/masculino-plus-size/shorts-e-bermudas",
            },
          },
          {
            label: {
              text: "Regatas",
              url: "/plus-size/masculino-plus-size/regatas",
            },
          },
          {
            label: {
              text: "Camisas",
              url: "/plus-size/masculino-plus-size/camisas",
            },
          },
          {
            label: {
              text: "Jeans",
              url: "/jeans/masculino-plus-size-jeans",
            },
          },
          {
            label: {
              text: "Esporte e Fitness",
              url: "/esporte/esporte-plus-masculino",
            },
          },
          {
            label: {
              text: "Personagens",
              url: "/personagens?sort=release%3Adesc&filter.c=421&filter.category-2=masculino-plus-size",
            },
          },
          {
            label: {
              text: "Moda Praia",
              url: "/plus-size/masculino-plus-size/surf-e-praia",
            },
          },
        ],
      },
      {
        label: {
          text: "Moda Íntima Masculino",
          url: "/moda-intima/masculino-plus-size-moda-intima",
        },
        children: [
          {
            label: {
              text: "Cuecas e Samba Canção",
              url: "/moda-intima/masculino-plus-size-moda-intima/cuecas-e-samba-cancao",
            },
          },
          {
            label: {
              text: "Pijamas",
              url: "/moda-intima/masculino-plus-size-moda-intima/pijamas",
            },
          },
        ],
      },
    ],
  },
  {
    label: {
      text: "Calçados",
      url: "/calcados",
    },
    children: [
      {
        label: {
          text: "Feminino",
          url: "/calcados/feminino-calcados",
        },
        children: [
          {
            label: {
              text: "Tênis",
              url: "/calcados/feminino-calcados/tenis",
            },
          },
          {
            label: {
              text: "Chinelos feminino",
              url: "/calcados/feminino-calcados/chinelos-feminino",
            },
          },
          {
            label: {
              text: "Sandálias",
              url: "/calcados/feminino-calcados/sandalias",
            },
          },
          {
            label: {
              text: "Mocassim",
              url: "/calcados/feminino-calcados/mocassim",
            },
          },
          {
            label: {
              text: "Rasteirinhas",
              url: "/calcados/feminino-calcados/rasteirinhas",
            },
          },
          {
            label: {
              text: "Sapatilhas",
              url: "/calcados/feminino-calcados/sapatilhas",
            },
          },
          {
            label: {
              text: "Scarpin",
              url: "/calcados/feminino-calcados/scarpin",
            },
          },
          {
            label: {
              text: "Mule",
              url: "/calcados/feminino-calcados/mule",
            },
          },
          {
            label: {
              text: "Tamancos",
              url: "/calcados/feminino-calcados/tamancos",
            },
          },
          {
            label: {
              text: "Botas",
              url: "/calcados/feminino-calcados/botas",
            },
          },
        ],
      },
      {
        label: {
          text: "Masculino",
          url: "/calcados/masculino-calcados",
        },
        children: [
          {
            label: {
              text: "Tênis",
              url: "/calcados/masculino-calcados/tenis",
            },
          },
          {
            label: {
              text: "Sapatênis",
              url: "/calcados/masculino-calcados/sapatenis",
            },
          },
          {
            label: {
              text: "Sapato social",
              url: "/calcados/masculino-calcados/sapato-social",
            },
          },
          {
            label: {
              text: "Chinelos e sandálias",
              url: "/calcados/masculino-calcados/chinelos-e-sandalias",
            },
          },
          {
            label: {
              text: "Mocassim",
              url: "/calcados/masculino-calcados/mocassim",
            },
          },
          {
            label: {
              text: "Chuteira",
              url: "/calcados/masculino-calcados/chuteira",
            },
          },
          {
            label: {
              text: "Botas",
              url: "/calcados/masculino-calcados/botas",
            },
          },
        ],
      },
      {
        label: {
          text: "Meninas",
          url: "/calcados/meninas-calcados",
        },
        children: [
          {
            label: {
              text: "Chinelos",
              url: "/calcados/meninas-calcados/chinelos",
            },
          },
          {
            label: {
              text: "Sandálias",
              url: "/calcados/meninas-calcados/sandalias",
            },
          },
          {
            label: {
              text: "Tênis",
              url: "/calcados/meninas-calcados/tenis",
            },
          },
          {
            label: {
              text: "Botas",
              url: "/calcados/meninas-calcados/botas",
            },
          },
        ],
      },
      {
        label: {
          text: "Meninos",
          url: "/calcados/meninos",
        },
        children: [
          {
            label: {
              text: "Chinelos",
              url: "/calcados/meninos-calcados/chinelos",
            },
          },
          {
            label: {
              text: "Chuteira",
              url: "/calcados/meninos-calcados/chuteira",
            },
          },
          {
            label: {
              text: "Tênis",
              url: "/calcados/meninos-calcados/tenis-meninos",
            },
          },
          {
            label: {
              text: "Sandálias e papetes",
              url: "/calcados/meninos-calcados/sandalias-e-papetes",
            },
          },
          {
            label: {
              text: "Botas",
              url: "/calcados/meninos-calcados/botas",
            },
          },
        ],
      },
      {
        label: {
          text: "Bebês",
          url: "/calcados/bebes-calcados",
        },
        children: [
          {
            label: {
              text: "Chinelos",
              url: "/calcados/bebes-calcados/chinelos",
            },
          },
          {
            label: {
              text: "Sandálias",
              url: "/calcados/bebes-calcados/sandalias",
            },
          },
          {
            label: {
              text: "Tênis",
              url: "/calcados/bebes-calcados/tenis",
            },
          },
          {
            label: {
              text: "Botas",
              url: "/calcados/bebes-calcados/botas",
            },
          },
        ],
      },
      {
        label: {
          text: "Marcas",
          url: "/calcados",
        },
        children: [
          {
            label: {
              text: "Beira Rio",
              url: "/beira-rio",
            },
          },
          {
            label: {
              text: "Dakota",
              url: "/dakota",
            },
          },
          {
            label: {
              text: "Donatta",
              url: "/donatta",
            },
          },
          {
            label: {
              text: "Havaianas",
              url: "/havaianas",
            },
          },
          {
            label: {
              text: "Ipanema",
              url: "/ipanema",
            },
          },
          {
            label: {
              text: "Lacoste",
              url: "/lacoste",
            },
          },
          {
            label: {
              text: "Moleca",
              url: "/moleca",
            },
          },
          {
            label: {
              text: "Nike",
              url: "/nike",
            },
          },
          {
            label: {
              text: "Olympikus",
              url: "/olympikus",
            },
          },
          {
            label: {
              text: "Piccadilly",
              url: "/piccadilly",
            },
          },
          {
            label: {
              text: "Ramarim",
              url: "/ramarim",
            },
          },
          {
            label: {
              text: "Rider",
              url: "/rider",
            },
          },
          {
            label: {
              text: "Usaflex",
              url: "/usaflex",
            },
          },
          {
            label: {
              text: "Vizzano",
              url: "/vizzano",
            },
          },
          {
            label: {
              text: "Zaxy",
              url: "/zaxy",
            },
          },
          {
            label: {
              text: "Topper",
              url: "/topper",
            },
          },
        ],
      },
    ],
  },
  {
    label: {
      text: "Casa",
      url: "/casa",
    },
    children: [
      {
        label: {
          text: "Cama",
          url: "/casa/cama?sort=release%3Adesc",
        },
        children: [
          {
            label: {
              text: "Colchas",
              url: "/casa/cama/colchas",
            },
          },
          {
            label: {
              text: "Jogos de Cama",
              url: "/casa/cama/jogos-de-cama",
            },
          },
          {
            label: {
              text: "Lençol",
              url: "/casa/cama/lencol",
            },
          },
          {
            label: {
              text: "Travesseiros",
              url: "/casa/cama/travesseiros",
            },
          },
          {
            label: {
              text: "Fronhas",
              url: "/casa/cama/fronhas",
            },
          },
          {
            label: {
              text: "Porta Travesseiro",
              url: "/casa/cama/porta-travesseiro",
            },
          },
          {
            label: {
              text: "Protetores e Capas",
              url: "/casa/cama/protetores-e-capas",
            },
          },
          {
            label: {
              text: "Cobertores e Mantas",
              url: "/casa/cama/cobertores-e-mantas",
            },
          },
        ],
      },
      {
        label: {
          text: "Mesa",
          url: "/casa/mesa",
        },
        children: [
          {
            label: {
              text: "Toalhas de Mesa",
              url: "/casa/mesa/toalhas-de-mesa",
            },
          },
          {
            label: {
              text: "Pano de Copa",
              url: "/casa/mesa/pano-de-copa",
            },
          },
          {
            label: {
              text: "Lugar Americano",
              url: "/casa/mesa/acessorios",
            },
          },
        ],
      },
      {
        label: {
          text: "Decoração",
          url: "/casa/decoracao",
        },
        children: [
          {
            label: {
              text: "Mantas para Sofás",
              url: "/casa/decoracao/mantas-para-sofas",
            },
          },
          {
            label: {
              text: "Almofadas",
              url: "/casa/decoracao/almofadas",
            },
          },
          {
            label: {
              text: "Capas para Almofadas",
              url: "/casa/decoracao/capas-para-almofadas",
            },
          },
          {
            label: {
              text: "Capas para Sofás",
              url: "/casa/decoracao/capas-para-sofas",
            },
          },
        ],
      },
      {
        label: {
          text: "Banho",
          url: "/casa/banho",
        },
        children: [
          {
            label: {
              text: "Roupão",
              url: "/casa/banho/roupao",
            },
          },
          {
            label: {
              text: "Toalhas",
              url: "/casa/banho/toalhas",
            },
          },
          {
            label: {
              text: "Tapetes",
              url: "/casa/banho/tapetes",
            },
          },
        ],
      },
      {
        label: {
          text: "Tapetes",
          url: "/casa/tapetes",
        },
        children: [
          {
            label: {
              text: "Sala e Quarto",
              url: "/casa/tapetes/sala-e-quarto",
            },
          },
          {
            label: {
              text: "Capachos",
              url: "/casa/tapetes/capachos",
            },
          },
          {
            label: {
              text: "Cozinha",
              url: "/casa/tapetes/cozinha",
            },
          },
          {
            label: {
              text: "Passadeira",
              url: "/casa/tapetes/passadeira",
            },
          },
          {
            label: {
              text: "Tapetinhos",
              url: "/casa/tapetes/tapetinhos",
            },
          },
        ],
      },
      {
        label: {
          text: "Cortinas",
          url: "/casa/cortinas",
        },
        children: [
          {
            label: {
              text: "Sala e Quarto",
              url: "/casa/cortinas/sala-e-quarto",
            },
          },
          {
            label: {
              text: "Black-Out",
              url: "/casa/cortinas/black-out",
            },
          },
          {
            label: {
              text: "Cozinha",
              url: "/casa/cortinas/cozinha",
            },
          },
          {
            label: {
              text: "Varão",
              url: "/casa/cortinas/varao",
            },
          },
        ],
      },
      {
        label: {
          text: "Infantil",
          url: "/casa/infantil",
        },
        children: [
          {
            label: {
              text: "Cama",
              url: "/casa/infantil/cama",
            },
          },
          {
            label: {
              text: "Banho",
              url: "/casa/infantil/banho",
            },
          },
          {
            label: {
              text: "Decoração",
              url: "/casa/infantil/decoracao",
            },
          },
        ],
      },
    ],
  },
  {
    label: {
      text: "Jeans",
      url: "/jeans",
    },
    children: [
      {
        label: {
          text: "Feminino",
          url: "/jeans/feminino-jeans",
        },
        children: [
          {
            label: {
              text: "Jaquetas e Parkas",
              url: "/jeans/feminino-jeans/jaquetas-e-parkas",
            },
          },
          {
            label: {
              text: "Calças",
              url: "/jeans/feminino-jeans/calcas",
            },
          },
          {
            label: {
              text: "Shorts e Bermudas",
              url: "/jeans/feminino-jeans/shorts-e-bermudas",
            },
          },
          {
            label: {
              text: "Vestido e Macacões",
              url: "/jeans/feminino-jeans/vestidos-e-macacoes",
            },
          },
          {
            label: {
              text: "Saias",
              url: "/jeans/feminino-jeans/saia",
            },
          },
          {
            label: {
              text: "Blusas e Camisas",
              url: "/jeans/feminino-jeans/blusas-e-camisas",
            },
          },
        ],
      },
      {
        label: {
          text: "Plus Size Feminino ",
          url: "/jeans/feminino-plus-size-jeans",
        },
        children: [
          {
            label: {
              text: "Calças",
              url: "/jeans/feminino-plus-size-jeans/calcas",
            },
          },
          {
            label: {
              text: "Bermudas, Shorts e Saias",
              url: "/jeans/feminino-plus-size-jeans/bermudas-shorts-e-saias",
            },
          },
          {
            label: {
              text: "Vestidos, Macacões e Tops",
              url: "/jeans/feminino-plus-size-jeans/vestidos-macacoes-e-tops",
            },
          },
        ],
      },
      {
        label: {
          text: "Masculino",
          url: "/jeans/masculino-jeans",
        },
        children: [
          {
            label: {
              text: "Calças",
              url: "/jeans/masculino-jeans/calcas",
            },
          },
          {
            label: {
              text: "Bermudas",
              url: "/jeans/masculino-jeans/bermudas",
            },
          },
        ],
      },
      {
        label: {
          text: "Plus Size Masculino ",
          url: "/jeans/masculino-plus-size-jeans",
        },
        children: [
          {
            label: {
              text: "Calças",
              url: "/jeans/masculino-plus-size-jeans/calcas",
            },
          },
          {
            label: {
              text: "Bermudas",
              url: "/jeans/masculino-plus-size-jeans/bermuda",
            },
          },
        ],
      },
      {
        label: {
          text: "Bebês (0-3 anos)",
          url: "/jeans/bebes--0---3-anos--jeans",
        },
        children: [
          {
            label: {
              text: "Calças",
              url: "/jeans/bebes--0---3-anos--jeans/calcas",
            },
          },
          {
            label: {
              text: "Shorts, Bermudas e Saias",
              url: "/jeans/bebes--0---3-anos--jeans/shorts-bermudas-e-saias",
            },
          },
          {
            label: {
              text: "Vestidos, Macacões e Tops",
              url: "/jeans/bebes--0---3-anos--jeans/vestidos-macacoes-e-tops",
            },
          },
        ],
      },
      {
        label: {
          text: "Infantil (4 - 8 anos)",
          url: "/jeans/infantil--4--8-anos--jeans",
        },
        children: [
          {
            label: {
              text: "Calças",
              url: "/jeans/infantil--4--8-anos--jeans/calcas",
            },
          },
          {
            label: {
              text: "Shorts, Bermudas e Saias",
              url: "/jeans/infantil--4--8-anos--jeans/shorts-bermudas-e-saias",
            },
          },
          {
            label: {
              text: "Vestido e Macacões",
              url: "/jeans/infantil--4--8-anos--jeans/vestidos-e-macacoes",
            },
          },
          {
            label: {
              text: "Tops e Jaquetas",
              url: "/jeans/infantil--4--8-anos--jeans/tops-e-jaquetas",
            },
          },
        ],
      },
      {
        label: {
          text: "Juvenil (10 - 16 anos)",
          url: "/jeans/juvenil---10---16-anos--jeans",
        },
        children: [
          {
            label: {
              text: "Calças",
              url: "/jeans/juvenil---10---16-anos--jeans/calcas",
            },
          },
          {
            label: {
              text: "Shorts, Bermudas e Saias",
              url: "/jeans/juvenil---10---16-anos--jeans/shorts-bermudas-e-saias",
            },
          },
          {
            label: {
              text: "Vestido e Macacões",
              url: "/jeans/juvenil---10---16-anos--jeans/vestidos-e-macacoes",
            },
          },
          {
            label: {
              text: "Tops e Jaquetas",
              url: "/jeans/juvenil---10---16-anos--jeans/tops-e-jaqueta",
            },
          },
        ],
      },
    ],
  },
  {
    label: {
      text: "Básicos",
      url: "/basicos",
    },
    children: [
      {
        label: {
          text: "Feminino",
          url: "/basicos/feminino",
        },
      },
      {
        label: {
          text: "Masculino",
          url: "/basicos/masculino",
        },
      },
      {
        label: {
          text: "Infantil",
          url: "/basicos/infantil",
        },
      },
      {
        label: {
          text: "Plus Size",
          url: "/basicos/plus-size",
        },
      },
    ],
  },
  {
    label: {
      text: "Esporte",
      url: "/esporte",
    },
    children: [
      {
        label: {
          text: "Feminino",
          url: "/esporte/esporte-feminino",
        },
        children: [
          {
            label: {
              text: "Casacos e Jaquetas",
              url: "/esporte/esporte-feminino/casacos-e-jaquetas",
            },
          },
          {
            label: {
              text: "Blusas e Regatas",
              url: "/esporte/esporte-feminino/blusas-e-regatas",
            },
          },
          {
            label: {
              text: "Shorts e Bermudas",
              url: "/esporte/esporte-feminino/shorts-e-bermudas",
            },
          },
          {
            label: {
              text: "Tops",
              url: "/esporte/esporte-feminino/tops",
            },
          },
          {
            label: {
              text: "Calças e Leggings",
              url: "/esporte/esporte-feminino/calcas-e-leggings",
            },
          },
          {
            label: {
              text: "Macacões",
              url: "/esporte/esporte-feminino/macacoes",
            },
          },
        ],
      },
      {
        label: {
          text: "Masculino",
          url: "/esporte/esporte-masculino",
        },
        children: [
          {
            label: {
              text: "Casacos e Jaquetas",
              url: "/esporte/esporte-masculino/casacos-e-jaquetas",
            },
          },
          {
            label: {
              text: "Camisetas, Polos e Regatas",
              url: "/esporte/esporte-masculino/camisetas-polos-e-regatas",
            },
          },
          {
            label: {
              text: "Shorts e Bermudas",
              url: "/esporte/esporte-masculino/shorts-e-bermudas",
            },
          },
          {
            label: {
              text: "Calças",
              url: "/esporte/esporte-masculino/calcas",
            },
          },
        ],
      },
      {
        label: {
          text: "Plus Size Feminino",
          url: "/esporte/esporte-plus-feminino",
        },
        children: [
          {
            label: {
              text: "Blusas e Regatas",
              url: "/esporte/esporte-plus-feminino/blusas-e-regatas",
            },
          },
          {
            label: {
              text: "Shorts e Bermudas",
              url: "/esporte/esporte-plus-feminino/shorts-e-bermudas",
            },
          },
          {
            label: {
              text: "Tops",
              url: "/esporte/esporte-plus-feminino/tops",
            },
          },
          {
            label: {
              text: "Calças e Leggings",
              url: "/esporte/esporte-plus-feminino/calcas-e-leggings",
            },
          },
        ],
      },
      {
        label: {
          text: "Plus Size Masculino ",
          url: "/esporte/esporte-plus-masculino",
        },
        children: [
          {
            label: {
              text: "Casacos e Jaquetas",
              url: "/esporte/esporte-plus-masculino/casacos-e-jaquetas",
            },
          },
          {
            label: {
              text: "Camisetas e Regatas",
              url: "/esporte/esporte-plus-masculino/camisetas-e-regatas",
            },
          },
          {
            label: {
              text: "Shorts e Bermudas",
              url: "/esporte/esporte-plus-masculino/shorts-e-bermudas",
            },
          },
          {
            label: {
              text: "Calças",
              url: "/esporte/esporte-masculino/calcas",
            },
          },
        ],
      },
    ],
  },
  {
    label: {
      text: "Relógios",
      url: "/relogios",
    },
    children: [
      {
        label: {
          text: "Femininos",
          url: "/relogios/femininos",
        },
      },
      {
        label: {
          text: "Masculinos",
          url: "/relogios/masculinos",
        },
      },
      {
        label: {
          text: "Marcas",
          url: "/condor",
        },
        children: [
          {
            label: {
              text: "Condor",
              url: "/condor",
            },
          },
          {
            label: {
              text: "Lince",
              url: "/lince",
            },
          },
          {
            label: {
              text: "Orient",
              url: "/orient",
            },
          },
          {
            label: {
              text: "X Watch",
              url: "/x-watch",
            },
          },
        ],
      },
    ],
  },
  {
    label: {
      text: "Beleza",
      url: "/perfumes",
    },
    children: [
      {
        label: {
          text: "Perfumes",
          url: "/perfumes",
        },
        children: [
          {
            label: {
              text: "Feminino",
              url: "/perfumes/femininos",
            },
          },
          {
            label: {
              text: "Masculino",
              url: "/perfumes/masculinos",
            },
          },
        ],
      },
      {
        label: {
          text: "Marcas",
          url: "/fiorucci",
        },
        children: [
          {
            label: {
              text: "Fiorucci",
              url: "/fiorucci",
            },
          },
          {
            label: {
              text: "La Rive",
              url: "/la-rive",
            },
          },
          {
            label: {
              text: "Phytoderm",
              url: "/phytoderm",
            },
          },
        ],
      },
    ],
  },
  {
    label: {
      text: "Moda Íntima",
      url: "/moda-intima",
    },
    children: [
      {
        label: {
          text: "Feminino",
          url: "https://www.lojastorra.com.br/moda-intima/feminino",
        },
        children: [
          {
            label: {
              text: "Calcinhas",
              url: "/moda-intima/feminino/calcinhas",
            },
          },
          {
            label: {
              text: "Sutiãs",
              url: "/moda-intima/feminino/sutias",
            },
          },
          {
            label: {
              text: "Camisolas",
              url: "/moda-intima/feminino/camisolas",
            },
          },
          {
            label: {
              text: "Pijamas",
              url: "https://www.lojastorra.com.br/moda-intima/feminino/pijamas",
            },
          },
          {
            label: {
              text: "Cintas e Modeladores",
              url: "/moda-intima/feminino/cintas-e-modeladores",
            },
          },
          {
            label: {
              text: "Meias",
              url: "/moda-intima/feminino/meias",
            },
          },
          {
            label: {
              text: "Meia Calça",
              url: "/moda-intima/feminino/meia-calca",
            },
          },
          {
            label: {
              text: "Moda Praia",
              url: "/feminino/moda-praia",
            },
          },
        ],
      },
      {
        label: {
          text: "Plus Size Feminino",
          url: "/moda-intima/feminino-plus-size-moda-intima",
        },
        children: [
          {
            label: {
              text: "Calcinhas",
              url: "/moda-intima/feminino-plus-size-moda-intima/calcinhas",
            },
          },
          {
            label: {
              text: "Sutiãs",
              url: "/moda-intima/feminino-plus-size-moda-intima/sutias",
            },
          },
          {
            label: {
              text: "Camisolas",
              url: "/moda-intima/feminino-plus-size-moda-intima/camisolas",
            },
          },
          {
            label: {
              text: "Pijamas",
              url: "/moda-intima/feminino-plus-size-moda-intima/pijamas-feminino",
            },
          },
          {
            label: {
              text: "Moda Praia",
              url: "/plus-size/feminino-plus-size/moda-praia",
            },
          },
        ],
      },
      {
        label: {
          text: "Masculino",
          url: "/moda-intima/masculino",
        },
        children: [
          {
            label: {
              text: "Cuecas e Samba Canção",
              url: "/moda-intima/masculino/cuecas-e-samba-cancao",
            },
          },
          {
            label: {
              text: "Meias",
              url: "/moda-intima/masculino/meias",
            },
          },
          {
            label: {
              text: "Pijamas",
              url: "/moda-intima/masculino/pijamas",
            },
          },
          {
            label: {
              text: "Moda Praia",
              url: "/masculino/surf-e-praia",
            },
          },
        ],
      },
      {
        label: {
          text: "Plus Size Masculino",
          url: "/moda-intima/masculino-plus-size-moda-intima",
        },
        children: [
          {
            label: {
              text: "Cuecas e Samba Canção",
              url: "/moda-intima/masculino-plus-size-moda-intima/cuecas-e-samba-cancao",
            },
          },
          {
            label: {
              text: "Pijamas",
              url: "/moda-intima/masculino-plus-size-moda-intima/pijamas",
            },
          },
          {
            label: {
              text: "Moda Praia",
              url: "/plus-size/masculino-plus-size/surf-e-praia",
            },
          },
        ],
      },
      {
        label: {
          text: "Infantil Menina",
          url: "/moda-intima/infantil-menina-moda-intima",
        },
        children: [
          {
            label: {
              text: "Moda Íntima",
              url: "/moda-intima/infantil-menina-moda-intima/moda-intima",
            },
          },
          {
            label: {
              text: "Pijamas e Camisolas",
              url: "/moda-intima/infantil-menina-moda-intima/pijamas-e-camisolas",
            },
          },
          {
            label: {
              text: "Conjuntos",
              url: "/moda-intima/infantil-menina-moda-intima/conjuntos",
            },
          },
          {
            label: {
              text: "Meias",
              url: "/moda-intima/infantil-menina-moda-intima/meias",
            },
          },
          {
            label: {
              text: "Moda Praia",
              url: "/infantil/meninas--4---8-anos-/moda-praia",
            },
          },
        ],
      },
      {
        label: {
          text: "Infantil Menino",
          url: "/moda-intima/infantil-menino-moda-intima",
        },
        children: [
          {
            label: {
              text: "Cuecas",
              url: "/moda-intima/infantil-menino-moda-intima/cuecas",
            },
          },
          {
            label: {
              text: "Meias",
              url: "/moda-intima/infantil-menino-moda-intima/meias",
            },
          },
          {
            label: {
              text: "Pijamas",
              url: "/moda-intima/infantil-menino-moda-intima/pijamas",
            },
          },
          {
            label: {
              text: "Moda Praia",
              url: "/infantil/meninas--4---8-anos-/moda-praia",
            },
          },
        ],
      },
    ],
  },
  {
    label: {
      text: "Personagens",
      url: "/personagens",
    },
    children: [
      {
        children: [
          {
            label: {
              text: "Infantil",
              url: "/personagens/infantil-personagens",
            },
          },
          {
            label: {
              text: "Feminino",
              url: "/personagens/feminino-personagens",
            },
          },
          {
            label: {
              text: "Masculino",
              url: "/personagens/masculino-personagens",
            },
          },
          {
            label: {
              text: "Plus Size",
              url: "/1999?PS=30&map=productClusterIds&O=&sort=release%3Adesc&page=1",
            },
          },
          {
            label: {
              text: "Casa",
              url: "/personagens/casa-personagens",
            },
          },
          {
            label: {
              text: "Calçados",
              url: "/personagens/calcados-personagens",
            },
          },
          {
            label: {
              text: "Moda Íntima",
              url: "/personagens/moda-intima-personagens",
            },
          },
          {
            label: {
              text: "Acessórios",
              url: "/personagens/acessorios-personagens",
            },
          },
        ],
      },
      {
        label: {
          text: "Mundos",
          url: "/disney",
        },
        children: [
          {
            label: {
              text: "Disney",
              url: "/disney",
            },
          },
          {
            label: {
              text: "Marvel",
              url: "/marvel",
            },
          },
          {
            label: {
              text: "DC",
              url: "/dc",
            },
          },
          {
            label: {
              text: "Lol Surprise",
              url: "/lol-surprise",
            },
          },
          {
            label: {
              text: "Hello Kitty",
              url: "/hello-kitty",
            },
          },
          {
            label: {
              text: "Looney Tunes",
              url: "/looney-tunes",
            },
          },
          {
            label: {
              text: "Cartoon Network",
              url: "/cartoon-network",
            },
          },
        ],
      },
      {
        label: {
          text: "Personagens Favoritos",
          url: "/mickey",
        },
        children: [
          {
            label: {
              text: "Mickey",
              url: "/mickey",
            },
          },
          {
            label: {
              text: "Minnie",
              url: "/minnie",
            },
          },
          {
            label: {
              text: "Batman",
              url: "/batman",
            },
          },
          {
            label: {
              text: "Capitão América",
              url: "/capitao-america",
            },
          },
          {
            label: {
              text: "Homem Aranha",
              url: "/homem-aranha",
            },
          },
          {
            label: {
              text: "Hulk",
              url: "/hulk",
            },
          },
          {
            label: {
              text: "Sonic",
              url: "/sonic",
            },
          },
          {
            label: {
              text: "Lilo Stitch",
              url: "/lilo-stitch",
            },
          },
          {
            label: {
              text: "Pernalonga",
              url: "/pernalonga",
            },
          },
          {
            label: {
              text: "As Meninas Superpoderosas",
              url: "/meninas-superpoderosas",
            },
          },
          {
            label: {
              text: "Marie",
              url: "/marie",
            },
          },
          {
            label: {
              text: "Rei Leão",
              url: "/rei-leao",
            },
          },
          {
            label: {
              text: "Rick e Morty",
              url: "/rick-and-morty",
            },
          },
        ],
      },
    ],
  },
  {
    label: {
      text: "Outlet",
      url: "/outlet",
      highlightType: "outlet",
    },
  },
];
