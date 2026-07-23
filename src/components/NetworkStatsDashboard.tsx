import React from 'react';
import {
  GraduationCap,
  Building2,
  Award,
  Clock,
  PieChart,
  Users,
  CheckCircle2,
  BookOpen,
} from 'lucide-react';
import { Docente, NetworkStats } from '../types';

interface NetworkStatsDashboardProps {
  docentes: Docente[];
  stats: NetworkStats;
}

export const NetworkStatsDashboard: React.FC<NetworkStatsDashboardProps> = ({
  docentes,
  stats,
}) => {
  // Compute school breakdown
  const schoolMap: Record<string, { total: number; pos: number; especial: number }> = {};
  docentes.forEach((d) => {
    if (!schoolMap[d.escola]) {
      schoolMap[d.escola] = { total: 0, pos: 0, especial: 0 };
    }
    schoolMap[d.escola].total += 1;
    if (
      d.certificados.some((c) =>
        ['Doutorado', 'Mestrado', 'Especialização', 'Pós-Graduação Lato Sensu'].includes(c.tipo_curso)
      )
    ) {
      schoolMap[d.escola].pos += 1;
    }
    if (d.certificados.some((c) => c.eh_educacao_especial)) {
      schoolMap[d.escola].especial += 1;
    }
  });

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Title Bento Card */}
      <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest bg-indigo-50 px-2.5 py-1 rounded-full border border-indigo-100">
            PANORAMA DA REDE
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mt-2">
            Estatísticas Consolidadas de Formação Docente
          </h2>
          <p className="text-xs text-gray-500 mt-1 font-medium">
            Mapeamento analítico de títulos, horas acumuladas e formação inclusiva por unidade escolar.
          </p>
        </div>
      </div>

      {/* Metric Bento Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1 */}
        <div className="bg-white p-5 rounded-3xl border border-gray-200 shadow-sm flex items-center space-x-4">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl border border-indigo-100">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-extrabold text-gray-400 uppercase tracking-widest block">Docentes</span>
            <span className="text-2xl font-bold text-gray-900 mt-0.5 block">{stats.total_docentes}</span>
            <span className="text-[10px] text-gray-400 font-medium">Mapeados na plataforma</span>
          </div>
        </div>

        {/* Card 2 */}
        <div className="bg-white p-5 rounded-3xl border border-gray-200 shadow-sm flex items-center space-x-4">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-2xl border border-amber-100">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-extrabold text-gray-400 uppercase tracking-widest block">Horas Acumuladas</span>
            <span className="text-2xl font-bold text-gray-900 mt-0.5 block">{stats.total_horas}h</span>
            <span className="text-[10px] text-gray-400 font-medium">{stats.total_certificados} certificados lidos</span>
          </div>
        </div>

        {/* Card 3 */}
        <div className="bg-white p-5 rounded-3xl border border-gray-200 shadow-sm flex items-center space-x-4">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl border border-blue-100">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-extrabold text-gray-400 uppercase tracking-widest block">Pós-Graduados</span>
            <span className="text-2xl font-bold text-gray-900 mt-0.5 block">{stats.percentual_pos}%</span>
            <span className="text-[10px] text-gray-400 font-medium">{stats.docentes_com_pos} com pós/mestrado</span>
          </div>
        </div>

        {/* Card 4 */}
        <div className="bg-white p-5 rounded-3xl border border-gray-200 shadow-sm flex items-center space-x-4">
          <div className="p-3 bg-teal-50 text-teal-600 rounded-2xl border border-teal-100">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-extrabold text-gray-400 uppercase tracking-widest block">Ed. Especial</span>
            <span className="text-2xl font-bold text-teal-700 mt-0.5 block">
              {stats.percentual_educacao_especial}%
            </span>
            <span className="text-[10px] text-gray-400 font-medium">{stats.docentes_educacao_especial} especialistas AEE</span>
          </div>
        </div>
      </div>

      {/* Degree Distribution & Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Degree Progress Bars Bento Card (Dark Tech Theme) */}
        <div className="bg-[#0A0A0B] p-6 rounded-3xl border border-gray-900 text-white shadow-md space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white flex items-center">
              <PieChart className="w-5 h-5 mr-2 text-indigo-400" />
              Distribuição por Titulação Oficial
            </h3>
            <span className="text-[10px] font-mono text-indigo-300 bg-white/10 px-2 py-0.5 rounded border border-white/10 font-bold">
              DATAVIZ_CORE
            </span>
          </div>

          <div className="space-y-3.5 pt-2">
            {Object.entries(stats.distribuicao_titulacao).map(([tit, count]) => {
              const numCount = Number(count) || 0;
              const pct = stats.total_certificados > 0 ? Math.round((numCount / stats.total_certificados) * 100) : 0;
              return (
                <div key={tit} className="space-y-1">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-gray-200">{tit}</span>
                    <span className="text-indigo-300 font-mono">{numCount} ({pct}%)</span>
                  </div>
                  <div className="w-full h-2.5 bg-white/10 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-indigo-500 rounded-full transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Breakdown by School Unit Bento Card */}
        <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm space-y-4">
          <h3 className="text-base font-bold text-gray-900 flex items-center">
            <Building2 className="w-5 h-5 mr-2 text-teal-600" />
            Mapeamento por Unidade Escolar
          </h3>

          <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
            {Object.entries(schoolMap).map(([schoolName, data]) => (
              <div
                key={schoolName}
                className="p-3.5 bg-gray-50 rounded-2xl border border-gray-100 flex items-center justify-between text-xs"
              >
                <div>
                  <h4 className="font-bold text-gray-900">{schoolName}</h4>
                  <p className="text-gray-500 font-medium mt-0.5">
                    {data.total} docente(s) • {data.pos} com pós-graduação
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <span className="px-2.5 py-1 bg-teal-50 text-teal-800 border border-teal-100 rounded-xl text-xs font-bold block">
                    {data.especial} Ed. Especial
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
