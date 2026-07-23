import React, { useState, useEffect, useMemo } from 'react';
import { Docente, CertificadoProcessado, NetworkStats } from './types';
import { INITIAL_DOCENTES } from './data/mockData';
import { Header } from './components/Header';
import { WelcomeBanner } from './components/WelcomeBanner';
import { DocenteCard } from './components/DocenteCard';
import { DocenteFormModal } from './components/DocenteFormModal';
import { UploadModal } from './components/UploadModal';
import { DocenteDetailModal } from './components/DocenteDetailModal';
import { EducacaoEspecialMapping } from './components/EducacaoEspecialMapping';
import { NetworkStatsDashboard } from './components/NetworkStatsDashboard';
import { JSONViewerModal } from './components/JSONViewerModal';
import { SettingsModal } from './components/SettingsModal';
import { generateDocentePDF, generateConsolidatedNetworkPDF } from './utils/pdfGenerator';
import { UserPlus, FileUp, Sparkles, BookOpenCheck, Info, Trash2, Code, FileText, ChevronRight, Plus, AlertTriangle } from 'lucide-react';

export default function App() {
  // Persistence state
  const [docentes, setDocentes] = useState<Docente[]>(() => {
    try {
      const saved = localStorage.getItem('qualificadocente_data');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
      return INITIAL_DOCENTES;
    } catch {
      return INITIAL_DOCENTES;
    }
  });

  const handleResetToSampleData = () => {
    setDocentes(INITIAL_DOCENTES);
    try {
      localStorage.setItem('qualificadocente_data', JSON.stringify(INITIAL_DOCENTES));
    } catch (e) {
      console.error('Erro ao restaurar dados no localStorage:', e);
    }
  };

  useEffect(() => {
    try {
      localStorage.setItem('qualificadocente_data', JSON.stringify(docentes));
    } catch (e) {
      console.error('Erro ao salvar no localStorage:', e);
    }
  }, [docentes]);

  // UI state
  const [showWelcome, setShowWelcome] = useState(true);
  const [activeTab, setActiveTab] = useState<'docentes' | 'educacao_especial' | 'estatisticas'>('docentes');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSchool, setSelectedSchool] = useState('ALL');

  // Modal states
  const [isDocenteModalOpen, setIsDocenteModalOpen] = useState(false);
  const [editingDocente, setEditingDocente] = useState<Docente | null>(null);

  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [uploadTargetDocenteId, setUploadTargetDocenteId] = useState<string>('');

  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedDetailDocente, setSelectedDetailDocente] = useState<Docente | null>(null);

  const [isJsonModalOpen, setIsJsonModalOpen] = useState(false);
  const [jsonDocente, setJsonDocente] = useState<Docente | null>(null);

  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);

  const [docenteToDelete, setDocenteToDelete] = useState<Docente | null>(null);

  // Schools list
  const schools = useMemo(() => {
    const list = Array.from(new Set(docentes.map((d) => d.escola))).filter(Boolean);
    return list.sort();
  }, [docentes]);

  // Compute Network Statistics
  const networkStats = useMemo<NetworkStats>(() => {
    const totalDocentes = docentes.length;
    let totalCertificados = 0;
    let totalHoras = 0;
    let docentesComPos = 0;
    let docentesEducEspecial = 0;

    const distribuicao: NetworkStats['distribuicao_titulacao'] = {
      'Doutorado': 0,
      'Mestrado': 0,
      'Especialização': 0,
      'Pós-Graduação Lato Sensu': 0,
      'Aperfeiçoamento / Extensão': 0,
      'Outros': 0,
    };

    docentes.forEach((d) => {
      totalCertificados += d.certificados.length;

      const hasPos = d.certificados.some((c) =>
        ['Doutorado', 'Mestrado', 'Especialização', 'Pós-Graduação Lato Sensu'].includes(c.tipo_curso)
      );
      if (hasPos) docentesComPos += 1;

      const hasEspecial = d.certificados.some((c) => c.eh_educacao_especial);
      if (hasEspecial) docentesEducEspecial += 1;

      d.certificados.forEach((c) => {
        totalHoras += c.carga_horaria_horas || 0;
        const tipo = (c.tipo_curso || 'Outros') as keyof typeof distribuicao;
        if (distribuicao[tipo] !== undefined) {
          distribuicao[tipo] += 1;
        } else {
          distribuicao['Outros'] += 1;
        }
      });
    });

    const percentualPos = totalDocentes > 0 ? Math.round((docentesComPos / totalDocentes) * 100) : 0;
    const percentualEspecial = totalDocentes > 0 ? Math.round((docentesEducEspecial / totalDocentes) * 100) : 0;

    return {
      total_docentes: totalDocentes,
      total_certificados: totalCertificados,
      total_horas: totalHoras,
      docentes_com_pos: docentesComPos,
      docentes_educacao_especial: docentesEducEspecial,
      percentual_pos: percentualPos,
      percentual_educacao_especial: percentualEspecial,
      distribuicao_titulacao: distribuicao,
    };
  }, [docentes]);

  // Filtered docentes
  const filteredDocentes = useMemo(() => {
    return docentes.filter((d) => {
      // Filter by School
      if (selectedSchool !== 'ALL' && d.escola !== selectedSchool) {
        return false;
      }

      // Filter by Search Query
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase().trim();
        const matchName = d.nome.toLowerCase().includes(q);
        const matchCpf = d.cpf_matricula.toLowerCase().includes(q);
        const matchSchool = d.escola.toLowerCase().includes(q);
        const matchCurso = d.certificados.some(
          (c) =>
            c.nome_curso.toLowerCase().includes(q) ||
            c.instituicao.toLowerCase().includes(q)
        );
        return matchName || matchCpf || matchSchool || matchCurso;
      }

      return true;
    });
  }, [docentes, selectedSchool, searchTerm]);

  // Handlers
  const handleSaveDocente = (updated: Docente) => {
    setDocentes((prev) => {
      const idx = prev.findIndex((d) => d.id === updated.id);
      if (idx >= 0) {
        const newArr = [...prev];
        newArr[idx] = updated;
        return newArr;
      } else {
        return [updated, ...prev];
      }
    });

    if (selectedDetailDocente?.id === updated.id) {
      setSelectedDetailDocente(updated);
    }
  };

  const handleAddCertificate = (docenteId: string, cert: CertificadoProcessado) => {
    setDocentes((prev) =>
      prev.map((d) => {
        if (d.id === docenteId) {
          return {
            ...d,
            certificados: [cert, ...d.certificados],
          };
        }
        return d;
      })
    );

    if (selectedDetailDocente?.id === docenteId) {
      setSelectedDetailDocente((prev) =>
        prev ? { ...prev, certificados: [cert, ...prev.certificados] } : null
      );
    }
  };

  const handleAddNewDocenteAndCertificate = (
    newDocente: Docente,
    cert: CertificadoProcessado
  ) => {
    const fullDocente: Docente = {
      ...newDocente,
      certificados: [cert],
    };
    setDocentes((prev) => [fullDocente, ...prev]);
  };

  const handleDeleteCertificate = (docenteId: string, certId: string) => {
    setDocentes((prev) =>
      prev.map((d) => {
        if (d.id === docenteId) {
          return {
            ...d,
            certificados: d.certificados.filter((c) => c.id !== certId),
          };
        }
        return d;
      })
    );

    if (selectedDetailDocente?.id === docenteId) {
      setSelectedDetailDocente((prev) =>
        prev
          ? {
              ...prev,
              certificados: prev.certificados.filter((c) => c.id !== certId),
            }
          : null
      );
    }
  };

  const handleDeleteDocente = (docenteId: string) => {
    const doc = docentes.find((d) => d.id === docenteId);
    if (doc) {
      setDocenteToDelete(doc);
    }
  };

  const handleConfirmDelete = () => {
    if (docenteToDelete) {
      setDocentes((prev) => prev.filter((d) => d.id !== docenteToDelete.id));
      if (selectedDetailDocente?.id === docenteToDelete.id) {
        setIsDetailModalOpen(false);
        setSelectedDetailDocente(null);
      }
      setDocenteToDelete(null);
    }
  };

  const handlePhotoUpload = async (docenteId: string, photoBase64: string) => {
    const docente = docentes.find((d) => d.id === docenteId);
    if (!docente) return;

    // Optimistically update UI
    setDocentes((prev) =>
      prev.map((d) => (d.id === docenteId ? { ...d, fotoUrl: photoBase64 } : d))
    );
    if (selectedDetailDocente?.id === docenteId) {
      setSelectedDetailDocente((prev) => (prev ? { ...prev, fotoUrl: photoBase64 } : null));
    }

    try {
      const response = await fetch('/api/upload-photo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileBase64: photoBase64,
          escola: docente.escola,
          docenteNome: docente.nome,
          docenteCpf: docente.cpf_matricula,
          mimeType: photoBase64.includes('image/png') ? 'image/png' : 'image/jpeg',
          customSupabaseUrl: localStorage.getItem('supabase_custom_url') || '',
          customSupabaseKey: localStorage.getItem('supabase_custom_key') || '',
        }),
      });

      const data = await response.json();
      if (data.success && data.publicUrl) {
        setDocentes((prev) =>
          prev.map((d) => (d.id === docenteId ? { ...d, fotoUrl: data.publicUrl } : d))
        );
        if (selectedDetailDocente?.id === docenteId) {
          setSelectedDetailDocente((prev) => (prev ? { ...prev, fotoUrl: data.publicUrl } : null));
        }
        console.log('[Supabase Photo Upload] Foto de perfil persistida no Storage:', data.publicUrl);
      }
    } catch (err) {
      console.error('Erro ao enviar foto de perfil para o Supabase Storage:', err);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-[#1A1C1E] font-sans selection:bg-purple-600 selection:text-white flex flex-col justify-between">
      <div>
        {/* Navigation & Search Header */}
        <Header
          onOpenDocenteModal={() => {
            setEditingDocente(null);
            setIsDocenteModalOpen(true);
          }}
          onOpenUploadModal={() => {
            setUploadTargetDocenteId(docentes[0]?.id || '');
            setIsUploadModalOpen(true);
          }}
          onExportConsolidatedPDF={() =>
            generateConsolidatedNetworkPDF(docentes, networkStats)
          }
          onResetToSampleData={handleResetToSampleData}
          onOpenSettingsModal={() => setIsSettingsModalOpen(true)}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          selectedSchool={selectedSchool}
          setSelectedSchool={setSelectedSchool}
          schools={schools}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          totalDocentes={docentes.length}
          totalEducacaoEspecial={networkStats.docentes_educacao_especial}
        />

        {/* Main Content Viewport */}
        <main className="max-w-[1700px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {/* Welcome Banner */}
          {showWelcome && (
            <WelcomeBanner
              onOpenDocenteModal={() => {
                setEditingDocente(null);
                setIsDocenteModalOpen(true);
              }}
              onOpenUploadModal={() => {
                setUploadTargetDocenteId(docentes[0]?.id || '');
                setIsUploadModalOpen(true);
              }}
              onDismiss={() => setShowWelcome(false)}
            />
          )}

          {/* TAB 1: Docentes Cards Grid */}
          {activeTab === 'docentes' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-gray-200 shadow-sm">
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest bg-indigo-50 px-2.5 py-1 rounded-full border border-indigo-100">
                      Painel Geral
                    </span>
                  </div>
                  <h2 className="text-lg font-bold text-gray-900 mt-1 flex items-center">
                    <BookOpenCheck className="w-5 h-5 mr-2 text-indigo-600" />
                    Quadro Geral de Qualificação Docente
                  </h2>
                  <p className="text-xs text-gray-500 mt-0.5 font-medium">
                    {filteredDocentes.length} de {docentes.length} docente(s) exibido(s) no sistema
                  </p>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => {
                      setEditingDocente(null);
                      setIsDocenteModalOpen(true);
                    }}
                    className="inline-flex items-center px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 border border-gray-200 rounded-xl text-xs font-bold shadow-sm transition-colors cursor-pointer"
                  >
                    <UserPlus className="w-4 h-4 mr-1.5 text-indigo-600" />
                    + Cadastrar Docente
                  </button>

                  <button
                    onClick={() => {
                      setUploadTargetDocenteId(docentes[0]?.id || '');
                      setIsUploadModalOpen(true);
                    }}
                    className="inline-flex items-center px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-lg shadow-indigo-100 transition-all cursor-pointer"
                  >
                    <FileUp className="w-4 h-4 mr-1.5" />
                    Upload Certificado (OCR)
                  </button>
                </div>
              </div>

              {filteredDocentes.length === 0 ? (
                <div className="p-12 text-center bg-white rounded-3xl border border-gray-200 shadow-sm text-gray-500 space-y-3">
                  <Sparkles className="w-12 h-12 mx-auto text-indigo-500" />
                  <p className="text-base font-bold text-gray-800">
                    Nenhum docente cadastrado ou encontrado para os filtros selecionados.
                  </p>
                  <p className="text-xs text-gray-500 max-w-md mx-auto">
                    Você pode cadastrar um novo docente, fazer upload de diplomas com IA ou restaurar a base inicial de dados de exemplo.
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                    <button
                      onClick={() => {
                        setSearchTerm('');
                        setSelectedSchool('ALL');
                      }}
                      className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold rounded-xl border border-gray-200 cursor-pointer"
                    >
                      Limpar Filtros de Busca
                    </button>
                    <button
                      onClick={handleResetToSampleData}
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-md shadow-indigo-100 cursor-pointer"
                    >
                      Restaurar Dados Demonstrativos
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
                  {/* Grid de Cards dos Docentes */}
                  <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-6">
                    {filteredDocentes.map((docente) => (
                      <DocenteCard
                        key={docente.id}
                        docente={docente}
                        onViewDetail={(d) => {
                          setSelectedDetailDocente(d);
                          setIsDetailModalOpen(true);
                        }}
                        onAddCertificate={(d) => {
                          setUploadTargetDocenteId(d.id);
                          setIsUploadModalOpen(true);
                        }}
                        onExportPDF={(d) => generateDocentePDF(d)}
                        onShowJSON={(d) => {
                          setJsonDocente(d);
                          setIsJsonModalOpen(true);
                        }}
                        onDeleteDocente={handleDeleteDocente}
                        onPhotoUpload={handlePhotoUpload}
                      />
                    ))}
                  </div>

                  {/* Painel Lateral de Legendas / Guia Instrucional */}
                  <div className="lg:col-span-1 bg-white border border-gray-200 rounded-3xl p-5 shadow-sm space-y-5 lg:sticky lg:top-6">
                    <div className="flex items-center space-x-2.5 pb-3 border-b border-gray-100">
                      <div className="p-2 bg-indigo-50 text-indigo-600 rounded-2xl">
                        <Info className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-gray-900">Legendas & Instruções</h3>
                        <p className="text-[10px] text-gray-500 font-medium">Guia de ações rápidas dos cards</p>
                      </div>
                    </div>

                    <div className="space-y-4">
                      {/* item 0: Avatar / Iniciais */}
                      <div className="flex items-start space-x-3 text-xs">
                        <div className="w-8 h-8 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center border border-purple-200 shrink-0 shadow-sm font-bold text-xs">
                          Avatar
                        </div>
                        <div className="space-y-0.5">
                          <p className="font-bold text-gray-900 flex items-center">
                            Avatar / Iniciais
                          </p>
                          <p className="text-[11px] text-gray-500 font-medium leading-relaxed">
                            Clique para Adicionar ou Alterar a foto do servidor.
                          </p>
                        </div>
                      </div>

                      {/* item 1: + */}
                      <div className="flex items-start space-x-3 text-xs">
                        <div className="w-8 h-8 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center border border-purple-200 shrink-0 shadow-sm">
                          <span className="font-extrabold text-base leading-none -mt-0.5">+</span>
                        </div>
                        <div className="space-y-0.5">
                          <p className="font-bold text-gray-900 flex items-center">
                            + (Mais Roxo)
                          </p>
                          <p className="text-[11px] text-gray-500 font-medium leading-relaxed">
                            Adicionar Certificado / Diploma.
                          </p>
                        </div>
                      </div>

                      {/* item 2: Ficha Completa */}
                      <div className="flex items-start space-x-3 text-xs">
                        <div className="px-2 py-1 rounded-xl bg-purple-100 text-purple-700 border border-purple-200 text-[10px] font-bold flex items-center justify-center shrink-0 shadow-sm h-8">
                          Ficha <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
                        </div>
                        <div className="space-y-0.5">
                          <p className="font-bold text-gray-900">
                            Ficha Completa
                          </p>
                          <p className="text-[11px] text-gray-500 font-medium leading-relaxed">
                            Visualizar Dossiê do Servidor.
                          </p>
                        </div>
                      </div>

                      {/* item 3: Documento Verde */}
                      <div className="flex items-start space-x-3 text-xs">
                        <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center border border-emerald-100 shrink-0 shadow-sm text-base leading-none">
                          📄
                        </div>
                        <div className="space-y-0.5">
                          <p className="font-bold text-gray-900">
                            📄 (Folha Verde)
                          </p>
                          <p className="text-[11px] text-gray-500 font-medium leading-relaxed">
                            Gerar Relatório Individual (PDF).
                          </p>
                        </div>
                      </div>

                      {/* item 4: < > */}
                      <div className="flex items-start space-x-3 text-xs">
                        <div className="w-8 h-8 rounded-xl bg-gray-100 text-gray-600 flex items-center justify-center border border-gray-200 shrink-0 shadow-sm font-mono text-[11px] font-bold">
                          &lt;&gt;
                        </div>
                        <div className="space-y-0.5">
                          <p className="font-bold text-gray-900">
                            &lt; &gt;
                          </p>
                          <p className="text-[11px] text-gray-500 font-medium leading-relaxed">
                            Dados Estruturados (JSON).
                          </p>
                        </div>
                      </div>

                      {/* item 5: Lixeira */}
                      <div className="flex items-start space-x-3 text-xs">
                        <div className="w-8 h-8 rounded-xl bg-red-50 text-red-600 flex items-center justify-center border border-red-100 shrink-0 shadow-sm">
                          <Trash2 className="w-4 h-4" />
                        </div>
                        <div className="space-y-0.5">
                          <p className="font-bold text-gray-900">
                            Lixeira
                          </p>
                          <p className="text-[11px] text-gray-500 font-medium leading-relaxed">
                            Excluir Servidor (com confirmação).
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-gray-100 text-[10px] text-gray-400 leading-relaxed font-medium">
                      Nota: O sistema opera com segurança ponta a ponta e processamento OCR multimodal, em conformidade com as diretrizes de privacidade de dados.
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: Special Education Mapping */}
          {activeTab === 'educacao_especial' && (
            <EducacaoEspecialMapping
              docentes={docentes}
              onExportPDF={(d) => generateDocentePDF(d)}
              onExportConsolidatedPDF={() =>
                generateConsolidatedNetworkPDF(docentes, networkStats)
              }
            />
          )}

          {/* TAB 3: Network Stats */}
          {activeTab === 'estatisticas' && (
            <NetworkStatsDashboard docentes={docentes} stats={networkStats} />
          )}
        </main>
      </div>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 text-gray-500 text-xs py-6 mt-12 shadow-sm">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="font-medium">
            © {new Date().getFullYear()} Gestão Docente AI • Mapeamento de Qualificação Multimodal & Visão Computacional OCR
          </p>
          <div className="flex items-center space-x-4">
            <button
              onClick={() => generateConsolidatedNetworkPDF(docentes, networkStats)}
              className="text-indigo-600 hover:text-indigo-800 font-bold hover:underline cursor-pointer"
            >
              Exportar Relatório Consolidado da Rede (PDF)
            </button>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <DocenteFormModal
        isOpen={isDocenteModalOpen}
        onClose={() => setIsDocenteModalOpen(false)}
        onSave={handleSaveDocente}
        initialData={editingDocente}
      />

      <UploadModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        docentes={docentes}
        selectedDocenteId={uploadTargetDocenteId}
        onCertificateAdded={handleAddCertificate}
        onAddNewDocenteAndCertificate={handleAddNewDocenteAndCertificate}
      />

      <DocenteDetailModal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        docente={selectedDetailDocente}
        onEditDocente={(d) => {
          setIsDetailModalOpen(false);
          setEditingDocente(d);
          setIsDocenteModalOpen(true);
        }}
        onAddCertificate={(d) => {
          setIsDetailModalOpen(false);
          setUploadTargetDocenteId(d.id);
          setIsUploadModalOpen(true);
        }}
        onExportPDF={(d) => generateDocentePDF(d)}
        onShowJSON={(d) => {
          setJsonDocente(d);
          setIsJsonModalOpen(true);
        }}
        onDeleteCertificate={handleDeleteCertificate}
      />

      <JSONViewerModal
        isOpen={isJsonModalOpen}
        onClose={() => setIsJsonModalOpen(false)}
        docente={jsonDocente}
      />

      <SettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
      />

      {/* Modal de Confirmação de Exclusão de Registro */}
      {docenteToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white border border-gray-200 rounded-3xl w-full max-w-md text-gray-900 shadow-2xl overflow-hidden p-6 space-y-4">
            <div className="flex items-center space-x-3 text-red-600">
              <div className="p-2 bg-red-50 rounded-xl">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold">Confirmar Exclusão de Registro</h3>
            </div>
            
            <p className="text-sm text-gray-600 leading-relaxed">
              Tem certeza de que deseja excluir o(a) servidor(a) <strong className="text-gray-900">{docenteToDelete.nome}</strong> e todos os seus certificados cadastrados? Esta ação não poderá ser desfeita.
            </p>

            <div className="flex items-center justify-end space-x-3 pt-2">
              <button
                onClick={() => setDocenteToDelete(null)}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold rounded-xl border border-gray-200 cursor-pointer transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleConfirmDelete}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl shadow-md shadow-red-100 cursor-pointer transition-colors"
              >
                Confirmar Exclusão
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
