import React from 'react';
import {
  X,
  GraduationCap,
  Building2,
  Mail,
  Phone,
  FileText,
  PlusCircle,
  Code,
  Trash2,
  Award,
  CheckCircle2,
  Calendar,
  Clock,
  ExternalLink,
  MessageCircle,
} from 'lucide-react';
import { Docente } from '../types';

interface DocenteDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  docente: Docente | null;
  onEditDocente: (docente: Docente) => void;
  onAddCertificate: (docente: Docente) => void;
  onExportPDF: (docente: Docente) => void;
  onShowJSON: (docente: Docente) => void;
  onDeleteCertificate: (docenteId: string, certId: string) => void;
}

export const DocenteDetailModal: React.FC<DocenteDetailModalProps> = ({
  isOpen,
  onClose,
  docente,
  onEditDocente,
  onAddCertificate,
  onExportPDF,
  onShowJSON,
  onDeleteCertificate,
}) => {
  if (!isOpen || !docente) return null;

  const totalHoras = docente.certificados.reduce(
    (acc, c) => acc + (c.carga_horaria_horas || 0),
    0
  );

  const certsEdEspecial = docente.certificados.filter((c) => c.eh_educacao_especial);

  const getInitials = (nome: string) => {
    if (!nome) return '?';
    const parts = nome.trim().split(/\s+/);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    }
    return parts[0].slice(0, 2).toUpperCase();
  };

  const handleWhatsAppSend = (cert: any) => {
    const today = new Date();
    const dataFormatted = today.toISOString().split('T')[0].replace(/-/g, '');
    const protocolCode = cert.observacao && cert.observacao.includes('[Protocolo:') 
      ? cert.observacao.match(/Protocolo:\s*([A-Z0-9-]+)/)?.[1] || `LEX-${dataFormatted}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`
      : `LEX-${dataFormatted}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

    const text = `🎓 *LEXIUM DOCENTIS - Comprovante de Recebimento*

Olá, *${docente.nome}*!

Confirmamos que o seu documento foi lido e armazenado com sucesso em nosso sistema de auditoria.

📌 *Detalhes do Registro:*
• *Curso:* ${cert.nome_curso}
• *Tipo:* ${cert.tipo_curso}
• *Carga Horária:* ${cert.carga_horaria_horas || cert.carga_horaria_texto}h
• *Unidade:* ${docente.escola}
• *Protocolo:* ${protocolCode}

_Secretaria Municipal de Educação / Equipe Lexium Docentis_`;

    const cleanPhone = docente.telefone.replace(/\D/g, '');
    const url = `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm animate-fade-in overflow-y-auto">
      <div className="bg-white border border-gray-200 rounded-3xl w-full max-w-4xl text-gray-900 shadow-2xl overflow-hidden my-8">
        {/* Header Banner */}
        <div className="px-6 py-5 bg-gray-50 border-b border-gray-200 flex items-start justify-between">
          <div className="flex items-center space-x-4">
            {docente.fotoUrl ? (
              <img
                src={docente.fotoUrl}
                alt={docente.nome}
                className="w-16 h-16 rounded-full object-cover border-2 border-indigo-200 shadow-sm shrink-0 animate-fade-in"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="w-16 h-16 rounded-full bg-indigo-50 border-2 border-indigo-200 shadow-sm flex items-center justify-center text-indigo-700 font-bold text-lg shrink-0">
                {getInitials(docente.nome)}
              </div>
            )}
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-xl font-bold text-gray-900">{docente.nome}</h3>
                <span className="px-2.5 py-0.5 bg-indigo-50 text-indigo-700 border border-indigo-100 rounded-full text-xs font-bold uppercase tracking-wider">
                  Ficha Oficial
                </span>
              </div>
              <p className="text-xs text-gray-500 font-medium mt-0.5">{docente.cargo}</p>
              <p className="text-xs text-gray-600 font-medium mt-1 flex items-center">
                <Building2 className="w-3.5 h-3.5 mr-1 text-indigo-500" />
                {docente.escola}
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

        {/* Content Body */}
        <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          {/* Quick Stats Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 bg-gray-50 rounded-2xl border border-gray-100 text-center">
              <span className="text-[10px] font-extrabold text-gray-400 uppercase tracking-widest block">Total Horas</span>
              <span className="text-lg font-bold text-gray-900 flex items-center justify-center mt-1">
                <Clock className="w-4 h-4 mr-1 text-amber-500" />
                {totalHoras}h
              </span>
            </div>

            <div className="p-3.5 bg-gray-50 rounded-2xl border border-gray-100 text-center">
              <span className="text-[10px] font-extrabold text-gray-400 uppercase tracking-widest block">Certificados</span>
              <span className="text-lg font-bold text-indigo-600 flex items-center justify-center mt-1">
                <Award className="w-4 h-4 mr-1" />
                {docente.certificados.length}
              </span>
            </div>

            <div className="p-3.5 bg-gray-50 rounded-2xl border border-gray-100 text-center">
              <span className="text-[10px] font-extrabold text-gray-400 uppercase tracking-widest block">Ed. Especial</span>
              <span className="text-lg font-bold text-teal-700 flex items-center justify-center mt-1">
                <CheckCircle2 className="w-4 h-4 mr-1" />
                {certsEdEspecial.length} curso(s)
              </span>
            </div>

            <div className="p-3.5 bg-gray-50 rounded-2xl border border-gray-100 text-center">
              <span className="text-[10px] font-extrabold text-gray-400 uppercase tracking-widest block">CPF / Matrícula</span>
              <span className="text-xs font-bold text-gray-800 block truncate mt-2 font-mono">
                {docente.cpf_matricula}
              </span>
            </div>
          </div>

          {/* Contact Details */}
          <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs font-medium">
            <div className="space-y-1">
              <p className="text-gray-600 flex items-center">
                <Mail className="w-3.5 h-3.5 mr-2 text-indigo-600" />
                <strong>E-mail:</strong> &nbsp;{docente.email}
              </p>
              <p className="text-gray-600 flex items-center">
                <Phone className="w-3.5 h-3.5 mr-2 text-emerald-600" />
                <strong>Telefone:</strong> &nbsp;{docente.telefone}
              </p>
            </div>

            <button
              onClick={() => onEditDocente(docente)}
              className="px-3.5 py-2 bg-white hover:bg-gray-100 text-gray-800 rounded-xl font-bold border border-gray-200 text-xs shrink-0 cursor-pointer shadow-sm"
            >
              Editar Ficha Cadastral
            </button>
          </div>

          {/* Certificates Table */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-extrabold text-gray-400 uppercase tracking-widest flex items-center">
                <Award className="w-4 h-4 mr-2 text-indigo-600" />
                Histórico de Certificados Registrados ({docente.certificados.length})
              </h4>

              <button
                onClick={() => onAddCertificate(docente)}
                className="inline-flex items-center px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow cursor-pointer"
              >
                <PlusCircle className="w-3.5 h-3.5 mr-1.5" />
                Novo Certificado (OCR)
              </button>
            </div>

            {docente.certificados.length === 0 ? (
              <div className="p-8 text-center bg-gray-50 rounded-2xl border border-gray-200 text-gray-500 text-xs font-medium">
                Nenhum certificado registrado ainda. Clique no botão acima para enviar um PDF ou imagem.
              </div>
            ) : (
              <div className="space-y-3">
                {docente.certificados.map((cert) => (
                  <div
                    key={cert.id}
                    className="p-4 bg-gray-50 rounded-2xl border border-gray-200 hover:border-gray-300 space-y-3 transition-colors"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-100 uppercase">
                            {cert.tipo_curso}
                          </span>
                          {cert.eh_educacao_especial && (
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-teal-50 text-teal-800 border border-teal-100 uppercase">
                              ✓ Educação Especial / Inclusiva
                            </span>
                          )}
                        </div>
                        <h5 className="text-sm font-bold text-gray-900 mt-1">
                          {cert.nome_curso}
                        </h5>
                        <p className="text-xs text-gray-500 font-medium mt-0.5">
                          {cert.instituicao} • Conclusão: {cert.data_conclusao}
                        </p>
                      </div>

                      <div className="flex items-center space-x-3 shrink-0">
                        <span className="text-xs font-bold text-gray-800 bg-white px-3 py-1 rounded-xl border border-gray-200 font-mono">
                          {cert.carga_horaria_texto || `${cert.carga_horaria_horas}h`}
                        </span>

                        <button
                          onClick={() => handleWhatsAppSend(cert)}
                          className="p-1.5 bg-white hover:bg-emerald-50 text-gray-400 hover:text-emerald-600 rounded-xl border border-gray-200 transition-colors cursor-pointer"
                          title="Enviar Comprovante no WhatsApp"
                        >
                          <MessageCircle className="w-4 h-4 text-emerald-500" />
                        </button>

                        <button
                          onClick={() => {
                            if (confirm('Remover este certificado?')) {
                              onDeleteCertificate(docente.id, cert.id);
                            }
                          }}
                          className="p-1.5 bg-white hover:bg-red-50 text-gray-400 hover:text-red-600 rounded-xl border border-gray-200 transition-colors cursor-pointer"
                          title="Remover Certificado"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {cert.observacao && (
                      <p className="text-xs text-gray-600 font-medium bg-white p-2.5 rounded-xl border border-gray-200">
                        <strong className="text-gray-900">Observações:</strong> {cert.observacao}
                      </p>
                    )}

                    {cert.validacao_qr_code && (
                      <div className="p-2.5 rounded-xl border text-xs font-medium flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-purple-50/20 border-purple-100/60">
                        <span className="text-purple-900 font-bold uppercase tracking-wider text-[10px] flex items-center">
                          <CheckCircle2 className="w-3.5 h-3.5 mr-1.5 text-purple-600 shrink-0" />
                          Validação de Autenticidade QR Code:
                        </span>
                        {cert.validacao_qr_code.startsWith('http') ? (
                          <a
                            href={cert.validacao_qr_code}
                            target="_blank"
                            rel="noreferrer"
                            className="text-indigo-600 hover:text-indigo-800 font-bold hover:underline font-mono text-[11px] inline-flex items-center gap-1"
                          >
                            {cert.validacao_qr_code} <ExternalLink className="w-3 h-3" />
                          </a>
                        ) : (
                          <span className="text-gray-500 font-semibold font-mono text-[11px]">
                            {cert.validacao_qr_code}
                          </span>
                        )}
                      </div>
                    )}

                    {cert.arquivo_preview && (
                      <div className="pt-2 flex items-center space-x-2 text-xs font-medium">
                        <span className="text-gray-500">Documento Anexo:</span>
                        <a
                          href={cert.arquivo_preview}
                          target="_blank"
                          rel="noreferrer"
                          className="text-indigo-600 hover:underline font-bold inline-flex items-center"
                        >
                          Visualizar Imagem do Diploma <ExternalLink className="w-3 h-3 ml-1" />
                        </a>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Modal Actions Footer */}
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex items-center justify-between">
          <button
            onClick={() => onShowJSON(docente)}
            className="inline-flex items-center px-3.5 py-2 bg-white hover:bg-gray-100 text-gray-800 rounded-xl text-xs font-bold border border-gray-200 transition-colors cursor-pointer"
          >
            <Code className="w-4 h-4 mr-1.5 text-indigo-600" />
            Estrutura JSON Oficial
          </button>

          <div className="flex items-center space-x-3">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-white hover:bg-gray-100 text-gray-800 rounded-xl text-xs font-bold border border-gray-200 transition-colors cursor-pointer"
            >
              Fechar
            </button>

            <button
              onClick={() => onExportPDF(docente)}
              className="inline-flex items-center px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-sm transition-all cursor-pointer"
            >
              <FileText className="w-4 h-4 mr-2" />
              Exportar Ficha em PDF
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
