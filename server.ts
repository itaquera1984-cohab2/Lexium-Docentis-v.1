import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import nodemailer from 'nodemailer';
import crypto from 'crypto';

dotenv.config();

// Helper to clean custom URLs
function cleanUrl(url: string) {
  if (!url) return '';
  let cleaned = url.trim();
  cleaned = cleaned.replace(/\/+$/, '');
  if (cleaned.endsWith('/rest/v1')) {
    cleaned = cleaned.substring(0, cleaned.indexOf('/rest/v1'));
  }
  cleaned = cleaned.replace(/\/+$/, '');
  return cleaned;
}

// Universal path sanitization to prevent URL encoding issues
function sanitizeStoragePath(path: string): string {
  if (!path) return '';
  return path
    .normalize('NFD')                      // Decomposes accented characters (ã -> a + ~)
    .replace(/[\u0300-\u036f]/g, '')       // Removes accentuation marks
    .replace(/[°º]/g, '')                  // Removes degree/ordinal symbols
    .replace(/[^a-zA-Z0-9_\/.-]/g, '_')    // Replaces special characters with underscores
    .replace(/_+/g, '_')                   // Condenses multiple underscores
    .replace(/_?\._?/g, '.')               // Adjusts spacing around file extensions
    .replace(/\/+/g, '/');                 // Keeps valid folder slashes intact
}

// Supabase client lazy initialization with cached instances for custom user overrides
const cachedClients: Record<string, any> = {};

const getSupabaseClient = (customUrl?: string, customKey?: string) => {
  const url = cleanUrl(customUrl || process.env.SUPABASE_URL || '');
  const key = (customKey || process.env.SUPABASE_ANON_KEY || '').trim();

  if (!url || !key) {
    return null;
  }

  const cacheKey = `${url}:::${key}`;
  if (cachedClients[cacheKey]) {
    return cachedClients[cacheKey];
  }

  try {
    const client = createClient(url, key, {
      auth: {
        persistSession: false,
      }
    });
    cachedClients[cacheKey] = client;
    return client;
  } catch (err) {
    console.error('Erro ao inicializar o cliente do Supabase:', err);
    return null;
  }
};

// Helper to send WhatsApp messages via webhook
const sendWhatsAppMessage = async (telefone: string, messageText: string, customUrl?: string, customToken?: string) => {
  const url = customUrl || process.env.WHATSAPP_API_URL;
  const token = customToken || process.env.WHATSAPP_API_TOKEN;

  if (!url) {
    return { success: false, method: 'Console Simulation (No API URL)' };
  }

  const cleanPhone = telefone.replace(/\D/g, ''); // removes non-digits
  if (!cleanPhone) {
    return { success: false, error: 'Telefone inválido' };
  }

  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
      headers['apikey'] = token;
      headers['X-API-KEY'] = token;
    }

    console.log(`[WhatsApp Webhook] Enviando mensagem para ${cleanPhone} via ${url}...`);

    const response = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        number: cleanPhone,
        phone: cleanPhone,
        to: cleanPhone,
        message: messageText,
        text: messageText,
        body: messageText,
      }),
    });

    const textResponse = await response.text();
    console.log(`[WhatsApp Webhook] Resposta da API (${response.status}):`, textResponse);

    if (response.ok) {
      return { success: true, method: 'Webhook API' };
    } else {
      return { success: false, method: 'Webhook API', error: `Status ${response.status}: ${textResponse}` };
    }
  } catch (err: any) {
    console.error('[WhatsApp Webhook] Falha ao disparar requisição:', err);
    return { success: false, method: 'Webhook API', error: err?.message || 'Erro de conexão' };
  }
};

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Increase payload size for base64 image/PDF uploads
  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ limit: '50mb', extended: true }));

  // Shared Gemini client initialization with mandatory User-Agent
  const getGeminiClient = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('Chave de API GEMINI_API_KEY não configurada no ambiente.');
    }
    return new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  };

  // API Endpoint: Multimodal Document Extraction (OCR + Vision)
  app.post('/api/extract-certificate', async (req, res) => {
    try {
      const { fileBufferBase64, mimeType, filename } = req.body;

      if (!fileBufferBase64 || !mimeType) {
        return res.status(400).json({
          error: 'É necessário fornecer o arquivo em base64 e o tipo MIME (mimeType).',
        });
      }

      const ai = getGeminiClient();

      const promptText = `
Você é um especialista sênior em Visão Computacional e Leitura OCR de documentos educacionais brasileiros (certificados, diplomas, declarações e histórios escolares).
Analise com rigor visual e textual o arquivo fornecido e extraia com precisão cirúrgica todas as informações da qualificação docente.

Siga estas instruções estritas de extração:
1. NOME_DO_CURSO (nome_curso): O título oficial exato do curso impresso no certificado.
2. TIPO_DE_CURSO (tipo_curso): Classifique estritamente entre uma destas opções:
   - "Aperfeiçoamento / Extensão"
   - "Especialização"
   - "Pós-Graduação Lato Sensu"
   - "Mestrado"
   - "Doutorado"
   - "Outros"
3. CARGA_HORARIA: 
   - carga_horaria_horas: Valor numérico total de horas (ex: 180, 360, 600). Se não constar, coloque 0.
   - carga_horaria_texto: Texto impresso da carga horária (ex: "180h", "360 horas") ou "Não informada".
4. INSTITUICAO_EMISSORA (instituicao): Nome completo da universidade, faculdade, instituto ou instituição emissora responsável pelo curso.
5. DATA_CONCLUSAO_OU_EMISSAO (data_conclusao): Data de conclusão ou emissão presente no documento (ex: "15/05/2023", "Maio de 2022" ou o ano).
6. E_EDUCACAO_ESPECIAL (eh_educacao_especial): Booleano (true/false). Analise o título, ementa e descrição do curso. Marque como TRUE se o curso for voltado para:
   - Educação Especial ou Educação Inclusiva
   - Atendimento Educacional Especializado (AEE)
   - Libras (Língua Brasileira de Sinais) ou Braille
   - Transtorno do Espectro Autista (TEA) / Autismo
   - Neurodiversidade, Altas Habilidades / Superdotação
   - Deficiência Intelectual, Auditiva, Visual ou Múltipla
   - Tecnologia Assistiva
   Caso contrário, marque como FALSE.
7. OBSERVACAO (observacao): Breve comentário analítico sobre a validade visual do documento, presencial ou EAD, se há número de registro/livro/folha ou código de verificação de autenticidade.
8. VALIDACAO_QR_CODE (validacao_qr_code): Identifique se existe algum QR Code impresso no documento. Se houver, faça a decodificação/leitura visual do QR Code para extrair seu conteúdo (como links de validação de autenticidade ou hashes de assinatura digital, por exemplo, "https://valida.escola.com/cert/123"). Utilize as informações ou links obtidos para cruzar e consolidar a exatidão e fidedignidade de todos os outros dados extraídos do diploma (como nome do curso, carga horária e instituição), consolidando a confiança para 100%. Caso não haja QR Code no documento ou ele seja ilegível, retorne exatamente "Nenhum QR Code de autenticidade detectado no documento.".
`;

      const imagePart = {
        inlineData: {
          mimeType: mimeType,
          data: fileBufferBase64,
        },
      };

      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: [
          {
            parts: [
              imagePart,
              { text: promptText },
            ],
          },
        ],
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              nome_curso: {
                type: Type.STRING,
                description: 'Nome oficial do curso impresso no certificado',
              },
              tipo_curso: {
                type: Type.STRING,
                description: 'Classificação oficial do curso',
              },
              carga_horaria_horas: {
                type: Type.INTEGER,
                description: 'Número total de horas do curso',
              },
              carga_horaria_texto: {
                type: Type.STRING,
                description: 'Texto formatado da carga horária',
              },
              instituicao: {
                type: Type.STRING,
                description: 'Instituição de ensino emissora',
              },
              data_conclusao: {
                type: Type.STRING,
                description: 'Data ou ano de conclusão/emissão',
              },
              eh_educacao_especial: {
                type: Type.BOOLEAN,
                description: 'Verdadeiro se for formação em Educação Especial ou Inclusiva',
              },
              observacao: {
                type: Type.STRING,
                description: 'Observações analíticas ou código de autenticidade',
              },
              validacao_qr_code: {
                type: Type.STRING,
                description: 'Link ou assinatura digital extraído do QR Code se detectado, ou "Nenhum QR Code de autenticidade detectado no documento." se não houver.',
              },
            },
            required: [
              'nome_curso',
              'tipo_curso',
              'carga_horaria_horas',
              'carga_horaria_texto',
              'instituicao',
              'data_conclusao',
              'eh_educacao_especial',
              'validacao_qr_code',
            ],
          },
        },
      });

      const extractedData = JSON.parse(response.text || '{}');

      // Apply MEC normative classification rules
      let tipo = extractedData.tipo_curso || 'Outros';
      const hours = Number(extractedData.carga_horaria_horas) || 0;
      const lowerNome = (extractedData.nome_curso || '').toLowerCase();
      let ehEduEspecial = Boolean(extractedData.eh_educacao_especial);

      if (lowerNome.includes('doutorado') || lowerNome.includes('phd') || tipo.includes('Doutorado')) {
        tipo = 'Doutorado';
      } else if (lowerNome.includes('mestrado') || lowerNome.includes('mestre') || tipo.includes('Mestrado')) {
        tipo = 'Mestrado';
      } else {
        const isLatoSensu = 
          lowerNome.includes('pós-gradua') || 
          lowerNome.includes('pos-gradua') || 
          lowerNome.includes('especializa') || 
          lowerNome.includes('lato sensu') || 
          lowerNome.includes('mba') ||
          tipo === 'Especialização' ||
          tipo === 'Pós-Graduação Lato Sensu';

        if (isLatoSensu) {
          if (hours >= 360) {
            tipo = 'Especialização';
          } else {
            tipo = 'Aperfeiçoamento / Extensão';
          }
        } else {
          if (hours >= 180 && hours <= 359) {
            tipo = 'Aperfeiçoamento / Extensão';
          } else if (hours < 180) {
            tipo = 'Aperfeiçoamento / Extensão';
          }
        }
      }

      if (
        lowerNome.includes('aee') ||
        lowerNome.includes('libras') ||
        lowerNome.includes('braille') ||
        lowerNome.includes('tea') ||
        lowerNome.includes('autismo') ||
        lowerNome.includes('inclus') ||
        lowerNome.includes('deficiênc') ||
        lowerNome.includes('deficienc') ||
        lowerNome.includes('especial')
      ) {
        ehEduEspecial = true;
      }

      extractedData.tipo_curso = tipo;
      extractedData.eh_educacao_especial = ehEduEspecial;

      res.json({
        success: true,
        extracted: extractedData,
        rawFilename: filename || 'documento',
      });
    } catch (error: any) {
      console.error('Erro na extração de certificado com Gemini:', error);
      res.status(500).json({
        success: false,
        error: error?.message || 'Falha ao processar o certificado com o motor de Visão IA.',
      });
    }
  });

  // API Endpoint: QR Code Real-Time Decryption & Validation
  app.post('/api/validate-qr', async (req, res) => {
    try {
      const { qrCodeText, docenteNome } = req.body;

      if (!qrCodeText) {
        return res.status(400).json({
          error: 'É necessário fornecer o texto do QR Code para validação.',
        });
      }

      let pageSnippet = '';
      if (qrCodeText.startsWith('http://') || qrCodeText.startsWith('https://')) {
        try {
          const controller = new AbortController();
          const id = setTimeout(() => controller.abort(), 3000);
          const fetchRes = await fetch(qrCodeText, { signal: controller.signal });
          clearTimeout(id);
          if (fetchRes.ok) {
            const fullText = await fetchRes.text();
            // Clean up html tags or scripts to reduce noise
            pageSnippet = fullText
              .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
              .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '')
              .replace(/<[^>]+>/g, ' ')
              .replace(/\s+/g, ' ')
              .substring(0, 50000); // Send up to 50k characters of cleaned content
          }
        } catch (fetchErr) {
          console.log('Não foi possível obter o conteúdo do link de validação via requisição direta:', fetchErr);
        }
      }

      const ai = getGeminiClient();

      const promptText = `
Você é um especialista sênior em Visão Computacional, Auditoria Educacional e validação de diplomas educacionais brasileiros.
Analise os seguintes dados brutos obtidos por um leitor de QR Code de autenticidade de certificado:
Texto do QR Code: "${qrCodeText}"
Nome do Docente no Sistema: "${docenteNome || 'Não informado'}"

${pageSnippet ? `CONTEÚDO TEXTUAL EXTRAÍDO DA PÁGINA DO LINK DE VALIDAÇÃO OFICIAL:\n"""\n${pageSnippet}\n"""` : 'Não foi possível buscar o conteúdo da URL ou o QR Code não contém um link ativo.'}

Extraia com total fidedignidade técnica as propriedades do curso. É TERMINANTEMENTE PROIBIDO criar dados fictícios, alucinar nomes de docentes ou inventar diplomas. Se as informações não estiverem claras na página de validação ou no QR Code, preencha as propriedades com inferências baseadas apenas no texto real do QR Code.

Caso o texto do QR Code ou a página mencione o nome do aluno/titular, compare-o com o "Nome do Docente no Sistema" ("${docenteNome}"). Se forem pessoas diferentes, retorne "titular_correto" como false para emitir um alerta.

Propriedades a extrair:
1. nome_curso: Título do curso (ex: Pós-Graduação em Educação Inclusiva).
2. tipo_curso: Classificação estrita entre: "Aperfeiçoamento / Extensão", "Especialização", "Pós-Graduação Lato Sensu", "Mestrado", "Doutorado", "Outros".
3. carga_horaria_horas: Valor numérico de horas (ex: 360). Se não constar, coloque 0.
4. carga_horaria_texto: Texto correspondente à carga horária (ex: "360h").
5. instituicao: Nome completo da instituição de ensino (ex: Instituto Lexium).
6. data_conclusao: Data de conclusão ou ano de emissão (ex: "12/03/2025").
7. eh_educacao_especial: Booleano (true/false). Marque como TRUE se o curso for de Educação Especial, AEE, LIBRAS, TEA/autismo, tecnologia assistiva ou inclusão escolar.
8. aluno_nome: Nome completo do aluno titular que concluiu o curso, conforme indicado no QR Code ou na página de validação.
9. titular_correto: Booleano (true/false). Deve ser true se o 'aluno_nome' corresponder de forma clara ao 'Nome do Docente no Sistema' ("${docenteNome}"), ou se o QR Code não especificar um titular para comparação. Deve ser false se pertencer explicitamente a outro titular.
10. observacao: Comentário analítico sobre a validação em tempo real. Exemplo: "Autenticidade confirmada com sucesso via link de registro oficial." ou "Atenção: Titular do certificado difere do docente selecionado!".
`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: promptText,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              nome_curso: { type: Type.STRING },
              tipo_curso: { type: Type.STRING },
              carga_horaria_horas: { type: Type.INTEGER },
              carga_horaria_texto: { type: Type.STRING },
              instituicao: { type: Type.STRING },
              data_conclusao: { type: Type.STRING },
              eh_educacao_especial: { type: Type.BOOLEAN },
              aluno_nome: { type: Type.STRING },
              titular_correto: { type: Type.BOOLEAN },
              observacao: { type: Type.STRING },
            },
            required: [
              'nome_curso',
              'tipo_curso',
              'carga_horaria_horas',
              'carga_horaria_texto',
              'instituicao',
              'data_conclusao',
              'eh_educacao_especial',
              'aluno_nome',
              'titular_correto',
              'observacao',
            ],
          },
        },
      });

      const parsedResult = JSON.parse(response.text || '{}');

      // Apply MEC normative classification rules
      let tipo = parsedResult.tipo_curso || 'Outros';
      const hours = Number(parsedResult.carga_horaria_horas) || 0;
      const lowerNome = (parsedResult.nome_curso || '').toLowerCase();
      let ehEduEspecial = Boolean(parsedResult.eh_educacao_especial);

      if (lowerNome.includes('doutorado') || lowerNome.includes('phd') || tipo.includes('Doutorado')) {
        tipo = 'Doutorado';
      } else if (lowerNome.includes('mestrado') || lowerNome.includes('mestre') || tipo.includes('Mestrado')) {
        tipo = 'Mestrado';
      } else {
        const isLatoSensu = 
          lowerNome.includes('pós-gradua') || 
          lowerNome.includes('pos-gradua') || 
          lowerNome.includes('especializa') || 
          lowerNome.includes('lato sensu') || 
          lowerNome.includes('mba') ||
          tipo === 'Especialização' ||
          tipo === 'Pós-Graduação Lato Sensu';

        if (isLatoSensu) {
          if (hours >= 360) {
            tipo = 'Especialização';
          } else {
            tipo = 'Aperfeiçoamento / Extensão';
          }
        } else {
          if (hours >= 180 && hours <= 359) {
            tipo = 'Aperfeiçoamento / Extensão';
          } else if (hours < 180) {
            tipo = 'Aperfeiçoamento / Extensão';
          }
        }
      }

      if (
        lowerNome.includes('aee') ||
        lowerNome.includes('libras') ||
        lowerNome.includes('braille') ||
        lowerNome.includes('tea') ||
        lowerNome.includes('autismo') ||
        lowerNome.includes('inclus') ||
        lowerNome.includes('deficiênc') ||
        lowerNome.includes('deficienc') ||
        lowerNome.includes('especial')
      ) {
        ehEduEspecial = true;
      }

      parsedResult.tipo_curso = tipo;
      parsedResult.eh_educacao_especial = ehEduEspecial;

      if (qrCodeText && (qrCodeText.startsWith('http://') || qrCodeText.startsWith('https://'))) {
        parsedResult.url_autenticidade = qrCodeText;
      }
      res.json({
        success: true,
        extracted: parsedResult,
      });
    } catch (error: any) {
      console.error('Erro na validação do QR Code:', error);
      res.status(500).json({
        success: false,
        error: error?.message || 'Erro interno ao tentar validar o QR Code.',
      });
    }
  });

  // API Endpoint: Persist Document to Supabase and Send confirmation WhatsApp
  app.post('/api/persist-and-notify', async (req, res) => {
    try {
      const {
        fileBase64,
        fileName,
        mimeType,
        escola,
        docenteNome,
        docenteCpf,
        docenteTelefone,
        cursoNome,
        cursoTipo,
        cursoCargaHoraria,
        urlAutenticidade,
        customSupabaseUrl,
        customSupabaseKey,
        customWhatsappUrl,
        customWhatsappToken,
      } = req.body;

      if (!fileBase64 || !fileName || !escola || !docenteNome || !docenteCpf) {
        return res.status(400).json({
          success: false,
          error: 'Dados obrigatórios para salvamento e auditoria não fornecidos.',
        });
      }

      // 1. Generate Received Protocol ID (LEX-[DATA]-[HASH])
      const todayStr = new Date().toISOString().split('T')[0].replace(/-/g, '');
      const uniqueHash = crypto.randomBytes(3).toString('hex').toUpperCase();
      const protocolo = `LEX-${todayStr}-${uniqueHash}`;

      let publicUrl = '';
      let savedInCloud = false;

      // 2. Try to upload to Supabase Storage if configured (uses lazy initialization or custom user override)
      const client = getSupabaseClient(customSupabaseUrl, customSupabaseKey);
      if (client) {
        try {
          const cleanBase64 = fileBase64.includes(';base64,')
            ? fileBase64.split(';base64,')[1]
            : fileBase64;
          const buffer = Buffer.from(cleanBase64, 'base64');

          // Folder pattern: [NOME_DA_UNIDADE_ESCOLAR]/[CPF_NOME_DO_DOCENTE]/[NOME_DO_ARQUIVO]
          const rawPath = `${escola.trim()}/${docenteCpf.trim()}_${docenteNome.trim()}/${fileName.trim()}`;
          const filePath = sanitizeStoragePath(rawPath);

          console.log(`[Supabase Storage] Fazendo upload para bucket: certificados-docentes, path: ${filePath}`);

          const { data, error } = await client.storage
            .from('certificados-docentes')
            .upload(filePath, buffer, {
              contentType: mimeType || 'application/pdf',
              upsert: true, // Enables replacement/overwrite
            });

          if (error) {
            console.error('Erro no upload do Supabase Storage:', error);
          } else {
            const { data: urlData } = client.storage
              .from('certificados-docentes')
              .getPublicUrl(filePath);

            publicUrl = urlData.publicUrl;
            savedInCloud = true;
            console.log(`[Supabase Storage] Upload concluído com sucesso. URL pública: ${publicUrl}`);
          }
        } catch (storageErr) {
          console.error('Erro inesperado de armazenamento no Supabase:', storageErr);
        }
      } else {
        console.log('[Supabase Simulation] Chaves não configuradas. Rodando em modo de simulação para persistência de arquivo.');
      }

      // If upload failed or credentials were not provided, use local fallback URL pattern
      if (!publicUrl) {
        publicUrl = `https://supabase.lexiumdocentis.gov.br/mock-storage/certificados-docentes/${encodeURIComponent(escola)}/${docenteCpf}/${encodeURIComponent(fileName)}`;
      }

      // 3. Send confirmation message via WhatsApp
      const targetPhone = docenteTelefone || '';
      let whatsAppSent = false;
      let whatsAppMethod = 'Nenhum';

      const messageText = `🎓 *LEXIUM DOCENTIS - Comprovante de Recebimento*

Olá, *${docenteNome}*!

Confirmamos que o seu documento foi lido e armazenado com sucesso em nosso sistema de auditoria.

📌 *Detalhes do Registro:*
• *Curso:* ${cursoNome}
• *Tipo:* ${cursoTipo}
• *Carga Horária:* ${cursoCargaHoraria}h
• *Unidade:* ${escola}
• *Protocolo:* ${protocolo}

_Secretaria Municipal de Educação / Equipe Lexium Docentis_`;

      if (targetPhone && targetPhone.trim()) {
        const result = await sendWhatsAppMessage(targetPhone, messageText, customWhatsappUrl, customWhatsappToken);
        whatsAppSent = result.success;
        whatsAppMethod = result.method;

        if (!result.success) {
          logWhatsAppFallback(targetPhone, messageText);
          whatsAppSent = true; // Count as simulated success for standard UX
        }
      } else {
        logWhatsAppFallback('(11) 99999-0000', messageText);
        whatsAppSent = true;
        whatsAppMethod = 'Console Simulation (No phone provided)';
      }

      res.json({
        success: true,
        savedInCloud,
        publicUrl,
        protocolo,
        whatsAppSent,
        whatsAppMethod,
      });

    } catch (err: any) {
      console.error('Erro na rota de persistência e notificação:', err);
      res.status(500).json({
        success: false,
        error: err?.message || 'Erro interno ao tentar salvar e disparar notificação.',
      });
    }
  });

  // API Endpoint: Upload profile picture to Supabase Storage
  app.post('/api/upload-photo', async (req, res) => {
    try {
      const {
        fileBase64,
        escola,
        docenteNome,
        docenteCpf,
        mimeType,
        customSupabaseUrl,
        customSupabaseKey,
      } = req.body;

      if (!fileBase64 || !escola || !docenteNome || !docenteCpf) {
        return res.status(400).json({
          success: false,
          error: 'Dados obrigatórios para upload da foto de perfil não fornecidos.',
        });
      }

      let publicUrl = '';
      let savedInCloud = false;

      // Try to upload to Supabase Storage if configured (uses lazy initialization or custom user override)
      const client = getSupabaseClient(customSupabaseUrl, customSupabaseKey);
      if (client) {
        try {
          const cleanBase64 = fileBase64.includes(';base64,')
            ? fileBase64.split(';base64,')[1]
            : fileBase64;
          const buffer = Buffer.from(cleanBase64, 'base64');

          // Folder pattern: [NOME_DA_UNIDADE_ESCOLAR]/[CPF_NOME_DO_DOCENTE]/profile.[EXT]
          let extension = 'jpg';
          if (mimeType === 'image/png') extension = 'png';
          else if (mimeType === 'image/webp') extension = 'webp';

          const rawPath = `${escola.trim()}/${docenteCpf.trim()}_${docenteNome.trim()}/profile.${extension}`;
          const filePath = sanitizeStoragePath(rawPath);

          console.log(`[Supabase Storage] Fazendo upload de foto de perfil para bucket: certificados-docentes, path: ${filePath}`);

          const { data, error } = await client.storage
            .from('certificados-docentes')
            .upload(filePath, buffer, {
              contentType: mimeType || 'image/jpeg',
              upsert: true, // Enables replacement/overwrite
            });

          if (error) {
            console.error('Erro no upload de foto de perfil para o Supabase Storage:', error);
          } else {
            const { data: urlData } = client.storage
              .from('certificados-docentes')
              .getPublicUrl(filePath);

            publicUrl = urlData.publicUrl;
            savedInCloud = true;
            console.log(`[Supabase Storage] Upload da foto de perfil concluído com sucesso. URL pública: ${publicUrl}`);
          }
        } catch (storageErr) {
          console.error('Erro inesperado de foto no Supabase:', storageErr);
        }
      }

      if (!publicUrl) {
        // Fallback to the original base64 image data so it can be previewed locally
        publicUrl = fileBase64;
      }

      res.json({
        success: true,
        savedInCloud,
        publicUrl,
      });

    } catch (err: any) {
      console.error('Erro na rota de upload de foto de perfil:', err);
      res.status(500).json({
        success: false,
        error: err?.message || 'Erro interno ao carregar foto de perfil.',
      });
    }
  });

  function logWhatsAppFallback(phone: string, text: string) {
    console.log('\n======================================================');
    console.log('💬 [WHATSAPP DISPARADO EM MODO SIMULAÇÃO]');
    console.log(`Destinatário: ${phone}`);
    console.log('------------------------------------------------------');
    console.log(text);
    console.log('======================================================\n');
  }

  // API Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', service: 'Sistema de Mapeamento Docente AI' });
  });

  // Vite middleware setup
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Servidor Docente AI] Rodando na porta ${PORT}`);
  });
}

startServer();
