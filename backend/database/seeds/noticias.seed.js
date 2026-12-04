const noticiasIniciais = [
  {
    titulo: "Gatinhas recebem vacina antirrábica",
    titulo_destaque: "Gatinhas e a branquinha recebem vacina antirrábica",
    foto: "/images/noticias/gatinha-laranja.png",
    resumo:
      "As gatinhas e a cachorra branquinha do campus receberam a vacina antirrábica! Com o apoio da professora Diana Braga, seguimos cuidando da saúde e do bem-estar dos nossos animais.",
    noticia:
      "As gatinhas do campus receberam a vacina antirrábica! Com o apoio da professora Diana Braga, seguimos cuidando da saúde e do bem-estar dos nossos animais.",
    data: "2026-11-07",
    tipo: "Saúde",
  },
  {
    titulo: "Gatinhas protegidas com a vacina V4",
    titulo_destaque: null,
    foto: "/images/noticias/vacina-v4.png",
    resumo:
      "Laranjinha e Paçoquinha receberam a vacina V4, reforçando a proteção contra quatro doenças felinas.",
    noticia:
      "Laranjinha e Paçoquinha receberam a vacina V4, reforçando a proteção contra quatro doenças felinas.",
    data: "2026-08-28",
    tipo: "Saúde",
  },
  {
    titulo: "Filhotes da Branquinha já foram adotados",
    titulo_destaque: null,
    foto: "/images/noticias/filhotes-branquinha.png",
    resumo:
      "Os três filhotes da Branquinha já foram adotados! Uma nova etapa de cuidado, segurança e carinho para os pequenos.",
    noticia:
      "Os três filhotes da Branquinha já foram adotados! Uma nova etapa de cuidado, segurança e carinho para os pequenos.",
    data: "2026-08-11",
    tipo: "Adoção",
  },
  {
    titulo: "Uma despedida para Caramelinha",
    titulo_destaque: null,
    foto: "/images/noticias/caramelinha.png",
    resumo:
      "Nos despedimos da Caramelinha, que não resistiu à cinomose. Sua história reforça a importância do cuidado e da vacinação.",
    noticia:
      "Nos despedimos da Caramelinha, que não resistiu à cinomose. Sua história reforça a importância do cuidado e da vacinação.",
    data: "2026-07-15",
    tipo: "Homenagem",
  },
  {
    titulo: "Branquinha: cuidados após a cirurgia",
    titulo_destaque: null,
    foto: "/images/noticias/branquinha.png",
    resumo:
      "Após a cirurgia, Branquinha precisou de repouso e lares temporários. A comunidade se mobilizou para ajudar na recuperação.",
    noticia:
      "Após a cirurgia, Branquinha precisou de repouso e lares temporários. A comunidade se mobilizou para ajudar na recuperação.",
    data: "2026-06-28",
    tipo: "Saúde",
  },
];

const titulosAntigos = [
  "Resgate bem-sucedido no centro de Quixadá",
  "Feira de Adoção no Campus UFC foi um sucesso",
  "História de Sucesso: Max encontra um lar",
  "Campanha de vacinação beneficia 40 animais",
  "Novo abrigo: expansão das instalações",
];

export async function seedNoticias(pool) {
  await pool.query("DELETE FROM noticias WHERE titulo = ANY($1::text[])", [
    titulosAntigos,
  ]);

  for (const noticia of noticiasIniciais) {
    await pool.query(
      `INSERT INTO noticias (
        titulo, titulo_destaque, foto, resumo, noticia, data, tipo
      )
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT (titulo) DO UPDATE SET
         titulo_destaque = EXCLUDED.titulo_destaque,
         foto = EXCLUDED.foto,
         resumo = EXCLUDED.resumo,
         noticia = EXCLUDED.noticia,
         data = EXCLUDED.data,
         tipo = EXCLUDED.tipo`,
      [
        noticia.titulo,
        noticia.titulo_destaque,
        noticia.foto,
        noticia.resumo,
        noticia.noticia,
        noticia.data,
        noticia.tipo,
      ],
    );
  }
}
