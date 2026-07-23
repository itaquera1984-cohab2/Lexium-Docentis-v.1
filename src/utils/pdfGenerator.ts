import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Docente, NetworkStats } from '../types';

/**
 * Generates and downloads an individual Teacher Qualification Report (Ficha Cadastral e Certificados)
 */
export function generateDocentePDF(docente: Docente) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const totalCertificados = docente.certificados.length;
  const totalHoras = docente.certificados.reduce(
    (acc, c) => acc + (c.carga_horaria_horas || 0),
    0
  );

  // Highest degree
  const degreesOrder = [
    'Doutorado',
    'Mestrado',
    'Especialização',
    'Pós-Graduação Lato Sensu',
    'Aperfeiçoamento / Extensão',
    'Outros',
  ];
  let maiorTitulacao = 'Graduação Básica';
  for (const degree of degreesOrder) {
    if (docente.certificados.some((c) => c.tipo_curso === degree)) {
      maiorTitulacao = degree;
      break;
    }
  }

  const especiais = docente.certificados.filter((c) => c.eh_educacao_especial);

  // Colors
  const primaryColor = [30, 58, 138]; // #1e3a8a
  const secondaryColor = [13, 148, 136]; // #0d9488
  const textColor = [31, 41, 55];

  // Header Banner
  doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.rect(0, 0, 210, 28, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('SISTEMA DE GESTÃO E QUALIFICAÇÃO DOCENTE', 105, 12, { align: 'center' });
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('Relatório Oficial de Ficha Cadastral e Mapeamento de Formação', 105, 19, { align: 'center' });

  // Timestamp
  doc.setTextColor(100, 116, 139);
  doc.setFontSize(8);
  doc.text(`Emissão: ${new Date().toLocaleDateString('pt-BR')} às ${new Date().toLocaleTimeString('pt-BR')}`, 195, 34, { align: 'right' });

  // 1. Ficha Cadastral
  doc.setFillColor(241, 245, 249);
  doc.rect(14, 38, 182, 38, 'F');
  doc.setDrawColor(203, 213, 225);
  doc.rect(14, 38, 182, 38, 'S');

  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('1. FICHA CADASTRAL DO DOCENTE', 18, 45);

  doc.setTextColor(textColor[0], textColor[1], textColor[2]);
  doc.setFontSize(9.5);
  doc.setFont('helvetica', 'bold');
  doc.text(`Nome: `, 18, 52);
  doc.setFont('helvetica', 'normal');
  doc.text(`${docente.nome}`, 32, 52);

  doc.setFont('helvetica', 'bold');
  doc.text(`CPF / Matrícula: `, 115, 52);
  doc.setFont('helvetica', 'normal');
  doc.text(`${docente.cpf_matricula}`, 145, 52);

  doc.setFont('helvetica', 'bold');
  doc.text(`Cargo / Função: `, 18, 59);
  doc.setFont('helvetica', 'normal');
  doc.text(`${docente.cargo}`, 47, 59);

  doc.setFont('helvetica', 'bold');
  doc.text(`Escola / Unidade: `, 18, 66);
  doc.setFont('helvetica', 'normal');
  doc.text(`${docente.escola}`, 49, 66);

  doc.setFont('helvetica', 'bold');
  doc.text(`Contato: `, 18, 72);
  doc.setFont('helvetica', 'normal');
  doc.text(`${docente.email} | Tel: ${docente.telefone}`, 34, 72);

  // 2. Resumo da Qualificação
  doc.setFillColor(238, 242, 255);
  doc.rect(14, 80, 182, 22, 'F');
  doc.setDrawColor(199, 210, 254);
  doc.rect(14, 80, 182, 22, 'S');

  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('RESUMO EXECUTIVO DE QUALIFICAÇÃO:', 18, 87);

  doc.setTextColor(textColor[0], textColor[1], textColor[2]);
  doc.setFontSize(9);
  doc.text(`• Total de Certificados: ${totalCertificados}`, 18, 95);
  doc.text(`• Horas Acumuladas: ${totalHoras}h`, 75, 95);
  doc.text(`• Maior Titulação: ${maiorTitulacao}`, 125, 95);

  doc.text(
    `• Formação em Ed. Especial: ${
      especiais.length > 0 ? 'SIM (' + especiais.length + ' curso(s))' : 'NÃO'
    }`,
    18,
    100
  );

  // 3. Certificados Processados (Tabela)
  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('2. CERTIFICADOS E DIPLOMAS REGISTRADOS (OCR AI)', 14, 110);

  const tableRows = docente.certificados.map((cert) => [
    cert.nome_curso,
    cert.tipo_curso,
    cert.carga_horaria_texto || `${cert.carga_horaria_horas}h`,
    cert.instituicao,
    cert.data_conclusao,
    cert.eh_educacao_especial ? 'SIM (Ed. Especial)' : 'Geral',
  ]);

  autoTable(doc, {
    startY: 114,
    head: [['Nome do Curso', 'Tipo / Nível', 'Carga H.', 'Instituição Emissora', 'Conclusão', 'Ed. Especial']],
    body: tableRows,
    headStyles: {
      fillColor: [30, 58, 138],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8.5,
    },
    bodyStyles: {
      fontSize: 8,
      textColor: [51, 65, 85],
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    columnStyles: {
      0: { cellWidth: 55 },
      1: { cellWidth: 32 },
      2: { cellWidth: 18, halign: 'center' },
      3: { cellWidth: 42 },
      4: { cellWidth: 20, halign: 'center' },
      5: { cellWidth: 25, halign: 'center', fontStyle: 'bold' },
    },
    margin: { left: 14, right: 14 },
  });

  let currentY = (doc as any).lastAutoTable.finalY + 10;

  // 4. Mapeamento de Formação em Educação Especial
  if (especiais.length > 0) {
    doc.setFillColor(240, 253, 250);
    doc.rect(14, currentY, 182, 8, 'F');
    doc.setDrawColor(13, 148, 136);
    doc.rect(14, currentY, 182, 8, 'S');

    doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text('MAPEAMENTO DE FORMAÇÃO EM EDUCAÇÃO ESPECIAL / INCLUSIVA', 18, currentY + 5.5);

    currentY += 12;

    const especialRows = especiais.map((c) => [
      c.nome_curso,
      c.tipo_curso,
      c.carga_horaria_texto,
      c.instituicao,
      c.observacao || 'Capacitado para AEE e Práticas Inclusivas.',
    ]);

    autoTable(doc, {
      startY: currentY,
      head: [['Curso de Educação Especial', 'Nível', 'Horas', 'Instituição', 'Observações Pedagógicas']],
      body: especialRows,
      headStyles: {
        fillColor: [13, 148, 136],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: 8.5,
      },
      bodyStyles: {
        fontSize: 8,
      },
      margin: { left: 14, right: 14 },
    });

    currentY = (doc as any).lastAutoTable.finalY + 15;
  } else {
    currentY += 10;
  }

  // Signatures
  if (currentY > 240) {
    doc.addPage();
    currentY = 30;
  }

  doc.setDrawColor(156, 163, 175);
  doc.line(25, currentY + 15, 90, currentY + 15);
  doc.line(120, currentY + 15, 185, currentY + 15);

  doc.setTextColor(100, 116, 139);
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.text('Assinatura do(a) Docente', 57.5, currentY + 20, { align: 'center' });
  doc.text('Validação RH / Secretaria de Educação', 152.5, currentY + 20, { align: 'center' });

  doc.save(`Relatorio_Qualificacao_${docente.nome.replace(/\s+/g, '_')}.pdf`);
}

/**
 * Generates and downloads the Consolidated Network Report (Relatório Geral da Rede)
 */
export function generateConsolidatedNetworkPDF(docentes: Docente[], stats: NetworkStats) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const primaryColor = [30, 58, 138];
  const secondaryColor = [13, 148, 136];

  // Header Banner
  doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.rect(0, 0, 210, 30, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('RELATÓRIO CONSOLIDADO DE QUALIFICAÇÃO DOCENTE', 105, 12, { align: 'center' });
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('Mapeamento Geral da Rede Escolar e Formação em Educação Especial', 105, 19, { align: 'center' });

  doc.setFontSize(8);
  doc.text(`Data de Emissão: ${new Date().toLocaleDateString('pt-BR')} - Documento Oficial`, 105, 25, { align: 'center' });

  // 1. Estatísticas Gerais da Rede
  doc.setFillColor(248, 250, 252);
  doc.rect(14, 36, 182, 38, 'F');
  doc.setDrawColor(203, 213, 225);
  doc.rect(14, 36, 182, 38, 'S');

  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('1. PANORAMA E ESTATÍSTICAS DA REDE DE ENSINO', 18, 43);

  doc.setTextColor(31, 41, 55);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`• Total de Docentes Mapeados: ${stats.total_docentes}`, 18, 51);
  doc.text(`• Total de Certificados Processados: ${stats.total_certificados}`, 105, 51);

  doc.text(`• Carga Horária Total da Rede: ${stats.total_horas}h`, 18, 58);
  doc.text(`• Docentes com Pós-Graduação/Mestrado/Doutorado: ${stats.docentes_com_pos} (${stats.percentual_pos}%)`, 105, 58);

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
  doc.text(`• Docentes Capacitados em Educação Especial: ${stats.docentes_educacao_especial} (${stats.percentual_educacao_especial}% da rede)`, 18, 66);

  // 2. Tabela de Mapeamento Geral por Docente
  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('2. QUADRO GERAL DE DOCENTES E MAIOR TITULAÇÃO', 14, 82);

  const degreesOrder = [
    'Doutorado',
    'Mestrado',
    'Especialização',
    'Pós-Graduação Lato Sensu',
    'Aperfeiçoamento / Extensão',
    'Outros',
  ];

  const docenteRows = docentes.map((docente) => {
    let maiorTit = 'Graduação';
    for (const deg of degreesOrder) {
      if (docente.certificados.some((c) => c.tipo_curso === deg)) {
        maiorTit = deg;
        break;
      }
    }

    const totalH = docente.certificados.reduce((a, b) => a + (b.carga_horaria_horas || 0), 0);
    const temEdEspecial = docente.certificados.some((c) => c.eh_educacao_especial);

    return [
      docente.nome,
      docente.escola,
      maiorTit,
      `${docente.certificados.length} cert.`,
      `${totalH}h`,
      temEdEspecial ? 'SIM (Apto Ed. Especial)' : 'Não',
    ];
  });

  autoTable(doc, {
    startY: 86,
    head: [['Nome do Docente', 'Unidade Escolar', 'Maior Titulação', 'Certific.', 'Horas', 'Formação Ed. Especial']],
    body: docenteRows,
    headStyles: {
      fillColor: [30, 58, 138],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8.5,
    },
    bodyStyles: {
      fontSize: 8,
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    columnStyles: {
      0: { cellWidth: 50 },
      1: { cellWidth: 42 },
      2: { cellWidth: 35 },
      3: { cellWidth: 15, halign: 'center' },
      4: { cellWidth: 15, halign: 'center' },
      5: { cellWidth: 25, halign: 'center', fontStyle: 'bold' },
    },
    margin: { left: 14, right: 14 },
  });

  let currentY = (doc as any).lastAutoTable.finalY + 12;

  // 3. SEÇÃO EXCLUSIVA: Mapeamento de Formação em Educação Especial
  if (currentY > 220) {
    doc.addPage();
    currentY = 25;
  }

  doc.setFillColor(240, 253, 250);
  doc.rect(14, currentY, 182, 10, 'F');
  doc.setDrawColor(13, 148, 136);
  doc.rect(14, currentY, 182, 10, 'S');

  doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('3. SEÇÃO EXCLUSIVA: MAPEAMENTO DE FORMAÇÃO EM EDUCAÇÃO ESPECIAL', 18, currentY + 6.5);

  currentY += 14;

  const docentesComEspecial = docentes.filter((d) =>
    d.certificados.some((c) => c.eh_educacao_especial)
  );

  const especialDetailedRows: string[][] = [];
  docentesComEspecial.forEach((docente) => {
    const certsEdEsp = docente.certificados.filter((c) => c.eh_educacao_especial);
    certsEdEsp.forEach((cert) => {
      especialDetailedRows.push([
        docente.nome,
        docente.escola,
        cert.nome_curso,
        cert.tipo_curso,
        cert.carga_horaria_texto,
        cert.instituicao,
      ]);
    });
  });

  autoTable(doc, {
    startY: currentY,
    head: [['Docente Apto', 'Unidade Escolar', 'Curso de Educação Especial / Inclusiva', 'Nível', 'Carga H.', 'Instituição']],
    body: especialDetailedRows,
    headStyles: {
      fillColor: [13, 148, 136],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8,
    },
    bodyStyles: {
      fontSize: 7.5,
    },
    alternateRowStyles: {
      fillColor: [240, 253, 244],
    },
    margin: { left: 14, right: 14 },
  });

  currentY = (doc as any).lastAutoTable.finalY + 18;

  if (currentY > 250) {
    doc.addPage();
    currentY = 30;
  }

  // Footer & Signatures
  doc.setDrawColor(156, 163, 175);
  doc.line(20, currentY + 10, 90, currentY + 10);
  doc.line(120, currentY + 10, 190, currentY + 10);

  doc.setTextColor(100, 116, 139);
  doc.setFontSize(8.5);
  doc.text('Departamento de Recursos Humanos / Formação', 55, currentY + 15, { align: 'center' });
  doc.text('Secretaria Municipal / Estadual de Educação', 155, currentY + 15, { align: 'center' });

  doc.save(`Relatorio_Consolidado_Rede_Docente_${new Date().toISOString().split('T')[0]}.pdf`);
}
