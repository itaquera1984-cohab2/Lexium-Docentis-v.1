import React, { useRef } from 'react';
import {
  GraduationCap,
  Building2,
  Award,
  Clock,
  PlusCircle,
  FileText,
  Code,
  Trash2,
  CheckCircle2,
  ChevronRight,
  Plus,
  Camera,
} from 'lucide-react';
import { Docente } from '../types';

interface DocenteCardProps {
  docente: Docente;
  onViewDetail: (docente: Docente) => void;
  onAddCertificate: (docente: Docente) => void;
  onExportPDF: (docente: Docente) => void;
  onShowJSON: (docente: Docente) => void;
  onDeleteDocente: (docenteId: string) => void;
  onPhotoUpload?: (docenteId: string, photoUrl: string) => void;
}

export const DocenteCard: React.FC<DocenteCardProps> = ({
  docente,
  onViewDetail,
  onAddCertificate,
  onExportPDF,
  onShowJSON,
  onDeleteDocente,
  onPhotoUpload,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && onPhotoUpload) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          onPhotoUpload(docente.id, reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const totalHoras = docente.certificados.reduce(
    (acc, c) => acc + (c.carga_horaria_horas || 0),
    0
  );

  // Determine highest degree
  const degreesOrder = [
    'Doutorado',
    'Mestrado',
    'Especialização',
    'Pós-Graduação Lato Sensu',
    'Aperfeiçoamento / Extensão',
    'Outros',
  ];

  let maiorTitulacao = 'Graduação';
  for (const deg of degreesOrder) {
    if (docente.certificados.some((c) => c.tipo_curso === deg)) {
      maiorTitulacao = deg;
      break;
    }
  }

  const certsEducacaoEspecial = docente.certificados.filter(
    (c) => c.eh_educacao_especial
  );
  const temEducacaoEspecial = certsEducacaoEspecial.length > 0;

  const getInitials = (nome: string) => {
    if (!nome) return '?';
    const parts = nome.trim().split(/\s+/);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    }
    return parts[0].slice(0, 2).toUpperCase();
  };

  return (
    <div className="bg-white border border-gray-200 hover:border-indigo-200 rounded-3xl p-5 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col justify-between group">
      <div>
        {/* 1. Cabeçalho com Badges de Tipo e Horas */}
        <div className="flex justify-between items-center mb-3">
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-100 tracking-wider uppercase">
            🎓 {maiorTitulacao}
          </span>
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="bg-amber-50 text-amber-700 text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1 border border-amber-100">
              ⏱️ {totalHoras}h
            </span>
            <span className="text-[10px] text-gray-400 font-medium">
              {docente.certificados.length} certificado(s)
            </span>
          </div>
        </div>

        {/* 2. Área Principal: Foto + Dados do Docente (Layout em 2 Colunas) */}
        <div className="flex items-start gap-4 my-3">
          {/* Foto / Avatar do Servidor Interativo */}
          <div className="relative shrink-0 group/avatar cursor-pointer select-none" onClick={() => fileInputRef.current?.click()}>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/png, image/jpeg, image/jpg, image/webp"
              className="hidden"
            />

            <div className="w-16 h-16 rounded-full bg-purple-50 border-2 border-purple-100 group-hover/avatar:border-purple-400 shadow-sm flex items-center justify-center overflow-hidden transition-all duration-200">
              {docente.fotoUrl ? (
                <img
                  src={docente.fotoUrl}
                  alt={docente.nome}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="text-purple-700 font-bold text-lg">
                  {getInitials(docente.nome)}
                </div>
              )}
            </div>

            {/* Ícone de Câmera Discreto que surge no Hover */}
            <div className="absolute -bottom-1 -right-1 bg-white border border-gray-200 text-purple-600 rounded-full p-1 shadow-sm opacity-90 group-hover/avatar:opacity-100 group-hover/avatar:scale-110 group-hover/avatar:bg-purple-50 transition-all duration-200 flex items-center justify-center w-6 h-6">
              <Camera className="w-3.5 h-3.5" />
            </div>

            {/* Tooltip com descrição */}
            <div className="absolute left-1/2 -translate-x-1/2 -bottom-9 hidden group-hover/avatar:flex bg-gray-800 text-white text-[10px] py-1 px-2 rounded-lg shadow-lg whitespace-nowrap z-20 pointer-events-none font-medium leading-none">
              Clique para adicionar/alterar a foto do docente
            </div>
          </div>

          {/* Informações Textuais */}
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-gray-900 text-base leading-snug truncate uppercase group-hover:text-indigo-600 transition-colors">
              {docente.nome}
            </h3>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mt-0.5">
              {docente.cargo}
            </p>

            <div className="mt-2 text-xs text-gray-600 space-y-1">
              <p className="flex items-center gap-1 truncate text-purple-900 font-medium">
                🏢 {docente.escola}
              </p>
              <p className="text-gray-500">
                <strong>CPF/Matrícula:</strong> {docente.cpf_matricula}
              </p>
            </div>
          </div>
        </div>

        {temEducacaoEspecial && (
          <div className="mb-3">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-teal-50 text-teal-800 border border-teal-100 tracking-wider uppercase">
              <CheckCircle2 className="w-3.5 h-3.5 mr-1 text-teal-600" />
              Ed. Especial ({certsEducacaoEspecial.length})
            </span>
          </div>
        )}

        {/* Preview list of certificates */}
        <div className="space-y-2 mb-4 pt-3 border-t border-gray-100">
          <p className="text-[10px] font-extrabold text-gray-400 uppercase tracking-widest">
            Certificados Registrados:
          </p>
          {docente.certificados.length === 0 ? (
            <p className="text-xs text-gray-400 italic py-1">
              Nenhum certificado cadastrado ainda. Clique no ícone de "+" para enviar.
            </p>
          ) : (
            <div className="space-y-1.5">
              {docente.certificados.slice(0, 3).map((cert) => (
                <div
                  key={cert.id}
                  className="p-2.5 rounded-2xl bg-gray-50 border border-gray-100 text-xs flex items-center justify-between hover:bg-gray-100/60 transition-colors"
                >
                  <div className="truncate pr-2">
                    <p className="font-bold text-gray-800 truncate">
                      {cert.nome_curso}
                    </p>
                    <p className="text-[10px] text-gray-500 font-medium truncate">
                      {cert.instituicao} • {cert.tipo_curso}
                    </p>
                  </div>

                  <div className="shrink-0 text-right">
                    <span className="text-[11px] font-mono font-bold text-gray-800">
                      {cert.carga_horaria_texto || `${cert.carga_horaria_horas}h`}
                    </span>
                    {cert.eh_educacao_especial && (
                      <span className="block text-[9px] font-bold text-teal-700 uppercase">
                        Ed. Especial
                      </span>
                    )}
                  </div>
                </div>
              ))}

              {docente.certificados.length > 3 && (
                <p className="text-[11px] text-indigo-600 font-bold text-center pt-1">
                  + {docente.certificados.length - 3} certificados no histórico...
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Card Actions Footer */}
      <div className="pt-3 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center space-x-1">
          <button
            onClick={() => onViewDetail(docente)}
            className="px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-600 text-indigo-700 hover:text-white border border-indigo-100 text-xs font-bold inline-flex items-center transition-all cursor-pointer"
            title="Ver Detalhes e Ficha Completa"
          >
            Ficha Completa
            <ChevronRight className="w-3.5 h-3.5 ml-1" />
          </button>

          <button
            onClick={() => onAddCertificate(docente)}
            className="p-2 rounded-full bg-purple-100 hover:bg-purple-600 text-purple-700 hover:text-white border border-purple-200 text-xs transition-all cursor-pointer flex items-center justify-center w-8 h-8 shadow-sm"
            title="Adicionar Certificado (OCR)"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center space-x-1">
          <button
            onClick={() => onExportPDF(docente)}
            className="p-2 rounded-xl bg-emerald-50 hover:bg-emerald-600 text-emerald-700 hover:text-white border border-emerald-100 text-xs transition-colors cursor-pointer"
            title="Baixar Ficha Cadastral em PDF"
          >
            <FileText className="w-4 h-4" />
          </button>

          <button
            onClick={() => onShowJSON(docente)}
            className="p-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-600 hover:text-gray-900 border border-gray-200 text-xs transition-colors cursor-pointer"
            title="Exibir Estrutura JSON Oficial"
          >
            <Code className="w-4 h-4" />
          </button>

          <button
            onClick={() => onDeleteDocente(docente.id)}
            className="p-2 rounded-xl bg-gray-100 hover:bg-red-50 text-gray-400 hover:text-red-600 border border-gray-200 text-xs transition-colors cursor-pointer"
            title="Excluir Docente"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
