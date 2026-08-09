import { Service, Project, Testimonial, PricingPlan, FaqItem } from '../types';

export const companyInfo = {
  name: "PROTOCOLO",
  tagline: "Disciplina que se mede. Nutrição e treino sem achismos.",
  description: "O aplicativo completo para gestão de dieta com substituições ativas, progressão de cargas com RPE, volume semanal de séries e geração de relatórios biológicos em PDF.",
  email: "contato@protocoloapp.com.br",
  phone: "+55 (11) 97102-8820",
  address: "São Paulo, SP - Brasil",
  stats: [
    { label: "Aderência Média dos Atletas", value: "94%" },
    { label: "Relatórios PDF Exportados", value: "+120k" },
    { label: "Alimentos & Substituições", value: "+8.500" },
    { label: "Avaliação dos Usuários", value: "4.9 ★" },
  ],
};

export const servicesData: Service[] = [
  {
    id: "nutricao-substituicoes",
    title: "Plano Nutricional & Substituições Ativas",
    description: "Controle preciso de calorias, proteínas, carboidratos e gorduras com cálculo de equivalência alimentar em tempo real.",
    detailedInfo: "Monte cardápios personalizados e troque alimentos mantendo o aporte proteico e calórico idêntico. O sistema calcula a gramagem exata para substituições sem quebrar sua dieta.",
    iconName: "Apple",
    badge: "Mais Utilizado",
    features: [
      "Substituição automática mantendo macros idênticos",
      "Cálculo de metas biológicas (Cutting, Bulking, Recomposição)",
      "Gestão de estoque mensal e reposição quinzena de alimentos",
      "Aviso de restrições e alergias alimentares registradas"
    ]
  },
  {
    id: "treinos-cargas",
    title: "Divisão de Treino & Progressão RPE",
    description: "Fichas de treino divididas em A/B/C/D com acompanhamento fino de séries, repetições e escala de esforço (RPE).",
    detailedInfo: "Registe cada carga utilizada, repetições efetuadas e a taxa de esforço percebido (RPE 7 a 9). Acompanhe a curva de evolução da força e variações percentuais treino a treino.",
    iconName: "Dumbbell",
    badge: "Foco em Performance",
    features: [
      "Divisão semanal de treino personalizável (A / B / C / D)",
      "Registro de RPE, carga (kg) e repetições reais",
      "Histórico de variação de carga por exercício (% de evolução)",
      "Monitoramento de cardio leve e pós-treino embutido"
    ]
  },
  {
    id: "volume-semanal",
    title: "Volume Semanal por Grupo Muscular",
    description: "Métricas consolidadas do número de séries semanais para hipertrofia com meta inteligente (10 a 20 séries/semana).",
    detailedInfo: "Visualize o total de séries diretas efetuadas para Peito, Costas, Deltoides, Tríceps, Bíceps, Quadríceps e Posterior. Evite overreaching e otimize o estímulo hipertrófico.",
    iconName: "BarChart3",
    badge: "Ciência do Treino",
    features: [
      "Contagem automática de séries ativas semanais por músculo",
      "Indicadores de zona ótima de estímulo hipertrófico",
      "Análise visual de simetria e volume acumulado",
      "Ajustes de agenda sem perder o histórico anterior"
    ]
  },
  {
    id: "relatorio-pdf",
    title: "Dossiê & Relatórios em PDF Exportáveis",
    description: "Gere relatórios biológicos profissionais de 2 páginas com histórico de aderência, dieta e progressão para nutricionistas e personals.",
    detailedInfo: "Exporte em segundos um documento limpo e legível contendo dados do atleta, ofensivas ininterruptas, tabela de cardápio, fichas de treino e evolução de medidas corporais.",
    iconName: "FileText",
    badge: "Relatório Completo",
    features: [
      "Exportação em PDF de alta qualidade formatada para impressão",
      "Resumo de ofensiva de treino e dieta (dias ininterruptos)",
      "Histórico de medidas corporais (cintura, braço, tórax, peso)",
      "Recomendações técnicas e orientações finais"
    ]
  },
  {
    id: "ofensivas-conquistas",
    title: "Ofensivas & Gamificação com Conquistas",
    description: "Sistema de medalhas e contadores de dias seguidos para manter a consistência inabalável no processo.",
    detailedInfo: "Transforme a rotina em conquistas mensuráveis. Desbloqueie insígnias de consistência na dieta, treinos cumpridos e medições de progresso sem enrolação.",
    iconName: "Trophy",
    features: [
      "Contadores de Ofensiva (Dieta e Treino)",
      "Trilhas de conquistas e medalhas com barras de progresso",
      "Acompanhamento corporal com registros fotográficos e biométricos",
      "Lembretes e notificações acionáveis para hábitos"
    ]
  },
  {
    id: "compras-estoque",
    title: "Lista de Compras & Análise de Estoque",
    description: "Agrupamento automático de insumos para feira e mercado, divididos por Proteínas, Carboidratos e Fibras.",
    detailedInfo: "Saiba exatamente quantos quilos de frango, carne bovina, arroz integral, ovos e frutas você precisa comprar para a semana ou mês. Sem desperdício.",
    iconName: "ShoppingCart",
    features: [
      "Cálculo de peso bruto x cozido de alimentos",
      "Categorização por Proteína, Carboidrato e Micronutrientes",
      "Modo feira/mercado com checkboxes de conferência rápida",
      "Aba de Análise Científica e Reposição Quinzena"
    ]
  }
];

export const projectsData: Project[] = [
  {
    id: "tela-relatorio-pdf",
    title: "Relatório Biológico & Dossiê em PDF",
    category: "Relatórios & Exportação",
    description: "Documento oficial exportado pelo app com histórico de aderência, cardápio ativo, cargas de treino e evolução física.",
    image: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?q=80&w=1200&auto=format&fit=crop",
    tags: ["Relatório PDF", "Aderência", "RPE", "Histórico de Cargas"],
    metrics: "+120 mil relatórios gerados para atletas",
    link: "#"
  },
  {
    id: "tela-perfil-conquistas",
    title: "Perfil do Atleta & Trilhas de Conquistas",
    category: "Gamificação & Medidas",
    description: "Painel de conquistas, medalhas desbloqueáveis e contadores de ofensivas ininterruptas de dieta e treino.",
    image: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=1200&auto=format&fit=crop",
    tags: ["Conquistas", "Ofensivas", "Medidas Corporais", "Gamificação"],
    metrics: "94% de retenção e consistência dos usuários",
    link: "#"
  },
  {
    id: "tela-compras-estoque",
    title: "Estoque Mensal & Lista de Compras",
    category: "Nutrição & Mercado",
    description: "Organização automatizada do estoque de alimentos, separando ovos, carnes, tubérculos e hortaliças por peso e unidade.",
    image: "https://images.unsplash.com/photo-1498837167922-ddd27525d352?q=80&w=1200&auto=format&fit=crop",
    tags: ["Lista de Compras", "Macro Nutrientes", "Estoque Alimentar"],
    metrics: "Economia média de 25% nas compras do mês",
    link: "#"
  },
  {
    id: "tela-divisao-treino",
    title: "Agenda Semanal de Treino A / B / C",
    category: "Musculação & Cargas",
    description: "Planejamento flexível da semana com distribuição de dias focados (Peito/Ombro, Costas/Bíceps, Pernas) e dias de descanso.",
    image: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=1200&auto=format&fit=crop",
    tags: ["Treino A/B/C", "Escala RPE", "Cardio Integrado"],
    metrics: "+32% de ganho médio de força registrado",
    link: "#"
  },
  {
    id: "tela-volume-muscular",
    title: "Volume Semanal por Grupo Muscular",
    category: "Ciência & Estatísticas",
    description: "Gráficos detalhados exibindo o total de séries executadas no período para peito, costas, deltoides, tríceps e pernas.",
    image: "https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?q=80&w=1200&auto=format&fit=crop",
    tags: ["Volume de Séries", "Hipertrofia", "Análise de Desempenho"],
    metrics: "Meta ideal: 10 a 20 séries/músculo por semana",
    link: "#"
  },
  {
    id: "tela-habitos-casa",
    title: "Hábitos e Treinos em Casa",
    category: "Treinos Complementares",
    description: "Módulos práticos de pular corda, treinos funcionais sem aparelhos e mobilidade para acelerar a queima calórica.",
    image: "https://images.unsplash.com/photo-1434682881908-b43d0467b798?q=80&w=1200&auto=format&fit=crop",
    tags: ["Treino em Casa", "Pular Corda", "Cardio HIIT"],
    metrics: "Ideal para dias sem acesso à academia",
    link: "#"
  }
];

export const testimonialsData: Testimonial[] = [
  {
    id: "t1",
    name: "Carlos Augusto",
    role: "Atleta de Recomposição Corporal",
    company: "Usuário Protocolo Há 1 Ano",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=300&auto=format&fit=crop",
    content: "A possibilidade de gerar o relatório em PDF e mandar direto para o meu nutricionista mudou tudo. Consigo registrar o RPE de cada série e ver minha progressão de carga real semana a semana.",
    rating: 5
  },
  {
    id: "t2",
    name: "Dr. Roberto Martins",
    role: "Nutricionista Esportivo",
    company: "Clínica Performance",
    avatar: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?q=80&w=300&auto=format&fit=crop",
    content: "Recomendo o Protocolo para todos os meus pacientes. O recurso de substituição ativa com equivalência exata de gramas evita furos na dieta e facilita demais a vida na cozinha.",
    rating: 5
  },
  {
    id: "t3",
    name: "Fernanda Lima",
    role: "Praticante de Musculação",
    company: "Usuária PRO",
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=300&auto=format&fit=crop",
    content: "O gráfico de volume semanal de séries é genial! Antes eu achava que fazia volume suficiente para pernas e descobri que estava treinando abaixo da faixa de hipertrofia. O app corrigiu isso.",
    rating: 5
  }
];

export const pricingPlansData: PricingPlan[] = [
  {
    id: "essential",
    name: "Protocolo Starter",
    description: "Ideal para quem está iniciando e deseja organizar a rotina básica de treinos e dieta.",
    priceMonthly: 0,
    priceAnnual: 0,
    ctaText: "Baixar Grátis",
    features: [
      "Ficha de treino semanal A/B/C básica",
      "Registro diário de refeições e calorias",
      "Contador de ofensivas (streaks de consistência)",
      "Acompanhamento de peso e medidas corporais",
      "Lista de compras básica para mercado"
    ]
  },
  {
    id: "professional",
    name: "Protocolo PRO",
    description: "A experiência biológica completa para quem busca hipertrofia rápida, controle fino de cargas e relatórios.",
    priceMonthly: 29,
    priceAnnual: 19,
    popular: true,
    ctaText: "Assinar Plano PRO",
    features: [
      "Geração ilimitada de Relatórios em PDF completos",
      "Substituições ativas inteligentes de alimentos em tempo real",
      "Escala RPE e gráfico de variação percentual de cargas",
      "Controle analítico do Volume Semanal de Séries",
      "Estoque mensal de alimentos e reposição quinzena",
      "Módulo de Hábitos & Treinos em Casa (Pular Corda/HIIT)",
      "Sincronização em nuvem e histórico vitalício"
    ]
  },
  {
    id: "enterprise",
    name: "Protocolo Personal & Consultoria",
    description: "Para treinadores, nutricionistas e consultores presenciais ou online acompanharem seus alunos.",
    priceMonthly: 89,
    priceAnnual: 69,
    ctaText: "Acessar Painel do Treinador",
    features: [
      "Painel web administrativo para gestão de múltiplos atletas",
      "Prescrição de fichas A/B/C/D e dietas com envio em 1 clique",
      "Recebimento de relatórios de aderência em tempo real",
      "Alertas de estagnação de carga e falha na dieta",
      "Exportação de dossiês em PDF com a sua marca própria",
      "Suporte técnico e científico prioritário VIP"
    ]
  }
];

export const faqData: FaqItem[] = [
  {
    id: "faq-1",
    question: "O Protocolo funciona para quem faz Cutting, Bulking ou Recomposição?",
    answer: "Sim! O aplicativo calcula as metas biológicas exatas com base no seu perfil (idade, altura, peso, nível de atividade) e adapta as faixas de macros para seu objetivo atual, seja perda de gordura, ganho de massa magra ou recomposição corporal.",
    category: "Nutrição & Dieta"
  },
  {
    id: "faq-2",
    question: "Como funciona o cálculo de substituição ativa de alimentos?",
    answer: "Quando você precisa trocar o peito de frango por patinho, ou o arroz por batata-doce, o Protocolo calcula a quantidade exata em gramas para manter a mesma quantidade de proteínas, carboidratos e calorias refeição por refeição.",
    category: "Nutrição & Dieta"
  },
  {
    id: "faq-3",
    question: "O que é a escala RPE utilizada no registro de treinos?",
    answer: "RPE significa Rate of Perceived Exertion (Taxa de Esforço Percebido). Varia de 1 a 10. No app, incentivamos o trabalho na faixa de RPE 7 a 9 (onde sobram de 1 a 3 repetições de reserva), garantindo o estímulo ideal para hipertrofia sem causar lesões.",
    category: "Treinos & Cargas"
  },
  {
    id: "faq-4",
    question: "Como posso exportar os relatórios em PDF para o meu nutricionista?",
    answer: "Na aba 'Relatórios' ou no perfil do atleta, basta clicar em 'Exportar Dossiê PDF'. O app gera instantaneamente um arquivo de 2 páginas pronto para ser compartilhado via WhatsApp, e-mail ou impresso.",
    category: "Relatórios PDF"
  },
  {
    id: "faq-5",
    question: "Consigo usar o aplicativo sem conexão com a internet durante o treino?",
    answer: "Com certeza! Todos os registros de carga, RPE, séries e refeições funcionam 100% offline. Assim que você reconectar à internet, seus dados são sincronizados automaticamente na nuvem.",
    category: "Aplicativo"
  }
];

