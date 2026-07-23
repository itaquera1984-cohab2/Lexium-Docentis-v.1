import React, { useState } from 'react';
import {
  Award,
  BookOpen,
  Building2,
  FileText,
  Search,
  CheckCircle2,
  GraduationCap,
  Clock,
  ExternalLink,
} from 'lucide-react';
import { Docente } from '../types';

interface EducacaoEspecialMappingProps {
  docentes: Docente[];
  onExportPDF: (docente: Docente) => void;
  onExportConsolidatedPDF: () => void;
}

export const EducacaoEspecialMapping: React.FC<EducacaoEspecialMappingProps> = ({
  docentes,
  onExportPDF,
  onExportConsolidatedPDF,
}) => {
  const [filterQuery, setFilterQuery] = useState('');

  // Filter teachers with at least one Special Education certificate
  const docentesEspeciais = docentes.filter((d) =>
    d.certificados.some((c) => c.eh_educacao_especial)
  );

  const totalCursosEspeciais = docentesEspeciais.reduce((acc, d) => {
    return acc + d.certificados.filter((c) => c.eh_educacao_especial).length;
  }, 0);

  const totalHorasEspeciais = docentesEspeciais.reduce((acc, d) => {
    return (
      acc +
      d.certificados
        .filter((c) => c.eh_educacao_especial)
        .reduce((sum, c) => sum + (c.carga_horaria_horas || 0), 0)
    );
  }, 0);

  const filteredDocentes = docentesEspeciais.filter((d) => {
    if (!filterQuery) return true;
    const query = filterQuery.toLowerCase();
    return (
      d.nome.toLowerCase().includes(query) ||
      d.escola.toLowerCase().includes(query) ||
      d.certificados.some(
        (c) => c.eh_educacao_especial && c.nome_curso.toLowerCase().includes(query)
      )
    );
  });

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Banner Bento Card */}
      <div className="bg-gradient-to-br from-teal-600 to-emerald-700 rounded-3xl p-6 text-white shadow-lg relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="inline-flex items-center space-x-2 px-3 py-1 bg-white/10 backdrop-blur-md border border-white/20 rounded-full text-xs font-bold text-teal-100 mb-3">
              <Award className="w-4 h-4" />
              <span>ACOMPANHAMENTO INSTITUCIONAL E INCLUSÃO</span>
            </div>

            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              Mapeamento de Formação em Educação Especial / Inclusiva
            </h2>
            <p className="text-teal-100 text-xs sm:text-sm mt-1 max-w-3xl font-medium">
              Listagem nominal de docentes qualificados para Atendimento Educacional Especializado (AEE), Libras, Braille, Transtorno do Espectro Autista (TEA), deficiências e tecnologias assistivas na rede.
            </p>
          </div>

          <button
            onClick={onExportConsolidatedPDF}
            className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-white text-teal-900 shadow-md hover:bg-teal-50 transition-all shrink-0 cursor-pointer"
          >
            <FileText className="w-4 h-4 mr-2 text-teal-700" />
            Exportar Mapeamento (PDF)
          </button>
        </div>

        {/* Stats Row Bento Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6 pt-4 border-t border-teal-500/30">
          <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/20">
            <span className="text-[10px] text-teal-100 font-extrabold uppercase tracking-widest block">Docentes Aptos</span>
            <span className="text-xl font-bold text-white mt-1 block">
              {docentesEspeciais.length} docentes ({docentes.length > 0 ? Math.round((docentesEspeciais.length / docentes.length) * 100) : 0}% da rede)
            </span>
          </div>

          <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/20">
            <span className="text-[10px] text-teal-100 font-extrabold uppercase tracking-widest block">Cursos Registrados</span>
            <span className="text-xl font-bold text-white mt-1 block">
              {totalCursosEspeciais} certificações
            </span>
          </div>

          <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/20">
            <span className="text-[10px] text-teal-100 font-extrabold uppercase tracking-widest block">Horas em Inclusão</span>
            <span className="text-xl font-bold text-white mt-1 block">
              {totalHorasEspeciais}h acumuladas
            </span>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-gray-200 shadow-sm">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-gray-400" />
          <input
            type="text"
            value={filterQuery}
            onChange={(e) => setFilterQuery(e.target.value)}
            placeholder="Filtrar por nome do docente, escola ou curso (ex: Libras, AEE, TEA)..."
            className="w-full pl-9 pr-3 py-1.5 bg-gray-50 border border-gray-200 rounded-xl text-xs sm:text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500 font-medium"
          />
        </div>

        <span className="text-xs text-gray-500 font-bold shrink-0">
          Exibindo {filteredDocentes.length} de {docentesEspeciais.length} docentes capacitados
        </span>
      </div>

      {/* Teachers List */}
      {filteredDocentes.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-gray-200 shadow-sm text-gray-500">
          <Award className="w-12 h-12 mx-auto text-gray-400 mb-3" />
          <p className="text-base font-bold text-gray-800">
            Nenhum docente com formação em Educação Especial encontrado para a busca.
          </p>
          <p className="text-xs text-gray-500 mt-1">
            Envie certificados contendo termos como Libras, AEE, TEA, Braille ou Educação Inclusiva.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredDocentes.map((docente) => {
            const certsEspeciaisDocente = docente.certificados.filter(
              (c) => c.eh_educacao_especial
            );

            return (
              <div
                key={docente.id}
                className="bg-white border border-gray-200 hover:border-teal-200 rounded-3xl p-5 shadow-sm transition-all space-y-4"
              >
                {/* Teacher Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-100">
                  <div>
                    <div className="flex items-center space-x-2">
                      <h3 className="text-base font-bold text-gray-900">{docente.nome}</h3>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-teal-50 text-teal-800 border border-teal-100">
                        ✓ Apto em Ed. Especial
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5 font-medium">
                      {docente.cargo} • <strong className="text-gray-800">{docente.escola}</strong>
                    </p>
                  </div>

                  <button
                    onClick={() => onExportPDF(docente)}
                    className="inline-flex items-center px-3.5 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-800 border border-gray-200 rounded-xl text-xs font-bold shrink-0 cursor-pointer transition-colors"
                  >
                    <FileText className="w-3.5 h-3.5 mr-1.5 text-teal-600" />
                    Ficha Individual (PDF)
                  </button>
                </div>

                {/* Specific Special Education Courses List */}
                <div className="space-y-2">
                  <span className="text-[10px] font-extrabold text-teal-700 uppercase tracking-widest block">
                    Cursos e Qualificações em Educação Especial ({certsEspeciaisDocente.length}):
                  </span>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {certsEspeciaisDocente.map((cert) => (
                      <div
                        key={cert.id}
                        className="bg-teal-50/50 p-3.5 rounded-2xl border border-teal-100/80 space-y-1.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-xs font-bold text-gray-900 line-clamp-2">
                            {cert.nome_curso}
                          </h4>
                          <span className="text-xs font-bold text-gray-800 shrink-0 bg-white px-2 py-0.5 rounded-lg border border-gray-200">
                            {cert.carga_horaria_texto || `${cert.carga_horaria_horas}h`}
                          </span>
                        </div>

                        <p className="text-[11px] text-gray-600 font-medium">
                          {cert.instituicao} • <span className="text-teal-700 font-bold">{cert.tipo_curso}</span>
                        </p>

                        {cert.observacao && (
                          <p className="text-[10px] text-gray-600 italic bg-white/80 p-2 rounded-xl border border-teal-100">
                            "{cert.observacao}"
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
