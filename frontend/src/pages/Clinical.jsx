import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarDays,
  Pencil,
  Plus,
  Stethoscope,
  Syringe,
  Trash2,
  UserRound,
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
  Select,
  Textarea,
  useToast,
} from '../components/ui.jsx';
import {
  ageFromBirthDate,
  daysUntil,
  formatDate,
  formatDateTime,
  nowInput,
  speciesEmoji,
  statusLabels,
  statusTones,
  toDateInput,
  toDateTimeInput,
} from '../lib/format';

const emptyRecord = () => ({
  dateTime: nowInput(0),
  reason: '',
  diagnosis: '',
  treatment: '',
  prescription: '',
  weightKg: '',
  veterinarianId: '',
  notes: '',
});

const emptyVaccination = () => ({
  vaccine: '',
  appliedAt: toDateInput(new Date()),
  nextDoseAt: '',
  lot: '',
  veterinarianId: '',
  notes: '',
});

function Info({ label, value }) {
  return (
    <div className="rounded-lg bg-slate-50 px-2.5 py-2">
      <p className="text-[9px] font-semibold uppercase tracking-wide text-slate-400">{label}</p>
      <p className="mt-0.5 truncate text-xs font-semibold text-navy-900">{value || '—'}</p>
    </div>
  );
}

export default function Clinical() {
  const { isStaff, isTutor } = useAuth();
  const toast = useToast();

  const [pets, setPets] = useState([]);
  const [vets, setVets] = useState([]);
  const [selectedPetId, setSelectedPetId] = useState('');
  const [records, setRecords] = useState([]);
  const [vaccinations, setVaccinations] = useState([]);
  const [loadingPets, setLoadingPets] = useState(true);
  const [loadingRecords, setLoadingRecords] = useState(false);

  const [recordModal, setRecordModal] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [recordForm, setRecordForm] = useState(emptyRecord);
  const [savingRecord, setSavingRecord] = useState(false);
  const [recordError, setRecordError] = useState('');

  const [vaccineModal, setVaccineModal] = useState(false);
  const [vaccineForm, setVaccineForm] = useState(emptyVaccination);
  const [savingVaccine, setSavingVaccine] = useState(false);
  const [vaccineError, setVaccineError] = useState('');

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    Promise.all([api.get('/pets'), api.get('/users/staff')])
      .then(([petsResponse, staffResponse]) => {
        setPets(petsResponse.data.data);
        setVets(staffResponse.data.data);
        if (petsResponse.data.data.length > 0) {
          const preferred =
            petsResponse.data.data.find((pet) => (pet._count?.clinicalRecords || 0) > 0) ||
            petsResponse.data.data[0];
          setSelectedPetId((current) => current || preferred.id);
        }
      })
      .catch((error) => toast.error(parseApiError(error, 'No pudimos cargar los pacientes.')))
      .finally(() => setLoadingPets(false));
  }, [toast]);

  const loadHistory = useCallback(async () => {
    if (!selectedPetId) {
      setRecords([]);
      setVaccinations([]);
      return;
    }
    setLoadingRecords(true);
    try {
      const [recordsResponse, vaccinationsResponse] = await Promise.all([
        api.get('/clinical-records', { params: { petId: selectedPetId } }),
        api.get('/vaccinations', { params: { petId: selectedPetId } }),
      ]);
      setRecords(recordsResponse.data.data);
      setVaccinations(vaccinationsResponse.data.data);
    } catch (error) {
      toast.error(parseApiError(error, 'No pudimos cargar el historial clínico.'));
    } finally {
      setLoadingRecords(false);
    }
  }, [selectedPetId, toast]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const selectedPet = pets.find((pet) => pet.id === selectedPetId);

  const openNewRecord = () => {
    setEditingRecord(null);
    setRecordForm({ ...emptyRecord(), weightKg: selectedPet?.weightKg ?? '' });
    setRecordError('');
    setRecordModal(true);
  };

  const openEditRecord = (record) => {
    setEditingRecord(record);
    setRecordForm({
      dateTime: toDateTimeInput(record.dateTime),
      reason: record.reason || '',
      diagnosis: record.diagnosis || '',
      treatment: record.treatment || '',
      prescription: record.prescription || '',
      weightKg: record.weightKg ?? '',
      veterinarianId: record.veterinarianId || '',
      notes: record.notes || '',
    });
    setRecordError('');
    setRecordModal(true);
  };

  const openNewVaccination = () => {
    setVaccineForm({ ...emptyVaccination(), veterinarianId: '' });
    setVaccineError('');
    setVaccineModal(true);
  };

  const updateRecordField = (field) => (event) =>
    setRecordForm((current) => ({ ...current, [field]: event.target.value }));

  const updateVaccineField = (field) => (event) =>
    setVaccineForm((current) => ({ ...current, [field]: event.target.value }));

  const submitRecord = async (event) => {
    event.preventDefault();
    if (!selectedPetId) return;
    setSavingRecord(true);
    setRecordError('');
    const payload = {
      ...recordForm,
      petId: selectedPetId,
      veterinarianId: recordForm.veterinarianId || null,
      weightKg: recordForm.weightKg === '' ? null : recordForm.weightKg,
    };
    try {
      if (editingRecord) {
        await api.patch(`/clinical-records/${editingRecord.id}`, payload);
        toast.success('Consulta actualizada correctamente.');
      } else {
        await api.post('/clinical-records', payload);
        toast.success('Consulta registrada en el historial.');
      }
      setRecordModal(false);
      loadHistory();
    } catch (error) {
      setRecordError(parseApiError(error, 'No pudimos guardar la consulta.'));
    } finally {
      setSavingRecord(false);
    }
  };

  const submitVaccination = async (event) => {
    event.preventDefault();
    if (!selectedPetId) return;
    setSavingVaccine(true);
    setVaccineError('');
    const payload = {
      ...vaccineForm,
      petId: selectedPetId,
      nextDoseAt: vaccineForm.nextDoseAt || null,
      veterinarianId: vaccineForm.veterinarianId || null,
    };
    try {
      await api.post('/vaccinations', payload);
      toast.success('Vacuna registrada correctamente.');
      setVaccineModal(false);
      loadHistory();
    } catch (error) {
      setVaccineError(parseApiError(error, 'No pudimos registrar la vacuna.'));
    } finally {
      setSavingVaccine(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      if (deleteTarget.kind === 'record') {
        await api.delete(`/clinical-records/${deleteTarget.item.id}`);
        toast.success('Consulta eliminada del historial.');
      } else {
        await api.delete(`/vaccinations/${deleteTarget.item.id}`);
        toast.success('Vacuna eliminada.');
      }
      setDeleteTarget(null);
      loadHistory();
    } catch (error) {
      toast.error(parseApiError(error, 'No pudimos eliminar el registro.'));
    } finally {
      setDeleting(false);
    }
  };

  if (loadingPets) return <PageLoader />;

  return (
    <div>
      <PageHeader
        title={isTutor ? 'Historial de mis mascotas' : 'Historial clínico'}
        subtitle={
          isTutor
            ? 'Consulta las atenciones, tratamientos y vacunas de tus mascotas.'
            : 'Consulta las atenciones, tratamientos y vacunas de cada mascota.'
        }
        actions={
          isStaff &&
          selectedPetId && (
            <>
              <Button variant="secondary" onClick={openNewVaccination}>
                <Syringe size={16} /> Registrar vacuna
              </Button>
              <Button onClick={openNewRecord}>
                <Plus size={16} /> Nueva consulta
              </Button>
            </>
          )
        }
      />

      <Card className="mb-5 p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <Field label="Paciente" className="flex-1">
            <Select
              value={selectedPetId}
              onChange={(event) => setSelectedPetId(event.target.value)}
            >
              {pets.length === 0 && <option value="">No hay mascotas registradas</option>}
              {pets.map((pet) => (
                <option key={pet.id} value={pet.id}>
                  {speciesEmoji[pet.species]} {pet.name}
                  {pet.owner ? ` · ${pet.owner.fullName}` : ''}
                </option>
              ))}
            </Select>
          </Field>
          <Link to="/mascotas">
            <Button variant="ghost">
              <UserRound size={16} /> {isTutor ? 'Mis mascotas' : 'Ver mascotas'}
            </Button>
          </Link>
        </div>
      </Card>

      {!selectedPet ? (
        <Card>
          <EmptyState
            icon={<Stethoscope size={26} />}
            title="Selecciona una mascota"
            description="Registra primero una mascota para comenzar su historial clínico."
            action={
              <Link to="/mascotas">
                <Button>Ir a mascotas</Button>
              </Link>
            }
          />
        </Card>
      ) : (
        <div className="grid gap-5 lg:grid-cols-[340px_1fr]">
          <div className="space-y-5">
            <Card className="p-5">
              <div className="flex items-center gap-3">
                <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-slate-50 text-4xl ring-1 ring-slate-100">
                  {speciesEmoji[selectedPet.species] || '🐾'}
                </div>
                <div className="min-w-0">
                  <h2 className="truncate text-lg font-extrabold text-navy-900">
                    {selectedPet.name}
                  </h2>
                  <p className="truncate text-xs text-slate-500">
                    {selectedPet.species}
                    {selectedPet.breed ? ` · ${selectedPet.breed}` : ''}
                  </p>
                  <Badge tone={statusTones[selectedPet.status]} className="mt-1.5">
                    {statusLabels[selectedPet.status]}
                  </Badge>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2">
                <Info label="Edad" value={ageFromBirthDate(selectedPet.birthDate)} />
                <Info
                  label="Peso"
                  value={selectedPet.weightKg != null ? `${selectedPet.weightKg} kg` : null}
                />
                <Info label="Sexo" value={selectedPet.sex === 'MACHO' ? 'Macho' : 'Hembra'} />
                <Info label="Microchip" value={selectedPet.microchip} />
              </div>

              <div className="mt-4 rounded-xl border border-slate-100 p-3">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                  Tutor
                </p>
                {selectedPet.owner ? (
                  <>
                    <p className="mt-1 text-sm font-semibold text-navy-900">
                      {selectedPet.owner.fullName}
                    </p>
                    <p className="text-xs text-slate-500">{selectedPet.owner.phone}</p>
                    {selectedPet.owner.email && (
                      <p className="truncate text-xs text-slate-400">{selectedPet.owner.email}</p>
                    )}
                  </>
                ) : (
                  <p className="mt-1 text-xs text-slate-400">Sin tutor asignado</p>
                )}
              </div>

              {selectedPet.notes && (
                <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-[11px] leading-5 text-amber-800">
                  {selectedPet.notes}
                </p>
              )}

              <div className="mt-4 flex gap-2">
                <div className="flex-1 rounded-xl bg-teal-50 px-3 py-2.5 text-center">
                  <p className="text-xl font-extrabold text-teal-700">{records.length}</p>
                  <p className="text-[10px] font-medium text-teal-600">Consultas</p>
                </div>
                <div className="flex-1 rounded-xl bg-flame-50 px-3 py-2.5 text-center">
                  <p className="text-xl font-extrabold text-flame-600">{vaccinations.length}</p>
                  <p className="text-[10px] font-medium text-flame-600">Vacunas</p>
                </div>
              </div>
            </Card>

            <Card className="overflow-hidden">
              <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-4 py-3.5">
                <div className="flex items-center gap-2">
                  <Syringe size={16} className="text-flame-500" />
                  <h3 className="text-sm font-bold text-navy-900">Vacunas</h3>
                </div>
                <span className="text-[11px] text-slate-400">{vaccinations.length}</span>
              </div>
              {loadingRecords ? (
                <div className="py-8 text-center text-xs text-slate-400">Cargando...</div>
              ) : vaccinations.length === 0 ? (
                <p className="px-4 py-8 text-center text-xs text-slate-400">
                  Sin vacunas registradas.
                </p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {vaccinations.map((vaccination) => {
                    const remaining = daysUntil(vaccination.nextDoseAt);
                    return (
                      <div key={vaccination.id} className="group px-4 py-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="truncate text-xs font-bold text-navy-900">
                              {vaccination.vaccine}
                            </p>
                            <p className="mt-0.5 text-[10px] text-slate-400">
                              Aplicada: {formatDate(vaccination.appliedAt)}
                            </p>
                            {vaccination.lot && (
                              <p className="text-[10px] text-slate-400">Lote: {vaccination.lot}</p>
                            )}
                          </div>
                          {isStaff && (
                            <button
                              type="button"
                              onClick={() => setDeleteTarget({ kind: 'vaccination', item: vaccination })}
                              className="rounded p-1 text-slate-300 opacity-0 transition hover:bg-red-50 hover:text-red-500 group-hover:opacity-100"
                              title="Eliminar vacuna"
                            >
                              <Trash2 size={13} />
                            </button>
                          )}
                        </div>
                        {vaccination.nextDoseAt && (
                          <div className="mt-1.5">
                            {remaining !== null && remaining <= 30 ? (
                              <Badge tone={remaining < 0 ? 'red' : 'amber'}>
                                {remaining < 0 ? 'Dosis vencida' : `Próxima en ${remaining} días`}
                              </Badge>
                            ) : (
                              <span className="text-[10px] text-slate-400">
                                Próxima dosis: {formatDate(vaccination.nextDoseAt)}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </Card>
          </div>

          <Card className="overflow-hidden">
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
              <div className="flex items-center gap-2">
                <Stethoscope size={17} className="text-teal-600" />
                <div>
                  <h3 className="text-sm font-bold text-navy-900">Consultas y tratamientos</h3>
                  <p className="text-[11px] text-slate-400">Línea de tiempo del paciente</p>
                </div>
              </div>
              <Badge tone="teal">{records.length}</Badge>
            </div>

            {loadingRecords ? (
              <PageLoader />
            ) : records.length === 0 ? (
              <EmptyState
                icon={<Stethoscope size={26} />}
                title="Sin consultas registradas"
                description="Registra la primera atención para iniciar el historial clínico."
                action={
                  isStaff && (
                    <Button onClick={openNewRecord}>
                      <Plus size={16} /> Nueva consulta
                    </Button>
                  )
                }
              />
            ) : (
              <div className="scrollbar-thin max-h-[70vh] space-y-4 overflow-y-auto p-5">
                {records.map((record) => (
                  <div key={record.id} className="relative flex gap-4">
                    <div className="z-10 grid h-10 w-10 shrink-0 place-items-center rounded-full bg-teal-50 text-teal-700 ring-4 ring-white">
                      <Stethoscope size={17} />
                    </div>
                    <div className="group min-w-0 flex-1 rounded-xl border border-slate-100 bg-white p-4">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-bold text-navy-900">{record.reason}</p>
                          <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-400">
                            <CalendarDays size={11} />
                            {formatDateTime(record.dateTime)}
                            {record.veterinarian ? ` · ${record.veterinarian.name}` : ''}
                          </p>
                        </div>
                        {isStaff && (
                          <div className="flex gap-0.5 opacity-0 transition group-hover:opacity-100">
                            <button
                              type="button"
                              onClick={() => openEditRecord(record)}
                              className="rounded p-1.5 text-slate-400 transition hover:bg-teal-50 hover:text-teal-700"
                              title="Editar consulta"
                            >
                              <Pencil size={14} />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget({ kind: 'record', item: record })}
                              className="rounded p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                              title="Eliminar consulta"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        )}
                      </div>

                      <div className="mt-2.5 rounded-lg bg-navy-50/70 px-3 py-2">
                        <p className="text-[10px] font-semibold uppercase tracking-wide text-navy-500">
                          Diagnóstico
                        </p>
                        <p className="text-sm font-semibold text-navy-900">{record.diagnosis}</p>
                      </div>

                      <div className="mt-2 grid gap-2 sm:grid-cols-2">
                        {record.treatment && (
                          <div className="rounded-lg border border-slate-100 px-3 py-2">
                            <p className="text-[9px] font-semibold uppercase tracking-wide text-slate-400">
                              Tratamiento
                            </p>
                            <p className="mt-0.5 text-xs text-slate-600">{record.treatment}</p>
                          </div>
                        )}
                        {record.prescription && (
                          <div className="rounded-lg border border-slate-100 px-3 py-2">
                            <p className="text-[9px] font-semibold uppercase tracking-wide text-slate-400">
                              Receta
                            </p>
                            <p className="mt-0.5 text-xs text-slate-600">{record.prescription}</p>
                          </div>
                        )}
                      </div>

                      {(record.weightKg != null || record.notes) && (
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          {record.weightKg != null && (
                            <Badge tone="purple">Peso: {record.weightKg} kg</Badge>
                          )}
                          {record.notes && (
                            <span className="text-[11px] text-slate-500">{record.notes}</span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}

      <Modal
        open={recordModal}
        onClose={() => setRecordModal(false)}
        title={editingRecord ? 'Editar consulta' : 'Nueva consulta'}
        subtitle={selectedPet ? `Paciente: ${selectedPet.name}` : undefined}
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setRecordModal(false)} disabled={savingRecord}>
              Cancelar
            </Button>
            <Button form="record-form" type="submit" loading={savingRecord}>
              {editingRecord ? 'Guardar cambios' : 'Registrar consulta'}
            </Button>
          </>
        }
      >
        <form id="record-form" onSubmit={submitRecord} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Fecha y hora" required>
              <Input
                type="datetime-local"
                value={recordForm.dateTime}
                onChange={updateRecordField('dateTime')}
                required
              />
            </Field>
            <Field label="Veterinario">
              <Select
                value={recordForm.veterinarianId}
                onChange={updateRecordField('veterinarianId')}
              >
                <option value="">Sin asignar</option>
                {vets.map((vet) => (
                  <option key={vet.id} value={vet.id}>
                    {vet.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Motivo de consulta" required className="sm:col-span-2">
              <Input
                value={recordForm.reason}
                onChange={updateRecordField('reason')}
                placeholder="Ej. Control anual, vómitos, cojera..."
                required
              />
            </Field>
            <Field label="Diagnóstico" required className="sm:col-span-2">
              <Input
                value={recordForm.diagnosis}
                onChange={updateRecordField('diagnosis')}
                placeholder="Diagnóstico clínico"
                required
              />
            </Field>
            <Field label="Tratamiento">
              <Textarea
                value={recordForm.treatment}
                onChange={updateRecordField('treatment')}
                placeholder="Tratamiento indicado"
              />
            </Field>
            <Field label="Receta / prescripción">
              <Textarea
                value={recordForm.prescription}
                onChange={updateRecordField('prescription')}
                placeholder="Medicamentos, dosis y frecuencia"
              />
            </Field>
            <Field label="Peso actual (kg)">
              <Input
                type="number"
                min="0"
                step="0.01"
                value={recordForm.weightKg}
                onChange={updateRecordField('weightKg')}
                placeholder="Ej. 24.5"
              />
            </Field>
            <Field label="Notas">
              <Input
                value={recordForm.notes}
                onChange={updateRecordField('notes')}
                placeholder="Observaciones adicionales"
              />
            </Field>
          </div>
          <FormError message={recordError} />
        </form>
      </Modal>

      <Modal
        open={vaccineModal}
        onClose={() => setVaccineModal(false)}
        title="Registrar vacuna"
        subtitle={selectedPet ? `Paciente: ${selectedPet.name}` : undefined}
        footer={
          <>
            <Button variant="secondary" onClick={() => setVaccineModal(false)} disabled={savingVaccine}>
              Cancelar
            </Button>
            <Button form="vaccine-form" type="submit" loading={savingVaccine}>
              Registrar vacuna
            </Button>
          </>
        }
      >
        <form id="vaccine-form" onSubmit={submitVaccination} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Vacuna" required className="sm:col-span-2">
              <Input
                value={vaccineForm.vaccine}
                onChange={updateVaccineField('vaccine')}
                placeholder="Ej. Antirrábica, triple felina..."
                required
              />
            </Field>
            <Field label="Fecha de aplicación" required>
              <Input
                type="date"
                value={vaccineForm.appliedAt}
                onChange={updateVaccineField('appliedAt')}
                required
              />
            </Field>
            <Field label="Próxima dosis">
              <Input
                type="date"
                value={vaccineForm.nextDoseAt}
                onChange={updateVaccineField('nextDoseAt')}
              />
            </Field>
            <Field label="Lote">
              <Input
                value={vaccineForm.lot}
                onChange={updateVaccineField('lot')}
                placeholder="Código de lote"
              />
            </Field>
            <Field label="Veterinario">
              <Select
                value={vaccineForm.veterinarianId}
                onChange={updateVaccineField('veterinarianId')}
              >
                <option value="">Sin asignar</option>
                {vets.map((vet) => (
                  <option key={vet.id} value={vet.id}>
                    {vet.name}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
          <FormError message={vaccineError} />
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={deleteTarget?.kind === 'record' ? 'Eliminar consulta' : 'Eliminar vacuna'}
        message={
          deleteTarget?.kind === 'record'
            ? 'Se eliminará esta consulta del historial clínico de la mascota.'
            : 'Se eliminará este registro de vacunación del historial.'
        }
        confirmLabel="Sí, eliminar"
        loading={deleting}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
