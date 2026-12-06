export interface AuditTarget {
  slug: string;
  name: string;
  url: string;
  sphere: 'Municipal' | 'Estadual' | 'Federal';
  description: string;
  timeoutMs: number;
  fallbackUrls?: string[];
}

export const AUDIT_TARGETS: AuditTarget[] = [
  {
    slug: 'prefeitura-barra-velha',
    name: 'Prefeitura de Barra Velha - SC',
    url: 'https://barravelha.atende.net',
    sphere: 'Municipal',
    description: 'Portal oficial de serviços municipais e atendimento ao cidadão de Barra Velha/SC.',
    timeoutMs: 45000,
    fallbackUrls: ['https://www.barravelha.sc.gov.br'],
  },
  {
    slug: 'governo-sc',
    name: 'Governo do Estado de Santa Catarina',
    url: 'https://www.sc.gov.br',
    sphere: 'Estadual',
    description: 'Portal institucional central do Poder Executivo do Estado de Santa Catarina.',
    timeoutMs: 45000,
  },
  {
    slug: 'portal-transparencia-federal',
    name: 'Portal da Transparência - Governo Federal',
    url: 'https://portaldatransparencia.gov.br',
    sphere: 'Federal',
    description: 'Plataforma de controle social e transparência dos gastos públicos da União.',
    timeoutMs: 45000,
    fallbackUrls: ['https://portaldatransparencia.gov.br/'],
  },
  {
    slug: 'portal-gov-br',
    name: 'Portal Gov.br',
    url: 'https://www.gov.br/pt-br',
    sphere: 'Federal',
    description: 'Portal único de serviços públicos digitais do Governo Federal do Brasil.',
    timeoutMs: 45000,
  },
  {
    slug: 'detran-sc',
    name: 'DETRAN Santa Catarina',
    url: 'https://www.detran.sc.gov.br',
    sphere: 'Estadual',
    description: 'Portal estadual de serviços de trânsito, habilitação e veículos de Santa Catarina.',
    timeoutMs: 45000,
  },
  {
    slug: 'dados-abertos-federal',
    name: 'Portal de Dados Abertos',
    url: 'https://dados.gov.br',
    sphere: 'Federal',
    description: 'Catálogo oficial de conjuntos de dados abertos governamentais do Brasil.',
    timeoutMs: 45000,
  },
];
