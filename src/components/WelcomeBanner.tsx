import React from 'react';
import { Sparkles, FileUp, UserPlus, ShieldCheck, CheckCircle2, X } from 'lucide-react';

interface WelcomeBannerProps {
  onOpenDocenteModal: () => void;
  onOpenUploadModal: () => void;
  onDismiss: () => void;
}

export const WelcomeBanner: React.FC<WelcomeBannerProps> = ({
  onOpenDocenteModal,
  onOpenUploadModal,
  onDismiss,
}) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mb-6">
      {/* Left Bento Card: Information Overview */}
      <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-gray-200 shadow-sm flex flex-col justify-between relative overflow-hidden">
        <button
          onClick={onDismiss}
          className="absolute top-4 right-4 p-1.5 text-gray-400 hover:text-gray-700 rounded-lg hover:bg-gray-100 transition-colors"
          title="Fechar aviso"
        >
          <X className="w-4 h-4" />
        </button>

        <div>
          <div className="inline-flex items-center space-x-2 px-3 py-1 bg-indigo-50 border border-indigo-100 rounded-full text-xs font-bold text-indigo-600 mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>SISTEMA DE QUALIFICAÇÃO DOCENTE MULTIMODAL</span>
          </div>

          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-gray-900 mb-2">
            Mapeamento e Extração Visual por Inteligência Artificial
          </h2>

          <p className="text-gray-600 text-xs sm:text-sm leading-relaxed mb-4 font-medium">
            Cadastre professores ou envie diplomas e certificados em <strong className="text-gray-900 font-bold">PDF, JPG ou PNG</strong>. O motor de visão computacional extrai nome, instituições, titulação, carga horária e classifica automaticamente aptidões para <strong className="text-indigo-600 font-bold">Educação Especial / Inclusiva</strong>.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs text-gray-600 font-bold pt-3 border-t border-gray-100">
            <div className="flex items-center space-x-2 bg-gray-50 p-2 rounded-xl border border-gray-100">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>Extrator OCR em Tempo Real</span>
            </div>
            <div className="flex items-center space-x-2 bg-teal-50 p-2 rounded-xl border border-teal-100 text-teal-800">
              <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
              <span>Mapeamento AEE & Inclusão</span>
            </div>
            <div className="flex items-center space-x-2 bg-indigo-50 p-2 rounded-xl border border-indigo-100 text-indigo-900">
              <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0" />
              <span>Relatórios em PDF & JSON</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 mt-4 pt-3">
          <button
            onClick={onOpenDocenteModal}
            className="inline-flex items-center px-4 py-2.5 rounded-xl text-xs font-bold bg-gray-100 hover:bg-gray-200 text-gray-800 border border-gray-200 transition-colors shadow-sm cursor-pointer"
          >
            <UserPlus className="w-4 h-4 mr-2 text-indigo-600" />
            1. Ficha Cadastral
          </button>

          <button
            onClick={onOpenUploadModal}
            className="inline-flex items-center px-4 py-2.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-100 transition-all cursor-pointer"
          >
            <FileUp className="w-4 h-4 mr-2" />
            2. Upload Certificados (OCR)
          </button>
        </div>
      </div>

      {/* Right Bento Card: OCR Vision Engine Interactive Card */}
      <div className="lg:col-span-5 bg-[#0A0A0B] rounded-3xl p-5 border border-gray-900 shadow-md text-white flex flex-col justify-between relative overflow-hidden group">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/20 to-transparent opacity-50 pointer-events-none" />

        <div className="relative z-10 flex justify-between items-start">
          <div className="bg-white/10 backdrop-blur-md px-3 py-1 rounded-lg border border-white/20">
            <p className="text-[10px] text-indigo-300 font-mono font-bold tracking-wider">VISION_OCR_BUFFER</p>
          </div>
          <div className="text-right">
            <p className="text-white font-mono text-[10px] leading-tight font-bold">98.4% PRECISAO IA</p>
            <p className="text-green-400 font-mono text-[10px] font-bold">MULTIMODAL_LAYER_ACTIVE</p>
          </div>
        </div>

        <div className="relative z-10 my-4 flex items-center justify-center">
          {/* Document Scan Visual Representation */}
          <div className="w-full h-36 border-2 border-dashed border-white/20 rounded-2xl flex items-center justify-center bg-white/5 relative overflow-hidden">
            <div className="relative w-4/5 h-4/5 bg-white/10 border border-white/20 rounded-xl p-3 flex flex-col justify-between">
              <div className="space-y-1.5">
                <div className="h-2 w-2/3 bg-indigo-400/80 rounded" />
                <div className="h-2 w-full bg-white/20 rounded" />
                <div className="h-2 w-1/2 bg-white/20 rounded" />
              </div>
              <div className="flex justify-between items-end text-[9px] font-mono text-gray-400">
                <span>CERT_082.PDF</span>
                <span className="px-1.5 py-0.5 bg-indigo-500/30 text-indigo-200 rounded border border-indigo-400/40">360 HORAS</span>
              </div>
            </div>
            {/* Animated Scanning Beam */}
            <div className="absolute inset-x-0 h-[2px] bg-indigo-400 shadow-[0_0_12px_#818cf8] top-1/2 animate-pulse" />
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between gap-2 pt-2 border-t border-white/10">
          <div className="bg-white/5 p-2 rounded-xl border border-white/10 flex-grow">
            <p className="text-[9px] text-gray-400 font-mono uppercase font-bold">Último Processamento</p>
            <p className="text-xs text-indigo-200 font-mono truncate font-bold">QUALIFICACAO_DOCENTE.PDF</p>
          </div>

          <button
            onClick={onOpenUploadModal}
            className="bg-white hover:bg-gray-100 text-black px-3.5 py-2 rounded-xl text-xs font-bold uppercase tracking-tight shadow cursor-pointer shrink-0"
          >
            Escanear
          </button>
        </div>
      </div>
    </div>
  );
};
