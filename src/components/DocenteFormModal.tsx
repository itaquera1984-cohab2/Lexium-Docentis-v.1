import React, { useState, useEffect } from 'react';
import { X, UserPlus, Save, Building2, User, Mail, Phone, FileText, AlertTriangle, Camera, Upload } from 'lucide-react';
import { Docente } from '../types';

interface DocenteFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (docente: Docente) => void;
  initialData?: Docente | null;
}

const ESCUELA_OPTIONS = [
  "ABDIAS JR.",
  "ALEXANDRE MACHADO",
  "ANDRÉ FRANCO MONTORO",
  "ANDRÉA CRISTINA",
  "ÂNGELO PAZ",
  "ANÍBAL FERREIRA",
  "ARTHUR DE ANDRADE",
  "AUGUSTO CESAR",
  "AYRTON SENNA",
  "CAIC",
  "DONA MINICA",
  "DULCE PEDROSA",
  "DURVALINO DOS SANTOS",
  "ELIAS BARGIS",
  "ESMERALDA DA SILVA",
  "FELIX ADIB",
  "FRANCISCO DE ASSIS",
  "FRANCISCO LESSA",
  "GILDA PEDROSA",
  "ISABEL DO CARMO",
  "ISABEL PEREIRA",
  "JAIRO MONTEIRO",
  "JOÃO CESARIO",
  "JOÃO FLEURY",
  "JOÃO KOLENDA",
  "JOAQUIM PEREIRA",
  "JONAS ABIB",
  "JOSÉ ILDEFONSO",
  "JOSEFINA CEMBRANELLI",
  "JULIETA REALE",
  "LAURO VICENTE",
  "LESSA",
  "LUCINEIA CRISTINA",
  "MADALENA CALTABIANO",
  "MANOEL CÉSAR",
  "MARIA APARECIDA ARANTES VASQUES",
  "MARIA APARECIDA CAMARGO DE SOUZA",
  "MARIA APARECIDA GOMES",
  "MARIA BENEDITA CABRAL",
  "MARIA DAS DORES",
  "MARIA HELENA RIBEIRO",
  "MARIA LUIZA LIMA",
  "MARIA ZARA",
  "MÁRIO BONOTTI",
  "MARIO DE ASSIS",
  "MARLI LEMES",
  "MOACYR DE ALMEIDA",
  "NEIDE MARIA PEREIRA",
  "ODETE CORRÊA",
  "OLÍMPIA FRANCO",
  "ORLANDO PIRES",
  "PADRE ZEZINHO",
  "PAULO FREIRE",
  "RACHEL DE AGUIAR",
  "REGINA CÉLIA",
  "REYNALDO NIEBORG",
  "ROSÁLIA DE FÁTIMA",
  "RUTH AZEVEDO",
  "RUTH DÓRIS",
  "SERAFIM FERREIRA",
  "SEU JUQUINHA",
  "SILVIA APARECIDA QUIRINO",
  "SME - SECRETARIA MUNICIPAL DE EDUCAÇÃO",
  "THEREZINHA MACEDO",
  "VALDIRA MORGADO",
  "VITO ARDITO",
  "YOLANDA IMMEDIATO",
  "YVONE",
];

export const DocenteFormModal: React.FC<DocenteFormModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialData,
}) => {
  const [nome, setNome] = useState('');
  const [cpfMatricula, setCpfMatricula] = useState('');
  const [cargo, setCargo] = useState('');
  const [selectedEscola, setSelectedEscola] = useState('');
  const [outroEscola, setOutroEscola] = useState('');
  const [email, setEmail] = useState('');
  const [telefone, setTelefone] = useState('');
  const [fotoUrl, setFotoUrl] = useState('');

  // Custom validation alert modal state
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (initialData) {
      setNome(initialData.nome || '');
      setCpfMatricula(initialData.cpf_matricula || '');
      setCargo(initialData.cargo || '');
      setFotoUrl(initialData.fotoUrl || '');
      
      const esc = initialData.escola || '';
      if (ESCUELA_OPTIONS.includes(esc)) {
        setSelectedEscola(esc);
        setOutroEscola('');
      } else if (esc) {
        setSelectedEscola('Outro');
        setOutroEscola(esc);
      } else {
        setSelectedEscola('');
        setOutroEscola('');
      }
      
      setEmail(initialData.email || '');
      setTelefone(initialData.telefone || '');
    } else {
      setNome('');
      setCpfMatricula('');
      setCargo('');
      setSelectedEscola('');
      setOutroEscola('');
      setEmail('');
      setTelefone('');
      setFotoUrl('');
    }
    setValidationError(null);
  }, [initialData, isOpen]);

  const handleFotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setFotoUrl(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const missingFields: string[] = [];
    if (!nome.trim()) missingFields.push("Nome Completo");
    if (!cpfMatricula.trim()) missingFields.push("CPF / Matrícula Funcional");
    if (!cargo.trim()) missingFields.push("Cargo / Função");
    
    const finalEscola = selectedEscola === 'Outro' ? outroEscola.trim() : selectedEscola;
    if (!selectedEscola || (selectedEscola === 'Outro' && !outroEscola.trim())) {
      missingFields.push("Escola / Unidade Escolar de Lotação");
    }
    
    if (!telefone.trim()) missingFields.push("Telefone/WhatsApp de Contato");

    if (missingFields.length > 0) {
      setValidationError(
        `Atenção: Todos os campos cadastrais são de preenchimento obrigatório. Por favor, preencha: [${missingFields.join(', ')}] para continuar.`
      );
      return;
    }

    const updatedDocente: Docente = {
      id: initialData?.id || `doc-${Date.now()}`,
      nome: nome.trim(),
      cpf_matricula: cpfMatricula.trim(),
      cargo: cargo.trim(),
      escola: finalEscola,
      email: email.trim(),
      telefone: telefone.trim(),
      data_cadastro: initialData?.data_cadastro || new Date().toISOString().split('T')[0],
      certificados: initialData?.certificados || [],
      fotoUrl: fotoUrl,
    };

    onSave(updatedDocente);
    onClose();
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm animate-fade-in overflow-y-auto">
        <div className="bg-white border border-gray-200 rounded-3xl w-full max-w-2xl text-gray-900 shadow-2xl overflow-hidden my-8">
          {/* Modal Header */}
          <div className="px-6 py-4 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <div className="p-2.5 bg-indigo-600 text-white rounded-2xl shadow-md shadow-indigo-100">
                <UserPlus className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900">
                  {initialData ? 'Editar Ficha do Docente' : 'Cadastrar Novo Docente'}
                </h3>
                <p className="text-xs text-gray-500 font-medium">
                  Ficha de identificação funcional e unidade de lotação (Campos marcados com * são obrigatórios)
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

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {/* Foto de Perfil do Docente */}
            <div className="bg-purple-50/50 border border-purple-100 rounded-2xl p-4 flex flex-col sm:flex-row items-center gap-4">
              <div className="relative shrink-0">
                {fotoUrl ? (
                  <img
                    src={fotoUrl}
                    alt="Pré-visualização"
                    className="w-20 h-20 rounded-full object-cover border-2 border-purple-300 shadow-sm"
                  />
                ) : (
                  <div className="w-20 h-20 rounded-full bg-purple-100 border-2 border-purple-200 shadow-sm flex items-center justify-center text-purple-700 font-bold text-xl">
                    {nome ? nome.trim().split(/\s+/).slice(0, 2).map(n => n[0]).join('').toUpperCase() : '?'}
                  </div>
                )}
                <div className="absolute -bottom-1 -right-1 bg-purple-600 text-white p-1.5 rounded-full shadow border border-white">
                  <Camera className="w-3.5 h-3.5" />
                </div>
              </div>

              <div className="flex-1 text-center sm:text-left space-y-2">
                <h4 className="text-xs font-bold text-gray-900">Foto do Servidor</h4>
                <p className="text-[11px] text-gray-500 leading-relaxed font-medium">
                  Selecione uma foto de perfil para identificação do docente. Formatos suportados: JPEG, JPG, PNG, WEBP.
                </p>
                <div className="flex justify-center sm:justify-start items-center gap-2">
                  <label className="px-3.5 py-1.5 bg-white border border-gray-200 hover:border-purple-300 rounded-xl text-[11px] font-bold text-gray-700 hover:text-purple-700 shadow-sm transition-all cursor-pointer inline-flex items-center gap-1.5">
                    <Upload className="w-3.5 h-3.5 text-purple-600" />
                    Selecionar Foto
                    <input
                      type="file"
                      accept=".jpg,.jpeg,.png,.webp"
                      onChange={handleFotoChange}
                      className="hidden"
                    />
                  </label>
                  {fotoUrl && (
                    <button
                      type="button"
                      onClick={() => setFotoUrl('')}
                      className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 hover:text-red-700 rounded-xl text-[11px] font-bold transition-all cursor-pointer"
                    >
                      Remover
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Nome Completo */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-extrabold text-gray-600 uppercase tracking-widest mb-1">
                  Nome Completo do Docente *
                </label>
                <div className="relative">
                  <User className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
                  <input
                    type="text"
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                    placeholder="Ex: Dra. Maria Clara Silva Santos"
                    className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs sm:text-sm text-gray-900 font-medium placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
                  />
                </div>
              </div>

              {/* CPF / Matricula */}
              <div>
                <label className="block text-xs font-extrabold text-gray-600 uppercase tracking-widest mb-1">
                  CPF / Matrícula Funcional *
                </label>
                <div className="relative">
                  <FileText className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
                  <input
                    type="text"
                    value={cpfMatricula}
                    onChange={(e) => setCpfMatricula(e.target.value)}
                    placeholder="Ex: 123.456.789-00 / Mat: 2024009"
                    className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs sm:text-sm text-gray-900 font-medium placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
                  />
                </div>
              </div>

              {/* Cargo / Função */}
              <div>
                <label className="block text-xs font-extrabold text-gray-600 uppercase tracking-widest mb-1">
                  Cargo / Função *
                </label>
                <input
                  type="text"
                  value={cargo}
                  onChange={(e) => setCargo(e.target.value)}
                  placeholder="Ex: Professor de Educação Básica II"
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs sm:text-sm text-gray-900 font-medium placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
                />
              </div>

              {/* Escola / Unidade Escolar Dropdown */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-extrabold text-gray-600 uppercase tracking-widest mb-1">
                  Escola / Unidade Escolar de Lotação *
                </label>
                <div className="relative">
                  <Building2 className="w-4 h-4 absolute left-3 top-3 text-gray-400 font-medium" />
                  <select
                    value={selectedEscola}
                    onChange={(e) => {
                      setSelectedEscola(e.target.value);
                      if (e.target.value !== 'Outro') {
                        setOutroEscola('');
                      }
                    }}
                    className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs sm:text-sm text-gray-900 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="">Selecione uma Escola/Lotação Oficial...</option>
                    {ESCUELA_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                    <option value="Outro">Outro (Informar abaixo...)</option>
                  </select>
                </div>

                {/* Optional description input if "Outro" is selected */}
                {selectedEscola === 'Outro' && (
                  <div className="mt-3">
                    <label className="block text-xs font-extrabold text-indigo-600 uppercase tracking-widest mb-1">
                      Informe a Unidade Escolar / Local de Trabalho *
                    </label>
                    <input
                      type="text"
                      value={outroEscola}
                      onChange={(e) => setOutroEscola(e.target.value)}
                      placeholder="Ex: EMEF Anísio Teixeira - Unidade Provisória"
                      className="w-full px-3 py-2 bg-indigo-50/50 border border-indigo-200 rounded-xl text-xs sm:text-sm text-indigo-950 font-semibold placeholder-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                )}
              </div>

              {/* Email */}
              <div>
                <label className="block text-xs font-extrabold text-gray-600 uppercase tracking-widest mb-1">
                  E-mail Institucional (Opcional)
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="exemplo@educacao.gov.br"
                    className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs sm:text-sm text-gray-900 font-medium placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
                  />
                </div>
              </div>

              {/* Telefone */}
              <div>
                <label className="block text-xs font-extrabold text-gray-600 uppercase tracking-widest mb-1">
                  Telefone / WhatsApp de Contato *
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
                  <input
                    type="text"
                    value={telefone}
                    onChange={(e) => setTelefone(e.target.value)}
                    placeholder="Ex: (11) 98765-4321"
                    className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs sm:text-sm text-gray-900 font-medium placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
                  />
                </div>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="pt-4 border-t border-gray-200 flex items-center justify-end space-x-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-gray-100 hover:bg-gray-200 text-gray-800 transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="inline-flex items-center px-5 py-2 rounded-xl text-xs sm:text-sm font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow transition-all cursor-pointer"
              >
                <Save className="w-4 h-4 mr-2" />
                Salvar Ficha Cadastral
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Centralized Dialog Modal for Validation Errors */}
      {validationError && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-gray-900/70 backdrop-blur-sm animate-fade-in">
          <div className="bg-white border border-red-200 rounded-3xl w-full max-w-md p-6 text-gray-900 shadow-2xl text-center space-y-4">
            <div className="w-14 h-14 mx-auto rounded-full bg-red-50 text-red-600 flex items-center justify-center shadow-inner">
              <AlertTriangle className="w-7 h-7" />
            </div>
            <div className="space-y-1.5">
              <h4 className="text-base font-extrabold text-red-600">Aviso de Validação</h4>
              <p className="text-xs text-gray-600 font-semibold leading-relaxed px-1">
                {validationError}
              </p>
            </div>
            <div className="pt-2">
              <button
                onClick={() => setValidationError(null)}
                className="w-full py-2.5 bg-red-600 hover:bg-red-700 text-white text-xs font-extrabold rounded-xl shadow-lg shadow-red-100 transition-colors cursor-pointer"
              >
                Entendido, vou preencher
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
