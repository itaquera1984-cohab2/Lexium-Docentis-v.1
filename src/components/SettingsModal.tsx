import React, { useState, useEffect } from 'react';
import {
  X,
  Database,
  MessageSquare,
  Save,
  Lock,
  Globe,
  Eye,
  EyeOff,
  Sparkles,
} from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
  const [supabaseUrl, setSupabaseUrl] = useState('');
  const [supabaseKey, setSupabaseKey] = useState('');
  const [whatsappUrl, setWhatsappUrl] = useState('');
  const [whatsappToken, setWhatsappToken] = useState('');

  const [showKey, setShowKey] = useState(false);
  const [showToken, setShowToken] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setSupabaseUrl(localStorage.getItem('supabase_custom_url') || '');
      setSupabaseKey(localStorage.getItem('supabase_custom_key') || '');
      setWhatsappUrl(localStorage.getItem('whatsapp_custom_url') || '');
      setWhatsappToken(localStorage.getItem('whatsapp_custom_token') || '');
      setSavedSuccess(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem('supabase_custom_url', supabaseUrl.trim());
    localStorage.setItem('supabase_custom_key', supabaseKey.trim());
    localStorage.setItem('whatsapp_custom_url', whatsappUrl.trim());
    localStorage.setItem('whatsapp_custom_token', whatsappToken.trim());

    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 1500);
  };

  const handleClear = () => {
    if (confirm('Deseja restaurar as configurações padrão (remover credenciais salvas localmente)?')) {
      localStorage.removeItem('supabase_custom_url');
      localStorage.removeItem('supabase_custom_key');
      localStorage.removeItem('whatsapp_custom_url');
      localStorage.removeItem('whatsapp_custom_token');
      setSupabaseUrl('');
      setSupabaseKey('');
      setWhatsappUrl('');
      setWhatsappToken('');
      setSavedSuccess(true);
      setTimeout(() => {
        setSavedSuccess(false);
        onClose();
      }, 1000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm animate-fade-in overflow-y-auto">
      <div className="bg-white border border-gray-200 rounded-3xl w-full max-w-lg text-gray-900 shadow-2xl overflow-hidden my-8 transform transition-all">
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-700 to-indigo-800 px-6 py-5 flex items-center justify-between text-white">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-white/10 rounded-xl">
              <Sparkles className="w-5 h-5 text-purple-200" />
            </div>
            <div>
              <h2 className="text-lg font-black tracking-tight leading-none">Painel de Configurações</h2>
              <p className="text-[11px] text-purple-200 font-medium mt-1">Conexões Dinâmicas & Credenciais Locais</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-white/10 rounded-xl transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSave} className="p-6 space-y-6">
          <p className="text-xs text-gray-500 leading-relaxed">
            Configure credenciais customizadas de forma dinâmica para persistência no seu próprio **Supabase Storage** e disparos via **WhatsApp API**. As informações inseridas abaixo serão salvas com segurança em seu navegador (**localStorage**) e usadas prioritariamente sobre as chaves padrão do servidor.
          </p>

          {/* Seção Supabase */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2 border-b border-gray-100 pb-2">
              <Database className="w-4 h-4 text-purple-600" />
              <h3 className="text-xs font-black text-gray-700 uppercase tracking-wider">Integração Supabase Storage</h3>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">
                Supabase URL
              </label>
              <div className="relative">
                <Globe className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
                <input
                  type="text"
                  value={supabaseUrl}
                  onChange={(e) => setSupabaseUrl(e.target.value)}
                  placeholder="https://suasubidaprojetofacil.supabase.co"
                  className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs sm:text-sm text-gray-900 font-medium placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">
                Supabase Anon Key
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
                <input
                  type={showKey ? 'text' : 'password'}
                  value={supabaseKey}
                  onChange={(e) => setSupabaseKey(e.target.value)}
                  placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                  className="w-full pl-9 pr-10 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs sm:text-sm text-gray-900 font-medium placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
                <button
                  type="button"
                  onClick={() => setShowKey(!showKey)}
                  className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>

          {/* Seção WhatsApp */}
          <div className="space-y-4 pt-2">
            <div className="flex items-center space-x-2 border-b border-gray-100 pb-2">
              <MessageSquare className="w-4 h-4 text-emerald-600" />
              <h3 className="text-xs font-black text-gray-700 uppercase tracking-wider">Notificações WhatsApp (API / Webhook)</h3>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">
                WhatsApp API URL
              </label>
              <div className="relative">
                <Globe className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
                <input
                  type="text"
                  value={whatsappUrl}
                  onChange={(e) => setWhatsappUrl(e.target.value)}
                  placeholder="https://api.z-api.io/instances/sua-instancia/token/send-message"
                  className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs sm:text-sm text-gray-900 font-medium placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">
                WhatsApp Token / API Key
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
                <input
                  type={showToken ? 'text' : 'password'}
                  value={whatsappToken}
                  onChange={(e) => setWhatsappToken(e.target.value)}
                  placeholder="Seu token ou credencial"
                  className="w-full pl-9 pr-10 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs sm:text-sm text-gray-900 font-medium placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
                <button
                  type="button"
                  onClick={() => setShowToken(!showToken)}
                  className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {showToken ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>

          {/* Status Alert */}
          {savedSuccess && (
            <div className="p-3 bg-emerald-50 text-emerald-800 text-xs font-bold rounded-xl border border-emerald-200 text-center animate-slide-up">
              ✓ Configurações salvas e atualizadas com sucesso!
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center justify-between pt-2 border-t border-gray-100">
            <button
              type="button"
              onClick={handleClear}
              className="text-xs text-red-600 hover:text-red-800 font-bold hover:underline cursor-pointer"
            >
              Restaurar Padrão
            </button>

            <div className="flex space-x-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold rounded-xl border border-gray-200 cursor-pointer transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={savedSuccess}
                className="inline-flex items-center px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-xl shadow-md shadow-purple-100 transition-colors cursor-pointer"
              >
                <Save className="w-3.5 h-3.5 mr-1.5" />
                Salvar Configurações
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
