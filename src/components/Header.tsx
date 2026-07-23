import React from 'react';
import {
  GraduationCap,
  FileCheck2,
  PlusCircle,
  FileText,
  Award,
  Search,
  BookOpenCheck,
  Building2,
  RotateCcw,
  Settings,
} from 'lucide-react';

interface HeaderProps {
  onOpenDocenteModal: () => void;
  onOpenUploadModal: () => void;
  onExportConsolidatedPDF: () => void;
  onResetToSampleData?: () => void;
  onOpenSettingsModal?: () => void;
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  selectedSchool: string;
  setSelectedSchool: (school: string) => void;
  schools: string[];
  activeTab: 'docentes' | 'educacao_especial' | 'estatisticas';
  setActiveTab: (tab: 'docentes' | 'educacao_especial' | 'estatisticas') => void;
  totalDocentes: number;
  totalEducacaoEspecial: number;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenDocenteModal,
  onOpenUploadModal,
  onExportConsolidatedPDF,
  onResetToSampleData,
  onOpenSettingsModal,
  searchTerm,
  setSearchTerm,
  selectedSchool,
  setSelectedSchool,
  schools,
  activeTab,
  setActiveTab,
  totalDocentes,
  totalEducacaoEspecial,
}) => {
  return (
    <div className="w-full bg-slate-50">
      {/* 1. CABEÇALHO INSTITUCIONAL LEXIUM DOCENTIS */}
      <header className="w-full bg-white border-b border-gray-200 py-4 px-4 sm:px-8 shadow-sm">
        <div className="max-w-[1700px] mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          
          {/* 1. Lado Esquerdo: Logo Corporativa LEXIUM */}
          <div className="flex items-center min-w-[220px] shrink-0 justify-center md:justify-start">
            <img 
              src="/lexium.png" 
              alt="Lexium" 
              className="h-12 md:h-14 w-auto object-contain cursor-pointer transition-transform duration-300 ease-in-out hover:scale-105"
            />
          </div>

          {/* 2. Bloco Central: Título do Sistema */}
          <div className="text-center flex-1">
            <span className="text-[11px] font-bold tracking-widest text-slate-400 uppercase block">
              PAINEL DE GESTÃO EDUCACIONAL
            </span>
            <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight leading-none my-0.5">
              LEXIUM <span className="text-purple-700">DOCENTIS</span>
            </h1>
            <span className="text-xs font-semibold text-purple-600 tracking-wide uppercase block">
              Mapeamento e Qualificação Docente Multimodal
            </span>
          </div>

          {/* 3. Lado Direito: Logo LEXIUM DOCENTIS Ampliada + Assinatura */}
          <div className="flex items-center gap-3 justify-center md:justify-end min-w-[340px] shrink-0">
            <img 
              src="/lexiumdocentis.png" 
              alt="Lexium Docentis" 
              className="h-16 md:h-20 w-auto object-contain cursor-pointer transition-transform duration-300 ease-in-out hover:scale-110"
            />
            <div className="text-left border-l border-gray-200 pl-3 hidden sm:block">
              <span className="text-xs font-extrabold text-slate-700 block leading-tight tracking-wider uppercase">LEXIUM DOCENTIS</span>
              <span className="text-[11px] text-purple-700 font-bold leading-tight block mt-0.5">
                Dados, Inteligência, <br />
                Aprendizagem <span className="text-purple-900 font-extrabold">que geram Resultados</span>
              </span>
            </div>
          </div>

        </div>
      </header>

      {/* 2. BARRA DE FILTROS E AÇÕES INTEGRADA */}
      <div className="w-full bg-white border-b border-gray-200 py-4 px-4 sm:px-8 shadow-sm">
        <div className="max-w-[1700px] mx-auto flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          {/* Esquerda: Tabs */}
          <div className="flex flex-wrap items-center gap-2 bg-slate-100 p-1.5 rounded-2xl border border-slate-200/80 shrink-0">
            <button
              id="tab-docentes"
              onClick={() => setActiveTab('docentes')}
              className={`inline-flex items-center px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                activeTab === 'docentes'
                  ? 'bg-white text-purple-700 shadow-sm border border-slate-200/40'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
              }`}
            >
              <BookOpenCheck className="w-4 h-4 mr-1.5 text-purple-600" />
              Fichas Docentes
              <span className="ml-2 px-1.5 py-0.5 bg-slate-200 text-slate-700 rounded-lg text-xs font-extrabold">
                {totalDocentes}
              </span>
            </button>

            <button
              id="tab-educacao-especial"
              onClick={() => setActiveTab('educacao_especial')}
              className={`inline-flex items-center px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                activeTab === 'educacao_especial'
                  ? 'bg-teal-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
              }`}
            >
              <Award className="w-4 h-4 mr-1.5 text-teal-400" />
              Mapeamento Ed. Especial
              <span className="ml-2 px-1.5 py-0.5 bg-teal-100 text-teal-800 rounded-lg text-xs font-extrabold">
                {totalEducacaoEspecial}
              </span>
            </button>

            <button
              id="tab-estatisticas"
              onClick={() => setActiveTab('estatisticas')}
              className={`inline-flex items-center px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                activeTab === 'estatisticas'
                  ? 'bg-white text-slate-800 shadow-sm border border-slate-200/40'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
              }`}
            >
              <Building2 className="w-4 h-4 mr-1.5 text-purple-600" />
              Panorama da Rede
            </button>
          </div>

          {/* Centro: Filtros e Busca */}
          <div className="flex flex-wrap items-center gap-3 flex-1 xl:max-w-xl">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar por nome, curso ou CPF..."
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-xl text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 font-medium transition-colors"
              />
            </div>

            <select
              value={selectedSchool}
              onChange={(e) => setSelectedSchool(e.target.value)}
              className="bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-xl px-3 py-2 text-xs sm:text-sm text-slate-750 font-semibold focus:outline-none focus:ring-2 focus:ring-purple-500 transition-colors"
            >
              <option value="ALL">Todas as Escolas / Unidades</option>
              {schools.map((school) => (
                <option key={school} value={school}>
                  {school}
                </option>
              ))}
            </select>
          </div>

          {/* Direita: Botões de Ação Primária */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {onResetToSampleData && (
              <button
                onClick={onResetToSampleData}
                title="Restaurar dados de exemplo da rede docente"
                className="inline-flex items-center px-3.5 py-2 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-sm"
              >
                <RotateCcw className="w-3.5 h-3.5 mr-1.5 text-amber-600" />
                Carregar Exemplo
              </button>
            )}

            {onOpenSettingsModal && (
              <button
                onClick={onOpenSettingsModal}
                title="Configurações de Integração"
                className="inline-flex items-center px-3.5 py-2 bg-gray-50 hover:bg-gray-100 text-gray-700 border border-gray-200 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-sm"
              >
                <Settings className="w-3.5 h-3.5 mr-1.5 text-gray-500" />
                Configurar
              </button>
            )}

            <button
              id="btn-novo-docente"
              onClick={onOpenDocenteModal}
              className="inline-flex items-center px-3.5 py-2 bg-purple-50 hover:bg-purple-100 text-purple-800 border border-purple-200 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-sm"
            >
              <PlusCircle className="w-4 h-4 mr-1.5 text-purple-600" />
              Novo Docente
            </button>

            <button
              id="btn-upload-ocr"
              onClick={onOpenUploadModal}
              className="inline-flex items-center px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold shadow-md shadow-purple-100 hover:shadow-purple-200 transition-all cursor-pointer"
            >
              <FileCheck2 className="w-4 h-4 mr-2" />
              Upload & OCR IA
            </button>

            <button
              id="btn-export-pdf-rede"
              onClick={onExportConsolidatedPDF}
              className="inline-flex items-center px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-100 hover:shadow-emerald-200 transition-all cursor-pointer"
            >
              <FileText className="w-4 h-4 mr-1.5" />
              Exportar PDF
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
