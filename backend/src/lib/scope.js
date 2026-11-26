import { prisma } from './prisma.js';

const NO_MATCH = '__sin_registros__';

/** Devuelve el registro de tutor (Owner) vinculado a la cuenta, si existe. */
export async function ownerForUser(user) {
  if (!user) return null;
  if (user.owner) return user.owner;
  return prisma.owner.findUnique({ where: { userId: user.id } });
}

/**
 * Filtro de mascotas según el rol:
 * - TUTOR: solo sus propias mascotas.
 * - VETERINARIO: todos los pacientes (los necesitan para atender).
 * - ADMIN / RECEPCION: todos.
 */
export async function petScopeFor(user) {
  if (user.role !== 'TUTOR') return {};
  const owner = await ownerForUser(user);
  return owner ? { ownerId: owner.id } : { id: NO_MATCH };
}

/** Filtro de citas: tutor ve las de sus mascotas, veterinario solo las suyas. */
export async function appointmentScopeFor(user) {
  if (user.role === 'TUTOR') {
    const owner = await ownerForUser(user);
    return owner ? { pet: { ownerId: owner.id } } : { id: NO_MATCH };
  }
  if (user.role === 'VETERINARIO') return { veterinarianId: user.id };
  return {};
}

/**
 * Filtro del historial clínico: el tutor solo ve el de sus mascotas.
 * El equipo veterinario necesita ver el historial completo del paciente.
 */
export async function clinicalScopeFor(user) {
  if (user.role === 'TUTOR') {
    const owner = await ownerForUser(user);
    return owner ? { pet: { ownerId: owner.id } } : { id: NO_MATCH };
  }
  return {};
}

/** Filtro de vacunas: el tutor solo ve las de sus mascotas. */
export async function vaccinationScopeFor(user) {
  if (user.role === 'TUTOR') {
    const owner = await ownerForUser(user);
    return owner ? { pet: { ownerId: owner.id } } : { id: NO_MATCH };
  }
  return {};
}

/** Filtro de solicitudes de adopción: el tutor solo ve las suyas. */
export async function adoptionRequestScopeFor(user) {
  if (user.role === 'TUTOR') return { applicantUserId: user.id };
  return {};
}

export async function canAccessPet(user, petId) {
  const pet = await prisma.pet.findUnique({ where: { id: petId } });
  if (!pet) return null;
  if (user.role !== 'TUTOR') return pet;
  const owner = await ownerForUser(user);
  if (!owner || pet.ownerId !== owner.id) return null;
  return pet;
}

export async function canAccessAppointment(user, appointmentId) {
  const appointment = await prisma.appointment.findUnique({
    where: { id: appointmentId },
    include: { pet: { select: { ownerId: true } } },
  });
  if (!appointment) return null;
  if (user.role === 'TUTOR') {
    const owner = await ownerForUser(user);
    if (!owner || appointment.pet?.ownerId !== owner.id) return null;
  }
  if (user.role === 'VETERINARIO' && appointment.veterinarianId !== user.id) return null;
  return appointment;
}

export async function canAccessAdoption(user, adoptionId) {
  const adoption = await prisma.adoption.findUnique({ where: { id: adoptionId } });
  if (!adoption) return null;
  if (user.role !== 'TUTOR') return adoption;
  const ownRequest = await prisma.adoptionRequest.findFirst({
    where: { adoptionId, applicantUserId: user.id },
  });
  return ownRequest ? adoption : null;
}
