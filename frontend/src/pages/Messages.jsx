import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCheck,
  Mic,
  MessageCircle,
  Phone,
  PhoneCall,
  PhoneIncoming,
  PhoneOutgoing,
  Plus,
  Send,
  Siren,
  Smile,
  Square,
  Trash2,
  Volume2,
} from 'lucide-react';
import api, { parseApiError } from '../lib/api';
import { useAuth } from '../context/AuthContext.jsx';
import {
  Avatar,
  Badge,
  Button,
  Card,
  EmptyState,
  Field,
  FormError,
  Input,
  Modal,
  PageHeader,
  PageLoader,
  Select,
  Spinner,
  Textarea,
  cx,
  useToast,
} from '../components/ui.jsx';
import { formatDate, formatTime, relativeDayLabel, speciesEmoji } from '../lib/format';

const EMOJIS = [
  '😀', '😂', '🥰', '😍', '😊', '😉', '🙌', '👏', '🙏', '💪',
  '👍', '👌', '🤝', '❤️', '💚', '🔥', '✨', '🎉', '😢', '😰',
  '😷', '🤒', '🤕', '💊', '💉', '🩺', '🏥', '🐶', '🐱', '🐾',
];

const MAX_RECORD_SECONDS = 90;

const callStatusLabels = {
  SOLICITADA: 'Llamada solicitada',
  ACEPTADA: 'Llamada en curso',
  RECHAZADA: 'Llamada rechazada',
  FINALIZADA: 'Llamada finalizada',
  PERDIDA: 'Llamada perdida',
};

function clockFromSeconds(total) {
  const seconds = Math.max(0, Math.floor(total || 0));
  const minutes = Math.floor(seconds / 60);
  return `${String(minutes).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
}

function dayKey(value) {
  const date = new Date(value);
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

function dayLabel(value) {
  const relative = relativeDayLabel(value);
  if (['Hoy', 'Mañana', 'Ayer'].includes(relative)) return relative;
  return formatDate(value, { weekday: 'long', day: 'numeric', month: 'long' });
}

/* ------------------------------------------------------------------ */
/* Burbujas                                                            */
/* ------------------------------------------------------------------ */

function AudioBubble({ message, mine }) {
  const [playing, setPlaying] = useState(false);
  return (
    <div className={cx('flex items-center gap-2', mine ? 'text-white' : 'text-navy-900')}>
      <button
        type="button"
        onClick={() => setPlaying((value) => !value)}
        className={cx(
          'grid h-9 w-9 shrink-0 place-items-center rounded-full',
          mine ? 'bg-white/20 text-white' : 'bg-teal-50 text-teal-700',
        )}
        aria-label={playing ? 'Pausar audio' : 'Reproducir audio'}
      >
        <Volume2 size={16} />
      </button>
      <div className="min-w-0">
        <audio
          controls
          src={message.audioUrl}
          className="h-8 w-44 max-w-full"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => setPlaying(false)}
        />
        <p className={cx('mt-0.5 text-[10px]', mine ? 'text-white/70' : 'text-slate-400')}>
          {message.audioDuration ? clockFromSeconds(message.audioDuration) : 'Audio'}
        </p>
      </div>
    </div>
  );
}

function CallBubble({ message, mine }) {
  const rejected = message.callStatus === 'RECHAZADA';
  const Icon = mine ? PhoneOutgoing : PhoneIncoming;
  return (
    <div className="flex items-center gap-2.5">
      <div
        className={cx(
          'grid h-9 w-9 shrink-0 place-items-center rounded-full',
          rejected
            ? 'bg-red-50 text-red-500'
            : message.callStatus === 'ACEPTADA'
              ? 'bg-emerald-50 text-emerald-600'
              : mine
                ? 'bg-white/20 text-white'
                : 'bg-navy-50 text-navy-700',
        )}
      >
        <Icon size={16} />
      </div>
      <div className="min-w-0">
        <p className="text-sm font-semibold">
          {callStatusLabels[message.callStatus] || 'Llamada'}
        </p>
        <p className={cx('text-[11px]', mine ? 'text-white/70' : 'text-slate-500')}>
          {message.callDuration
            ? `Duración ${clockFromSeconds(message.callDuration)}`
            : message.body || 'Llamada de voz'}
        </p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Llamada activa (flotante)                                           */
/* ------------------------------------------------------------------ */

function ActiveCallPanel({ call, other, onEnd }) {
  const [seconds, setSeconds] = useState(0);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    const start = call.callStartedAt ? new Date(call.callStartedAt).getTime() : Date.now();
    const tick = () => setSeconds(Math.max(0, Math.round((Date.now() - start) / 1000)));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [call.id, call.callStartedAt]);

  return (
    <div className="fixed bottom-4 left-1/2 z-40 w-[min(94vw,420px)] -translate-x-1/2 rounded-2xl border border-emerald-200 bg-white p-4 shadow-float sm:left-auto sm:right-6 sm:translate-x-0">
      <div className="flex items-center gap-3">
        <div className="relative grid h-12 w-12 place-items-center rounded-full bg-emerald-500 text-white">
          <PhoneCall size={20} />
          <span className="absolute inset-0 animate-ping rounded-full bg-emerald-400/40" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold text-navy-900">{other?.name || 'Llamada'}</p>
          <p className="text-xs font-semibold text-emerald-600">
            En llamada · {clockFromSeconds(seconds)}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setMuted((value) => !value)}
          className={cx(
            'rounded-xl px-2.5 py-2 text-xs font-semibold transition',
            muted ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-600',
          )}
        >
          {muted ? 'Silenciado' : 'Micrófono'}
        </button>
        <Button variant="danger" size="sm" onClick={() => onEnd(seconds)}>
          <Square size={14} /> Finalizar
        </Button>
      </div>
      <p className="mt-2 text-[11px] leading-4 text-slate-400">
        Coordinación de llamada dentro de SICA. Si se corta, pueden volver a solicitarse o usar el
        teléfono del contacto.
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Página                                                              */
/* ------------------------------------------------------------------ */

export default function Messages() {
  const { user, isTutor, isVet } = useAuth();
  const toast = useToast();
  const [searchParams] = useSearchParams();

  const [mode, setMode] = useState(searchParams.get('emergencia') === '1' ? 'emergencias' : 'consultas');
  const [conversations, setConversations] = useState([]);
  const [loadingList, setLoadingList] = useState(true);
  const [activeId, setActiveId] = useState(null);
  const [thread, setThread] = useState(null);
  const [loadingThread, setLoadingThread] = useState(false);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [showEmoji, setShowEmoji] = useState(false);
  const [pendingSend, setPendingSend] = useState(null);

  const [recording, setRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);

  const [newOpen, setNewOpen] = useState(false);
  const [contacts, setContacts] = useState([]);
  const [owners, setOwners] = useState([]);
  const [myPets, setMyPets] = useState([]);
  const [newForm, setNewForm] = useState({
    contactId: '',
    petId: '',
    subject: '',
    message: '',
  });
  const [newError, setNewError] = useState('');
  const [creating, setCreating] = useState(false);

  const [callBusy, setCallBusy] = useState(false);
  const [confirmEmergencyCall, setConfirmEmergencyCall] = useState(false);

  const bottomRef = useRef(null);
  const recorderRef = useRef(null);
  const chunksRef = useRef([]);
  const discardRef = useRef(false);
  const recordTimerRef = useRef(null);
  const recordSecondsRef = useRef(0);

  const active = conversations.find((conversation) => conversation.id === activeId) || null;
  const other = active ? (isTutor ? active.vet : active.tutor) : null;
  const otherPhone = other?.phone;

  /* --------------------------- Carga --------------------------- */

  const loadConversations = useCallback(
    async ({ silent = false } = {}) => {
      if (!silent) setLoadingList(true);
      try {
        const { data } = await api.get('/messages', {
          params: { emergency: mode === 'emergencias' },
        });
        setConversations(data.data);
        return data.data;
      } catch (error) {
        if (!silent) toast.error(parseApiError(error, 'No pudimos cargar tus conversaciones.'));
        return [];
      } finally {
        if (!silent) setLoadingList(false);
      }
    },
    [mode, toast],
  );

  const loadThread = useCallback(
    async (id, { silent = false } = {}) => {
      if (!silent) setLoadingThread(true);
      try {
        const { data } = await api.get(`/messages/${id}`);
        setThread(data.data);
        setConversations((list) =>
          list.map((conversation) =>
            conversation.id === id ? { ...conversation, unread: 0 } : conversation,
          ),
        );
      } catch (error) {
        if (!silent) toast.error(parseApiError(error, 'No pudimos abrir la conversación.'));
      } finally {
        if (!silent) setLoadingThread(false);
      }
    },
    [toast],
  );

  useEffect(() => {
    let alive = true;
    loadConversations().then((list) => {
      if (!alive) return;
      setActiveId((current) => {
        if (current && list.some((conversation) => conversation.id === current)) return current;
        return list[0]?.id || null;
      });
    });
    return () => {
      alive = false;
    };
  }, [loadConversations]);

  useEffect(() => {
    if (!activeId) {
      setThread(null);
      return undefined;
    }
    loadThread(activeId);
    const id = setInterval(() => loadThread(activeId, { silent: true }), 3500);
    return () => clearInterval(id);
  }, [activeId, loadThread]);

  useEffect(() => {
    const id = setInterval(() => loadConversations({ silent: true }), 7000);
    return () => clearInterval(id);
  }, [loadConversations]);

  useEffect(() => {
    if (!thread) return;
    bottomRef.current?.scrollIntoView({ block: 'end' });
  }, [thread?.messages?.length, activeId]);

  /* ---------------------- Contactos para nuevo ---------------------- */

  const loadContacts = useCallback(async () => {
    try {
      if (isTutor) {
        const [staffResponse, petsResponse] = await Promise.all([
          api.get('/users/staff'),
          api.get('/pets'),
        ]);
        setContacts(staffResponse.data.data);
        setMyPets(petsResponse.data.data);
      } else {
        const { data } = await api.get('/owners');
        setOwners(data.data.filter((owner) => owner.userId));
      }
    } catch {
      /* silencioso: el modal muestra el estado vacío */
    }
  }, [isTutor]);

  useEffect(() => {
    if (newOpen) loadContacts();
  }, [newOpen, loadContacts]);

  const contactOptions = useMemo(() => {
    if (isTutor) {
      return contacts
        .filter((contact) => contact.role === 'VETERINARIO')
        .map((contact) => ({ id: contact.id, name: contact.name, phone: contact.phone }));
    }
    return owners.map((owner) => ({
      id: owner.userId,
      name: owner.fullName,
      phone: owner.phone,
      pets: owner.pets,
    }));
  }, [contacts, owners, isTutor]);

  const selectedContact = contactOptions.find((contact) => contact.id === newForm.contactId);

  const newPetOptions = useMemo(() => {
    if (isTutor) return myPets;
    return selectedContact?.pets || [];
  }, [isTutor, myPets, selectedContact]);

  /* --------------------------- Envío --------------------------- */

  const doSend = async (payload) => {
    if (!activeId) return;
    setSending(true);
    try {
      const { data } = await api.post(`/messages/${activeId}/messages`, payload);
      setThread((current) =>
        current ? { ...current, messages: [...current.messages, data.data] } : current,
      );
      setDraft('');
      setShowEmoji(false);
      loadConversations({ silent: true });
    } catch (error) {
      toast.error(parseApiError(error, 'No pudimos enviar el mensaje.'));
    } finally {
      setSending(false);
    }
  };

  const submitMessage = () => {
    const body = draft.trim();
    if (!body) return;
    if (active?.emergency) {
      setPendingSend({ payload: { kind: 'TEXTO', body }, preview: body });
      return;
    }
    doSend({ kind: 'TEXTO', body });
  };

  const confirmEmergencySend = async () => {
    if (!pendingSend) return;
    const payload = pendingSend.payload;
    setPendingSend(null);
    await doSend(payload);
  };

  const sendAudio = async (audioUrl, duration) => {
    const payload = { kind: 'AUDIO', audioUrl, audioDuration: duration };
    if (active?.emergency) {
      setPendingSend({ payload, preview: 'Mensaje de voz' });
      return;
    }
    await doSend(payload);
  };

  /* -------------------------- Grabación ------------------------- */

  const stopTracks = () => {
    recorderRef.current?.stream?.getTracks?.().forEach((track) => track.stop());
  };

  const startRecording = async () => {
    if (!navigator.mediaDevices?.getUserMedia || typeof window.MediaRecorder === 'undefined') {
      toast.error('Tu navegador no permite grabar audio. Prueba con Chrome o Edge.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      discardRef.current = false;
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((track) => track.stop());
        clearInterval(recordTimerRef.current);
        setRecording(false);
        setRecordSeconds(0);
        if (discardRef.current) return;
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        if (blob.size === 0) return;
        if (blob.size > 4 * 1024 * 1024) {
          toast.error('El audio es muy largo. Graba uno más corto.');
          return;
        }
        const reader = new FileReader();
        reader.onloadend = () => {
          sendAudio(String(reader.result), Math.min(recordSecondsRef.current || 1, MAX_RECORD_SECONDS));
        };
        reader.readAsDataURL(blob);
      };
      recorder.stream = stream;
      recorder.start();
      recorderRef.current = recorder;
      recordSecondsRef.current = 0;
      setRecording(true);
      setRecordSeconds(0);
      recordTimerRef.current = setInterval(() => {
        recordSecondsRef.current += 1;
        const elapsed = recordSecondsRef.current;
        setRecordSeconds(elapsed);
        if (elapsed >= MAX_RECORD_SECONDS) {
          discardRef.current = false;
          if (recorder.state !== 'inactive') recorder.stop();
        }
      }, 1000);
    } catch {
      toast.error('No pudimos acceder al micrófono. Revisa los permisos del navegador.');
    }
  };

  const stopRecording = ({ discard = false } = {}) => {
    discardRef.current = discard;
    const recorder = recorderRef.current;
    if (recorder && recorder.state !== 'inactive') recorder.stop();
    else {
      setRecording(false);
      setRecordSeconds(0);
    }
  };

  useEffect(
    () => () => {
      clearInterval(recordTimerRef.current);
      const recorder = recorderRef.current;
      if (recorder && recorder.state !== 'inactive') {
        discardRef.current = true;
        recorder.stop();
      }
      recorder?.stream?.getTracks?.().forEach((track) => track.stop());
    },
    [],
  );

  /* --------------------------- Llamadas ------------------------- */

  const messages = thread?.messages || [];

  const pendingCall = useMemo(() => {
    for (let index = messages.length - 1; index >= 0; index -= 1) {
      const message = messages[index];
      if (message.kind === 'LLAMADA' && message.callStatus === 'SOLICITADA') return message;
    }
    return null;
  }, [messages]);

  const activeCall = useMemo(() => {
    for (let index = messages.length - 1; index >= 0; index -= 1) {
      const message = messages[index];
      if (message.kind === 'LLAMADA' && message.callStatus === 'ACEPTADA') return message;
    }
    return null;
  }, [messages]);

  const incomingCall = pendingCall && pendingCall.senderId !== user?.id ? pendingCall : null;
  const outgoingCall = pendingCall && pendingCall.senderId === user?.id ? pendingCall : null;

  const startCall = async () => {
    if (!activeId || callBusy) return;
    setCallBusy(true);
    try {
      const { data } = await api.post(`/messages/${activeId}/calls`, {
        reason: active?.emergency ? 'Llamada de emergencia' : '',
      });
      setThread((current) =>
        current ? { ...current, messages: [...current.messages, data.data] } : current,
      );
      toast.info('Solicitud de llamada enviada. Esperando respuesta...');
    } catch (error) {
      toast.error(parseApiError(error, 'No pudimos iniciar la llamada.'));
    } finally {
      setCallBusy(false);
    }
  };

  const handleCallClick = () => {
    if (active?.emergency) {
      setConfirmEmergencyCall(true);
      return;
    }
    startCall();
  };

  const updateCall = async (message, status, duration) => {
    if (callBusy) return;
    setCallBusy(true);
    try {
      const { data } = await api.patch(`/messages/${activeId}/calls/${message.id}`, {
        status,
        ...(duration !== undefined ? { duration } : {}),
      });
      setThread((current) =>
        current
          ? {
              ...current,
              messages: current.messages.map((item) =>
                item.id === message.id ? { ...item, ...data.data } : item,
              ),
            }
          : current,
      );
      if (status === 'FINALIZADA') toast.info('Llamada finalizada.');
    } catch (error) {
      toast.error(parseApiError(error, 'No pudimos actualizar la llamada.'));
    } finally {
      setCallBusy(false);
    }
  };

  /* -------------------------- Nueva charla ----------------------- */

  const openNewConversation = () => {
    setNewForm({ contactId: '', petId: '', subject: '', message: '' });
    setNewError('');
    setNewOpen(true);
  };

  const createConversation = async (event) => {
    event.preventDefault();
    if (!newForm.contactId) {
      setNewError('Selecciona con quién quieres conversar.');
      return;
    }
    setCreating(true);
    setNewError('');
    try {
      const payload = {
        ...(isTutor ? { vetId: newForm.contactId } : { tutorId: newForm.contactId }),
        petId: newForm.petId || null,
        subject: newForm.subject || null,
        emergency: mode === 'emergencias',
        message: newForm.message || null,
      };
      const { data } = await api.post('/messages', payload);
      setNewOpen(false);
      const list = await loadConversations({ silent: true });
      if (!list.some((conversation) => conversation.id === data.data.id)) {
        setConversations((current) => [data.data, ...current]);
      }
      setActiveId(data.data.id);
      toast.success('Conversación lista.');
    } catch (error) {
      setNewError(parseApiError(error, 'No pudimos crear la conversación.'));
    } finally {
      setCreating(false);
    }
  };

  /* --------------------------- Render --------------------------- */

  const emergencyMode = mode === 'emergencias';

  if (loadingList && conversations.length === 0) return <PageLoader />;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Mensajes"
        subtitle={
          isTutor
            ? 'Habla con el equipo veterinario, envía audios y solicita llamadas.'
            : 'Responde a los tutores, envía audios y coordina llamadas.'
        }
        actions={
          <>
            <div className="inline-flex items-center gap-1 rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setMode('consultas')}
                className={cx(
                  'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition',
                  mode === 'consultas'
                    ? 'bg-white text-navy-900 shadow-sm'
                    : 'text-slate-500 hover:text-navy-800',
                )}
              >
                <MessageCircle size={14} /> Consultas
              </button>
              <button
                type="button"
                onClick={() => setMode('emergencias')}
                className={cx(
                  'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition',
                  mode === 'emergencias'
                    ? 'bg-red-600 text-white shadow-sm'
                    : 'text-red-600 hover:bg-white/70',
                )}
              >
                <Siren size={14} /> Emergencias
              </button>
            </div>
            <Button onClick={openNewConversation} variant={emergencyMode ? 'danger' : 'primary'}>
              <Plus size={16} /> Nueva conversación
            </Button>
          </>
        }
      />

      {emergencyMode && (
        <div className="flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-red-600 text-white">
              <Siren size={20} />
            </div>
            <div>
              <p className="text-sm font-bold text-red-800">Canal exclusivo para emergencias</p>
              <p className="mt-0.5 text-xs leading-5 text-red-700">
                Úsalo solo si tu mascota está en riesgo. Cada mensaje pedirá confirmación. Si hay
                dificultad para respirar, convulsiones o sangrado, llama de inmediato a urgencias.
              </p>
            </div>
          </div>
          <a href="tel:+51987654321" className="sm:ml-auto">
            <Button variant="danger" size="sm">
              <Phone size={14} /> Urgencias 24 h
            </Button>
          </a>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
        {/* Lista de conversaciones */}
        <Card className={cx('overflow-hidden', activeId && 'hidden lg:block')}>
          <div className="border-b border-slate-100 px-4 py-3">
            <p className="text-sm font-bold text-navy-900">
              {emergencyMode ? 'Emergencias' : 'Conversaciones'}
            </p>
            <p className="text-[11px] text-slate-400">
              {conversations.length} conversaci{conversations.length === 1 ? 'ón' : 'ones'}
              {user?.role === 'VETERINARIO' && ' con tutores'}
            </p>
          </div>

          {conversations.length === 0 ? (
            <EmptyState
              icon={emergencyMode ? <Siren size={22} /> : <MessageCircle size={22} />}
              title={emergencyMode ? 'Sin emergencias activas' : 'Aún no tienes conversaciones'}
              description={
                emergencyMode
                  ? 'Este canal solo se usa cuando tu mascota necesita atención urgente.'
                  : 'Inicia una conversación con el equipo veterinario.'
              }
              action={
                <Button size="sm" variant={emergencyMode ? 'danger' : 'primary'} onClick={openNewConversation}>
                  <Plus size={14} /> Nueva conversación
                </Button>
              }
            />
          ) : (
            <div className="max-h-[560px] divide-y divide-slate-100 overflow-y-auto">
              {conversations.map((conversation) => {
                const person = isTutor ? conversation.vet : conversation.tutor;
                const last = conversation.lastMessage;
                return (
                  <button
                    key={conversation.id}
                    type="button"
                    onClick={() => setActiveId(conversation.id)}
                    className={cx(
                      'flex w-full items-start gap-3 px-4 py-3 text-left transition',
                      conversation.id === activeId
                        ? 'bg-teal-50/70'
                        : 'hover:bg-slate-50/80',
                    )}
                  >
                    <Avatar name={person?.name} size="md" tone={conversation.emergency ? 'red' : 'teal'} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-sm font-semibold text-navy-900">{person?.name}</p>
                        {conversation.emergency && (
                          <span className="shrink-0 rounded-full bg-red-100 px-1.5 py-0.5 text-[9px] font-bold uppercase text-red-700">
                            Urgente
                          </span>
                        )}
                        <span className="ml-auto shrink-0 text-[10px] text-slate-400">
                          {last ? formatTime(last.createdAt) : formatTime(conversation.createdAt)}
                        </span>
                      </div>
                      <p className="truncate text-[11px] text-slate-500">
                        {conversation.pet ? `${speciesEmoji[conversation.pet.species]} ${conversation.pet.name} · ` : ''}
                        {last
                          ? last.kind === 'AUDIO'
                            ? '🎤 Mensaje de voz'
                            : last.kind === 'LLAMADA'
                              ? `📞 ${callStatusLabels[last.callStatus] || 'Llamada'}`
                              : last.body
                          : 'Sin mensajes todavía'}
                      </p>
                    </div>
                    {conversation.unread > 0 && (
                      <span className="mt-1 grid h-5 min-w-5 shrink-0 place-items-center rounded-full bg-teal-600 px-1 text-[10px] font-bold text-white">
                        {conversation.unread}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </Card>

        {/* Hilo */}
        <Card className="flex min-h-[560px] flex-col overflow-hidden">
          {!activeId ? (
            <EmptyState
              className="m-auto"
              icon={<MessageCircle size={26} />}
              title="Selecciona una conversación"
              description={
                emergencyMode
                  ? 'Abre el canal de emergencia para avisar al veterinario.'
                  : 'Elige una conversación o crea una nueva para empezar.'
              }
              action={
                <Button onClick={openNewConversation}>
                  <Plus size={16} /> Nueva conversación
                </Button>
              }
            />
          ) : (
            <>
              {/* Encabezado del hilo */}
              <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3">
                <button
                  type="button"
                  onClick={() => setActiveId(null)}
                  className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 lg:hidden"
                  aria-label="Volver"
                >
                  <ArrowLeft size={18} />
                </button>
                <Avatar name={other?.name} size="md" tone={active?.emergency ? 'red' : 'teal'} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-sm font-bold text-navy-900">{other?.name}</p>
                    {active?.emergency && <Badge tone="red">Emergencia</Badge>}
                  </div>
                  <p className="truncate text-[11px] text-slate-500">
                    {active?.pet
                      ? `Sobre ${active.pet.name} · ${active.pet.species}`
                      : active?.subject || (isTutor ? 'Veterinario' : 'Tutor')}
                  </p>
                </div>
                {otherPhone && (
                  <a href={`tel:${otherPhone.replace(/\s+/g, '')}`} title="Llamar por teléfono">
                    <Button variant="ghost" size="sm">
                      <Phone size={15} />
                    </Button>
                  </a>
                )}
                <Button
                  variant="teal"
                  size="sm"
                  onClick={handleCallClick}
                  loading={callBusy}
                  disabled={Boolean(pendingCall || activeCall)}
                >
                  <PhoneCall size={15} /> Llamar
                </Button>
              </div>

              {active?.emergency && (
                <div className="flex items-center gap-2 border-b border-red-100 bg-red-50/70 px-4 py-2 text-[11px] font-medium text-red-700">
                  <AlertTriangle size={13} />
                  Canal de emergencia: evita mensajes que no sean urgentes.
                </div>
              )}

              {/* Mensajes */}
              <div className="scrollbar-thin flex-1 space-y-3 overflow-y-auto bg-slate-50/40 px-4 py-4">
                {loadingThread && !thread ? (
                  <div className="flex h-full items-center justify-center">
                    <Spinner size={24} />
                  </div>
                ) : messages.length === 0 ? (
                  <div className="flex h-full items-center justify-center">
                    <EmptyState
                      icon={<MessageCircle size={22} />}
                      title="Sin mensajes"
                      description="Escribe el primero o envía un audio."
                    />
                  </div>
                ) : (
                  messages.map((message, index) => {
                    const mine = message.senderId === user?.id;
                    const previous = messages[index - 1];
                    const newDay = !previous || dayKey(previous.createdAt) !== dayKey(message.createdAt);
                    return (
                      <div key={message.id}>
                        {newDay && (
                          <div className="my-3 flex justify-center">
                            <span className="rounded-full bg-white px-3 py-1 text-[10px] font-semibold uppercase tracking-wide text-slate-400 ring-1 ring-slate-200">
                              {dayLabel(message.createdAt)}
                            </span>
                          </div>
                        )}
                        <div className={cx('flex', mine ? 'justify-end' : 'justify-start')}>
                          <div
                            className={cx(
                              'max-w-[85%] rounded-2xl px-3.5 py-2.5 shadow-sm sm:max-w-[70%]',
                              message.kind === 'LLAMADA'
                                ? mine
                                  ? 'bg-navy-800 text-white'
                                  : 'bg-white text-navy-900 ring-1 ring-slate-200'
                                : mine
                                  ? active?.emergency
                                    ? 'bg-red-600 text-white'
                                    : 'bg-teal-700 text-white'
                                  : 'bg-white text-navy-900 ring-1 ring-slate-200',
                            )}
                          >
                            {!mine && (
                              <p className="mb-1 text-[10px] font-bold uppercase tracking-wide text-slate-400">
                                {message.sender?.name}
                              </p>
                            )}
                            {message.kind === 'AUDIO' ? (
                              message.audioUrl ? (
                                <AudioBubble message={message} mine={mine} />
                              ) : (
                                <p className="text-xs italic opacity-70">Audio no disponible</p>
                              )
                            ) : message.kind === 'LLAMADA' ? (
                              <CallBubble message={message} mine={mine} />
                            ) : (
                              <p className="whitespace-pre-wrap break-words text-sm leading-5">
                                {message.body}
                              </p>
                            )}
                            <div
                              className={cx(
                                'mt-1 flex items-center justify-end gap-1 text-[10px]',
                                mine ? 'text-white/70' : 'text-slate-400',
                              )}
                            >
                              {formatTime(message.createdAt)}
                              {mine && <CheckCheck size={12} className={message.readAt ? 'text-teal-200' : ''} />}
                              {message.emergency && (
                                <span className="rounded bg-red-500/20 px-1 font-bold text-red-100">
                                  urgente
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={bottomRef} />
              </div>

              {/* Composer */}
              <div className="border-t border-slate-100 px-3 py-3">
                {showEmoji && (
                  <div className="mb-2 grid grid-cols-10 gap-1 rounded-xl border border-slate-200 bg-white p-2 shadow-sm">
                    {EMOJIS.map((emoji) => (
                      <button
                        key={emoji}
                        type="button"
                        onClick={() => setDraft((current) => `${current}${emoji}`)}
                        className="rounded-lg p-1 text-lg transition hover:bg-slate-100"
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                )}

                {recording ? (
                  <div className="flex items-center gap-3 rounded-xl bg-red-50 px-3 py-2.5 ring-1 ring-red-100">
                    <span className="relative flex h-3 w-3">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400" />
                      <span className="relative inline-flex h-3 w-3 rounded-full bg-red-600" />
                    </span>
                    <p className="text-sm font-semibold text-red-700">
                      Grabando… {clockFromSeconds(recordSeconds)}
                    </p>
                    <span className="ml-auto flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => stopRecording({ discard: true })}
                        className="rounded-lg p-2 text-slate-500 transition hover:bg-white"
                        title="Descartar"
                      >
                        <Trash2 size={16} />
                      </button>
                      <Button size="sm" onClick={() => stopRecording()} disabled={recordSeconds === 0}>
                        <Send size={14} /> Enviar audio
                      </Button>
                    </span>
                  </div>
                ) : (
                  <div className="flex items-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowEmoji((value) => !value)}
                      className={cx(
                        'rounded-xl p-2.5 transition',
                        showEmoji ? 'bg-amber-100 text-amber-700' : 'text-slate-500 hover:bg-slate-100',
                      )}
                      title="Emojis"
                    >
                      <Smile size={19} />
                    </button>
                    <Textarea
                      rows={1}
                      value={draft}
                      onChange={(event) => setDraft(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter' && !event.shiftKey) {
                          event.preventDefault();
                          submitMessage();
                        }
                      }}
                      placeholder={
                        active?.emergency
                          ? 'Describe la emergencia (solo urgencias)...'
                          : 'Escribe un mensaje...'
                      }
                      className={cx(
                        'min-h-[44px] flex-1 resize-none',
                        active?.emergency && 'border-red-200 focus:border-red-400',
                      )}
                    />
                    <button
                      type="button"
                      onClick={startRecording}
                      disabled={sending}
                      className="rounded-xl p-2.5 text-slate-500 transition hover:bg-slate-100 disabled:opacity-40"
                      title="Grabar audio"
                    >
                      <Mic size={19} />
                    </button>
                    <Button
                      onClick={submitMessage}
                      loading={sending}
                      disabled={!draft.trim()}
                      variant={active?.emergency ? 'danger' : 'primary'}
                    >
                      <Send size={16} />
                    </Button>
                  </div>
                )}
                <p className="mt-1.5 px-1 text-[10px] text-slate-400">
                  Enter para enviar · Shift + Enter para salto de línea · audios hasta{' '}
                  {MAX_RECORD_SECONDS} s
                </p>
              </div>
            </>
          )}
        </Card>
      </div>

      {/* Llamada entrante */}
      <Modal
        open={Boolean(incomingCall) && !activeCall}
        onClose={() => updateCall(incomingCall, 'RECHAZADA')}
        title="Llamada entrante"
        size="sm"
        subtitle={active?.emergency ? 'El tutor reporta una emergencia' : 'Coordinación con el tutor'}
        footer={
          <>
            <Button variant="secondary" onClick={() => updateCall(incomingCall, 'RECHAZADA')} loading={callBusy}>
              Rechazar
            </Button>
            <Button variant="teal" onClick={() => updateCall(incomingCall, 'ACEPTADA')} loading={callBusy}>
              <PhoneIncoming size={16} /> Aceptar
            </Button>
          </>
        }
      >
        <div className="flex flex-col items-center gap-3 py-2 text-center">
          <div className="relative grid h-20 w-20 place-items-center rounded-full bg-teal-600 text-white">
            <PhoneCall size={30} />
            <span className="absolute inset-0 animate-ping rounded-full bg-teal-400/40" />
          </div>
          <p className="text-lg font-bold text-navy-900">{other?.name || 'Contacto'}</p>
          <p className="text-xs text-slate-500">
            {incomingCall?.body || 'El contacto quiere coordinar una llamada contigo.'}
          </p>
          {otherPhone && (
            <a href={`tel:${otherPhone.replace(/\s+/g, '')}`} className="text-xs font-semibold text-teal-700 underline">
              Llamar al {otherPhone}
            </a>
          )}
        </div>
      </Modal>

      {/* Llamada saliente */}
      <Modal
        open={Boolean(outgoingCall) && !activeCall}
        onClose={() => updateCall(outgoingCall, 'PERDIDA')}
        title="Llamando…"
        size="sm"
        footer={
          <Button variant="secondary" onClick={() => updateCall(outgoingCall, 'PERDIDA')} loading={callBusy}>
            Cancelar llamada
          </Button>
        }
      >
        <div className="flex flex-col items-center gap-3 py-2 text-center">
          <div className="relative grid h-20 w-20 place-items-center rounded-full bg-navy-800 text-white">
            <PhoneOutgoing size={30} />
            <span className="absolute inset-0 animate-ping rounded-full bg-navy-400/30" />
          </div>
          <p className="text-lg font-bold text-navy-900">{other?.name || 'Contacto'}</p>
          <p className="text-xs text-slate-500">Esperando que responda la llamada…</p>
          {otherPhone && (
            <a href={`tel:${otherPhone.replace(/\s+/g, '')}`} className="text-xs font-semibold text-teal-700 underline">
              Llamar al {otherPhone}
            </a>
          )}
        </div>
      </Modal>

      {activeCall && (
        <ActiveCallPanel
          call={activeCall}
          other={other}
          onEnd={(seconds) => updateCall(activeCall, 'FINALIZADA', seconds)}
        />
      )}

      {/* Confirmación de llamada de emergencia */}
      <Modal
        open={confirmEmergencyCall}
        onClose={() => setConfirmEmergencyCall(false)}
        title="Llamada de emergencia"
        size="sm"
        subtitle="Las llamadas del canal de emergencia también deben ser urgentes."
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmEmergencyCall(false)}>
              Cancelar
            </Button>
            <Button
              variant="danger"
              loading={callBusy}
              onClick={() => {
                setConfirmEmergencyCall(false);
                startCall();
              }}
            >
              <PhoneCall size={16} /> Solicitar llamada
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3">
            <AlertTriangle size={18} className="mt-0.5 shrink-0 text-red-600" />
            <p className="text-xs leading-5 text-red-700">
              Vas a solicitar una llamada por el canal de emergencia. Si tu mascota está en riesgo
              grave, <strong>llama directamente a urgencias</strong> en lugar de esperar.
            </p>
          </div>
          <a href="tel:+51987654321" className="block">
            <Button variant="secondary" className="w-full">
              <Phone size={15} /> Llamar a urgencias 24 h
            </Button>
          </a>
        </div>
      </Modal>

      {/* Confirmación de emergencia */}
      <Modal
        open={Boolean(pendingSend)}
        onClose={() => setPendingSend(null)}
        title="¿Es realmente una emergencia?"
        size="sm"
        subtitle="Este canal avisa de inmediato al veterinario y debe usarse solo para urgencias."
        footer={
          <>
            <Button variant="secondary" onClick={() => setPendingSend(null)}>
              No es urgente
            </Button>
            <Button variant="danger" onClick={confirmEmergencySend} loading={sending}>
              <Siren size={16} /> Sí, enviar emergencia
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3">
            <AlertTriangle size={18} className="mt-0.5 shrink-0 text-red-600" />
            <p className="text-xs leading-5 text-red-700">
              Si tu mascota tiene dificultad para respirar, convulsiones, sangrado abundante o
              sospecha de intoxicación, <strong>llama ahora mismo a urgencias</strong> en lugar de
              esperar una respuesta por chat.
            </p>
          </div>
          {pendingSend?.preview && (
            <div className="rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-600">
              <span className="text-[10px] font-bold uppercase tracking-wide text-slate-400">
                Mensaje
              </span>
              <p className="mt-1 line-clamp-4">{pendingSend.preview}</p>
            </div>
          )}
          <a href="tel:+51987654321" className="block">
            <Button variant="secondary" className="w-full">
              <Phone size={15} /> Llamar a urgencias 24 h
            </Button>
          </a>
        </div>
      </Modal>

      {/* Nueva conversación */}
      <Modal
        open={newOpen}
        onClose={() => setNewOpen(false)}
        title={emergencyMode ? 'Nueva emergencia' : 'Nueva conversación'}
        subtitle={
          emergencyMode
            ? 'Se abrirá el canal de emergencia con el veterinario que elijas.'
            : 'Elige a quién quieres escribir y cuéntale el motivo.'
        }
        footer={
          <>
            <Button variant="secondary" onClick={() => setNewOpen(false)}>
              Cancelar
            </Button>
            <Button
              form="new-conversation-form"
              type="submit"
              loading={creating}
              variant={emergencyMode ? 'danger' : 'primary'}
            >
              Abrir conversación
            </Button>
          </>
        }
      >
        <form id="new-conversation-form" onSubmit={createConversation} className="space-y-4">
          <Field label={isTutor ? 'Veterinario' : 'Tutor'} required>
            <Select
              value={newForm.contactId}
              onChange={(event) =>
                setNewForm((current) => ({ ...current, contactId: event.target.value, petId: '' }))
              }
            >
              <option value="">Selecciona un contacto</option>
              {contactOptions.map((contact) => (
                <option key={contact.id} value={contact.id}>
                  {contact.name}
                  {contact.phone ? ` · ${contact.phone}` : ''}
                </option>
              ))}
            </Select>
          </Field>

          {newPetOptions.length > 0 && (
            <Field label="Mascota (opcional)">
              <Select
                value={newForm.petId}
                onChange={(event) =>
                  setNewForm((current) => ({ ...current, petId: event.target.value }))
                }
              >
                <option value="">Sin mascota asociada</option>
                {newPetOptions.map((pet) => (
                  <option key={pet.id} value={pet.id}>
                    {speciesEmoji[pet.species]} {pet.name}
                  </option>
                ))}
              </Select>
            </Field>
          )}

          <Field label="Asunto (opcional)">
            <Input
              value={newForm.subject}
              onChange={(event) => setNewForm((current) => ({ ...current, subject: event.target.value }))}
              placeholder={emergencyMode ? 'Ej.: Milo vomita desde esta mañana' : 'Ej.: Seguimiento de Luna'}
            />
          </Field>

          <Field label="Primer mensaje (opcional)">
            <Textarea
              rows={3}
              value={newForm.message}
              onChange={(event) => setNewForm((current) => ({ ...current, message: event.target.value }))}
              placeholder={
                emergencyMode
                  ? 'Describe el estado de tu mascota y desde cuándo...'
                  : 'Escribe el motivo de tu consulta...'
              }
            />
          </Field>

          {contactOptions.length === 0 && (
            <p className="rounded-xl bg-amber-50 px-3.5 py-2.5 text-xs leading-5 text-amber-700">
              {isTutor
                ? 'No hay veterinarios disponibles ahora mismo. Llama a recepción para coordinar una atención.'
                : 'No hay tutores con cuenta vinculada todavía. Puedes vincular una cuenta desde Usuarios y roles.'}
            </p>
          )}

          {emergencyMode && (
            <p className="rounded-xl bg-red-50 px-3.5 py-2.5 text-xs leading-5 text-red-700">
              <strong>Solo emergencias.</strong> Si no es urgente, abre una conversación normal.
            </p>
          )}

          <FormError message={newError} />
        </form>
      </Modal>
    </div>
  );
}
