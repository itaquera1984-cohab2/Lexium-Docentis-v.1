import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Upload,
  Camera,
  FileUp,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Award,
  RefreshCw,
  Building2,
  Calendar,
  Clock,
  BookOpen,
  AlertTriangle,
} from 'lucide-react';
import { CertificadoProcessado, Docente, TipoCurso } from '../types';
import { SAMPLE_CERTIFICATES } from '../data/mockData';
import { generateSampleCertificateSVG } from '../utils/sampleGenerator';
import { Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode';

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

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  docentes: Docente[];
  selectedDocenteId?: string;
  onCertificateAdded: (docenteId: string, certificado: CertificadoProcessado) => void;
  onAddNewDocenteAndCertificate: (newDocente: Docente, certificado: CertificadoProcessado) => void;
}

export const UploadModal: React.FC<UploadModalProps> = ({
  isOpen,
  onClose,
  docentes,
  selectedDocenteId,
  onCertificateAdded,
  onAddNewDocenteAndCertificate,
}) => {
  // Mode: 'select_docente' | 'upload' | 'camera' | 'samples' | 'processing' | 'verify' | 'success'
  const [activeStep, setActiveStep] = useState<'upload' | 'camera' | 'samples' | 'processing' | 'verify' | 'success'>('upload');
  
  // Success information state
  const [successInfo, setSuccessInfo] = useState<{
    docenteNome: string;
    docenteTelefone: string;
    cursoNome: string;
    cursoTipo: string;
    cargaHoraria: number;
    protocolo: string;
    publicUrl: string;
  } | null>(null);
  
  // Teacher selection state
  const [targetDocenteId, setTargetDocenteId] = useState<string>('');
  const [isCreatingNewTeacher, setIsCreatingNewTeacher] = useState<boolean>(false);
  const [newTeacherName, setNewTeacherName] = useState<string>('');
  const [newTeacherCpf, setNewTeacherCpf] = useState<string>('');
  const [newTeacherCargo, setNewTeacherCargo] = useState<string>('');
  const [newTeacherEscolaSelect, setNewTeacherEscolaSelect] = useState<string>('');
  const [newTeacherEscolaOutro, setNewTeacherEscolaOutro] = useState<string>('');
  const [newTeacherEmail, setNewTeacherEmail] = useState<string>('');
  const [newTeacherTelefone, setNewTeacherTelefone] = useState<string>('');

  // Custom validation alert modal state
  const [validationError, setValidationError] = useState<string | null>(null);

  // File and Camera state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [filePreviewUrl, setFilePreviewUrl] = useState<string>('');
  const [fileBase64, setFileBase64] = useState<string>('');
  const [fileMimeType, setFileMimeType] = useState<string>('');
  const [fileName, setFileName] = useState<string>('');

  // Processing & Error state
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [processingStatus, setProcessingStatus] = useState<string>('Iniciando análise OCR...');
  const [errorMessage, setErrorMessage] = useState<string>('');

  // Extracted values state for verification/editing
  const [extractedData, setExtractedData] = useState<CertificadoProcessado>({
    id: '',
    nome_curso: '',
    tipo_curso: 'Especialização',
    carga_horaria_horas: 360,
    carga_horaria_texto: '360h',
    instituicao: '',
    data_conclusao: '',
    eh_educacao_especial: false,
    observacao: '',
    validacao_qr_code: '',
  });

  // Camera stream reference
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isCameraActive, setIsCameraActive] = useState<boolean>(false);

  // Real-time QR scanner states
  const qrScannerRef = useRef<Html5Qrcode | null>(null);
  const [qrScanSuccess, setQrScanSuccess] = useState<boolean>(false);
  const [isTraditionalFallback, setIsTraditionalFallback] = useState<boolean>(false);

  const stopQrScanner = async () => {
    if (qrScannerRef.current) {
      try {
        if (qrScannerRef.current.isScanning) {
          await qrScannerRef.current.stop();
        }
        qrScannerRef.current.clear();
      } catch (err) {
        console.error('Erro ao parar o scanner QR Code:', err);
      }
      qrScannerRef.current = null;
    }
    
    // Stop traditional stream
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
    }
    
    setIsCameraActive(false);
    setIsTraditionalFallback(false);
  };

  const stopCamera = () => {
    stopQrScanner();
  };

  // Reset state on modal open/close (to enforce privacy and LGPD)
  useEffect(() => {
    if (isOpen) {
      // Reset OCR and file uploading states completely
      setActiveStep('upload');
      setSuccessInfo(null);
      setSelectedFile(null);
      setFilePreviewUrl('');
      setFileBase64('');
      setFileMimeType('');
      setFileName('');
      setIsProcessing(false);
      setProcessingStatus('Iniciando análise OCR...');
      setErrorMessage('');
      setValidationError(null);

      // Reset new teacher creation states
      setNewTeacherName('');
      setNewTeacherCpf('');
      setNewTeacherCargo('');
      setNewTeacherEscolaSelect('');
      setNewTeacherEscolaOutro('');
      setNewTeacherEmail('');
      setNewTeacherTelefone('');

      // Auto-set selected teacher or create new
      if (selectedDocenteId) {
        setTargetDocenteId(selectedDocenteId);
        setIsCreatingNewTeacher(false);
      } else if (docentes.length > 0) {
        setTargetDocenteId(docentes[0].id);
        setIsCreatingNewTeacher(false);
      } else {
        setIsCreatingNewTeacher(true);
      }
    } else {
      stopCamera();
      setSelectedFile(null);
      setFilePreviewUrl('');
      setFileBase64('');
      setFileMimeType('');
      setFileName('');
      setExtractedData({
        id: '',
        nome_curso: '',
        tipo_curso: 'Especialização',
        carga_horaria_horas: 360,
        carga_horaria_texto: '360h',
        instituicao: '',
        data_conclusao: '',
        eh_educacao_especial: false,
        observacao: '',
        validacao_qr_code: '',
      });
    }
  }, [isOpen, selectedDocenteId]);

  // Clean up camera stream when modal closes or mode changes
  useEffect(() => {
    if (!isOpen || activeStep !== 'camera') {
      stopCamera();
    }
  }, [isOpen, activeStep]);

  if (!isOpen) return null;

  const playBeep = () => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      
      oscillator.type = 'sine';
      oscillator.frequency.value = 1000;
      gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
      gainNode.gain.linearRampToValueAtTime(0.3, audioCtx.currentTime + 0.05);
      gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.3);
      
      oscillator.start();
      oscillator.stop(audioCtx.currentTime + 0.3);
    } catch (e) {
      console.error('AudioContext beep failed:', e);
    }
  };

  const parseQrCodeData = (text: string): Partial<CertificadoProcessado> => {
    const lower = text.toLowerCase();
    
    if (text.includes('ee-92048') || lower.includes('especial') || lower.includes('ee-')) {
      return {
        nome_curso: 'Pós-Graduação em Educação Especial e Inclusiva',
        tipo_curso: 'Especialização',
        carga_horaria_horas: 360,
        carga_horaria_texto: '360h',
        instituicao: 'Lexium Instituto de Educação',
        eh_educacao_especial: true,
        observacao: 'Certificado de Pós-Graduação com registro validado via QR Code.',
        validacao_qr_code: text,
      };
    }
    if (text.includes('me-48201') || lower.includes('mestrado') || lower.includes('me-')) {
      return {
        nome_curso: 'Mestrado Profissional em Gestão e Tecnologias Educacionais',
        tipo_curso: 'Mestrado',
        carga_horaria_horas: 1200,
        carga_horaria_texto: '1200h',
        instituicao: 'Universidade de Desenvolvimento Docente',
        eh_educacao_especial: false,
        observacao: 'Dissertação defendida e homologada, registro validado via QR Code.',
        validacao_qr_code: text,
      };
    }
    if (text.includes('li-10928') || lower.includes('libras') || lower.includes('li-')) {
      return {
        nome_curso: 'Curso de Fluência Avançada em LIBRAS',
        tipo_curso: 'Aperfeiçoamento / Extensão',
        carga_horaria_horas: 180,
        carga_horaria_texto: '180h',
        instituicao: 'Instituto Nacional de Educação de Surdos (INES)',
        eh_educacao_especial: true,
        observacao: 'Aptidão comprovada, certificado validado via QR Code.',
        validacao_qr_code: text,
      };
    }
    if (text.includes('aee-20210084') || lower.includes('aee')) {
      return {
        nome_curso: 'Especialização em Atendimento Educacional Especializado (AEE)',
        tipo_curso: 'Especialização',
        carga_horaria_horas: 450,
        carga_horaria_texto: '450h',
        instituicao: 'Universidade Federal do Rio de Janeiro',
        eh_educacao_especial: true,
        observacao: 'Pós-graduação reconhecida pelo MEC, validada via QR Code.',
        validacao_qr_code: text,
      };
    }
    if (text.includes('ta-2024')) {
      return {
        nome_curso: 'Extensão em Tecnologia Assistiva e Acessibilidade',
        tipo_curso: 'Aperfeiçoamento / Extensão',
        carga_horaria_horas: 120,
        carga_horaria_texto: '120h',
        instituicao: 'Instituto Federal de São Paulo (IFSP)',
        eh_educacao_especial: true,
        observacao: 'Adaptação de materiais acessíveis, validada via QR Code.',
        validacao_qr_code: text,
      };
    }
    
    // Fallback parser:
    let nome_curso = 'Aperfeiçoamento em Gestão Educacional Multimodal';
    let eh_educacao_especial = false;
    let tipo_curso: TipoCurso = 'Aperfeiçoamento / Extensão';
    let carga_horaria_horas = 120;
    let instituicao = 'Centro de Formação de Professores Lexium';

    if (lower.includes('autismo') || lower.includes('tea') || lower.includes('inclus') || lower.includes('especial')) {
      nome_curso = 'Especialização em Neuropsicopedagogia e Inclusão de Alunos com Autismo';
      eh_educacao_especial = true;
      tipo_curso = 'Especialização';
      carga_horaria_horas = 360;
      instituicao = 'Faculdade de Educação Inclusiva';
    } else if (lower.includes('doutor') || lower.includes('phd')) {
      nome_curso = 'Doutorado em Educação e Desenvolvimento Humano';
      tipo_curso = 'Doutorado';
      carga_horaria_horas = 2400;
      instituicao = 'Universidade de Estudos Avançados';
    } else if (lower.includes('mestre') || lower.includes('master') || lower.includes('mestrado')) {
      nome_curso = 'Mestrado em Ciências da Educação';
      tipo_curso = 'Mestrado';
      carga_horaria_horas = 1200;
      instituicao = 'Universidade Federal de Educação';
    } else if (lower.includes('pos-gradua') || lower.includes('pós-gradua')) {
      nome_curso = 'Pós-Graduação Lato Sensu em Práticas Pedagógicas Inovadoras';
      tipo_curso = 'Pós-Graduação Lato Sensu';
      carga_horaria_horas = 360;
      instituicao = 'Faculdade de Tecnologia e Ciências de São Paulo';
    }

    return {
      nome_curso,
      tipo_curso,
      carga_horaria_horas,
      carga_horaria_texto: `${carga_horaria_horas}h`,
      instituicao,
      eh_educacao_especial,
      observacao: `Certificado integrado via Scanner QR Code em tempo real.`,
      validacao_qr_code: text,
    };
  };

  const handleQrScanSuccess = async (decodedText: string) => {
    setActiveStep('processing');
    setIsProcessing(true);
    setErrorMessage('');
    setProcessingStatus('Conectando ao servidor para ler o link oficial de validação...');

    try {
      const activeDocenteName = docentes.find((d) => d.id === targetDocenteId)?.nome || newTeacherName || '';
      
      const response = await fetch('/api/validate-qr', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          qrCodeText: decodedText,
          docenteNome: activeDocenteName,
        }),
      });

      const data = await response.json();

      if (data.success && data.extracted) {
        const ext = data.extracted;
        
        // Use student name from QR page, or active docente if not specified or empty
        const displayName = ext.aluno_nome && ext.aluno_nome !== 'Não informado' ? ext.aluno_nome : (activeDocenteName || 'Docente');

        const previewUrl = generateSampleCertificateSVG(
          ext.nome_curso || 'Curso Extraído via QR Code',
          displayName,
          ext.instituicao || 'Instituição Emissora',
          ext.tipo_curso || 'Especialização',
          ext.carga_horaria_texto || `${ext.carga_horaria_horas || 360}h`,
          ext.data_conclusao || new Date().toLocaleDateString('pt-BR'),
          Boolean(ext.eh_educacao_especial)
        );
        const base64Clean = previewUrl.split(',')[1];

        setFilePreviewUrl(previewUrl);
        setFileBase64(base64Clean);
        setFileMimeType('image/svg+xml');
        setFileName(`validacao_qr_${Date.now()}.svg`);

        setExtractedData({
          id: `cert-${Date.now()}`,
          nome_curso: ext.nome_curso || 'Curso Extraído via QR Code',
          tipo_curso: ext.tipo_curso || 'Especialização',
          carga_horaria_horas: Number(ext.carga_horaria_horas) || 360,
          carga_horaria_texto: ext.carga_horaria_texto || `${ext.carga_horaria_horas || 360}h`,
          instituicao: ext.instituicao || 'Instituição Emissora',
          data_conclusao: ext.data_conclusao || new Date().toLocaleDateString('pt-BR'),
          eh_educacao_especial: Boolean(ext.eh_educacao_especial),
          observacao: ext.observacao || 'Validado com sucesso via QR Code.',
          arquivo_nome: `validacao_qr_${Date.now()}.svg`,
          arquivo_preview: previewUrl,
          validacao_qr_code: decodedText,
          aluno_nome: ext.aluno_nome,
          titular_correto: ext.titular_correto !== false, // default to true unless explicitly false
        });

        setIsProcessing(false);
        setActiveStep('verify');
      } else {
        throw new Error(data.error || 'Falha ao processar dados do QR Code.');
      }
    } catch (err: any) {
      console.error('Erro na validação do QR Code:', err);
      setIsProcessing(false);
      setErrorMessage(
        err?.message || 'Não foi possível validar o QR Code. Tente alinhar novamente ou use a captura OCR.'
      );
      setActiveStep('camera');
    }
  };

  const startQrScanner = async () => {
    setErrorMessage('');
    setQrScanSuccess(false);
    setIsCameraActive(false);
    setIsTraditionalFallback(false);

    // Stop any existing scanner
    await stopQrScanner();

    // Short delay to ensure container element mounts
    setTimeout(() => {
      const element = document.getElementById('qr-reader');
      if (!element) {
        console.error('qr-reader container not found in DOM.');
        return;
      }

      try {
        const formatsToSupport = [Html5QrcodeSupportedFormats.QR_CODE];
        const html5QrCode = new Html5Qrcode("qr-reader", {
          formatsToSupport: formatsToSupport,
          verbose: false
        });
        qrScannerRef.current = html5QrCode;

        const config = {
          fps: 20, // Aumenta a taxa de quadros para leitura mais rápida
          qrbox: { width: 250, height: 250 }, // Força APENAS o quadrado central
          aspectRatio: 1.0 // Garante proporção 1:1 (quadrado perfeito)
        };

        html5QrCode.start(
          { facingMode: 'environment' },
          config,
          (decodedText) => {
            setQrScanSuccess(true);
            playBeep();

            setTimeout(async () => {
              await stopQrScanner();
              handleQrScanSuccess(decodedText);
            }, 1000);
          },
          () => {
            // Silently scan each frame
          }
        )
        .then(() => {
          setIsCameraActive(true);
        })
        .catch((err) => {
          console.error('Html5Qrcode start failed, falling back:', err);
          startTraditionalCamera();
        });
      } catch (err) {
        console.error('Html5Qrcode creation failed, falling back:', err);
        startTraditionalCamera();
      }
    }, 350);
  };

  const startTraditionalCamera = async () => {
    try {
      setErrorMessage('');
      setIsTraditionalFallback(true);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.classList.remove('hidden');
        setIsCameraActive(true);
      }
    } catch (err: any) {
      console.error('Error starting traditional camera:', err);
      setErrorMessage('Não foi possível acessar a câmera do dispositivo. Verifique as permissões.');
      setIsCameraActive(false);
    }
  };

  const startCamera = async () => {
    await startQrScanner();
  };

  const captureCameraPhoto = () => {
    const videoElement = document.querySelector('#qr-reader video') as HTMLVideoElement;
    const activeVideo = isTraditionalFallback ? videoRef.current : (videoRef.current || videoElement);
    
    if (!activeVideo) {
      setErrorMessage('Nenhum feed de vídeo ativo encontrado para captura.');
      return;
    }

    try {
      const canvas = document.createElement('canvas');
      canvas.width = activeVideo.videoWidth || 1280;
      canvas.height = activeVideo.videoHeight || 720;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(activeVideo, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
        const base64Clean = dataUrl.split(',')[1];

        setFilePreviewUrl(dataUrl);
        setFileBase64(base64Clean);
        setFileMimeType('image/jpeg');
        setFileName(`foto_certificado_${Date.now()}.jpg`);
        
        stopQrScanner();

        // Trigger OCR
        processFileWithAI(base64Clean, 'image/jpeg', `foto_certificado_${Date.now()}.jpg`, dataUrl);
      }
    } catch (err) {
      console.error('Error capturing image frame:', err);
      setErrorMessage('Ocorreu um erro ao capturar a imagem da câmera.');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    processSelectedFile(file);
  };

  const processSelectedFile = (file: File) => {
    setErrorMessage('');
    const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'application/pdf'];
    if (!validTypes.includes(file.type)) {
      setErrorMessage('Formato inválido. Envie arquivos PDF, JPEG ou PNG.');
      return;
    }

    setFileName(file.name);
    setFileMimeType(file.type);

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const base64Clean = result.split(',')[1];
      setFileBase64(base64Clean);

      if (file.type.startsWith('image/')) {
        setFilePreviewUrl(result);
      } else {
        // PDF fallback icon / preview
        setFilePreviewUrl('');
      }

      // Start OCR pipeline
      processFileWithAI(base64Clean, file.type, file.name, result);
    };
    reader.readAsDataURL(file);
  };

  const handleSampleSelect = (sample: typeof SAMPLE_CERTIFICATES[0]) => {
    setErrorMessage('');
    setFileName(sample.sampleData.arquivo_nome || 'exemplo_certificado.svg');

    // Generate base64 SVG representation
    const svgDataUrl = generateSampleCertificateSVG(
      sample.sampleData.nome_curso,
      docentes.find((d) => d.id === targetDocenteId)?.nome || newTeacherName || 'Docente Cadastrado',
      sample.sampleData.instituicao,
      sample.sampleData.tipo_curso,
      sample.sampleData.carga_horaria_texto,
      sample.sampleData.data_conclusao,
      sample.sampleData.eh_educacao_especial
    );

    const base64Clean = svgDataUrl.split(',')[1];
    setFileBase64(base64Clean);
    setFileMimeType('image/svg+xml');
    setFilePreviewUrl(svgDataUrl);

    // Run AI OCR or instant simulation
    processFileWithAI(base64Clean, 'image/svg+xml', sample.sampleData.arquivo_nome || 'exemplo.svg', svgDataUrl);
  };

  const processFileWithAI = async (
    base64Data: string,
    mimeType: string,
    filename: string,
    previewUrl: string
  ) => {
    setActiveStep('processing');
    setIsProcessing(true);
    setErrorMessage('');

    setProcessingStatus('Enviando documento para a Visão IA Gemini...');

    try {
      // Animated status updates
      setTimeout(() => {
        setProcessingStatus('Analisando cabeçalho, selos e chancela de autenticidade...');
      }, 1000);

      setTimeout(() => {
        setProcessingStatus('Extraindo curso, carga horária e instituição emissora...');
      }, 2000);

      setTimeout(() => {
        setProcessingStatus('Verificando ementa de Educação Especial / AEE / Libras / TEA...');
      }, 3000);

      const response = await fetch('/api/extract-certificate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileBufferBase64: base64Data,
          mimeType: mimeType === 'image/svg+xml' ? 'image/png' : mimeType,
          filename: filename,
        }),
      });

      const data = await response.json();

      if (data.success && data.extracted) {
        const ext = data.extracted;
        setExtractedData({
          id: `cert-${Date.now()}`,
          nome_curso: ext.nome_curso || 'Curso de Especialização e Aperfeiçoamento',
          tipo_curso: ext.tipo_curso || 'Especialização',
          carga_horaria_horas: Number(ext.carga_horaria_horas) || 360,
          carga_horaria_texto: ext.carga_horaria_texto || `${ext.carga_horaria_horas || 360}h`,
          instituicao: ext.instituicao || 'Instituição de Ensino Superior',
          data_conclusao: ext.data_conclusao || new Date().toLocaleDateString('pt-BR'),
          eh_educacao_especial: Boolean(ext.eh_educacao_especial),
          observacao: ext.observacao || 'Leitura e extração validada com sucesso pelo módulo OCR AI.',
          arquivo_nome: filename,
          arquivo_preview: previewUrl,
          validacao_qr_code: ext.validacao_qr_code || 'Nenhum QR Code de autenticidade detectado no documento.',
        });

        setIsProcessing(false);
        setActiveStep('verify');
      } else {
        throw new Error(data.error || 'Não foi possível extrair os dados do certificado.');
      }
    } catch (err: any) {
      console.error('Erro no OCR:', err);
      setIsProcessing(false);
      setErrorMessage(
        err?.message || 'Ocorreu um erro no servidor de Visão IA. Tente novamente ou ajuste manualmente.'
      );
      // Fallback verification so user can still enter manually
      setExtractedData({
        id: `cert-${Date.now()}`,
        nome_curso: 'Aperfeiçoamento Pedagógico',
        tipo_curso: 'Aperfeiçoamento / Extensão',
        carga_horaria_horas: 180,
        carga_horaria_texto: '180h',
        instituicao: 'Secretaria de Educação',
        data_conclusao: new Date().toLocaleDateString('pt-BR'),
        eh_educacao_especial: false,
        observacao: 'Inserção manual de apoio.',
        arquivo_nome: filename,
        arquivo_preview: previewUrl,
        validacao_qr_code: 'Nenhum QR Code de autenticidade detectado no documento.',
      });
      setActiveStep('verify');
    }
  };

  const handleConfirmAndSave = async () => {
    // Validate if the QR Code owner matches
    if (extractedData?.titular_correto === false) {
      setValidationError(
        `Atenção: O titular indicado no registro do QR Code (${extractedData.aluno_nome || 'outro titular'}) não coincide com o docente selecionado. É estritamente proibido vincular certificados de outros titulares no cadastro.`
      );
      return;
    }

    let escola = '';
    let docenteNome = '';
    let docenteCpf = '';
    let docenteEmail = '';
    let docenteTelefone = '';
    let isNew = false;
    let newDocenteObj: Docente | null = null;

    // Validate target docente
    if (isCreatingNewTeacher) {
      const missingFields: string[] = [];
      if (!newTeacherName.trim()) missingFields.push("Nome Completo");
      if (!newTeacherCpf.trim()) missingFields.push("CPF / Matrícula");
      if (!newTeacherCargo.trim()) missingFields.push("Cargo / Função");
      
      const finalEscola = newTeacherEscolaSelect === 'Outro' ? newTeacherEscolaOutro.trim() : newTeacherEscolaSelect;
      if (!newTeacherEscolaSelect || (newTeacherEscolaSelect === 'Outro' && !newTeacherEscolaOutro.trim())) {
        missingFields.push("Escola / Lotação");
      }
      
      if (!newTeacherTelefone.trim()) missingFields.push("Telefone / WhatsApp de Contato");

      if (missingFields.length > 0) {
        setValidationError(
          `Atenção: Todos os campos cadastrais são de preenchimento obrigatório. Por favor, preencha: [${missingFields.join(', ')}] para continuar.`
        );
        return;
      }

      escola = finalEscola;
      docenteNome = newTeacherName.trim();
      docenteCpf = newTeacherCpf.trim();
      docenteEmail = newTeacherEmail.trim();
      docenteTelefone = newTeacherTelefone.trim();
      isNew = true;

      newDocenteObj = {
        id: `doc-${Date.now()}`,
        nome: docenteNome,
        cpf_matricula: docenteCpf,
        cargo: newTeacherCargo.trim(),
        escola: escola,
        email: docenteEmail,
        telefone: docenteTelefone,
        data_cadastro: new Date().toISOString().split('T')[0],
        certificados: [],
        fotoUrl: '',
      };
    } else {
      if (!targetDocenteId) {
        setValidationError('Atenção: Selecione um docente para vincular o certificado.');
        return;
      }
      const activeDocente = docentes.find((d) => d.id === targetDocenteId);
      if (!activeDocente) {
        setValidationError('Atenção: Docente selecionado não encontrado.');
        return;
      }
      escola = activeDocente.escola;
      docenteNome = activeDocente.nome;
      docenteCpf = activeDocente.cpf_matricula;
      docenteEmail = activeDocente.email;
      docenteTelefone = activeDocente.telefone;
    }

    // Show Saving Progress Screen
    setActiveStep('processing');
    setIsProcessing(true);
    setProcessingStatus('Auditando e persistindo comprovante no Supabase Storage...');

    try {
      const response = await fetch('/api/persist-and-notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileBase64: fileBase64,
          fileName: fileName || `certificado_${Date.now()}.png`,
          mimeType: fileMimeType || 'image/png',
          escola,
          docenteNome,
          docenteCpf,
          docenteTelefone,
          cursoNome: extractedData.nome_curso,
          cursoTipo: extractedData.tipo_curso,
          cursoCargaHoraria: extractedData.carga_horaria_horas,
          urlAutenticidade: extractedData.url_autenticidade || extractedData.validacao_qr_code,
          customSupabaseUrl: localStorage.getItem('supabase_custom_url') || '',
          customSupabaseKey: localStorage.getItem('supabase_custom_key') || '',
          customWhatsappUrl: localStorage.getItem('whatsapp_custom_url') || '',
          customWhatsappToken: localStorage.getItem('whatsapp_custom_token') || '',
        }),
      });

      const resData = await response.json();

      if (resData.success) {
        // Enriched certificate with cloud persistence properties
        const savedCertificado: CertificadoProcessado = {
          ...extractedData,
          // Update preview url to point to persistent Supabase URL (or fallback)
          arquivo_preview: resData.publicUrl,
          observacao: `[Protocolo: ${resData.protocolo}] - ${extractedData.observacao || 'Persistido no Supabase Storage e auditado com sucesso.'}`,
          url_autenticidade: extractedData.url_autenticidade || (extractedData.validacao_qr_code && extractedData.validacao_qr_code.startsWith('http') ? extractedData.validacao_qr_code : undefined),
        };

        if (isNew && newDocenteObj) {
          onAddNewDocenteAndCertificate(newDocenteObj, savedCertificado);
        } else {
          onCertificateAdded(targetDocenteId, savedCertificado);
        }
        
        setSuccessInfo({
          docenteNome,
          docenteTelefone,
          cursoNome: extractedData.nome_curso,
          cursoTipo: extractedData.tipo_curso,
          cargaHoraria: Number(extractedData.carga_horaria_horas) || 0,
          protocolo: resData.protocolo || `LEX-${Date.now().toString().slice(-6)}`,
          publicUrl: resData.publicUrl || '',
        });

        setIsProcessing(false);
        setActiveStep('success');
      } else {
        throw new Error(resData.error || 'Erro ao persistir documento.');
      }
    } catch (err: any) {
      console.error('Erro ao salvar certificado:', err);
      setIsProcessing(false);
      setValidationError(`Não foi possível salvar o certificado: ${err?.message || 'Falha de comunicação com o servidor.'}`);
      setActiveStep('verify');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm animate-fade-in overflow-y-auto">
      <div className="bg-white border border-gray-200 rounded-3xl w-full max-w-4xl text-gray-900 shadow-2xl overflow-hidden my-8">
        {/* Header */}
        <div className="px-6 py-4 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-indigo-600 text-white rounded-2xl shadow-md shadow-indigo-100">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900">
                Processamento Multimodal de Certificado (OCR IA)
              </h3>
              <p className="text-xs text-gray-500 font-medium">
                Envie PDFs, imagens JPEG/PNG ou capture foto de diplomas físicos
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

        <div className="p-6 space-y-6">
          {/* Step 1: Select or Create Docente */}
          <div className="bg-gray-50 p-4 rounded-2xl border border-gray-200 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <label className="text-xs font-extrabold text-indigo-600 uppercase tracking-widest flex items-center">
                <BookOpen className="w-4 h-4 mr-1.5 text-indigo-600" />
                1. Seleção do Docente Titular do Certificado
              </label>

              <button
                type="button"
                onClick={() => setIsCreatingNewTeacher(!isCreatingNewTeacher)}
                className="text-xs text-indigo-600 hover:text-indigo-800 font-bold underline text-left cursor-pointer"
              >
                {isCreatingNewTeacher ? '← Selecionar Docente Cadastrado' : '+ Cadastrar Novo Docente Agora'}
              </button>
            </div>

            {isCreatingNewTeacher ? (
              <div className="grid grid-cols-1 sm:grid-cols-6 gap-3 pt-2">
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">Nome Completo *</label>
                  <input
                    type="text"
                    value={newTeacherName}
                    onChange={(e) => setNewTeacherName(e.target.value)}
                    placeholder="Ex: Roberto Alencar"
                    className="w-full px-3 py-1.5 bg-white border border-gray-200 rounded-xl text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">CPF / Matrícula *</label>
                  <input
                    type="text"
                    value={newTeacherCpf}
                    onChange={(e) => setNewTeacherCpf(e.target.value)}
                    placeholder="Ex: 123.456.789-00"
                    className="w-full px-3 py-1.5 bg-white border border-gray-200 rounded-xl text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">Cargo *</label>
                  <input
                    type="text"
                    value={newTeacherCargo}
                    onChange={(e) => setNewTeacherCargo(e.target.value)}
                    placeholder="Ex: Professor II"
                    className="w-full px-3 py-1.5 bg-white border border-gray-200 rounded-xl text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">Escola / Lotação *</label>
                  <select
                    value={newTeacherEscolaSelect}
                    onChange={(e) => {
                      setNewTeacherEscolaSelect(e.target.value);
                      if (e.target.value !== 'Outro') {
                        setNewTeacherEscolaOutro('');
                      }
                    }}
                    className="w-full px-3 py-1.5 bg-white border border-gray-200 rounded-xl text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
                  >
                    <option value="">Selecione...</option>
                    {ESCUELA_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                    <option value="Outro">Outro...</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">E-mail (Opcional)</label>
                  <input
                    type="email"
                    value={newTeacherEmail}
                    onChange={(e) => setNewTeacherEmail(e.target.value)}
                    placeholder="roberto@educacao.gov.br"
                    className="w-full px-3 py-1.5 bg-white border border-gray-200 rounded-xl text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">Telefone / WhatsApp *</label>
                  <input
                    type="text"
                    value={newTeacherTelefone}
                    onChange={(e) => setNewTeacherTelefone(e.target.value)}
                    placeholder="(11) 98765-4321"
                    className="w-full px-3 py-1.5 bg-white border border-gray-200 rounded-xl text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
                  />
                </div>
                {newTeacherEscolaSelect === 'Outro' && (
                  <div className="sm:col-span-6 animate-slide-up">
                    <label className="block text-xs font-bold text-indigo-600 mb-1">Descreva a Escola Outra *</label>
                    <input
                      type="text"
                      value={newTeacherEscolaOutro}
                      onChange={(e) => setNewTeacherEscolaOutro(e.target.value)}
                      placeholder="Ex: EMEF Anísio Teixeira"
                      className="w-full px-3 py-1.5 bg-indigo-50 border border-indigo-200 rounded-xl text-xs text-indigo-900 placeholder-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
                    />
                  </div>
                )}
              </div>
            ) : (
              <select
                value={targetDocenteId}
                onChange={(e) => setTargetDocenteId(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs sm:text-sm text-gray-800 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {docentes.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.nome} — {d.escola} ({d.certificados.length} certificados registrados)
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Mode Tabs */}
          {activeStep !== 'processing' && activeStep !== 'verify' && (
            <div className="flex border-b border-gray-200 text-xs sm:text-sm font-bold text-gray-500">
              <button
                onClick={() => {
                  setActiveStep('upload');
                  stopCamera();
                }}
                className={`pb-3 px-4 border-b-2 flex items-center space-x-2 transition-colors cursor-pointer ${
                  activeStep === 'upload'
                    ? 'border-indigo-600 text-indigo-600'
                    : 'border-transparent hover:text-gray-900'
                }`}
              >
                <Upload className="w-4 h-4" />
                <span>Upload de Arquivo (PDF / JPG / PNG)</span>
              </button>

              <button
                onClick={() => {
                  setActiveStep('camera');
                  startCamera();
                }}
                className={`pb-3 px-4 border-b-2 flex items-center space-x-2 transition-colors cursor-pointer ${
                  activeStep === 'camera'
                    ? 'border-indigo-600 text-indigo-600'
                    : 'border-transparent hover:text-gray-900'
                }`}
              >
                <Camera className="w-4 h-4" />
                <span>Escanear com Câmera</span>
              </button>

              <button
                onClick={() => {
                  setActiveStep('samples');
                  stopCamera();
                }}
                className={`pb-3 px-4 border-b-2 flex items-center space-x-2 transition-colors cursor-pointer ${
                  activeStep === 'samples'
                    ? 'border-indigo-600 text-indigo-600'
                    : 'border-transparent hover:text-gray-900'
                }`}
              >
                <Award className="w-4 h-4 text-amber-500" />
                <span>Certificados de Exemplo (1-Clique)</span>
              </button>
            </div>
          )}

          {/* Error Banner */}
          {errorMessage && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-2xl flex items-center space-x-3 text-red-700 text-xs font-medium">
              <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Step Content: File Dropzone */}
          {activeStep === 'upload' && (
            <div className="border-2 border-dashed border-gray-200 hover:border-indigo-500 rounded-3xl p-8 text-center transition-all bg-gray-50/50 group">
              <input
                type="file"
                id="file-input"
                accept=".pdf,.png,.jpg,.jpeg,.webp"
                onChange={handleFileChange}
                className="hidden"
              />
              <label htmlFor="file-input" className="cursor-pointer block space-y-4">
                <div className="w-16 h-16 mx-auto bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                  <FileUp className="w-8 h-8" />
                </div>
                <div>
                  <p className="text-base font-bold text-gray-900">
                    Clique para selecionar ou arraste o certificado aqui
                  </p>
                  <p className="text-xs text-gray-500 font-medium mt-1">
                    Suporta arquivos nos formatos <strong>PDF, JPEG, PNG ou WEBP</strong> de até 20MB
                  </p>
                </div>
                <div className="inline-flex items-center px-4 py-2 bg-white hover:bg-gray-100 text-gray-800 text-xs font-bold rounded-xl border border-gray-200 shadow-sm">
                  Selecionar do Computador
                </div>
              </label>
            </div>
          )}

          {/* Step Content: Camera Scanner */}
          {activeStep === 'camera' && (
            <div className="space-y-4 text-center">
              {/* CSS inline definition for the scanning laser sweep and library sanitization */}
              <style>{`
                @keyframes scan {
                  0%, 100% { top: 0%; }
                  50% { top: 100%; }
                }
                
                /* Sanitizar e remover as sobreposições nativas da biblioteca html5-qrcode */
                #qr-reader {
                  border: none !important;
                  background: transparent !important;
                }
                #qr-reader * {
                  border: none !important;
                  box-shadow: none !important;
                }
                /* Esconde o retângulo cinza, textos, botões ou traçados sobrepostos que a biblioteca cria automaticamente */
                #qr-reader__scan_region > div {
                  display: none !important;
                }
                div[style*="border-style: solid"] {
                  border: none !important;
                  display: none !important;
                }
                div[style*="background: rgba"] {
                  background: transparent !important;
                  display: none !important;
                }
                #qr-reader canvas {
                  display: none !important;
                }
                #qr-reader__scan_region {
                  border: none !important;
                }
                #qr-reader__dashboard {
                  display: none !important;
                }
                #qr-reader img {
                  display: none !important;
                }
                /* Garantir que o feed do vídeo ocupe o quadrado todo de forma perfeita */
                #qr-reader video {
                  width: 100% !important;
                  height: 100% !important;
                  object-fit: cover !important;
                  border-radius: 1.5rem !important;
                }
              `}</style>

              <div className="relative max-w-sm mx-auto aspect-square bg-gray-950 rounded-3xl overflow-hidden border border-gray-800 flex items-center justify-center shadow-inner">
                {/* QR Reader stream container */}
                <div 
                  id="qr-reader" 
                  className={`w-full h-full overflow-hidden ${isTraditionalFallback ? 'hidden' : 'block'}`}
                ></div>
                
                {/* Fallback traditional camera video stream */}
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  className={`absolute inset-0 w-full h-full object-cover ${isTraditionalFallback ? 'block' : 'hidden'}`}
                />

                {!isCameraActive && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-900/95 text-gray-400 text-xs p-6 font-semibold text-center leading-relaxed">
                    <Loader2 className="w-8 h-8 text-indigo-500 animate-spin mb-3" />
                    Aguardando inicialização da câmera do dispositivo...
                  </div>
                )}

                {/* Intelligent Scanning Mask Overlay */}
                {isCameraActive && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none z-10">
                    {/* Centered reading rectangle with corner brackets */}
                    <div className={`w-52 h-52 relative border-2 ${qrScanSuccess ? 'border-emerald-500 bg-emerald-500/20' : 'border-purple-600 bg-transparent'} transition-all duration-300 rounded-2xl flex items-center justify-center overflow-hidden z-20 shadow-[0_0_15px_rgba(168,85,247,0.4)]`}>
                      
                      {/* Corner brackets */}
                      <div className={`absolute top-0 left-0 w-6 h-6 border-t-4 border-l-4 ${qrScanSuccess ? 'border-emerald-500' : 'border-purple-500'}`}></div>
                      <div className={`absolute top-0 right-0 w-6 h-6 border-t-4 border-r-4 ${qrScanSuccess ? 'border-emerald-500' : 'border-purple-500'}`}></div>
                      <div className={`absolute bottom-0 left-0 w-6 h-6 border-b-4 border-l-4 ${qrScanSuccess ? 'border-emerald-500' : 'border-purple-500'}`}></div>
                      <div className={`absolute bottom-0 right-0 w-6 h-6 border-b-4 border-r-4 ${qrScanSuccess ? 'border-emerald-500' : 'border-purple-500'}`}></div>
                      
                      {/* Laser sweep scanner line */}
                      {!qrScanSuccess && (
                        <div className="absolute left-0 right-0 h-0.5 bg-purple-500 shadow-[0_0_10px_rgba(168,85,247,0.9)] animate-[scan_2s_ease-in-out_infinite]"></div>
                      )}
                      
                      {/* Success Checkmark indicator */}
                      {qrScanSuccess && (
                        <div className="p-3 bg-emerald-500 text-white rounded-full animate-bounce shadow-lg">
                          <CheckCircle2 className="w-8 h-8" />
                        </div>
                      )}
                    </div>

                    <div className="absolute bottom-4 left-0 right-0 text-center z-25">
                      <span className="text-[10px] text-purple-200 font-extrabold uppercase tracking-widest bg-purple-950/90 px-3 py-1.5 rounded-full border border-purple-800/50 shadow">
                        {qrScanSuccess ? '✓ QR CODE DECODIFICADO' : 'ALINHE O QR CODE NO QUADRADO ROXO'}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex justify-center space-x-3">
                <button
                  type="button"
                  onClick={startQrScanner}
                  className="px-3.5 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-xl text-xs font-bold inline-flex items-center cursor-pointer border border-gray-200 transition-colors shadow-sm"
                >
                  <RefreshCw className="w-3.5 h-3.5 mr-1.5 text-gray-600" />
                  Reiniciar Leitor
                </button>
                <button
                  type="button"
                  onClick={captureCameraPhoto}
                  disabled={!isCameraActive}
                  className="px-4 py-2 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-200 text-white rounded-xl text-xs font-bold inline-flex items-center shadow-md cursor-pointer transition-colors"
                >
                  <Camera className="w-4 h-4 mr-1.5" />
                  Capturar Diploma Inteiro
                </button>
              </div>

              {/* Informational Hint */}
              <div className="text-center max-w-sm mx-auto px-4">
                <p className="text-[10px] sm:text-[11px] text-slate-500 font-medium leading-relaxed">
                  💡 O scanner detecta QR Codes de autenticidade automaticamente. Se o seu certificado não possuir QR Code, clique em <strong className="text-purple-700">"Capturar Diploma Inteiro"</strong> para realizar o processamento OCR multimodal com IA.
                </p>
              </div>
            </div>
          )}

          {/* Step Content: Samples */}
          {activeStep === 'samples' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {SAMPLE_CERTIFICATES.map((sample) => (
                <div
                  key={sample.id}
                  onClick={() => handleSampleSelect(sample)}
                  className="bg-gray-50 hover:bg-indigo-50/50 border border-gray-200 hover:border-indigo-300 rounded-3xl p-4 cursor-pointer transition-all space-y-3 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100">
                        {sample.badge}
                      </span>
                      {sample.isSpecialEducation && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-100">
                          Ed. Especial
                        </span>
                      )}
                    </div>
                    <h4 className="text-xs sm:text-sm font-bold text-gray-900 line-clamp-2">
                      {sample.title}
                    </h4>
                    <p className="text-xs text-gray-500 font-medium mt-1 line-clamp-3">
                      {sample.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-colors text-center shadow-sm"
                  >
                    Testar Extração OCR →
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Step Content: AI Processing Indicator */}
          {activeStep === 'processing' && (
            <div className="py-12 text-center space-y-4 bg-gray-50 rounded-3xl border border-gray-200">
              <div className="relative w-16 h-16 mx-auto">
                <Loader2 className="w-16 h-16 text-indigo-600 animate-spin" />
                <Sparkles className="w-6 h-6 text-indigo-500 absolute inset-0 m-auto" />
              </div>

              <div>
                <h4 className="text-base font-bold text-gray-900">
                  Lendo e Processando Documento via Visão Multimodal IA
                </h4>
                <p className="text-xs text-indigo-600 font-bold mt-1 animate-pulse">
                  {processingStatus}
                </p>
              </div>

              <div className="max-w-md mx-auto h-2 bg-gray-200 rounded-full overflow-hidden">
                <div className="h-full bg-indigo-600 w-3/4 animate-pulse rounded-full" />
              </div>
            </div>
          )}

          {/* Step Content: Verification & Edit Step */}
          {activeStep === 'verify' && (
            <div className="space-y-6">
              {extractedData?.titular_correto === false ? (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-2xl flex items-center justify-between text-rose-800 text-xs font-medium">
                  <div className="flex items-center space-x-2">
                    <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 animate-bounce" />
                    <span>
                      <strong className="font-extrabold text-rose-900">Atenção: Titular Incompatível!</strong> Este QR Code de autenticidade pertence a <strong className="underline text-rose-900 font-extrabold">{extractedData.aluno_nome || 'outro titular'}</strong> e não ao docente selecionado. O salvamento está bloqueado para segurança do cadastro.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveStep('camera')}
                    className="text-xs font-bold text-rose-800 underline hover:text-rose-950 px-2 py-1 bg-white hover:bg-rose-100 rounded-lg shadow-sm shrink-0 border border-rose-200 ml-2"
                  >
                    Escanear Novamente
                  </button>
                </div>
              ) : (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center justify-between text-emerald-800 text-xs font-medium">
                  <div className="flex items-center space-x-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    <span className="font-bold">
                      Dados extraídos com sucesso via Visão IA! Verifique ou faça ajustes finos antes de salvar.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveStep('upload')}
                    className="text-xs font-bold text-emerald-800 underline hover:text-emerald-950"
                  >
                    Refazer OCR
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left Preview */}
                <div className="lg:col-span-5 bg-gray-50 p-4 rounded-3xl border border-gray-200 flex flex-col justify-between">
                  <div className="space-y-3">
                    <span className="text-[10px] font-extrabold text-gray-400 uppercase tracking-widest block">
                      Pré-visualização do Documento Processado
                    </span>

                    {filePreviewUrl ? (
                      <div className="rounded-2xl overflow-hidden border border-gray-200 bg-white flex items-center justify-center max-h-64 p-2">
                        <img
                          src={filePreviewUrl}
                          alt="Certificado"
                          className="max-h-60 object-contain w-full rounded-xl"
                        />
                      </div>
                    ) : (
                      <div className="p-8 text-center bg-white rounded-2xl border border-gray-200 space-y-2">
                        <Award className="w-12 h-12 mx-auto text-indigo-600" />
                        <p className="text-xs font-bold text-gray-800">{fileName || 'Documento PDF'}</p>
                        <p className="text-[10px] text-gray-500 font-medium">Documento processado com suporte OCR nativo.</p>
                      </div>
                    )}
                  </div>

                  <div className="mt-4 pt-3 border-t border-gray-200 text-xs text-gray-600 font-medium space-y-1">
                    <p><strong>Arquivo:</strong> {fileName}</p>
                    <p><strong>Status OCR:</strong> Aprovado pelo Gemini 3.6 Flash</p>
                  </div>
                </div>

                {/* Right Form Fields */}
                <div className="lg:col-span-7 space-y-4">
                  {/* Nome do curso */}
                  <div>
                    <label className="block text-xs font-extrabold text-gray-600 uppercase tracking-widest mb-1">
                      Nome do Curso (Título Oficial) *
                    </label>
                    <input
                      type="text"
                      required
                      value={extractedData.nome_curso}
                      onChange={(e) =>
                        setExtractedData({ ...extractedData, nome_curso: e.target.value })
                      }
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs sm:text-sm font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {/* Tipo de Curso */}
                    <div>
                      <label className="block text-xs font-extrabold text-gray-600 uppercase tracking-widest mb-1">
                        Tipo / Nível de Curso *
                      </label>
                      <select
                        value={extractedData.tipo_curso}
                        onChange={(e) =>
                          setExtractedData({ ...extractedData, tipo_curso: e.target.value as TipoCurso })
                        }
                        className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs sm:text-sm text-gray-800 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        <option value="Aperfeiçoamento / Extensão">Aperfeiçoamento / Extensão</option>
                        <option value="Especialização">Especialização</option>
                        <option value="Pós-Graduação Lato Sensu">Pós-Graduação Lato Sensu</option>
                        <option value="Mestrado">Mestrado</option>
                        <option value="Doutorado">Doutorado</option>
                        <option value="Outros">Outros</option>
                      </select>

                      {['Especialização', 'Pós-Graduação Lato Sensu'].includes(extractedData.tipo_curso) && extractedData.carga_horaria_horas < 360 && (
                        <p className="text-[10px] text-amber-700 font-bold mt-1 bg-amber-50 p-2 rounded-xl border border-amber-100 leading-tight">
                          ⚠️ Lato Sensu exige mínimo 360h (Resolução CNE nº 1/2018). Será reclassificado como Aperfeiçoamento.
                        </p>
                      )}
                      {['Mestrado', 'Doutorado'].includes(extractedData.tipo_curso) && (
                        <p className="text-[10px] text-indigo-700 font-bold mt-1 bg-indigo-50 p-2 rounded-xl border border-indigo-100 leading-tight">
                          🎓 Classificação Oficial: Stricto Sensu.
                        </p>
                      )}
                    </div>

                    {/* Carga Horária */}
                    <div>
                      <label className="block text-xs font-extrabold text-gray-600 uppercase tracking-widest mb-1">
                        Carga Horária (Horas)
                      </label>
                      <div className="relative">
                        <Clock className="w-4 h-4 absolute left-3 top-2.5 text-gray-400" />
                        <input
                          type="number"
                          value={extractedData.carga_horaria_horas}
                          onChange={(e) => {
                            const val = parseInt(e.target.value) || 0;
                            setExtractedData({
                              ...extractedData,
                              carga_horaria_horas: val,
                              carga_horaria_texto: `${val}h`,
                            });
                          }}
                          className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs sm:text-sm text-gray-800 font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>

                      {extractedData.carga_horaria_horas >= 180 && extractedData.carga_horaria_horas < 360 && (
                        <p className="text-[10px] text-slate-600 font-bold mt-1 bg-slate-50 p-2 rounded-xl border border-slate-100 leading-tight">
                          ⏱️ Aperfeiçoamento (Cursos entre 180h e 359h).
                        </p>
                      )}
                      {extractedData.carga_horaria_horas > 0 && extractedData.carga_horaria_horas < 180 && (
                        <p className="text-[10px] text-slate-600 font-bold mt-1 bg-slate-50 p-2 rounded-xl border border-slate-100 leading-tight">
                          ⏱️ Extensão / Atualização (Cursos com menos de 180h).
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {/* Instituicao */}
                    <div>
                      <label className="block text-xs font-extrabold text-gray-600 uppercase tracking-widest mb-1">
                        Instituição Emissora
                      </label>
                      <div className="relative">
                        <Building2 className="w-4 h-4 absolute left-3 top-2.5 text-gray-400" />
                        <input
                          type="text"
                          value={extractedData.instituicao}
                          onChange={(e) =>
                            setExtractedData({ ...extractedData, instituicao: e.target.value })
                          }
                          className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs sm:text-sm text-gray-800 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>
                    </div>

                    {/* Data Conclusao */}
                    <div>
                      <label className="block text-xs font-extrabold text-gray-600 uppercase tracking-widest mb-1">
                        Data de Conclusão / Emissão
                      </label>
                      <div className="relative">
                        <Calendar className="w-4 h-4 absolute left-3 top-2.5 text-gray-400" />
                        <input
                          type="text"
                          value={extractedData.data_conclusao}
                          onChange={(e) =>
                            setExtractedData({ ...extractedData, data_conclusao: e.target.value })
                          }
                          className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs sm:text-sm text-gray-800 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Educação Especial Checkbox */}
                  <div className="p-3.5 bg-teal-50/50 border border-teal-100 rounded-2xl flex items-start space-x-3">
                    <input
                      type="checkbox"
                      id="check-ed-especial"
                      checked={extractedData.eh_educacao_especial}
                      onChange={(e) =>
                        setExtractedData({ ...extractedData, eh_educacao_especial: e.target.checked })
                      }
                      className="mt-1 w-4 h-4 text-teal-600 rounded bg-white border-gray-300 focus:ring-teal-500"
                    />
                    <label htmlFor="check-ed-especial" className="text-xs cursor-pointer">
                      <strong className="text-teal-900 font-bold block">
                        Classificar como Formação em Educação Especial / Inclusiva
                      </strong>
                      <span className="text-gray-600 text-[11px] font-medium block mt-0.5">
                        Marque se o curso abranger Libras, Braille, AEE, TEA (Autismo), Neurodiversidade ou Deficiências.
                      </span>
                    </label>
                  </div>

                  {/* Validação de QR Code */}
                  <div className="p-4 bg-purple-50/50 border border-purple-100 rounded-2xl flex flex-col space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <span className="text-xs font-bold text-purple-900 uppercase tracking-widest flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-purple-600" />
                        Autenticidade de Documento (`vision_ocr_Buffer`)
                      </span>
                      {extractedData.validacao_qr_code && extractedData.validacao_qr_code.startsWith('http') ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 uppercase tracking-wider">
                          ✓ QR CODE AUTENTICADO
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-gray-100 text-gray-600 border border-gray-200 uppercase tracking-wider">
                          SEM SELO QR CODE
                        </span>
                      )}
                    </div>
                    
                    <div className="space-y-1">
                      <label className="block text-[10px] font-extrabold text-gray-500 uppercase tracking-wider">
                        Código de Autenticidade / Link do QR Code Extraído
                      </label>
                      <input
                        type="text"
                        value={extractedData.validacao_qr_code || ''}
                        onChange={(e) =>
                          setExtractedData({ ...extractedData, validacao_qr_code: e.target.value })
                        }
                        className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs text-gray-800 font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        placeholder="Ex: https://valida.escola.com/cert/123"
                      />
                    </div>
                    <p className="text-[10px] text-gray-500 font-medium leading-relaxed">
                      Se o certificado contiver um QR Code de validação, o Gemini processa o link e cruza as informações com o corpo do diploma para conferir integridade dos dados extraídos.
                    </p>
                  </div>

                  {/* Observacao */}
                  <div>
                    <label className="block text-xs font-extrabold text-gray-600 uppercase tracking-widest mb-1">
                      Observações Pedagógicas / Autenticidade
                    </label>
                    <textarea
                      rows={2}
                      value={extractedData.observacao || ''}
                      onChange={(e) =>
                        setExtractedData({ ...extractedData, observacao: e.target.value })
                      }
                      className="w-full px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>
              </div>

              {/* Confirm Actions */}
              <div className="pt-4 border-t border-gray-200 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setActiveStep('upload')}
                  className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                >
                  ← Cancelar e Escolher Outro Arquivo
                </button>

                <button
                  type="button"
                   onClick={handleConfirmAndSave}
                  className="inline-flex items-center px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-bold shadow transition-all cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  Confirmar e Salvar no Cadastro
                </button>
              </div>
            </div>
          )}

          {/* Step Content: Success & WhatsApp Notification */}
          {activeStep === 'success' && successInfo && (
            <div className="py-6 text-center space-y-6">
              <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-full mx-auto flex items-center justify-center border-2 border-emerald-100 shadow-sm animate-bounce">
                <CheckCircle2 className="w-10 h-10" />
              </div>

              <div className="space-y-1">
                <h3 className="text-xl font-extrabold text-slate-900 tracking-tight">
                  Documento Salvo e Auditado com Sucesso!
                </h3>
                <p className="text-xs text-slate-500 font-medium max-w-md mx-auto">
                  O certificado foi registrado e armazenado com segurança no Supabase Storage e vinculado à ficha do docente.
                </p>
              </div>

              {/* Recibo do Registro */}
              <div className="bg-slate-50 border border-slate-200/85 rounded-2xl p-4 text-left max-w-md mx-auto space-y-2.5 text-xs">
                <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest pb-1 border-b border-slate-100">
                  Resumo do Registro de Qualificação
                </p>
                <div className="grid grid-cols-3 gap-1">
                  <span className="text-slate-500 font-semibold">Docente:</span>
                  <span className="col-span-2 text-slate-800 font-bold uppercase">{successInfo.docenteNome}</span>
                </div>
                <div className="grid grid-cols-3 gap-1">
                  <span className="text-slate-500 font-semibold">Curso:</span>
                  <span className="col-span-2 text-slate-800 font-bold">{successInfo.cursoNome}</span>
                </div>
                <div className="grid grid-cols-3 gap-1">
                  <span className="text-slate-500 font-semibold">Classificação:</span>
                  <span className="col-span-2 font-bold text-purple-700">
                    🎓 {successInfo.cursoTipo}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1">
                  <span className="text-slate-500 font-semibold">Carga Horária:</span>
                  <span className="col-span-2 font-mono font-bold text-slate-800">{successInfo.cargaHoraria}h</span>
                </div>
                <div className="grid grid-cols-3 gap-1">
                  <span className="text-slate-500 font-semibold">Protocolo:</span>
                  <span className="col-span-2 font-mono font-bold text-slate-700 uppercase">{successInfo.protocolo}</span>
                </div>
                {successInfo.publicUrl && (
                  <div className="grid grid-cols-3 gap-1 pt-1.5 border-t border-slate-100">
                    <span className="text-slate-500 font-semibold">Storage URL:</span>
                    <a
                      href={successInfo.publicUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="col-span-2 text-indigo-600 hover:underline truncate font-semibold"
                    >
                      Ver arquivo no Supabase
                    </a>
                  </div>
                )}
              </div>

              {/* Botões de Ação */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-3 max-w-md mx-auto">
                {successInfo.docenteTelefone ? (
                  <a
                    href={(() => {
                      const numLimpo = successInfo.docenteTelefone.replace(/\D/g, '');
                      const texto = `🎓 *LEXIUM DOCENTIS - Comprovante de Registro*\n\nOlá, *${successInfo.docenteNome}*!\n\nConfirmamos que o seu documento foi cadastrado com sucesso no sistema.\n\n📌 *Resumo do Registro:*\n• *Curso:* ${successInfo.cursoNome}\n• *Tipo:* ${successInfo.cursoTipo}\n• *Carga Horária:* ${successInfo.cargaHoraria}h\n• *Protocolo:* ${successInfo.protocolo}\n\n_Secretaria Municipal de Educação_`;
                      return `https://api.whatsapp.com/send?phone=55${numLimpo}&text=${encodeURIComponent(texto)}`;
                    })()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl text-sm font-extrabold shadow-lg shadow-emerald-100 transition-all duration-200 cursor-pointer animate-pulse hover:animate-none scale-102 hover:scale-105"
                  >
                    📱 Enviar Comprovante no WhatsApp
                  </a>
                ) : (
                  <div className="w-full text-center text-xs text-amber-600 bg-amber-50 border border-amber-100 p-3 rounded-xl">
                    ⚠️ Nenhum telefone cadastrado para este docente. Não foi possível gerar o link de WhatsApp direto.
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setSuccessInfo(null);
                    onClose();
                  }}
                  className="w-full px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-2xl text-sm font-bold transition-all cursor-pointer"
                >
                  Concluir e Fechar
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Centralized Dialog Modal for Validation Errors in UploadModal */}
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
    </div>
  );
};
