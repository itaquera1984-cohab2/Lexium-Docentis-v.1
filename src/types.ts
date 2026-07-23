export type TipoCurso =
  | 'Aperfeiçoamento / Extensão'
  | 'Especialização'
  | 'Pós-Graduação Lato Sensu'
  | 'Mestrado'
  | 'Doutorado'
  | 'Outros';

export interface CertificadoProcessado {
  id: string;
  nome_curso: string;
  tipo_curso: TipoCurso | string;
  carga_horaria_horas: number;
  carga_horaria_texto: string;
  instituicao: string;
  data_conclusao: string;
  eh_educacao_especial: boolean;
  observacao?: string;
  arquivo_nome?: string;
  arquivo_preview?: string; // base64 or blob URL
  validacao_qr_code?: string;
  aluno_nome?: string;
  titular_correto?: boolean;
  url_autenticidade?: string;
}

export interface Docente {
  id: string;
  nome: string;
  cpf_matricula: string;
  cargo: string;
  escola: string;
  email: string;
  telefone: string;
  data_cadastro: string;
  certificados: CertificadoProcessado[];
  fotoUrl?: string;
}

export interface ResumoQualificacao {
  total_certificados: number;
  total_horas_acumuladas: number;
  maior_titulacao: string;
  possui_formacao_educacao_especial: boolean;
}

export interface FichaDocenteConsolidada {
  docente: {
    nome: string;
    cpf_matricula: string;
    escola: string;
    cargo: string;
    email: string;
    telefone: string;
  };
  certificados_processados: Array<{
    nome_curso: string;
    tipo_curso: string;
    carga_horaria_horas: number;
    carga_horaria_texto: string;
    instituicao: string;
    data_conclusao: string;
    eh_educacao_especial: boolean;
    observacao: string;
    NOME_DO_CURSO?: string;
    TIPO_DE_CURSO?: string;
    CARGA_HORARIA?: string;
    INSTITUICAO_EMISSORA?: string;
    E_EDUCACAO_ESPECIAL?: boolean;
  }>;
  resumo_qualificacao: ResumoQualificacao;
}

export interface NetworkStats {
  total_docentes: number;
  total_certificados: number;
  total_horas: number;
  docentes_com_pos: number;
  docentes_educacao_especial: number;
  percentual_pos: number;
  percentual_educacao_especial: number;
  distribuicao_titulacao: {
    'Doutorado': number;
    'Mestrado': number;
    'Especialização': number;
    'Pós-Graduação Lato Sensu': number;
    'Aperfeiçoamento / Extensão': number;
    'Outros': number;
  };
}

export interface SampleCertificate {
  id: string;
  title: string;
  description: string;
  mimeType: string;
  sampleData: CertificadoProcessado;
  badge: string;
  isSpecialEducation: boolean;
  previewUrl: string;
}
