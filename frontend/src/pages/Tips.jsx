import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Droplets,
  HeartPulse,
  Lightbulb,
  PawPrint,
  Phone,
  Search,
  ShieldCheck,
  Sparkles,
  Utensils,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  PageHeader,
  SearchInput,
  Tabs,
  cx,
} from '../components/ui.jsx';
import { speciesEmoji } from '../lib/format';

const CATEGORIES = [
  { value: 'todas', label: 'Todas' },
  { value: 'Alimentación', label: 'Alimentación' },
  { value: 'Salud', label: 'Salud' },
  { value: 'Higiene', label: 'Higiene' },
  { value: 'Ejercicio', label: 'Ejercicio' },
  { value: 'Bienestar', label: 'Bienestar' },
  { value: 'Emergencias', label: 'Emergencias' },
];

const SPECIES = [
  { value: 'todas', label: 'Todas' },
  { value: 'Perro', label: 'Perros' },
  { value: 'Gato', label: 'Gatos' },
  { value: 'Ave', label: 'Aves' },
  { value: 'Pez', label: 'Peces' },
  { value: 'Otro', label: 'Otros' },
];

const categoryTone = {
  Alimentación: 'amber',
  Salud: 'red',
  Higiene: 'teal',
  Ejercicio: 'green',
  Bienestar: 'purple',
  Emergencias: 'red',
};

const categoryIcon = {
  Alimentación: Utensils,
  Salud: HeartPulse,
  Higiene: Droplets,
  Ejercicio: Activity,
  Bienestar: Sparkles,
  Emergencias: AlertTriangle,
};

const TIPS = [
  {
    id: 'visita-anual',
    title: 'Una revisión veterinaria al año',
    description:
      'Aunque tu mascota se vea sana, una revisión anual permite detectar problemas dentales, cardiacos o de peso antes de que sean graves.',
    category: 'Salud',
    species: ['Todos'],
  },
  {
    id: 'agua-fresca',
    title: 'Agua limpia y fresca todo el día',
    description:
      'Cambia el agua al menos dos veces al día y lava el bebedero con frecuencia. La deshidratación puede ser peligrosa, sobre todo en verano.',
    category: 'Alimentación',
    species: ['Todos'],
  },
  {
    id: 'microchip',
    title: 'Identificación permanente',
    description:
      'El microchip y una placa con tu teléfono aumentan muchísimo las posibilidades de reencuentro si tu mascota se pierde.',
    category: 'Bienestar',
    species: ['Todos'],
  },
  {
    id: 'botiquin',
    title: 'Prepara un botiquín básico',
    description:
      'Gasas, suero fisiológico, vendas, guantes y una manta térmica. No administres medicamentos humanos sin consultar al veterinario.',
    category: 'Emergencias',
    species: ['Todos'],
  },
  {
    id: 'golpe-calor',
    title: 'Evita el golpe de calor',
    description:
      'Nunca dejes a tu mascota en el auto. Pasea en horas frescas, ofrece agua y busca sombra. Jadeo intenso y encías rojas son señales de alarma.',
    category: 'Emergencias',
    species: ['Todos'],
  },
  {
    id: 'cambio-alimento',
    title: 'Cambia el alimento de forma gradual',
    description:
      'Mezcla el alimento nuevo con el anterior durante 7 a 10 días para evitar diarreas y molestias digestivas.',
    category: 'Alimentación',
    species: ['Todos'],
  },
  {
    id: 'dental',
    title: 'La salud dental también importa',
    description:
      'Cepillar los dientes con pasta especial para mascotas y ofrecer juguetes dentales reduce el sarro y la enfermedad periodontal.',
    category: 'Higiene',
    species: ['Todos'],
  },
  {
    id: 'juguetes-seguros',
    title: 'Juguetes del tamaño adecuado',
    description:
      'Evita piezas pequeñas que puedan tragarse. Revisa los juguetes con frecuencia y retira los que estén rotos.',
    category: 'Bienestar',
    species: ['Todos'],
  },
  {
    id: 'paseos',
    title: 'Paseos diarios y sniff time',
    description:
      'Los perros necesitan caminar y explorar con el olfato. Dos o tres salidas al día mejoran su salud física y emocional.',
    category: 'Ejercicio',
    species: ['Perro'],
  },
  {
    id: 'vacunas-perro',
    title: 'Vacunas y desparasitación al día',
    description:
      'La antirrábica y las vacunas polivalentes protegen a tu perro y a tu familia. Lleva un calendario de refuerzos y desparasitación.',
    category: 'Salud',
    species: ['Perro'],
  },
  {
    id: 'socializacion',
    title: 'Socializa desde cachorro',
    description:
      'Exponerlo de forma positiva a personas, otros perros, ruidos y lugares nuevos durante sus primeros meses previene miedos y conductas reactivas.',
    category: 'Bienestar',
    species: ['Perro'],
  },
  {
    id: 'huesos',
    title: 'Nunca des huesos cocidos',
    description:
      'Los huesos cocidos se astillan y pueden perforar el tracto digestivo. Usa snacks dentales diseñados para perros.',
    category: 'Alimentación',
    species: ['Perro'],
  },
  {
    id: 'banos-perro',
    title: 'Baños con moderación',
    description:
      'Bañar demasiado seguido puede resecar la piel. Usa champú específico para perros y seca bien las orejas y los pliegues.',
    category: 'Higiene',
    species: ['Perro'],
  },
  {
    id: 'arena',
    title: 'Arena limpia y caja amplia',
    description:
      'Retira los desechos a diario y cambia la arena con frecuencia. La caja debe ser amplia, accesible y estar lejos del comedero.',
    category: 'Higiene',
    species: ['Gato'],
  },
  {
    id: 'agua-gato',
    title: 'Los gatos beben poco',
    description:
      'Las fuentes de agua en movimiento y el alimento húmedo ayudan a mantenerlos hidratados y a cuidar sus riñones y vías urinarias.',
    category: 'Alimentación',
    species: ['Gato'],
  },
  {
    id: 'rascadores',
    title: 'Rascadores y espacios en altura',
    description:
      'Un rascador firme y repisas elevadas le dan seguridad y protegen tus muebles. Los gatos necesitan trepar y observar desde arriba.',
    category: 'Bienestar',
    species: ['Gato'],
  },
  {
    id: 'plantas-toxicas',
    title: 'Cuidado con las plantas tóxicas',
    description:
      'Lirios, azucenas, tulipanes y algunas plantas de interior son peligrosas para los gatos. Verifica antes de incorporarlas a casa.',
    category: 'Salud',
    species: ['Gato'],
  },
  {
    id: 'bolas-pelo',
    title: 'Cepillado y control de bolas de pelo',
    description:
      'El cepillado frecuente reduce el pelo ingerido. Si ves arcadas sin vómito o estreñimiento, consulta al veterinario.',
    category: 'Higiene',
    species: ['Gato'],
  },
  {
    id: 'jaula-ave',
    title: 'Una jaula espaciosa y estimulante',
    description:
      'Las aves necesitan volar y moverse. Elige una jaula amplia, con perchas de distintos diámetros y juguetes seguros.',
    category: 'Bienestar',
    species: ['Ave'],
  },
  {
    id: 'dieta-ave',
    title: 'Dieta variada para aves',
    description:
      'Las semillas solas no son suficientes. Complementa con pellets, frutas y verduras frescas, retirando lo que no se consuma.',
    category: 'Alimentación',
    species: ['Ave'],
  },
  {
    id: 'aire-ave',
    title: 'Protege a tu ave del humo y corrientes',
    description:
      'El humo del tabaco, los aerosoles y las corrientes de aire pueden afectar gravemente su sistema respiratorio.',
    category: 'Salud',
    species: ['Ave'],
  },
  {
    id: 'estimulacion-ave',
    title: 'Estimulación mental diaria',
    description:
      'Rota juguetes, esconde premios y conversa con tu ave. El aburrimiento puede provocar arrancamiento de plumas.',
    category: 'Bienestar',
    species: ['Ave'],
  },
  {
    id: 'ciclado',
    title: 'Cicla el acuario antes de agregar peces',
    description:
      'El ciclo de nitrógeno tarda semanas. Mide amoníaco y nitritos antes de introducir peces para evitar intoxicaciones.',
    category: 'Bienestar',
    species: ['Pez'],
  },
  {
    id: 'cambios-agua',
    title: 'Cambios parciales de agua',
    description:
      'Cambia entre 20 % y 30 % del agua cada semana o según el acuario. No cambies el 100 % ni laves el filtro con agua del grifo.',
    category: 'Higiene',
    species: ['Pez'],
  },
  {
    id: 'sobrealimentar',
    title: 'No sobrealimentes a los peces',
    description:
      'El exceso de comida se descompone y contamina el agua. Ofrece porciones pequeñas que puedan consumir en pocos minutos.',
    category: 'Alimentación',
    species: ['Pez'],
  },
  {
    id: 'temperatura',
    title: 'Temperatura y parámetros estables',
    description:
      'Cada especie tiene su rango de temperatura y pH. Un termómetro y pruebas regulares evitan enfermedades y estrés.',
    category: 'Salud',
    species: ['Pez'],
  },
  {
    id: 'heno',
    title: 'Heno fresco e ilimitado',
    description:
      'Conejos y cobayos necesitan heno de calidad a libre disposición. Es clave para su digestión y para limar sus dientes.',
    category: 'Alimentación',
    species: ['Otro'],
  },
  {
    id: 'jaula-roedor',
    title: 'Jaula segura y con espacio',
    description:
      'Evita rejillas en el piso, cables al alcance y materiales tóxicos. Añade escondites y un sustrato apropiado.',
    category: 'Bienestar',
    species: ['Otro'],
  },
  {
    id: 'manejo-suave',
    title: 'Manipulación suave y respetuosa',
    description:
      'Sostén a roedores y conejos con ambas manos, sin levantarlos por las orejas. Acostúmbralos al contacto de forma gradual.',
    category: 'Bienestar',
    species: ['Otro'],
  },
  {
    id: 'dientes-roedor',
    title: 'Vigila sus dientes',
    description:
      'Los dientes de conejos y roedores crecen siempre. Objetos para roer y controles veterinarios previenen maloclusiones.',
    category: 'Salud',
    species: ['Otro'],
  },
];

const checklist = [
  'Comederos y bebederos fáciles de limpiar',
  'Cama, manta o escondite cómodo',
  'Transportadora o jaula adecuada a su tamaño',
  'Juguetes y elementos para roer o rascar',
  'Cita de revisión con el veterinario',
];

function matchesSpecies(tip, species) {
  if (species === 'todas') return true;
  return tip.species.includes('Todos') || tip.species.includes(species);
}

export default function Tips() {
  const [species, setSpecies] = useState('todas');
  const [category, setCategory] = useState('todas');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return TIPS.filter((tip) => {
      if (!matchesSpecies(tip, species)) return false;
      if (category !== 'todas' && tip.category !== category) return false;
      if (!term) return true;
      return (
        tip.title.toLowerCase().includes(term) ||
        tip.description.toLowerCase().includes(term) ||
        tip.category.toLowerCase().includes(term)
      );
    });
  }, [species, category, search]);

  const featured = useMemo(() => {
    const day = new Date();
    const index =
      (day.getFullYear() * 372 + (day.getMonth() + 1) * 31 + day.getDate()) % TIPS.length;
    return TIPS[index];
  }, []);

  const speciesTabs = SPECIES.map((item) => ({
    ...item,
    count:
      item.value === 'todas'
        ? TIPS.length
        : TIPS.filter((tip) => matchesSpecies(tip, item.value)).length,
  }));

  return (
    <div className="space-y-5">
      <PageHeader
        title="Consejos para las mascotas"
        subtitle="Ideas prácticas de cuidado, salud y bienestar para cada etapa de tu mascota."
        actions={
          <Link to="/citas">
            <Button variant="secondary">
              <HeartPulse size={16} /> Pedir una cita
            </Button>
          </Link>
        }
      />

      <Card className="overflow-hidden">
        <div className="relative bg-gradient-to-br from-navy-950 via-navy-900 to-teal-900 px-6 py-7 text-white sm:px-8">
          <div className="relative z-10 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-teal-200 ring-1 ring-inset ring-white/15">
                <Lightbulb size={12} /> Consejo destacado de hoy
              </span>
              <h2 className="mt-3 text-xl font-extrabold sm:text-2xl">{featured.title}</h2>
              <p className="mt-2 text-sm leading-6 text-navy-100">{featured.description}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                <span className="rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-semibold text-teal-100">
                  {featured.category}
                </span>
                {featured.species.map((item) => (
                  <span
                    key={item}
                    className="rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-semibold text-teal-100"
                  >
                    {item === 'Todos' ? 'Todas las especies' : `${speciesEmoji[item] || '🐾'} ${item}`}
                  </span>
                ))}
              </div>
            </div>
            <div className="hidden h-28 w-28 shrink-0 place-items-center rounded-3xl bg-white/10 text-6xl ring-1 ring-inset ring-white/15 lg:grid">
              🐾
            </div>
          </div>
          <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-teal-500/20 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-14 right-24 h-40 w-40 rounded-full bg-flame-500/20 blur-2xl" />
        </div>
      </Card>

      <Card className="p-4">
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            <Tabs tabs={speciesTabs} value={species} onChange={setSpecies} />
            <SearchInput
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar un consejo..."
              className="xl:w-80"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((item) => {
              const Icon = categoryIcon[item.value];
              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setCategory(item.value)}
                  className={cx(
                    'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold ring-1 ring-inset transition',
                    category === item.value
                      ? 'bg-navy-900 text-white ring-navy-900'
                      : 'bg-white text-slate-600 ring-slate-200 hover:bg-slate-50 hover:text-navy-900',
                  )}
                >
                  {Icon && <Icon size={12} />}
                  {item.label}
                </button>
              );
            })}
          </div>
          <p className="text-xs text-slate-400">
            {filtered.length} consejo{filtered.length === 1 ? '' : 's'} para{' '}
            {species === 'todas' ? 'todas las mascotas' : SPECIES.find((item) => item.value === species)?.label.toLowerCase()}
          </p>
        </div>
      </Card>

      {filtered.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Search size={26} />}
            title="No encontramos consejos"
            description="Prueba con otra especie, categoría o palabra de búsqueda."
            action={
              <Button
                variant="secondary"
                onClick={() => {
                  setSpecies('todas');
                  setCategory('todas');
                  setSearch('');
                }}
              >
                Limpiar filtros
              </Button>
            }
          />
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((tip) => {
            const Icon = categoryIcon[tip.category] || Lightbulb;
            return (
              <Card
                key={tip.id}
                className="group flex flex-col p-5 transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-slate-50 text-navy-700 ring-1 ring-slate-100">
                    <Icon size={20} />
                  </div>
                  <Badge tone={categoryTone[tip.category] || 'navy'}>{tip.category}</Badge>
                </div>
                <h3 className="mt-3 text-base font-bold leading-6 text-navy-900">{tip.title}</h3>
                <p className="mt-1.5 flex-1 text-sm leading-6 text-slate-500">{tip.description}</p>
                <div className="mt-4 flex flex-wrap gap-1.5 border-t border-slate-100 pt-3">
                  {tip.species.map((item) => (
                    <span
                      key={item}
                      className="inline-flex items-center gap-1 rounded-full bg-slate-50 px-2.5 py-1 text-[10px] font-semibold text-slate-500 ring-1 ring-inset ring-slate-200"
                    >
                      {item === 'Todos' ? '🐾 Todas' : `${speciesEmoji[item] || '🐾'} ${item}`}
                    </span>
                  ))}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="overflow-hidden">
          <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-4">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-red-50 text-red-600">
              <AlertTriangle size={18} />
            </div>
            <div>
              <h2 className="text-sm font-bold text-navy-900">Señales de urgencia</h2>
              <p className="text-[11px] text-slate-400">Acude al veterinario de inmediato si observas:</p>
            </div>
          </div>
          <ul className="grid gap-2 px-5 py-4 sm:grid-cols-2">
            {[
              'Dificultad para respirar',
              'Convulsiones o pérdida de conciencia',
              'Sangrado que no se detiene',
              'Vómitos o diarrea persistentes',
              'Sospecha de ingesta tóxica',
              'Golpe de calor o debilidad extrema',
            ].map((item) => (
              <li key={item} className="flex items-start gap-2 text-xs leading-5 text-slate-600">
                <AlertTriangle size={13} className="mt-0.5 shrink-0 text-red-500" />
                {item}
              </li>
            ))}
          </ul>
          <div className="mx-5 mb-5 flex flex-wrap items-center gap-3 rounded-xl bg-red-50 px-4 py-3">
            <Phone size={16} className="text-red-600" />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-red-700">Urgencias SICA</p>
              <p className="text-[11px] text-red-600">+51 987 654 321 · atención 24 horas</p>
            </div>
            <a href="tel:+51987654321">
              <Button size="sm" variant="danger">
                Llamar
              </Button>
            </a>
          </div>
        </Card>

        <Card className="overflow-hidden">
          <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-4">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-teal-50 text-teal-600">
              <ShieldCheck size={18} />
            </div>
            <div>
              <h2 className="text-sm font-bold text-navy-900">Checklist para un nuevo integrante</h2>
              <p className="text-[11px] text-slate-400">Antes de recibir a tu mascota en casa</p>
            </div>
          </div>
          <ul className="divide-y divide-slate-100">
            {checklist.map((item) => (
              <li key={item} className="flex items-center gap-3 px-5 py-3 text-sm text-slate-600">
                <CheckCircle2 size={16} className="shrink-0 text-teal-500" />
                {item}
              </li>
            ))}
          </ul>
          <div className="flex items-center justify-between gap-3 border-t border-slate-100 px-5 py-3.5">
            <p className="text-[11px] text-slate-400">
              ¿Es tu primera mascota? Agenda una orientación.
            </p>
            <Link to="/citas">
              <Button size="sm" variant="teal">
                <PawPrint size={14} /> Agendar
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
