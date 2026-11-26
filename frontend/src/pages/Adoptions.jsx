import { useCallback, useEffect, useState } from 'react';
import {
  Check,
  HeartHandshake,
  Mail,
  PawPrint,
  Pencil,
  Phone,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import api, { parseApiError } from '../lib/api';
import { useAuth } from '../context/AuthContext.jsx';
import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  Field,
  FormError,
  Input,
  Modal,
  PageHeader,
  PageLoader,
  SearchInput,
  Select,
  Tabs,
  Textarea,
  useToast,
} from '../components/ui.jsx';
import {
  ageFromBirthDate,
  formatDate,
  speciesEmoji,
  statusLabels,
  statusTones,
} from '../lib/format';

const ADOPTION_STATUSES = ['DISPONIBLE', 'EN_PROCESO', 'ADOPTADO'];

const emptyForm = () => ({
  petId: '',
  title: '',
  description: '',
  status: 'DISPONIBLE',
});

const emptyRequest = () => ({
  applicantName: '',
  phone: '',
  email: '',
  message: '',
});

export default function Adoptions() {
  const { isStaff, isTutor, user } = useAuth();
  const toast = useToast();

  const [adoptions, setAdoptions] = useState([]);
  const [stats, setStats] = useState(null);
  const [pets, setPets] = useState([]);
  const [myRequests, setMyRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('todas');
  const [search, setSearch] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const [requestsFor, setRequestsFor] = useState(null);
  const [requestFormOpen, setRequestFormOpen] = useState(false);
  const [requestForm, setRequestForm] = useState(emptyRequest);
  const [savingRequest, setSavingRequest] = useState(false);
  const [requestError, setRequestError] = useState('');

  const [applyFor, setApplyFor] = useState(null);
  const [applyForm, setApplyForm] = useState(emptyRequest);
  const [applying, setApplying] = useState(false);
  const [applyError, setApplyError] = useState('');

  const [confirmState, setConfirmState] = useState(null);
  const [confirmLoading, setConfirmLoading] = useState(false);
  const [actionId, setActionId] = useState(null);

  const loadPets = useCallback(async () => {
    try {
      const { data } = await api.get('/pets');
      setPets(data.data);
    } catch {
      /* silencioso: el selector es secundario */
    }
  }, []);

  const loadMyRequests = useCallback(async () => {
    if (!isTutor) return;
    try {
      const { data } = await api.get('/adoptions/mine');
      setMyRequests(data.data);
    } catch {
      /* silencioso */
    }
  }, [isTutor]);

  const refreshSelected = useCallback(async (id) => {
    try {
      const { data } = await api.get(`/adoptions/${id}`);
      setRequestsFor(data.data);
    } catch {
      setRequestsFor(null);
    }
  }, []);

  const loadAdoptions = useCallback(async () => {
    setLoading(true);
    try {
      const params = { search };
      if (filter !== 'todas') params.status = filter;
      const { data } = await api.get('/adoptions', { params });
      setAdoptions(data.data);
      setStats(data.stats);
      setRequestsFor((current) => {
        if (!current) return current;
        return data.data.find((item) => item.id === current.id) || current;
      });
    } catch (error) {
      toast.error(parseApiError(error, 'No pudimos cargar las adopciones.'));
    } finally {
      setLoading(false);
    }
  }, [filter, search, toast]);

  useEffect(() => {
    loadAdoptions();
  }, [loadAdoptions]);

  useEffect(() => {
    loadPets();
  }, [loadPets]);

  useEffect(() => {
    loadMyRequests();
  }, [loadMyRequests]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm());
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (adoption) => {
    setEditing(adoption);
    setForm({
      petId: adoption.petId,
      title: adoption.title || '',
      description: adoption.description || '',
      status: adoption.status,
    });
    setFormError('');
    setModalOpen(true);
  };

  const updateField = (field) => (event) =>
    setForm((current) => ({ ...current, [field]: event.target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      if (editing) {
        await api.patch(`/adoptions/${editing.id}`, {
          title: form.title,
          description: form.description,
          status: form.status,
        });
        toast.success('Publicación actualizada correctamente.');
      } else {
        await api.post('/adoptions', form);
        toast.success('Mascota publicada en adopción.');
      }
      setModalOpen(false);
      loadAdoptions();
      loadPets();
    } catch (error) {
      setFormError(parseApiError(error, 'No pudimos guardar la publicación.'));
    } finally {
      setSaving(false);
    }
  };

  const submitRequest = async (event, adoption, formState, setFormState, setError, setSavingState, onDone) => {
    event.preventDefault();
    setSavingState(true);
    setError('');
    try {
      await api.post(`/adoptions/${adoption.id}/requests`, formState);
      toast.success('Solicitud registrada. El equipo dará seguimiento.');
      setFormState(emptyRequest());
      loadAdoptions();
      loadPets();
      loadMyRequests();
      onDone?.();
    } catch (error) {
      setError(parseApiError(error, 'No pudimos registrar la solicitud.'));
    } finally {
      setSavingState(false);
    }
  };

  const openRequests = (adoption) => {
    setRequestsFor(adoption);
    setRequestForm(emptyRequest());
    setRequestFormOpen(false);
    setRequestError('');
  };

  const changeRequestStatus = async (request, status) => {
    setActionId(request.id);
    try {
      await api.patch(`/adoptions/requests/${request.id}`, { status });
      toast.success(
        status === 'APROBADA'
          ? '¡Solicitud aprobada! La mascota ahora figura como adoptada.'
          : 'Solicitud rechazada.',
      );
      await loadAdoptions();
      await loadPets();
      if (requestsFor) await refreshSelected(requestsFor.id);
    } catch (error) {
      toast.error(parseApiError(error, 'No pudimos actualizar la solicitud.'));
    } finally {
      setActionId(null);
    }
  };

  const handleConfirm = async () => {
    if (!confirmState) return;
    setConfirmLoading(true);
    try {
      if (confirmState.action === 'delete-adoption') {
        await api.delete(`/adoptions/${confirmState.target.id}`);
        toast.success('Publicación eliminada.');
        if (requestsFor?.id === confirmState.target.id) setRequestsFor(null);
      }
      if (confirmState.action === 'delete-request') {
        await api.delete(`/adoptions/requests/${confirmState.target.id}`);
        toast.success('Solicitud eliminada.');
        if (requestsFor) await refreshSelected(requestsFor.id);
      }
      if (confirmState.action === 'approve') {
        await changeRequestStatus(confirmState.target, 'APROBADA');
      }
      setConfirmState(null);
      loadAdoptions();
      loadPets();
    } catch (error) {
      toast.error(parseApiError(error, 'No pudimos completar la acción.'));
    } finally {
      setConfirmLoading(false);
    }
  };

  const confirmContent = (() => {
    if (!confirmState) return {};
    if (confirmState.action === 'approve') {
      return {
        title: 'Aprobar solicitud',
        message: `Vas a aprobar la solicitud de ${confirmState.target.applicantName} para adoptar a ${confirmState.petName}. La mascota pasará a estado "Adoptado" y las demás solicitudes pendientes serán rechazadas.`,
        confirmLabel: 'Aprobar adopción',
        danger: false,
      };
    }
    if (confirmState.action === 'delete-request') {
      return {
        title: 'Eliminar solicitud',
        message: `Se eliminará la solicitud de ${confirmState.target.applicantName}.`,
        confirmLabel: 'Sí, eliminar',
        danger: true,
      };
    }
    return {
      title: 'Eliminar publicación',
      message: `Se eliminará la publicación de ${confirmState.target.pet?.name || 'la mascota'} y volverá al estado activo si aún no fue adoptada.`,
      confirmLabel: 'Sí, eliminar',
      danger: true,
    };
  })();

  const selectablePets = pets.filter(
    (pet) => !pet.adoption || pet.id === editing?.petId || pet.id === form.petId,
  );

  const prefilledRequest = () => ({
    applicantName: user?.name || '',
    phone: user?.owner?.phone || user?.phone || '',
    email: user?.owner?.email || user?.email || '',
    message: '',
  });

  const filterTabs = [
    { value: 'todas', label: 'Todas', count: stats ? stats.disponibles + stats.enProceso + stats.adoptadas : undefined },
    { value: 'DISPONIBLE', label: 'Disponibles', count: stats?.disponibles },
    { value: 'EN_PROCESO', label: 'En proceso', count: stats?.enProceso },
    { value: 'ADOPTADO', label: 'Adoptadas', count: stats?.adoptadas },
  ];

  return (
    <div>
      <PageHeader
        title="Adopciones"
        subtitle={
          isTutor
            ? 'Conoce mascotas que buscan hogar y sigue el estado de tus solicitudes.'
            : 'Publica mascotas que buscan hogar y da seguimiento a cada solicitud.'
        }
        actions={
          isStaff && (
            <Button onClick={openCreate}>
              <Plus size={16} /> Publicar en adopción
            </Button>
          )
        }
      />

      {isTutor && myRequests.length > 0 && (
        <Card className="mb-5 overflow-hidden">
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
            <div>
              <h2 className="text-base font-bold text-navy-900">Mis solicitudes de adopción</h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Seguimiento de las mascotas que te interesan.
              </p>
            </div>
            <Badge tone="purple">{myRequests.length}</Badge>
          </div>
          <div className="grid gap-0 divide-y divide-slate-100 md:grid-cols-2 md:divide-y-0 md:divide-x">
            {myRequests.map((request) => (
              <div key={request.id} className="flex items-start gap-3 px-5 py-3.5">
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-teal-50 text-xl">
                  {speciesEmoji[request.adoption.pet.species] || '🐾'}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate text-sm font-semibold text-navy-900">
                      {request.adoption.pet.name}
                    </p>
                    <Badge tone={statusTones[request.status]}>
                      {statusLabels[request.status]}
                    </Badge>
                  </div>
                  <p className="truncate text-[11px] text-slate-500">{request.adoption.title}</p>
                  <p className="mt-0.5 text-[10px] text-slate-400">
                    Enviada el {formatDate(request.createdAt)}
                  </p>
                  {request.message && (
                    <p className="mt-1 line-clamp-2 text-[11px] leading-5 text-slate-500">
                      “{request.message}”
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      <Card className="mb-5 p-4">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <Tabs tabs={filterTabs} value={filter} onChange={setFilter} />
          <SearchInput
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar por mascota o título..."
            className="xl:w-80"
          />
        </div>
        <p className="mt-3 text-xs text-slate-400">
          {loading
            ? 'Cargando adopciones...'
            : `${adoptions.length} publicación${adoptions.length === 1 ? '' : 'es'}${stats ? ` · ${stats.solicitudesPendientes} solicitudes pendientes` : ''}`}
        </p>
      </Card>

      {loading && adoptions.length === 0 ? (
        <PageLoader />
      ) : adoptions.length === 0 ? (
        <Card>
          <EmptyState
            icon={<HeartHandshake size={26} />}
            title="No hay publicaciones en esta vista"
            description="Cambia los filtros o publica una mascota que busque hogar."
            action={
              isStaff && (
                <Button onClick={openCreate}>
                  <Plus size={16} /> Publicar mascota
                </Button>
              )
            }
          />
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {adoptions.map((adoption) => {
            const pending = adoption.requests.filter((request) => request.status === 'PENDIENTE').length;
            return (
              <Card key={adoption.id} className="flex flex-col overflow-hidden transition hover:shadow-md">
                <div className="relative flex h-36 items-center justify-center bg-gradient-to-br from-navy-50 via-slate-50 to-teal-50">
                  {adoption.pet.photoUrl ? (
                    <img
                      src={adoption.pet.photoUrl}
                      alt={adoption.pet.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="text-6xl drop-shadow-sm">
                      {speciesEmoji[adoption.pet.species] || '🐾'}
                    </span>
                  )}
                  <Badge
                    tone={statusTones[adoption.status]}
                    className="absolute right-3 top-3 shadow-sm"
                  >
                    {statusLabels[adoption.status]}
                  </Badge>
                  {pending > 0 && (
                    <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-bold text-navy-800 shadow-sm ring-1 ring-slate-200">
                      {pending} solicitud{pending === 1 ? '' : 'es'}
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-teal-700">
                        {adoption.pet.species}
                        {adoption.pet.breed ? ` · ${adoption.pet.breed}` : ''}
                      </p>
                      <h3 className="mt-0.5 text-lg font-extrabold text-navy-900">
                        {adoption.pet.name}
                      </h3>
                    </div>
                    <span className="shrink-0 text-[11px] text-slate-400">
                      {ageFromBirthDate(adoption.pet.birthDate)}
                    </span>
                  </div>

                  <p className="mt-2 text-sm font-bold text-navy-800">{adoption.title}</p>
                  <p className="mt-1 line-clamp-3 text-xs leading-5 text-slate-500">
                    {adoption.description}
                  </p>

                  <div className="mt-3 flex items-center gap-2 text-[11px] text-slate-400">
                    <PawPrint size={13} />
                    Publicado el {formatDate(adoption.createdAt)}
                    <span className="ml-auto">{adoption.requests.length} solicitudes</span>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
                    {isStaff ? (
                      <>
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => openRequests(adoption)}
                        >
                          <HeartHandshake size={14} /> Solicitudes
                        </Button>
                        <button
                          type="button"
                          onClick={() => openEdit(adoption)}
                          className="ml-auto rounded-lg p-2 text-slate-400 transition hover:bg-teal-50 hover:text-teal-700"
                          title="Editar publicación"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmState({ action: 'delete-adoption', target: adoption })
                          }
                          className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                          title="Eliminar publicación"
                        >
                          <Trash2 size={15} />
                        </button>
                      </>
                    ) : adoption.status !== 'ADOPTADO' ? (
                      <Button
                        size="sm"
                        variant="teal"
                        className="w-full"
                        onClick={() => {
                          setApplyFor(adoption);
                          setApplyForm(isTutor ? prefilledRequest() : emptyRequest());
                          setApplyError('');
                        }}
                      >
                        <HeartHandshake size={14} /> Solicitar adopción
                      </Button>
                    ) : (
                      <span className="rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                        Esta mascota ya encontró hogar
                      </span>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Editar publicación' : 'Publicar en adopción'}
        subtitle="La publicación será visible para todo el equipo y los tutores."
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)} disabled={saving}>
              Cancelar
            </Button>
            <Button form="adoption-form" type="submit" loading={saving}>
              {editing ? 'Guardar cambios' : 'Publicar mascota'}
            </Button>
          </>
        }
      >
        <form id="adoption-form" onSubmit={handleSubmit} className="space-y-4">
          <Field label="Mascota" required>
            <Select
              value={form.petId}
              onChange={updateField('petId')}
              disabled={Boolean(editing)}
              required
            >
              <option value="">Selecciona una mascota</option>
              {selectablePets.map((pet) => (
                <option key={pet.id} value={pet.id}>
                  {speciesEmoji[pet.species]} {pet.name}
                  {pet.breed ? ` · ${pet.breed}` : ''}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Título de la publicación" required>
            <Input
              value={form.title}
              onChange={updateField('title')}
              placeholder="Ej. Kira busca una familia activa"
              required
            />
          </Field>
          <Field label="Descripción" required>
            <Textarea
              value={form.description}
              onChange={updateField('description')}
              placeholder="Cuenta la historia, el carácter y los requisitos de adopción..."
              className="min-h-[120px]"
              required
            />
          </Field>
          <Field label="Estado">
            <Select value={form.status} onChange={updateField('status')}>
              {ADOPTION_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {statusLabels[status]}
                </option>
              ))}
            </Select>
          </Field>
          <FormError message={formError} />
        </form>
      </Modal>

      <Modal
        open={Boolean(requestsFor)}
        onClose={() => setRequestsFor(null)}
        title={requestsFor ? `Solicitudes para ${requestsFor.pet.name}` : 'Solicitudes'}
        subtitle={requestsFor?.title}
        size="lg"
        footer={
          <>
            {isStaff && (
              <Button
                variant="secondary"
                onClick={() => {
                  setRequestFormOpen((value) => !value);
                  setRequestError('');
                }}
              >
                <Plus size={15} /> Registrar solicitud
              </Button>
            )}
            <Button onClick={() => setRequestsFor(null)}>Cerrar</Button>
          </>
        }
      >
        {requestsFor && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3 rounded-xl bg-slate-50 px-4 py-3">
              <span className="text-3xl">{speciesEmoji[requestsFor.pet.species] || '🐾'}</span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-navy-900">{requestsFor.pet.name}</p>
                <p className="text-xs text-slate-500">
                  {requestsFor.pet.species}
                  {requestsFor.pet.breed ? ` · ${requestsFor.pet.breed}` : ''}
                </p>
              </div>
              <Badge tone={statusTones[requestsFor.status]}>
                {statusLabels[requestsFor.status]}
              </Badge>
              <Badge tone="navy">{requestsFor.requests.length} solicitudes</Badge>
            </div>

            {requestFormOpen && (
              <form
                onSubmit={(event) =>
                  submitRequest(
                    event,
                    requestsFor,
                    requestForm,
                    setRequestForm,
                    setRequestError,
                    setSavingRequest,
                    () => setRequestFormOpen(false),
                  )
                }
                className="rounded-xl border border-teal-100 bg-teal-50/40 p-4"
              >
                <p className="mb-3 text-sm font-bold text-navy-900">Registrar solicitud</p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Nombre del solicitante" required>
                    <Input
                      value={requestForm.applicantName}
                      onChange={(event) =>
                        setRequestForm((current) => ({ ...current, applicantName: event.target.value }))
                      }
                      placeholder="Nombre completo"
                      required
                    />
                  </Field>
                  <Field label="Teléfono" required>
                    <Input
                      value={requestForm.phone}
                      onChange={(event) =>
                        setRequestForm((current) => ({ ...current, phone: event.target.value }))
                      }
                      placeholder="+51 999 999 999"
                      required
                    />
                  </Field>
                  <Field label="Email">
                    <Input
                      type="email"
                      value={requestForm.email}
                      onChange={(event) =>
                        setRequestForm((current) => ({ ...current, email: event.target.value }))
                      }
                      placeholder="solicitante@email.com"
                    />
                  </Field>
                  <Field label="Mensaje">
                    <Input
                      value={requestForm.message}
                      onChange={(event) =>
                        setRequestForm((current) => ({ ...current, message: event.target.value }))
                      }
                      placeholder="Cuéntanos sobre tu hogar"
                    />
                  </Field>
                </div>
                <FormError message={requestError} />
                <div className="mt-3 flex justify-end gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setRequestFormOpen(false)}
                    disabled={savingRequest}
                  >
                    Cancelar
                  </Button>
                  <Button type="submit" size="sm" loading={savingRequest}>
                    Guardar solicitud
                  </Button>
                </div>
              </form>
            )}

            {requestsFor.requests.length === 0 ? (
              <EmptyState
                icon={<HeartHandshake size={24} />}
                title="Aún no hay solicitudes"
                description="Las personas interesadas aparecerán aquí."
              />
            ) : (
              <div className="space-y-3">
                {requestsFor.requests.map((request) => (
                  <div
                    key={request.id}
                    className="rounded-xl border border-slate-100 p-4 transition hover:border-slate-200"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-navy-900">{request.applicantName}</p>
                        <p className="mt-0.5 text-[11px] text-slate-400">
                          {formatDate(request.createdAt)}
                        </p>
                      </div>
                      <Badge tone={statusTones[request.status]}>
                        {statusLabels[request.status]}
                      </Badge>
                    </div>

                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
                      <span className="inline-flex items-center gap-1">
                        <Phone size={12} className="text-slate-400" /> {request.phone}
                      </span>
                      {request.email && (
                        <span className="inline-flex items-center gap-1">
                          <Mail size={12} className="text-slate-400" /> {request.email}
                        </span>
                      )}
                    </div>

                    {request.message && (
                      <p className="mt-2 rounded-lg bg-slate-50 px-3 py-2 text-xs leading-5 text-slate-600">
                        “{request.message}”
                      </p>
                    )}

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      {request.status === 'PENDIENTE' && (
                        <>
                          <Button
                            size="sm"
                            variant="teal"
                            loading={actionId === request.id}
                            onClick={() =>
                              setConfirmState({
                                action: 'approve',
                                target: request,
                                petName: requestsFor.pet.name,
                              })
                            }
                          >
                            <Check size={14} /> Aprobar
                          </Button>
                          <Button
                            size="sm"
                            variant="secondary"
                            loading={actionId === request.id}
                            onClick={() => changeRequestStatus(request, 'RECHAZADA')}
                          >
                            <X size={14} /> Rechazar
                          </Button>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmState({ action: 'delete-request', target: request })
                        }
                        className="ml-auto rounded-lg p-1.5 text-slate-300 transition hover:bg-red-50 hover:text-red-600"
                        title="Eliminar solicitud"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </Modal>

      <Modal
        open={Boolean(applyFor)}
        onClose={() => setApplyFor(null)}
        title={applyFor ? `Solicitar adopción de ${applyFor.pet.name}` : 'Solicitar adopción'}
        subtitle={
          isTutor
            ? 'Revisa tus datos de contacto y cuéntanos sobre el hogar que puedes ofrecer.'
            : 'Completa tus datos y el equipo de SICA te contactará.'
        }
        footer={
          <>
            <Button variant="secondary" onClick={() => setApplyFor(null)} disabled={applying}>
              Cancelar
            </Button>
            <Button form="apply-form" type="submit" loading={applying}>
              Enviar solicitud
            </Button>
          </>
        }
      >
        {applyFor && (
          <form
            id="apply-form"
            onSubmit={(event) =>
              submitRequest(
                event,
                applyFor,
                applyForm,
                setApplyForm,
                setApplyError,
                setApplying,
                () => setApplyFor(null),
              )
            }
            className="space-y-4"
          >
            <div className="flex items-center gap-3 rounded-xl bg-slate-50 px-4 py-3">
              <span className="text-3xl">{speciesEmoji[applyFor.pet.species] || '🐾'}</span>
              <div>
                <p className="text-sm font-bold text-navy-900">{applyFor.title}</p>
                <p className="text-xs text-slate-500">
                  {applyFor.pet.species}
                  {applyFor.pet.breed ? ` · ${applyFor.pet.breed}` : ''}
                </p>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Nombre completo" required>
                <Input
                  value={applyForm.applicantName}
                  onChange={(event) =>
                    setApplyForm((current) => ({ ...current, applicantName: event.target.value }))
                  }
                  required
                />
              </Field>
              <Field label="Teléfono" required>
                <Input
                  value={applyForm.phone}
                  onChange={(event) =>
                    setApplyForm((current) => ({ ...current, phone: event.target.value }))
                  }
                  required
                />
              </Field>
              <Field label="Email" className="sm:col-span-2">
                <Input
                  type="email"
                  value={applyForm.email}
                  onChange={(event) =>
                    setApplyForm((current) => ({ ...current, email: event.target.value }))
                  }
                />
              </Field>
              <Field label="Cuéntanos sobre ti" className="sm:col-span-2">
                <Textarea
                  value={applyForm.message}
                  onChange={(event) =>
                    setApplyForm((current) => ({ ...current, message: event.target.value }))
                  }
                  placeholder="Tipo de vivienda, experiencia con mascotas, tiempo disponible..."
                />
              </Field>
            </div>
            <FormError message={applyError} />
          </form>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(confirmState)}
        title={confirmContent.title}
        message={confirmContent.message}
        confirmLabel={confirmContent.confirmLabel}
        danger={confirmContent.danger}
        loading={confirmLoading}
        onClose={() => setConfirmState(null)}
        onConfirm={handleConfirm}
      />
    </div>
  );
}
