import React, { useState } from 'react';
import { X, Code, Copy, Check, Download } from 'lucide-react';
import { Docente, FichaDocenteConsolidada } from '../types';

interface JSONViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
  docente: Docente | null;
}

export const JSONViewerModal: React.FC<JSONViewerModalProps> = ({
  isOpen,
  onClose,
  docente,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen || !docente) return null;

  const totalHoras = docente.certificados.reduce(
    (acc, c) => acc + (c.carga_horaria_horas || 0),
    0
  );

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

  const possuiEducEspecial = docente.certificados.some((c) => c.eh_educacao_especial);

  // Construct strict JSON object as requested in business rules
  const structuredData: FichaDocenteConsolidada = {
    docente: {
      nome: docente.nome,
      cpf_matricula: docente.cpf_matricula,
      escola: docente.escola,
      cargo: docente.cargo,
      email: docente.email,
      telefone: docente.telefone,
    },
    certificados_processados: docente.certificados.map((c) => ({
      nome_curso: c.nome_curso,
      tipo_curso: c.tipo_curso,
      carga_horaria_horas: c.carga_horaria_horas,
      carga_horaria_texto: c.carga_horaria_texto,
      instituicao: c.instituicao,
      data_conclusao: c.data_conclusao,
      eh_educacao_especial: c.eh_educacao_especial,
      observacao: c.observacao || '',
      NOME_DO_CURSO: c.nome_curso,
      TIPO_DE_CURSO: c.tipo_curso,
      CARGA_HORARIA: c.carga_horaria_texto || `${c.carga_horaria_horas}h`,
      INSTITUICAO_EMISSORA: c.instituicao,
      E_EDUCACAO_ESPECIAL: c.eh_educacao_especial,
    })),
    resumo_qualificacao: {
      total_certificados: docente.certificados.length,
      total_horas_acumuladas: totalHoras,
      maior_titulacao: maiorTitulacao,
      possui_formacao_educacao_especial: possuiEducEspecial,
    },
  };

  const jsonString = JSON.stringify(structuredData, null, 2);

  const handleCopy = () => {
    navigator.clipboard.writeText(jsonString);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadJSON = () => {
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ficha_qualificacao_${docente.nome.replace(/\s+/g, '_')}.json`;
    a.click();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white border border-gray-200 rounded-3xl w-full max-w-3xl text-gray-900 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="p-2.5 bg-indigo-600 text-white rounded-2xl shadow-md shadow-indigo-100">
              <Code className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-gray-900">
                Estrutura JSON Oficial da Ficha Docente
              </h3>
              <p className="text-xs text-gray-500 font-medium">
                Padrão de integração com o frontend e motor gerador de relatórios
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-700 rounded-xl hover:bg-gray-200 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* JSON Code Box */}
        <div className="p-6 space-y-4">
          <div className="relative">
            <pre className="bg-[#0A0A0B] border border-gray-900 rounded-2xl p-4 text-xs font-mono text-emerald-400 max-h-96 overflow-y-auto leading-relaxed shadow-inner">
              {jsonString}
            </pre>

            <button
              onClick={handleCopy}
              className="absolute top-3 right-3 px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold border border-white/20 flex items-center space-x-1.5 shadow cursor-pointer backdrop-blur-sm"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Copiado!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copiar JSON</span>
                </>
              )}
            </button>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-between pt-2">
            <p className="text-xs text-gray-500 font-medium">
              Formato em conformidade com as diretrizes de extração multimodal.
            </p>

            <div className="flex items-center space-x-2">
              <button
                onClick={handleDownloadJSON}
                className="inline-flex items-center px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow transition-all cursor-pointer"
              >
                <Download className="w-4 h-4 mr-1.5" />
                Baixar .JSON
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
