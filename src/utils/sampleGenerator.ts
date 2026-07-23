/**
 * Generates clean SVG base64 strings representing realistic official educational certificates
 */
export function generateSampleCertificateSVG(
  nomeCurso: string,
  nomeDocente: string,
  instituicao: string,
  tipoCurso: string,
  cargaHoraria: string,
  dataEmissao: string,
  ehEducacaoEspecial: boolean
): string {
  const badgeColor = ehEducacaoEspecial ? '#0d9488' : '#1e3a8a';
  const sealText = ehEducacaoEspecial ? 'INCLUSÃO & AEE' : 'VALIDADO MEC';

  const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="900" height="630" viewBox="0 0 900 630" style="background:#fefcbf; font-family: 'Times New Roman', Georgia, serif;">
  <!-- Border -->
  <rect x="20" y="20" width="860" height="590" fill="#fffdf7" stroke="#1e3a8a" stroke-width="8" rx="8"/>
  <rect x="32" y="32" width="836" height="566" fill="none" stroke="#d97706" stroke-width="2" rx="4"/>
  <rect x="40" y="40" width="820" height="550" fill="none" stroke="#1e3a8a" stroke-width="1" stroke-dasharray="6,4"/>

  <!-- Watermark / Header Seal -->
  <g transform="translate(450, 95)" text-anchor="middle">
    <circle cx="0" cy="0" r="32" fill="#1e3a8a" opacity="0.08"/>
    <text x="0" y="8" font-size="28" font-family="sans-serif" font-weight="bold" fill="#1e3a8a" opacity="0.8">★ MEC ★</text>
  </g>

  <!-- Header -->
  <text x="450" y="110" font-size="20" font-weight="bold" fill="#1e3a8a" text-anchor="middle" font-family="sans-serif" letter-spacing="2">
    ${instituicao.toUpperCase()}
  </text>
  <text x="450" y="132" font-size="13" fill="#4b5563" text-anchor="middle" font-family="sans-serif">
    SECRETARIA DE EDUCAÇÃO E QUALIFICAÇÃO PROFISSIONAL
  </text>

  <!-- Title -->
  <text x="450" y="195" font-size="38" font-weight="bold" fill="#1e3a8a" text-anchor="middle" font-family="Georgia, serif">
    CERTIFICADO DE CONCLUSÃO
  </text>
  <line x1="250" y1="210" x2="650" y2="210" stroke="#d97706" stroke-width="2"/>

  <!-- Body -->
  <text x="450" y="255" font-size="16" fill="#374151" text-anchor="middle" font-family="sans-serif">
    Certificamos para os devidos fins de qualificação e registro funcional que
  </text>

  <text x="450" y="295" font-size="26" font-weight="bold" fill="#111827" text-anchor="middle" font-family="Georgia, serif">
    ${nomeDocente || 'PROFESSOR(A) CADASTRADO(A)'}
  </text>

  <text x="450" y="330" font-size="16" fill="#374151" text-anchor="middle" font-family="sans-serif">
    concluiu com êxito o curso de ${tipoCurso} intitulado:
  </text>

  <!-- Course Name Box -->
  <rect x="100" y="350" width="700" height="55" fill="#f3f4f6" stroke="#e5e7eb" rx="6"/>
  <text x="450" y="385" font-size="18" font-weight="bold" fill="${badgeColor}" text-anchor="middle" font-family="sans-serif">
    "${nomeCurso}"
  </text>

  <text x="450" y="435" font-size="15" fill="#4b5563" text-anchor="middle" font-family="sans-serif">
    com Carga Horária Total de <tspan font-weight="bold" fill="#111827">${cargaHoraria}</tspan> e aproveitamento excelente.
  </text>

  <!-- Special Education Stamp if applicable -->
  ${
    ehEducacaoEspecial
      ? `<g transform="translate(120, 480)">
          <rect x="0" y="0" width="210" height="36" fill="#0d9488" rx="18"/>
          <text x="105" y="23" font-size="12" font-weight="bold" fill="#ffffff" text-anchor="middle" font-family="sans-serif">
            ✓ FORMAÇÃO EM EDUCAÇÃO ESPECIAL
          </text>
        </g>`
      : ''
  }

  <!-- Stamp / Seal -->
  <g transform="translate(750, 480)">
    <circle cx="0" cy="0" r="38" fill="none" stroke="${badgeColor}" stroke-width="3" stroke-dasharray="4,2"/>
    <circle cx="0" cy="0" r="32" fill="${badgeColor}" opacity="0.1"/>
    <text x="0" y="-4" font-size="10" font-weight="bold" fill="${badgeColor}" text-anchor="middle" font-family="sans-serif">
      REGISTRO
    </text>
    <text x="0" y="10" font-size="9" font-weight="bold" fill="${badgeColor}" text-anchor="middle" font-family="sans-serif">
      ${sealText}
    </text>
  </g>

  <!-- Signatures -->
  <line x1="200" y1="540" x2="400" y2="540" stroke="#6b7280" stroke-width="1"/>
  <text x="300" y="555" font-size="12" fill="#374151" text-anchor="middle" font-family="sans-serif" font-weight="bold">
    Diretoria de Ensino
  </text>

  <line x1="500" y1="540" x2="700" y2="540" stroke="#6b7280" stroke-width="1"/>
  <text x="600" y="555" font-size="12" fill="#374151" text-anchor="middle" font-family="sans-serif" font-weight="bold">
    Coordenação Pedagógica
  </text>

  <!-- Date -->
  <text x="450" y="590" font-size="12" fill="#6b7280" text-anchor="middle" font-family="sans-serif">
    Emitido e Registrado em ${dataEmissao} • Código de Validação: CERT-${Math.floor(
    100000 + Math.random() * 900000
  )}
  </text>
</svg>
`;

  const base64 = btoa(unescape(encodeURIComponent(svg)));
  return `data:image/svg+xml;base64,${base64}`;
}
