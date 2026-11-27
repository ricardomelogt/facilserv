/**
 * mock-data.js
 * Dataset de amostra rico e determinístico para o protótipo FacilServ.
 *
 * Inspiração: listagens de marketplace (título, preço, parcelas, vendedor,
 * reputação, localização, badges) aplicadas a SERVIÇOS, não produtos.
 * Todos os builders retornam objetos novos para evitar estado compartilhado
 * entre reseeds (importante para os testes BDD).
 */

const iso = (daysAgo, hour = 10) => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hour, 0, 0, 0);
  return d.toISOString();
};

const ms = (names, statuses, criteria) => names.map((name, i) => ({
  name,
  criteria: criteria ? criteria[i] : `Critérios de aceite de ${name.toLowerCase()}`,
  status: statuses[i] || "PENDENTE",
  evidence: statuses[i] === "APROVADO" || statuses[i] === "ENTREGUE" ? `evidencia-${i + 1}.pdf` : null,
  deliveredAt: statuses[i] === "APROVADO" || statuses[i] === "ENTREGUE" ? iso(2 + i) : null,
}));

/* ----------------------- Usuários ----------------------- */
export function buildUsers() {
  return [
    { id: "u1", name: "Ana Silva", email: "ana@empresa.com.br", doc: "11.222.333/0001-44", role: "company", company: "Café & Cia", costCenter: "CC-MARKETING", approvalLimit: 5000, verified: true, avatar: "AS", city: "São Paulo", memberSince: "2025-03-12" },
    { id: "u2", name: "Carlos Tech", email: "carlos@dev.com.br", doc: "123.456.789-00", role: "provider", company: "Carlos Tech MEI", costCenter: null, approvalLimit: 0, verified: true, avatar: "CT", city: "Campinas", memberSince: "2025-06-01", kycComplete: false },
    { id: "u3", name: "Bruno Almeida", email: "bruno@techcorp.com.br", doc: "22.333.444/0001-55", role: "company", company: "TechCorp", costCenter: "CC-TI", approvalLimit: 20000, verified: true, avatar: "BA", city: "São Paulo", memberSince: "2024-11-20" },
    { id: "u4", name: "Carla Mendes", email: "carla@estudio.com.br", doc: "33.444.555/0001-66", role: "company", company: "Estúdio Norte", costCenter: "CC-CRIATIVO", approvalLimit: 8000, verified: true, avatar: "CM", city: "Recife", memberSince: "2025-01-08" },
    { id: "u5", name: "Fernanda Lima", email: "fernanda@criativa.com.br", doc: "444.555.666-77", role: "provider", company: "Criativa Design", costCenter: null, approvalLimit: 0, verified: true, avatar: "FL", city: "Rio de Janeiro", memberSince: "2025-02-15", kycComplete: true, taxRegime: "Simples Nacional" },
    { id: "u6", name: "Rafael Costa", email: "rafael@formax.com.br", doc: "55.666.777/0001-88", role: "provider", company: "ReforMax", costCenter: null, approvalLimit: 0, verified: true, avatar: "RC", city: "Belo Horizonte", memberSince: "2024-09-30", kycComplete: true, taxRegime: "Lucro Presumido" },
    { id: "u7", name: "Juliana Prado", email: "juliana@growth.com.br", doc: "666.777.888-99", role: "provider", company: "Growth Lab", costCenter: null, approvalLimit: 0, verified: false, avatar: "JP", city: "Curitiba", memberSince: "2026-01-10", kycComplete: true, taxRegime: "MEI" },
    { id: "u8", name: "Marcos Rocha", email: "marcos@logi.com.br", doc: "77.888.999/0001-00", role: "company", company: "LogiFácil", costCenter: "CC-OPERACOES", approvalLimit: 12000, verified: true, avatar: "MR", city: "Porto Alegre", memberSince: "2025-07-22" },
  ];
}

/* ------------------- Centros de custo ------------------- */
export function buildCostCenters() {
  return [
    { id: "cc1", code: "CC-MARKETING", name: "Marketing & Branding", budget: 60000, used: 38200, owner: "u1" },
    { id: "cc2", code: "CC-TI", name: "Tecnologia & TI", budget: 120000, used: 74500, owner: "u3" },
    { id: "cc3", code: "CC-CRIATIVO", name: "Criação & Conteúdo", budget: 45000, used: 21900, owner: "u4" },
    { id: "cc4", code: "CC-OPERACOES", name: "Operações", budget: 90000, used: 51300, owner: "u8" },
    { id: "cc5", code: "CC-REFORMA", name: "Infraestrutura", budget: 75000, used: 44800, owner: "u1" },
  ];
}

/* ---------------------- Prestadores --------------------- */
export function buildProviders() {
  const base = [
    { id: "p1", userId: "u2", name: "DevSolutions", subtitle: "Engenharia de software & automação", category: "tecnologia", subcategories: ["Web", "Mobile", "APIs"], rating: 4.9, reviewsCount: 318, jobs: 142, city: "Campinas", state: "SP", priceRange: "R$ 2.000 – R$ 8.000", startingPrice: 2000, avatar: "DS", tone: 1, verified: true, responseTime: "< 1h", sla: "98%", skills: ["React", "Node.js", "Pix", "AWS"], completionRate: 99, repeatHireRate: 68, since: "2025-06-01", badges: ["Top SLA", "Verified"], portfolio: [{ title: "Checkout Pix", tag: "E-commerce", tone: 1 }, { title: "Dashboard SaaS", tag: "Produto", tone: 4 }] },
    { id: "p2", userId: "u5", name: "Criativa Design", subtitle: "Identidade visual e experiência do usuário", category: "design", subcategories: ["Branding", "UI/UX", "Social"], rating: 4.8, reviewsCount: 214, jobs: 87, city: "Rio de Janeiro", state: "RJ", priceRange: "R$ 1.500 – R$ 6.000", startingPrice: 1500, avatar: "CD", tone: 2, verified: true, responseTime: "< 2h", sla: "96%", skills: ["Figma", "Branding", "Motion"], completionRate: 97, repeatHireRate: 61, since: "2025-02-15", badges: ["Mais contratado"], portfolio: [{ title: "Café & Cia", tag: "Branding", tone: 2 }, { title: "App Saúde", tag: "UI/UX", tone: 5 }] },
    { id: "p3", userId: "u6", name: "ReforMax", subtitle: "Reformas, manutenção e instalações", category: "reforma", subcategories: ["Elétrica", "Hidráulica", "Pintura"], rating: 4.7, reviewsCount: 502, jobs: 210, city: "Belo Horizonte", state: "MG", priceRange: "R$ 800 – R$ 4.000", startingPrice: 800, avatar: "RM", tone: 3, verified: true, responseTime: "< 3h", sla: "94%", skills: ["Elétrica", "Hidráulica", "Drywall"], completionRate: 95, repeatHireRate: 74, since: "2024-09-30", badges: ["Top avaliado"], portfolio: [{ title: "Sala comercial", tag: "Reforma", tone: 3 }] },
    { id: "p4", userId: "u7", name: "Growth Lab", subtitle: "Performance, tráfego e conteúdo", category: "marketing", subcategories: ["Ads", "SEO", "Copy"], rating: 4.6, reviewsCount: 176, jobs: 64, city: "Curitiba", state: "PR", priceRange: "R$ 1.200 – R$ 5.500", startingPrice: 1200, avatar: "GL", tone: 4, verified: false, responseTime: "< 4h", sla: "92%", skills: ["Meta Ads", "Google Ads", "SEO"], completionRate: 93, repeatHireRate: 52, since: "2026-01-10", badges: ["Novo"], portfolio: [{ title: "Campanha Black", tag: "Performance", tone: 4 }] },
    { id: "p5", userId: null, name: "Consultoria Prime", subtitle: "Governança, fiscal eprocessos", category: "consultoria", subcategories: ["Fiscal", "Processos", "Compliance"], rating: 4.9, reviewsCount: 389, jobs: 176, city: "São Paulo", state: "SP", priceRange: "R$ 3.000 – R$ 12.000", startingPrice: 3000, avatar: "CP", tone: 5, verified: true, responseTime: "< 2h", sla: "99%", skills: ["NFS-e", "SPED", "ERP"], completionRate: 100, repeatHireRate: 81, since: "2024-05-18", badges: ["Top SLA", "Verified"], portfolio: [{ title: "Auditoria fiscal", tag: "Compliance", tone: 5 }] },
    { id: "p6", userId: null, name: "Motion Studio", subtitle: "Vídeo, animação e motion design", category: "design", subcategories: ["Motion", "Vídeo", "3D"], rating: 4.8, reviewsCount: 142, jobs: 58, city: "Recife", state: "PE", priceRange: "R$ 1.800 – R$ 7.000", startingPrice: 1800, avatar: "MS", tone: 6, verified: true, responseTime: "< 3h", sla: "95%", skills: ["After Effects", "Blender", "CapCut"], completionRate: 96, repeatHireRate: 57, since: "2025-04-02", badges: ["Destaque"], portfolio: [{ title: "Launch 2026", tag: "Motion", tone: 6 }] },
    { id: "p7", userId: null, name: "CloudBridge", subtitle: "Infraestrutura, DevOps e segurança", category: "tecnologia", subcategories: ["Cloud", "DevOps", "Security"], rating: 4.9, reviewsCount: 267, jobs: 121, city: "São Paulo", state: "SP", priceRange: "R$ 4.000 – R$ 15.000", startingPrice: 4000, avatar: "CB", tone: 1, verified: true, responseTime: "< 1h", sla: "99%", skills: ["AWS", "Terraform", "LGPD"], completionRate: 99, repeatHireRate: 79, since: "2024-08-11", badges: ["Top SLA", "Verified"], portfolio: [{ title: "Migration AWS", tag: "Cloud", tone: 1 }] },
    { id: "p8", userId: null, name: "Palavra Viva", subtitle: "Redação, copywriting e revisão", category: "marketing", subcategories: ["Copy", "SEO", "Revisão"], rating: 4.7, reviewsCount: 198, jobs: 93, city: "Porto Alegre", state: "RS", priceRange: "R$ 900 – R$ 3.800", startingPrice: 900, avatar: "PV", tone: 4, verified: true, responseTime: "< 5h", sla: "93%", skills: ["SEO", "Copy", "ABNT"], completionRate: 94, repeatHireRate: 63, since: "2025-09-05", badges: ["Mais contratado"], portfolio: [{ title: "Blog corporativo", tag: "Conteúdo", tone: 4 }] },
    { id: "p9", userId: null, name: "Escritório Horizonte", subtitle: "Contabilidade e abertura de empresas", category: "consultoria", subcategories: ["Contábil", "MEI", "Fiscal"], rating: 4.8, reviewsCount: 341, jobs: 188, city: "Campinas", state: "SP", priceRange: "R$ 700 – R$ 3.500", startingPrice: 700, avatar: "EH", tone: 5, verified: true, responseTime: "< 2h", sla: "97%", skills: ["MEI", "Simples", "DAS"], completionRate: 98, repeatHireRate: 86, since: "2024-03-22", badges: ["Top avaliado"], portfolio: [{ title: "Abertura MEI", tag: "Contábil", tone: 5 }] },
    { id: "p10", userId: null, name: "Instala Fácil", subtitle: "Instalação de ar, cortinas e móveis", category: "reforma", subcategories: ["Ar-condicionado", "Móveis"], rating: 4.6, reviewsCount: 421, jobs: 233, city: "Rio de Janeiro", state: "RJ", priceRange: "R$ 350 – R$ 2.400", startingPrice: 350, avatar: "IF", tone: 3, verified: true, responseTime: "< 4h", sla: "91%", skills: ["Ar-condicionado", "Montagem"], completionRate: 92, repeatHireRate: 70, since: "2025-01-19", badges: ["Mais contratado"], portfolio: [{ title: "Ar split", tag: "Instalação", tone: 3 }] },
    { id: "p11", userId: null, name: "AppFácil", subtitle: "Aplicativos mobile e PWA", category: "tecnologia", subcategories: ["Mobile", "PWA"], rating: 4.7, reviewsCount: 155, jobs: 71, city: "Fortaleza", state: "CE", priceRange: "R$ 3.500 – R$ 11.000", startingPrice: 3500, avatar: "AF", tone: 2, verified: true, responseTime: "< 2h", sla: "95%", skills: ["Flutter", "React Native", "PWA"], completionRate: 96, repeatHireRate: 59, since: "2025-10-07", badges: ["Destaque"], portfolio: [{ title: "App delivery", tag: "Mobile", tone: 2 }] },
    { id: "p12", userId: null, name: "Estúdio Linear", subtitle: "Design de produto e sistemas visuais", category: "design", subcategories: ["Produto", "Design System"], rating: 4.9, reviewsCount: 231, jobs: 102, city: "São Paulo", state: "SP", priceRange: "R$ 2.500 – R$ 9.000", startingPrice: 2500, avatar: "EL", tone: 6, verified: true, responseTime: "< 1h", sla: "98%", skills: ["Figma", "Design System", "A11y"], completionRate: 99, repeatHireRate: 72, since: "2024-12-14", badges: ["Top SLA", "Verified"], portfolio: [{ title: "Design System", tag: "Produto", tone: 6 }] },
    // Concorrentes diretos — mesmas especialidades, propostas de valor equivalentes
    { id: "p13", userId: null, name: "CodeFlow", subtitle: "Desenvolvimento web e integrações sob medida", category: "tecnologia", subcategories: ["Web", "APIs"], rating: 4.8, reviewsCount: 289, jobs: 133, city: "São Paulo", state: "SP", priceRange: "R$ 2.100 – R$ 8.400", startingPrice: 2100, avatar: "CF", tone: 1, verified: true, responseTime: "< 1h", sla: "97%", skills: ["React", "Node.js", "Pix"], completionRate: 98, repeatHireRate: 66, since: "2025-01-30", badges: ["Verified"], portfolio: [{ title: "Portal B2B", tag: "Web", tone: 1 }] },
    { id: "p14", userId: null, name: "Pixel&Co", subtitle: "Marcas, identidade e peças gráficas", category: "design", subcategories: ["Branding", "Social"], rating: 4.7, reviewsCount: 196, jobs: 91, city: "Rio de Janeiro", state: "RJ", priceRange: "R$ 1.600 – R$ 6.200", startingPrice: 1600, avatar: "PC", tone: 2, verified: true, responseTime: "< 2h", sla: "95%", skills: ["Figma", "Branding", "Illustrator"], completionRate: 96, repeatHireRate: 59, since: "2025-03-18", badges: ["Destaque"], portfolio: [{ title: "Marca varejo", tag: "Branding", tone: 2 }] },
    { id: "p15", userId: null, name: "Obra Prima", subtitle: "Reformas, instalações e manutenção predial", category: "reforma", subcategories: ["Elétrica", "Pintura"], rating: 4.6, reviewsCount: 388, jobs: 197, city: "Belo Horizonte", state: "MG", priceRange: "R$ 850 – R$ 4.200", startingPrice: 850, avatar: "OP", tone: 3, verified: true, responseTime: "< 3h", sla: "93%", skills: ["Elétrica", "Pintura", "Drywall"], completionRate: 94, repeatHireRate: 71, since: "2024-11-05", badges: ["Mais contratado"], portfolio: [{ title: "Loja reformada", tag: "Reforma", tone: 3 }] },
    { id: "p16", userId: null, name: "Tráfego Certo", subtitle: "Mídia paga, SEO e conteúdo de performance", category: "marketing", subcategories: ["Ads", "SEO"], rating: 4.7, reviewsCount: 164, jobs: 72, city: "Curitiba", state: "PR", priceRange: "R$ 1.250 – R$ 5.700", startingPrice: 1250, avatar: "TC", tone: 4, verified: true, responseTime: "< 3h", sla: "94%", skills: ["Meta Ads", "Google Ads", "SEO"], completionRate: 95, repeatHireRate: 55, since: "2025-08-22", badges: [], portfolio: [{ title: "Campanha regional", tag: "Performance", tone: 4 }] },
    { id: "p17", userId: null, name: "Fiscal&Ponto", subtitle: "Consultoria fiscal e rotinas contábeis", category: "consultoria", subcategories: ["Fiscal", "Contábil"], rating: 4.8, reviewsCount: 302, jobs: 158, city: "São Paulo", state: "SP", priceRange: "R$ 3.100 – R$ 11.500", startingPrice: 3100, avatar: "FP", tone: 5, verified: true, responseTime: "< 2h", sla: "98%", skills: ["NFS-e", "SPED", "ISS"], completionRate: 99, repeatHireRate: 78, since: "2024-07-09", badges: ["Top SLA"], portfolio: [{ title: "Rotina fiscal", tag: "Compliance", tone: 5 }] },
    { id: "p18", userId: null, name: "Frame Estúdio", subtitle: "Vídeo, animação e conteúdo em motion", category: "design", subcategories: ["Motion", "Vídeo"], rating: 4.7, reviewsCount: 133, jobs: 61, city: "Recife", state: "PE", priceRange: "R$ 1.750 – R$ 7.200", startingPrice: 1750, avatar: "FE", tone: 6, verified: true, responseTime: "< 3h", sla: "94%", skills: ["After Effects", "Blender", "CapCut"], completionRate: 95, repeatHireRate: 54, since: "2025-05-27", badges: [], portfolio: [{ title: "Vídeo produto", tag: "Motion", tone: 6 }] },
    { id: "p19", userId: null, name: "Nuvem Fácil", subtitle: "Infraestrutura em nuvem e segurança", category: "tecnologia", subcategories: ["Cloud", "DevOps"], rating: 4.8, reviewsCount: 241, jobs: 112, city: "São Paulo", state: "SP", priceRange: "R$ 4.200 – R$ 14.500", startingPrice: 4200, avatar: "NF", tone: 1, verified: true, responseTime: "< 1h", sla: "98%", skills: ["AWS", "Terraform", "LGPD"], completionRate: 98, repeatHireRate: 76, since: "2024-10-16", badges: ["Verified"], portfolio: [{ title: "Cloud híbrida", tag: "Cloud", tone: 1 }] },
    { id: "p20", userId: null, name: "Palavra Certa", subtitle: "Redação, revisão e conteúdo para web", category: "marketing", subcategories: ["Copy", "Revisão"], rating: 4.6, reviewsCount: 181, jobs: 88, city: "Porto Alegre", state: "RS", priceRange: "R$ 950 – R$ 3.900", startingPrice: 950, avatar: "PA", tone: 4, verified: true, responseTime: "< 5h", sla: "92%", skills: ["SEO", "Copy", "ABNT"], completionRate: 93, repeatHireRate: 60, since: "2025-10-11", badges: [], portfolio: [{ title: "Site institucional", tag: "Conteúdo", tone: 4 }] },
    { id: "p21", userId: null, name: "Conta Fácil", subtitle: "MEI, CNPJ e obrigações do Simples", category: "consultoria", subcategories: ["MEI", "Contábil"], rating: 4.7, reviewsCount: 276, jobs: 165, city: "Campinas", state: "SP", priceRange: "R$ 750 – R$ 3.600", startingPrice: 750, avatar: "CA", tone: 5, verified: true, responseTime: "< 2h", sla: "96%", skills: ["MEI", "Simples", "DAS"], completionRate: 97, repeatHireRate: 83, since: "2024-04-28", badges: ["Top avaliado"], portfolio: [{ title: "Abertura CNPJ", tag: "Contábil", tone: 5 }] },
    { id: "p22", userId: null, name: "Agenda Instala", subtitle: "Instalação de ar, móveis e cortinas", category: "reforma", subcategories: ["Ar-condicionado", "Móveis"], rating: 4.5, reviewsCount: 359, jobs: 208, city: "Rio de Janeiro", state: "RJ", priceRange: "R$ 380 – R$ 2.500", startingPrice: 380, avatar: "AI", tone: 3, verified: true, responseTime: "< 4h", sla: "90%", skills: ["Ar-condicionado", "Montagem"], completionRate: 91, repeatHireRate: 68, since: "2025-02-04", badges: [], portfolio: [{ title: "Instalação split", tag: "Instalação", tone: 3 }] },
    { id: "p23", userId: null, name: "MobiApp", subtitle: "Aplicativos mobile e experiências PWA", category: "tecnologia", subcategories: ["Mobile", "PWA"], rating: 4.6, reviewsCount: 148, jobs: 69, city: "Fortaleza", state: "CE", priceRange: "R$ 3.700 – R$ 11.200", startingPrice: 3700, avatar: "MA", tone: 2, verified: true, responseTime: "< 2h", sla: "94%", skills: ["Flutter", "React Native", "PWA"], completionRate: 95, repeatHireRate: 57, since: "2025-11-19", badges: [], portfolio: [{ title: "App serviços", tag: "Mobile", tone: 2 }] },
    { id: "p24", userId: null, name: "Matriz Design", subtitle: "Design de produto e sistemas visuais", category: "design", subcategories: ["Produto", "Design System"], rating: 4.8, reviewsCount: 204, jobs: 96, city: "São Paulo", state: "SP", priceRange: "R$ 2.650 – R$ 9.400", startingPrice: 2650, avatar: "MD", tone: 6, verified: true, responseTime: "< 1h", sla: "97%", skills: ["Figma", "Design System", "A11y"], completionRate: 98, repeatHireRate: 70, since: "2025-01-08", badges: ["Verified"], portfolio: [{ title: "Sistema visual", tag: "Produto", tone: 6 }] },
  ];

  // Mais 12 prestadores derivados dos concorrentes (mesmas especialidades, nomes/cidades diferentes)
  const extras = [
    ["p25", "DevNorte", "DN", "Belém", "PA"],
    ["p26", "Marca Viva", "MV", "Salvador", "BA"],
    ["p27", "Casa & Obra", "CO", "Goiânia", "GO"],
    ["p28", "Ads Brasil", "AB", "Florianópolis", "SC"],
    ["p29", "Fiscal Fácil", "FF", "Campinas", "SP"],
    ["p30", "Estúdio Quadros", "EQ", "Recife", "PE"],
    ["p31", "Server Pro", "SP", "São Paulo", "SP"],
    ["p32", "Texto & SEO", "TS", "Porto Alegre", "RS"],
    ["p33", "Biz Contábil", "BC", "São Paulo", "SP"],
    ["p34", "Ar & Instala", "AI", "Rio de Janeiro", "RJ"],
    ["p35", "App da Gente", "AG", "Fortaleza", "CE"],
    ["p36", "Núcleo Visual", "NV", "Curitiba", "PR"],
  ];
  const baseById = Object.fromEntries(base.map((p) => [p.id, p]));
  const sourceIds = ["p13", "p14", "p15", "p16", "p17", "p18", "p19", "p20", "p21", "p22", "p23", "p24"];

  return base.concat(extras.map(([id, name, avatar, city, state], i) => {
    const src = baseById[sourceIds[i]];
    return {
      ...src,
      id, name, avatar, city, state,
      subtitle: src.subtitle,
      rating: Math.max(4.4, Number((src.rating - 0.1).toFixed(1))),
      reviewsCount: Math.round(src.reviewsCount * 0.82),
      jobs: Math.round(src.jobs * 0.78),
      since: "2025-06-12",
      badges: i % 3 === 0 ? ["Verified"] : [],
      portfolio: src.portfolio.map((w) => ({ ...w, title: `${w.title} · ${name}` })),
    };
  }));
}

/* ------------- Catálogo (preço fechado, estilo marketplace) ------------- */
export function buildCatalog() {
  const base = [
    { id: "cat1", title: "Criação de identidade visual com manual de marca", category: "design", providerId: "p2", providerName: "Criativa Design", price: 2490, oldPrice: 3200, installments: "10x de R$ 249,00 sem juros", rating: 4.8, reviews: 214, location: "Rio de Janeiro, RJ", deliveryDays: 12, badge: "Mais vendido", sold: "+2 mil contratações", icon: "🎨", tone: 2, highlights: ["3 propostas de logo", "Versões vetoriais", "Manual PDF"], description: "Identidade completa para sua empresa, com direcionamento estratégico e entregas prontas para impressão e digital." },
    { id: "cat2", title: "Landing page responsiva com formulário e Pix", category: "tecnologia", providerId: "p1", providerName: "DevSolutions", price: 3590, oldPrice: 4200, installments: "12x de R$ 299,17 sem juros", rating: 4.9, reviews: 318, location: "Campinas, SP", deliveryDays: 10, badge: "Destaque", sold: "+1,2 mil contratações", icon: "💻", tone: 1, highlights: ["Layout exclusivo", "Integração Pix", "Hospedagem 30 dias"], description: "Página de alta conversão, responsiva e integrada ao pagamento, com acompanhamento por marcos." },
    { id: "cat3", title: "Reforma de banheiro com mão de obra e materiais", category: "reforma", providerId: "p3", providerName: "ReforMax", price: 6800, oldPrice: 7900, installments: "12x de R$ 566,67 sem juros", rating: 4.7, reviews: 502, location: "Belo Horizonte, MG", deliveryDays: 20, badge: "Top avaliado", sold: "+3 mil contratações", icon: "🛠️", tone: 3, highlights: ["Projeto incluído", "Nota fiscal", "Garantia 12 meses"], description: "Reforma completa com cronograma por marcos, evidências fotográficas e aceite etapa por etapa." },
    { id: "cat4", title: "Gestão de tráfego pago Meta Ads (30 dias)", category: "marketing", providerId: "p4", providerName: "Growth Lab", price: 1890, oldPrice: null, installments: "6x de R$ 315,00 sem juros", rating: 4.6, reviews: 176, location: "Curitiba, PR", deliveryDays: 30, badge: "Novo", sold: "+800 contratações", icon: "📈", tone: 4, highlights: ["Relatório semanal", "Criativos inclusos", "Reunião de abertura"], description: "Campanha gerenciada com metas claras, orçamento transparente e relatório de performance." },
    { id: "cat5", title: "Auditoria fiscal e regularização de NFS-e", category: "consultoria", providerId: "p5", providerName: "Consultoria Prime", price: 4200, oldPrice: 5100, installments: "10x de R$ 420,00 sem juros", rating: 4.9, reviews: 389, location: "São Paulo, SP", deliveryDays: 15, badge: "Top SLA", sold: "+1,5 mil contratações", icon: "🧾", tone: 5, highlights: ["Regras por município", "Plano de ação", "Acompanhamento 30 dias"], description: "Diagnóstico completo da emissão de notas com correção de rejeições e adequação de retenções." },
    { id: "cat6", title: "Vídeo institucional com motion design (60s)", category: "design", providerId: "p6", providerName: "Motion Studio", price: 3290, oldPrice: 3990, installments: "10x de R$ 329,00 sem juros", rating: 4.8, reviews: 142, location: "Recife, PE", deliveryDays: 18, badge: "Destaque", sold: "+600 contratações", icon: "🎬", tone: 6, highlights: ["Roteiro incluso", "2 rodadas de ajuste", "Export 4K"], description: "Vídeo institucional com narrativa, animação e entregas em formatos para redes sociais." },
    { id: "cat7", title: "Migração de servidor para AWS com zero downtime", category: "tecnologia", providerId: "p7", providerName: "CloudBridge", price: 8900, oldPrice: 10500, installments: "12x de R$ 741,67 sem juros", rating: 4.9, reviews: 267, location: "São Paulo, SP", deliveryDays: 25, badge: "Top SLA", sold: "+900 contratações", icon: "☁️", tone: 1, highlights: ["Plano de rollback", "Monitoramento", "Documentação"], description: "Migração segura com janelas planejadas, testes e acompanhamento pós-cutover." },
    { id: "cat8", title: "Redação de 20 artigos otimizados para SEO", category: "marketing", providerId: "p8", providerName: "Palavra Viva", price: 1590, oldPrice: 1990, installments: "6x de R$ 265,00 sem juros", rating: 4.7, reviews: 198, location: "Porto Alegre, RS", deliveryDays: 21, badge: "Mais contratado", sold: "+1 mil contratações", icon: "✍️", tone: 4, highlights: ["Pauta aprovada", "Revisão ABNT", "Metadados"], description: "Conteúdo de qualidade com palavras-chave definidas e revisão editorial completa." },
    { id: "cat9", title: "Abertura de MEI e emissão de DAS", category: "consultoria", providerId: "p9", providerName: "Escritório Horizonte", price: 590, oldPrice: null, installments: "À vista via Pix", rating: 4.8, reviews: 341, location: "Campinas, SP", deliveryDays: 5, badge: "Mais vendido", sold: "+5 mil contratações", icon: "🏢", tone: 5, highlights: ["Documentação completa", "Orientação fiscal", "Suporte 30 dias"], description: "Formalização rápida com acompanhamento tributário e emissão do carnê MEI." },
    { id: "cat10", title: "Instalação de ar-condicionado split até 12.000 BTUs", category: "reforma", providerId: "p10", providerName: "Instala Fácil", price: 790, oldPrice: 950, installments: "3x de R$ 263,33 sem juros", rating: 4.6, reviews: 421, location: "Rio de Janeiro, RJ", deliveryDays: 4, badge: "Top avaliado", sold: "+4 mil contratações", icon: "❄️", tone: 3, highlights: ["Mão de obra", "Materiais inclusos", "Garantia"], description: "Instalação com teste de funcionamento, nota fiscal e evidência fotográfica do serviço." },
    { id: "cat11", title: "Aplicativo mobile PWA com login e push", category: "tecnologia", providerId: "p11", providerName: "AppFácil", price: 7900, oldPrice: 9200, installments: "12x de R$ 658,33 sem juros", rating: 4.7, reviews: 155, location: "Fortaleza, CE", deliveryDays: 30, badge: "Destaque", sold: "+500 contratações", icon: "📱", tone: 2, highlights: ["Login social", "Push notifications", "Loja inclusa"], description: "Aplicativo progressivo com marcos de entrega e aceite guiado pela plataforma." },
    { id: "cat12", title: "Design system completo com componentes e tokens", category: "design", providerId: "p12", providerName: "Estúdio Linear", price: 6100, oldPrice: 7200, installments: "10x de R$ 610,00 sem juros", rating: 4.9, reviews: 231, location: "São Paulo, SP", deliveryDays: 22, badge: "Top SLA", sold: "+700 contratações", icon: "🧩", tone: 6, highlights: ["Biblioteca Figma", "Tokens", "Docs de uso"], description: "Sistema visual escalável com acessibilidade e documentação para times de produto." },

    /* Concorrentes diretos: mesmo serviço, outro prestador, preço próximo à média da categoria */
    { id: "cat13", title: "Logo e manual de identidade para pequenos negócios", category: "design", providerId: "p14", providerName: "Pixel&Co", price: 2390, oldPrice: 2990, installments: "10x de R$ 239,00 sem juros", rating: 4.7, reviews: 196, location: "Rio de Janeiro, RJ", deliveryDays: 11, badge: "Alternativa", sold: "+900 contratações", icon: "🎨", tone: 2, highlights: ["3 opções de logo", "PDF e vetores", "Guia de uso"], description: "Identidade prática para quem está começando, com entregas prontas para digital e impressão." },
    { id: "cat14", title: "Página de vendas responsiva com checkout Pix", category: "tecnologia", providerId: "p13", providerName: "CodeFlow", price: 3690, oldPrice: 4100, installments: "12x de R$ 307,50 sem juros", rating: 4.8, reviews: 289, location: "São Paulo, SP", deliveryDays: 11, badge: "Alternativa", sold: "+1,1 mil contratações", icon: "💻", tone: 1, highlights: ["Design exclusivo", "Pagamento Pix", "Suporte 30 dias"], description: "Página focada em conversão, com marcos claros e acompanhamento transparente." },
    { id: "cat15", title: "Reforma de sala comercial com pintura e elétrica", category: "reforma", providerId: "p15", providerName: "Obra Prima", price: 6550, oldPrice: 7600, installments: "12x de R$ 545,83 sem juros", rating: 4.6, reviews: 388, location: "Belo Horizonte, MG", deliveryDays: 22, badge: "Alternativa", sold: "+2,4 mil contratações", icon: "🛠️", tone: 3, highlights: ["Orcamento fechado", "Evidências por marco", "Garantia"], description: "Execução com cronograma semanal e aceite etapa por etapa na plataforma." },
    { id: "cat16", title: "Campanha de ads com gestão por 30 dias", category: "marketing", providerId: "p16", providerName: "Tráfego Certo", price: 1950, oldPrice: null, installments: "6x de R$ 325,00 sem juros", rating: 4.7, reviews: 164, location: "Curitiba, PR", deliveryDays: 30, badge: "Alternativa", sold: "+750 contratações", icon: "📈", tone: 4, highlights: ["Relatório semanal", "Criativos inclusos", "Reunião inicial"], description: "Gestão de campanha com metas definidas e prestação de contas transparente." },
    { id: "cat17", title: "Revisão fiscal e emissão de notas de serviço", category: "consultoria", providerId: "p17", providerName: "Fiscal&Ponto", price: 4050, oldPrice: 4800, installments: "10x de R$ 405,00 sem juros", rating: 4.8, reviews: 302, location: "São Paulo, SP", deliveryDays: 14, badge: "Alternativa", sold: "+1,3 mil contratações", icon: "🧾", tone: 5, highlights: ["Regras por cidade", "Plano de ação", "Suporte 30 dias"], description: "Diagnóstico e correção da rotina fiscal com tratamento de rejeições e retenções." },
    { id: "cat18", title: "Vídeo curto com animação para redes sociais", category: "design", providerId: "p18", providerName: "Frame Estúdio", price: 3150, oldPrice: 3700, installments: "10x de R$ 315,00 sem juros", rating: 4.7, reviews: 133, location: "Recife, PE", deliveryDays: 17, badge: "Alternativa", sold: "+580 contratações", icon: "🎬", tone: 6, highlights: ["Roteiro incluso", "2 ajustes", "Export HD"], description: "Peça em motion design para campanhas, com entregas nos formatos das redes." },
    { id: "cat19", title: "Servidor em nuvem com monitoramento e alertas", category: "tecnologia", providerId: "p19", providerName: "Nuvem Fácil", price: 8550, oldPrice: 9900, installments: "12x de R$ 712,50 sem juros", rating: 4.8, reviews: 241, location: "São Paulo, SP", deliveryDays: 24, badge: "Alternativa", sold: "+850 contratações", icon: "☁️", tone: 1, highlights: ["Plano de rollback", "Monitoramento", "Documentação"], description: "Configuração de nuvem com janelas planejadas e acompanhamento após a entrega." },
    { id: "cat20", title: "Textos para blog e site com revisão SEO", category: "marketing", providerId: "p20", providerName: "Palavra Certa", price: 1650, oldPrice: 1890, installments: "6x de R$ 275,00 sem juros", rating: 4.6, reviews: 181, location: "Porto Alegre, RS", deliveryDays: 20, badge: "Alternativa", sold: "+950 contratações", icon: "✍️", tone: 4, highlights: ["Pauta aprovada", "Revisão final", "Metadados"], description: "Conteúdo alinhado à busca orgânica com revisão editorial completa." },
    { id: "cat21", title: "Abertura de CNPJ e primeira guia de imposto", category: "consultoria", providerId: "p21", providerName: "Conta Fácil", price: 620, oldPrice: null, installments: "À vista via Pix", rating: 4.7, reviews: 276, location: "Campinas, SP", deliveryDays: 6, badge: "Alternativa", sold: "+4,2 mil contratações", icon: "🏢", tone: 5, highlights: ["Documentação", "Orientação fiscal", "Suporte 30 dias"], description: "Formalização da empresa com acompanhamento das primeiras obrigações." },
    { id: "cat22", title: "Instalação de ar-condicionado em até 3 unidades", category: "reforma", providerId: "p22", providerName: "Agenda Instala", price: 750, oldPrice: 890, installments: "3x de R$ 250,00 sem juros", rating: 4.5, reviews: 359, location: "Rio de Janeiro, RJ", deliveryDays: 5, badge: "Alternativa", sold: "+3,6 mil contratações", icon: "❄️", tone: 3, highlights: ["Mão de obra", "Materiais", "Garantia"], description: "Instalação com teste final, nota fiscal e evidência fotográfica do serviço." },
    { id: "cat23", title: "Aplicativo PWA com login e notificações", category: "tecnologia", providerId: "p23", providerName: "MobiApp", price: 7650, oldPrice: 8900, installments: "12x de R$ 637,50 sem juros", rating: 4.6, reviews: 148, location: "Fortaleza, CE", deliveryDays: 29, badge: "Alternativa", sold: "+480 contratações", icon: "📱", tone: 2, highlights: ["Login social", "Push", "Publicação"], description: "Aplicativo progressivo com entregas por marcos e aceite guiado." },
    { id: "cat24", title: "Biblioteca de componentes e tokens de marca", category: "design", providerId: "p24", providerName: "Matriz Design", price: 5950, oldPrice: 6900, installments: "10x de R$ 595,00 sem juros", rating: 4.8, reviews: 204, location: "São Paulo, SP", deliveryDays: 21, badge: "Alternativa", sold: "+640 contratações", icon: "🧩", tone: 6, highlights: ["Biblioteca Figma", "Tokens", "Documentação"], description: "Sistema visual reutilizável com foco em acessibilidade e Times de produto." },
  ];

  // Variações adicionais (mesmo sentido, preço perto da média da categoria)
  const secondTitles = [
    "Manual de marca e aplicações gráficas", "Página institucional com CMS e blog",
    "Reforma de sala com pintura e instalações", "Gestão de campanha dePerformance",
    "Regularização de retenções e NFS-e", "Peça em motion para campanhas",
    "Configuração de nuvem e monitoramento", "Conteúdo editorial com palavras-chave",
    "Primeira guia de imposto e orientação", "Instalação de climatização residencial",
    "Aplicativo leve com área de membros", "Padrões visuais para produto digital",
    "Site comercial com formulário integrado", "Design de embalagem e rótulos",
    "Manutenção elétrica preventiva", "Tráfego local para comércio",
    "Rotina de emissão de notas mensal", "Animação para apresentação comercial",
    "Ambiente de testes e deploy automatizado", "Revisão de texto e estilo",
    "Declaração do Simples e orientação", "Montagem de móveis e cortinas",
    "PWA com catálogo e busca", "Identidade aplicada a redes sociais",
  ];

  const derived = base.map((x, i) => ({
    ...x,
    id: `cat${25 + i}`,
    title: secondTitles[i],
    price: Math.round((x.price * (i % 2 === 0 ? 1.05 : 0.95)) / 10) * 10,
    oldPrice: null,
    rating: Math.max(4.4, Number((x.rating - 0.1).toFixed(1))),
    reviews: Math.round(x.reviews * 0.7),
    deliveryDays: x.deliveryDays + 2,
    badge: "Variante",
    sold: `+${Math.max(120, Math.round(x.reviews * 3))} contratações`,
    highlights: [...x.highlights],
    description: `${x.description} Versão alternativa com escopo enxuto e prazo flexível.`,
  }));

  // Serviços para os 12 novos prestadores (p25–p36), derivados dos concorrentes p13–p24
  const newProviders = [
    ["p25", "DevNorte", "Belém, PA"], ["p26", "Marca Viva", "Salvador, BA"],
    ["p27", "Casa & Obra", "Goiânia, GO"], ["p28", "Ads Brasil", "Florianópolis, SC"],
    ["p29", "Fiscal Fácil", "Campinas, SP"], ["p30", "Estúdio Quadros", "Recife, PE"],
    ["p31", "Server Pro", "São Paulo, SP"], ["p32", "Texto & SEO", "Porto Alegre, RS"],
    ["p33", "Biz Contábil", "São Paulo, SP"], ["p34", "Ar & Instala", "Rio de Janeiro, RJ"],
    ["p35", "App da Gente", "Fortaleza, CE"], ["p36", "Núcleo Visual", "Curitiba, PR"],
  ];
  const sourceById = Object.fromEntries(base.map((x) => [x.id, x]));
  const sourceIds = ["cat13", "cat14", "cat15", "cat16", "cat17", "cat18", "cat19", "cat20", "cat21", "cat22", "cat23", "cat24"];
  const extraServices = newProviders.map(([pid, pname, location], i) => {
    const src = sourceById[sourceIds[i]];
    return {
      ...src,
      id: `cat${49 + i}`,
      providerId: pid,
      providerName: pname,
      title: src.title,
      price: Math.round((src.price * 0.97) / 10) * 10,
      oldPrice: null,
      rating: Math.max(4.4, Number((src.rating - 0.2).toFixed(1))),
      reviews: Math.round(src.reviews * 0.6),
      location,
      deliveryDays: src.deliveryDays + 1,
      badge: "Novo",
      sold: `+${Math.max(100, Math.round(src.reviews * 2))} contratações`,
      highlights: [...src.highlights],
      description: `${src.description} Atendimento realizado por ${pname}.`,
    };
  });

  return [...base, ...derived, ...extraServices];
}

/* ------------------------ Pedidos ------------------------ */
const ORDER_SEEDS = [
  ["ord_draft1", "u4", null, "design", "Campanha visual de lançamento", "Peças digitais para o lançamento do novo produto.", 3400, 10, "RASCUNHO", null],
  ["ord_draft2", "u8", null, "consultoria", "Revisão de processos fiscais", "Diagnosticar e propor melhorias nos processos de nota.", 5100, 14, "RASCUNHO", null],
  ["ord_op1", "u1", null, "design", "Identidade visual para cafeteria", "Logo, paleta de cores e manual básico de marca.", 2800, 10, "PUBLICADO", null],
  ["ord_op2", "u1", null, "tecnologia", "Site institucional 5 páginas", "Site responsivo com formulário de contato e blog.", 5200, 15, "PUBLICADO", null],
  ["ord_op3", "u3", null, "tecnologia", "Integração ERP × marketplace", "Sincronizar pedidos, pagamentos e notas com o ERP.", 9800, 25, "PUBLICADO", null],
  ["ord_op4", "u4", null, "marketing", "Estratégia de conteúdo digital", "Planejamento editorial e calendário de 90 dias.", 2900, 12, "PUBLICADO", null],
  ["ord_prop1", "u1", "p2", "design", "Redesign do cardápio digital", "Novo layout com fotos e QR code.", 1800, 8, "PROPOSTA", "prop_1"],
  ["ord_prop2", "u8", "p5", "consultoria", "Adequação de retenções fiscais", "Revisar ISS e retenções por município.", 4600, 12, "PROPOSTA", "prop_2"],
  ["ord_contrat1", "u3", "p7", "tecnologia", "Auditoria de segurança LGPD", "Levantamento de riscos e plano de ação.", 7600, 20, "CONTRATADO", "prop_3"],
  ["ord_contrat2", "u4", "p6", "design", "Vídeo de bastidores da marca", "Captação e edição de vídeo curto.", 3900, 14, "CONTRATADO", "prop_4"],
  ["ord_ret1", "u1", "p1", "tecnologia", "Sistema de pedidos online", "Cardápio, carrinho e pagamento Pix.", 8500, 30, "PAGO_RETIDO", "prop_5"],
  ["ord_ret2", "u8", "p3", "reforma", "Reforma do escritório", "Pintura, elétrica e mobiliário.", 12500, 35, "PAGO_RETIDO", "prop_6"],
  ["ord_active", "u1", "p1", "tecnologia", "Manutenção de e-commerce", "Correção de bugs e otimização de checkout.", 4200, 8, "EM_EXECUCAO", "prop_7"],
  ["ord_exec1", "u3", "p7", "tecnologia", "Configuração de monitoramento", "Dashboards e alertas de infraestrutura.", 5400, 15, "EM_EXECUCAO", "prop_8"],
  ["ord_exec2", "u4", "p12", "design", "Componentes de design system", "Botões, inputs e estados documentados.", 4800, 18, "EM_EXECUCAO", "prop_9"],
  ["ord_aceite1", "u1", "p2", "design", "Ilustrações para embalagens", "Série de ilustrações vetoriais.", 2600, 10, "EM_ACEITE", "prop_10"],
  ["ord_aceite2", "u8", "p10", "reforma", "Instalação de ar-condicionado", "3 unidades split com nota fiscal.", 2400, 6, "EM_ACEITE", "prop_11"],
  ["ord_disputa", "u4", "p4", "marketing", "Campanha de black friday", "Divergência sobre entregáveis de criativos.", 6200, 20, "DISPUTA", "prop_12"],
  ["ord_aprov1", "u3", "p1", "tecnologia", "API de integração de pagamentos", "Endpoints e documentação entregues.", 7200, 22, "APROVADO", "prop_13"],
  ["ord_aprov2", "u1", "p8", "marketing", "Textos para site institucional", "12 páginas revisadas e aprovadas.", 2100, 9, "APROVADO", "prop_14"],
  ["ord_liq1", "u8", "p9", "consultoria", "Regularização de MEI", "Abertura e emissão de DAS.", 890, 5, "PAGO_LIQUIDADO", "prop_15"],
  ["ord_liq2", "u4", "p6", "design", "Animação para stories", "10 animações em formatos sociais.", 2800, 11, "PAGO_LIQUIDADO", "prop_16"],
  ["ord_nota", "u3", "p5", "consultoria", "Emissão de notas retroativas", "Regularização de NFS-e dos últimos 6 meses.", 3800, 16, "NOTA_EMITIDA", "prop_17"],
  ["ord_done1", "u1", "p2", "design", "Manual de marca completo", "Entrega final com todos os marcos aprovados.", 3100, 14, "CONCLUIDO", "prop_18"],
  ["ord_done2", "u3", "p7", "tecnologia", "Deploy de nova versão", "Publicação e validação em produção.", 6400, 12, "CONCLUIDO", "prop_19"],
  ["ord_done3", "u8", "p3", "reforma", "Manutenção predial", "Rotina de manutenção com evidências.", 4300, 10, "CONCLUIDO", "prop_20"],
  ["ord_cancel", "u4", null, "design", "Fotografia de produto", "Cancelado pelo cliente antes da contratação.", 1500, 7, "CANCELADO", null],
  ["ord_estorno", "u8", "p10", "reforma", "Troca de torneiras", "Estornado por divergência fiscal.", 1200, 5, "ESTORNADO", "prop_21"],
];

const STATUS_TO_MILESTONES = {
  RASCUNHO: ["PENDENTE", "PENDENTE"],
  PUBLICADO: ["PENDENTE", "PENDENTE"],
  PROPOSTA: ["PENDENTE", "PENDENTE"],
  CONTRATADO: ["PENDENTE", "PENDENTE"],
  PAGO_RETIDO: ["PENDENTE", "PENDENTE"],
  EM_EXECUCAO: ["ENTREGUE", "PENDENTE"],
  EM_ACEITE: ["ENTREGUE", "ENTREGUE"],
  DISPUTA: ["ENTREGUE", "PENDENTE"],
  APROVADO: ["APROVADO", "APROVADO"],
  PAGO_LIQUIDADO: ["APROVADO", "APROVADO"],
  NOTA_EMITIDA: ["APROVADO", "APROVADO"],
  CONCLUIDO: ["APROVADO", "APROVADO"],
  CANCELADO: ["PENDENTE", "PENDENTE"],
  ESTORNADO: ["APROVADO", "PENDENTE"],
};

export function buildOrders() {
  const companies = { u1: "Ana Silva", u3: "TechCorp", u4: "Estúdio Norte", u8: "LogiFácil" };
  const providers = { p1: "DevSolutions", p2: "Criativa Design", p3: "ReforMax", p4: "Growth Lab", p5: "Consultoria Prime", p6: "Motion Studio", p7: "CloudBridge", p8: "Palavra Viva", p9: "Escritório Horizonte", p10: "Instala Fácil", p12: "Estúdio Linear" };
  const costCenters = { u1: "CC-MARKETING", u3: "CC-TI", u4: "CC-CRIATIVO", u8: "CC-OPERACOES" };
  const approvers = { u1: "Ana Silva", u3: "Bruno Almeida", u4: "Carla Mendes", u8: "Marcos Rocha" };

  return ORDER_SEEDS.map((s, i) => {
    const [id, companyId, providerId, category, title, scope, budget, deadline, status, proposalId] = s;
    const criteria = [
      `Evidência anexada e critérios de ${title.toLowerCase()} validados`,
      "Entrega final revisada e aprovada pelo contratante",
    ];
    const paymentStatus = ["PAGO_RETIDO", "EM_EXECUCAO", "EM_ACEITE", "DISPUTA", "APROVADO", "PAGO_LIQUIDADO", "NOTA_EMITIDA", "CONCLUIDO", "ESTORNADO"].includes(status)
      ? (status === "PAGO_RETIDO" ? "RETIDO" : status === "ESTORNADO" ? "ESTORNADO" : "LIBERADO")
      : "PENDENTE";
    return {
      id, companyId, companyName: companies[companyId], providerId,
      providerName: providerId ? providers[providerId] : null,
      category, title, scope, budget, deadline, status, proposalId,
      costCenter: costCenters[companyId], approver: approvers[companyId],
      priority: i % 5 === 0 ? "ALTA" : i % 3 === 0 ? "MÉDIA" : "NORMAL",
      attachments: (i % 4) + 1,
      milestones: ms(["Primeira entrega", "Entrega final"], STATUS_TO_MILESTONES[status], criteria),
      paymentStatus,
      invoiceStatus: ["NOTA_EMITIDA", "CONCLUIDO"].includes(status) ? "AUTORIZADA" : "PENDENTE",
      autoAcceptDays: 2 + (i % 3),
      createdAt: iso(45 - i),
      updatedAt: iso(Math.max(0, 12 - i)),
    };
  });
}

/* ----------------------- Propostas ----------------------- */
export function buildProposals() {
  const data = [
    ["prop_1", "ord_prop1", "p2", 1750, "Entrego em 8 dias úteis com 2 rodadas de ajuste.", "ENVIADA", 9],
    ["prop_2", "ord_prop2", "p5", 4400, "Já atendemos municípios com retenção de ISS.", "ENVIADA", 8],
    ["prop_3", "ord_contrat1", "p7", 7300, "Plano de ação com 3 marcos e relatório final.", "ACEITA", 20],
    ["prop_4", "ord_contrat2", "p6", 3750, "Captação + edição com 2 revisões.", "ACEITA", 18],
    ["prop_5", "ord_ret1", "p1", 8200, "Escopo fechado com Pix e split automático.", "ACEITA", 32],
    ["prop_6", "ord_ret2", "p3", 11800, "Cronograma semanal com evidências.", "ACEITA", 28],
    ["prop_7", "ord_active", "p1", 4150, "Diagnóstico em 48h e correções em 6 dias.", "ACEITA", 15],
    ["prop_8", "ord_exec1", "p7", 5200, "Dashboards + alertas em 3 ambientes.", "ACEITA", 17],
    ["prop_9", "ord_exec2", "p12", 4700, "Componentes com tokens e documentação.", "ACEITA", 14],
    ["prop_10", "ord_aceite1", "p2", 2550, "12 ilustrações vetoriais prontas.", "ACEITA", 11],
    ["prop_11", "ord_aceite2", "p10", 2300, "3 unidades com instalação e nota.", "ACEITA", 7],
    ["prop_12", "ord_disputa", "p4", 5900, "Criativos e gestão de campanha.", "ACEITA", 22],
    ["prop_13", "ord_aprov1", "p1", 7000, "API + documentação + testes.", "ACEITA", 25],
    ["prop_14", "ord_aprov2", "p8", 2050, "12 páginas com SEO e revisão.", "ACEITA", 13],
    ["prop_15", "ord_liq1", "p9", 850, "Abertura MEI e DAS em 5 dias.", "ACEITA", 9],
    ["prop_16", "ord_liq2", "p6", 2750, "10 animações para stories.", "ACEITA", 12],
    ["prop_17", "ord_nota", "p5", 3650, "Regularização com reenvio de notas.", "ACEITA", 19],
    ["prop_18", "ord_done1", "p2", 3050, "Manual completo em PDF e Figma.", "ACEITA", 16],
    ["prop_19", "ord_done2", "p7", 6250, "Deploy seguro com rollback.", "ACEITA", 14],
    ["prop_20", "ord_done3", "p3", 4200, "Rotina mensal com relatórios.", "ACEITA", 13],
    ["prop_21", "ord_estorno", "p10", 1150, "Troca com nota e garantia.", "ACEITA", 8],
    ["prop_22", "ord_op2", "p11", 5050, "PWA com login e push em 15 dias.", "ENVIADA", 5],
    ["prop_23", "ord_op3", "p7", 9500, "Integração ERP com retry e idempotência.", "RECUSADA", 12],
    ["prop_24", "ord_op4", "p8", 2850, "Calendário editorial de 90 dias.", "ENVIADA", 4],
  ];
  return data.map(([id, orderId, providerId, amount, message, status, days]) => ({
    id, orderId, providerId, amount, message, status,
    createdAt: iso(days), updatedAt: iso(Math.max(0, days - 2)),
  }));
}

/* ----------------------- Pagamentos ----------------------- */
export function buildPayments() {
  const data = [
    ["pg1", "ord_ret1", 8500, "RETIDO", "ESCROW", 32],
    ["pg2", "ord_ret2", 12500, "RETIDO", "ESCROW", 28],
    ["pg3", "ord_active", 4200, "RETIDO", "ESCROW", 15],
    ["pg4", "ord_exec1", 5400, "RETIDO", "ESCROW", 17],
    ["pg5", "ord_exec2", 4800, "RETIDO", "ESCROW", 14],
    ["pg6", "ord_aprov1", 6480, "LIBERADO", "PRESTADOR", 6],
    ["pg7", "ord_aprov1", 720, "LIBERADO", "COMISSAO_PLATAFORMA", 6],
    ["pg8", "ord_aprov2", 1890, "LIBERADO", "PRESTADOR", 5],
    ["pg9", "ord_aprov2", 210, "LIBERADO", "COMISSAO_PLATAFORMA", 5],
    ["pg10", "ord_liq1", 801, "LIBERADO", "PRESTADOR", 4],
    ["pg11", "ord_liq1", 89, "LIBERADO", "COMISSAO_PLATAFORMA", 4],
    ["pg12", "ord_liq2", 2520, "LIBERADO", "PRESTADOR", 4],
    ["pg13", "ord_liq2", 280, "LIBERADO", "COMISSAO_PLATAFORMA", 4],
    ["pg14", "ord_nota", 3420, "LIBERADO", "PRESTADOR", 3],
    ["pg15", "ord_nota", 380, "LIBERADO", "COMISSAO_PLATAFORMA", 3],
    ["pg16", "ord_done1", 2790, "LIBERADO", "PRESTADOR", 2],
    ["pg17", "ord_done1", 310, "LIBERADO", "COMISSAO_PLATAFORMA", 2],
    ["pg18", "ord_done2", 5760, "LIBERADO", "PRESTADOR", 2],
    ["pg19", "ord_done2", 640, "LIBERADO", "COMISSAO_PLATAFORMA", 2],
    ["pg20", "ord_done3", 3870, "LIBERADO", "PRESTADOR", 1],
    ["pg21", "ord_done3", 430, "LIBERADO", "COMISSAO_PLATAFORMA", 1],
    ["pg22", "ord_estorno", 1200, "ESTORNADO", "ESTORNO", 7],
  ];
  return data.map(([id, orderId, amount, status, type, days]) => ({
    id, orderId, amount, status, type, method: "PIX", createdAt: iso(days),
    idempotencyKey: `idem-${id}`,
  }));
}

/* ----------------------- Notas fiscais ----------------------- */
export function buildFiscalNotes() {
  const data = [
    ["nf1", "ord_aprov1", "NFS-e prestador", 6480, "AUTORIZADA", "CloudBridge", "12.345.678/0001-90", "São Paulo", 6],
    ["nf2", "ord_aprov1", "NFS-e comissão", 720, "AUTORIZADA", "FacilServ Tech", "99.888.777/0001-00", "São Paulo", 6],
    ["nf3", "ord_aprov2", "NFS-e prestador", 1890, "AUTORIZADA", "Palavra Viva", "44.555.666/0001-11", "Porto Alegre", 5],
    ["nf4", "ord_aprov2", "NFS-e comissão", 210, "AUTORIZADA", "FacilServ Tech", "99.888.777/0001-00", "São Paulo", 5],
    ["nf5", "ord_liq1", "NFS-e prestador", 801, "AUTORIZADA", "Escritório Horizonte", "55.666.777/0001-22", "Campinas", 4],
    ["nf6", "ord_liq1", "NFS-e comissão", 89, "AUTORIZADA", "FacilServ Tech", "99.888.777/0001-00", "São Paulo", 4],
    ["nf7", "ord_liq2", "NFS-e prestador", 2520, "AUTORIZADA", "Motion Studio", "66.777.888/0001-33", "Recife", 4],
    ["nf8", "ord_liq2", "NFS-e comissão", 280, "AUTORIZADA", "FacilServ Tech", "99.888.777/0001-00", "São Paulo", 4],
    ["nf9", "ord_nota", "NFS-e prestador", 3420, "REJEITADA", "Consultoria Prime", "11.222.333/0001-44", "São Paulo", 3],
    ["nf10", "ord_nota", "NFS-e prestador", 3420, "AUTORIZADA", "Consultoria Prime", "11.222.333/0001-44", "São Paulo", 2],
    ["nf11", "ord_nota", "NFS-e comissão", 380, "AUTORIZADA", "FacilServ Tech", "99.888.777/0001-00", "São Paulo", 2],
    ["nf12", "ord_done1", "NFS-e prestador", 2790, "AUTORIZADA", "Criativa Design", "33.444.555/0001-66", "Rio de Janeiro", 2],
    ["nf13", "ord_done1", "NFS-e comissão", 310, "AUTORIZADA", "FacilServ Tech", "99.888.777/0001-00", "São Paulo", 2],
    ["nf14", "ord_done2", "NFS-e prestador", 5760, "AUTORIZADA", "CloudBridge", "12.345.678/0001-90", "São Paulo", 1],
    ["nf15", "ord_done2", "NFS-e comissão", 640, "AUTORIZADA", "FacilServ Tech", "99.888.777/0001-00", "São Paulo", 1],
    ["nf16", "ord_done3", "NFS-e prestador", 3870, "CANCELADA", "ReforMax", "55.666.777/0001-88", "Belo Horizonte", 1],
    ["nf17", "ord_done3", "NFS-e prestador", 3870, "AUTORIZADA", "ReforMax", "55.666.777/0001-88", "Belo Horizonte", 1],
    ["nf18", "ord_done3", "NFS-e comissão", 430, "AUTORIZADA", "FacilServ Tech", "99.888.777/0001-00", "São Paulo", 1],
  ];
  return data.map(([id, orderId, type, amount, status, issuer, issuerDoc, city, days], i) => ({
    id, orderId, type, amount, status, issuer, issuerDoc, municipality: city,
    number: `NFS-e ${String(202600 + i).padStart(6, "0")}`,
    indIntermed: 1, issuedAt: iso(days), xmlUrl: `mock://xml/${id}`, danfeUrl: `mock://danfe/${id}`,
  }));
}

/* ------------------------- Avaliações ------------------------- */
export function buildReviews() {
  const data = [
    ["rv1", "ord_done1", "p2", 5, "Entrega impecável, comunicação clara em cada marco.", "Ana Silva", 2],
    ["rv2", "ord_done2", "p7", 5, "Deploy sem downtime e documentação excelente.", "Bruno Almeida", 2],
    ["rv3", "ord_done3", "p3", 4, "Muito bom, apenas um atraso no segundo marco.", "Marcos Rocha", 1],
    ["rv4", "ord_liq1", "p9", 5, "Abertura do MEI em 4 dias, sem retrabalho.", "Marcos Rocha", 4],
    ["rv5", "ord_liq2", "p6", 5, "Animações ficaram ótimas para os stories.", "Carla Mendes", 4],
    ["rv6", "ord_nota", "p5", 4, "Corrigiu a rejeição da nota no mesmo dia.", "Bruno Almeida", 2],
    ["rv7", "ord_aprov1", "p1", 5, "API entregue com testes e exemplos.", "Bruno Almeida", 6],
    ["rv8", "ord_aprov2", "p8", 4, "Textos revisados com atenção aos detalhes.", "Ana Silva", 5],
    ["rv9", "ord_done1", "p2", 5, "Manual de marca muito bem organizado.", "Ana Silva", 1],
    ["rv10", "ord_done2", "p7", 5, "SLA cumprido e relatório transparente.", "Bruno Almeida", 1],
    // Avaliações adicionais (catálogo ampliado / prestadores concorrentes)
    ["rv11", "ord_done1", "p14", 5, "Identidade entregue no prazo, com ótimas opções.", "Ana Silva", 3],
    ["rv12", "ord_done2", "p13", 4, "Integração estável e bem documentada.", "Bruno Almeida", 4],
    ["rv13", "ord_done3", "p15", 4, "Obra limpa e cronograma respeitado.", "Marcos Rocha", 5],
    ["rv14", "ord_liq1", "p21", 5, "CNPJ aberto sem retrabalho, suporte ágil.", "Marcos Rocha", 6],
    ["rv15", "ord_liq2", "p18", 5, "Vídeo ficou ótimo para as redes sociais.", "Carla Mendes", 7],
    ["rv16", "ord_nota", "p17", 4, "Corrigiu as rejeições e explicou cada regra.", "Bruno Almeida", 5],
    ["rv17", "ord_aprov1", "p19", 5, "Monitoramento funcionando no primeiro dia.", "Bruno Almeida", 8],
    ["rv18", "ord_aprov2", "p20", 4, "Textos revisionados com atenção ao SEO.", "Ana Silva", 9],
    ["rv19", "ord_done1", "p24", 5, "Biblioteca de componentes muito organizada.", "Ana Silva", 10],
    ["rv20", "ord_done3", "p22", 4, "Instalação rápida e com nota na hora.", "Marcos Rocha", 11],
    ["rv21", "ord_done2", "p23", 4, "App publicado com os marcos bem claros.", "Bruno Almeida", 12],
    ["rv22", "ord_liq2", "p16", 4, "Campanha com relatório semanal consistente.", "Carla Mendes", 13],
    ["rv23", "ord_done1", "p2", 5, "Atendimento atencioso do começo ao fim.", "Ana Silva", 14],
    ["rv24", "ord_done3", "p3", 5, "Equipe pontual e com evidências de cada etapa.", "Marcos Rocha", 15],
    ["rv25", "ord_done2", "p7", 5, "Documentação impecável e SLA cumprido.", "Bruno Almeida", 16],
    ["rv26", "ord_liq1", "p9", 5, "Resolveram tudo em poucos dias.", "Marcos Rocha", 17],
    ["rv27", "ord_aprov2", "p8", 4, "Revisão cuidadosa e prazo respeitado.", "Ana Silva", 18],
    ["rv28", "ord_done1", "p12", 5, "Design system pronto para o time usar.", "Ana Silva", 19],
    ["rv29", "ord_done2", "p1", 4, "Correções entregues com transparência.", "Bruno Almeida", 20],
    ["rv30", "ord_done3", "p10", 4, "Instalação com garantia e nota fiscal.", "Marcos Rocha", 21],
    // Avaliações dos novos prestadores / serviços adicionais
    ["rv31", "ord_done1", "p25", 4, "Site entregue com comunicacao clara.", "Ana Silva", 22],
    ["rv32", "ord_done1", "p26", 5, "Marca com varias opcoes e entrega rapida.", "Ana Silva", 23],
    ["rv33", "ord_done3", "p27", 4, "Servico executado com evidencias.", "Marcos Rocha", 24],
    ["rv34", "ord_liq2", "p28", 4, "Campanha bem acompanhada.", "Carla Mendes", 25],
    ["rv35", "ord_nota", "p29", 5, "Notas regularizadas sem retrabalho.", "Bruno Almeida", 26],
    ["rv36", "ord_liq2", "p30", 4, "Video pronto no prazo combinado.", "Carla Mendes", 27],
    ["rv37", "ord_done2", "p31", 5, "Infraestrutura estavel apos a entrega.", "Bruno Almeida", 28],
    ["rv38", "ord_aprov2", "p32", 4, "Textos bem revisados e objetivos.", "Ana Silva", 29],
    ["rv39", "ord_liq1", "p33", 5, "Contabilidade em dia e sem surpresa.", "Marcos Rocha", 30],
    ["rv40", "ord_aceite2", "p34", 4, "Instalacao Rapida e com nota.", "Marcos Rocha", 31],
    ["rv41", "ord_done2", "p35", 4, "Aplicativo publicado com marcos claros.", "Bruno Almeida", 32],
    ["rv42", "ord_done1", "p36", 5, "Identidade muito bem aplicada.", "Ana Silva", 33],
    ["rv43", "ord_done1", "p14", 4, "Material grafico consistente.", "Ana Silva", 34],
    ["rv44", "ord_done3", "p15", 5, "Obra finalizada dentro do cronograma.", "Marcos Rocha", 35],
    ["rv45", "ord_aprov1", "p19", 5, "Ambiente monitorado corretamente.", "Bruno Almeida", 36],
    ["rv46", "ord_aprov2", "p20", 4, "Conteudo alinhado ao SEO.", "Ana Silva", 37],
    ["rv47", "ord_done2", "p23", 5, "PWA entregue com documentacao.", "Bruno Almeida", 38],
    ["rv48", "ord_done1", "p24", 4, "Componentes faceis de reutilizar.", "Ana Silva", 39],
  ];
  return data.map(([id, orderId, providerId, rating, comment, author, days]) => ({
    id, orderId, providerId, rating, comment, author, createdAt: iso(days),
    criteria: { quality: rating, sla: Math.max(3, rating - 1), communication: rating },
  }));
}

/* -------------------- Trilha de auditoria -------------------- */
export function buildAuditTrail() {
  const events = [
    ["ev1", "ord_done1", "ORDER_CREATED", "Ana Silva", 16],
    ["ev2", "ord_done1", "PAYMENT_HELD", "Sistema", 15],
    ["ev3", "ord_done1", "MILESTONE_DELIVERED", "Criativa Design", 10],
    ["ev4", "ord_done1", "DELIVERY_ACCEPTED", "Ana Silva", 6],
    ["ev5", "ord_done1", "PAYMENT_RELEASED", "Sistema", 6],
    ["ev6", "ord_done1", "INVOICE_AUTHORIZED", "Prefeitura", 5],
    ["ev7", "ord_nota", "INVOICE_REJECTED", "Prefeitura", 3],
    ["ev8", "ord_nota", "INVOICE_RESENT", "Consultoria Prime", 2],
    ["ev9", "ord_estorno", "PAYMENT_REFUNDED", "Sistema", 7],
    ["ev10", "ord_disputa", "DISPUTE_OPENED", "Carla Mendes", 4],
    ["ev11", "ord_active", "MILESTONE_DELIVERED", "DevSolutions", 3],
    ["ev12", "ord_aceite1", "AUTO_ACCEPT_APPLIED", "Sistema", 2],
    ["ev13", "ord_ret1", "PAYMENT_HELD", "Sistema", 32],
    ["ev14", "ord_op1", "ORDER_PUBLISHED", "Ana Silva", 9],
    ["ev15", "ord_prop1", "PROPOSAL_SENT", "Criativa Design", 8],
    ["ev16", "ord_done2", "IDEMPOTENCY_KEY_CHECKED", "Sistema", 2],
  ];
  return events.map(([id, orderId, type, actor, days]) => ({ id, orderId, type, actor, at: iso(days), correlationId: `cid-${id}` }));
}

/* ----------------------- Notificações ----------------------- */
export function buildNotifications() {
  const data = [
    ["nt1", "u1", "Pagamento liberado", "Pedido #done1: R$ 2.790,00 liquidados ao prestador.", false, 2],
    ["nt2", "u1", "Marco entregue", "Manutenção de e-commerce: evidência anexada.", true, 3],
    ["nt3", "u2", "Nova oportunidade", "Site institucional 5 páginas está aberta para proposta.", false, 5],
    ["nt4", "u3", "Nota rejeitada", "NFS-e do pedido #nota foi rejeitada e reenviada.", false, 2],
    ["nt5", "u4", "Disputa aberta", "Campanha de black friday aguarda mediação.", false, 4],
    ["nt6", "u8", "Autoaceite aplicado", "Pedido #aceite2 foi aprovado automaticamente.", true, 2],
    ["nt7", "u1", "Avaliação recebida", "Criativa Design avaliou o pedido #done1 com 5 estrelas.", true, 2],
    ["nt8", "u3", "Exportação pronta", "CSV contábil de outubro disponível.", true, 1],
  ];
  return data.map(([id, userId, title, body, read, days]) => ({ id, userId, title, body, read, createdAt: iso(days) }));
}

export function buildAllSeed() {
  return {
    users: buildUsers(),
    costCenters: buildCostCenters(),
    providers: buildProviders(),
    catalog: buildCatalog(),
    orders: buildOrders(),
    proposals: buildProposals(),
    payments: buildPayments(),
    fiscalNotes: buildFiscalNotes(),
    reviews: buildReviews(),
    auditTrail: buildAuditTrail(),
    notifications: buildNotifications(),
  };
}
