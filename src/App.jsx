import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  LayoutDashboard,
  MapPin,
  ClipboardList,
  BookOpen,
  Layers,
  Settings,
  Plus,
  Search,
  Zap,
  Gauge,
  AlertTriangle,
  QrCode,
  X,
  ShieldCheck,
  Shield,
  Wrench,
  FileText,
  ChevronRight,
  Building2,
  LogIn,
  LogOut,
  UserCheck,
  Lock,
  UserPlus,
  PackageCheck,
  ArrowRightLeft,
  Download,
  Upload,
  Cloud,
  CloudOff,
  Clock,
  ExternalLink,
} from 'lucide-react';

// Ключ локального сховища для fallback та предпросмотру
const STORAGE_KEY = 'mavp_system_state_v2';

// Безпечне читання змінних оточення (працює у Vite, браузері та предпросмотрі)
const getEnvVar = (key) => {
  try {
    if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env[key]) {
      return String(import.meta.env[key]);
    }
  } catch {
    // Ігноруємо у середовищах без import.meta.env
  }
  return '';
};

const SUPABASE_URL = getEnvVar('VITE_SUPABASE_URL');
const SUPABASE_ANON_KEY = getEnvVar('VITE_SUPABASE_ANON_KEY');
const SUPABASE_ENABLED = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
const SUPABASE_ROW_ID = 'main';

const loadSavedState = () => {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

async function fetchCloudState() {
  if (!SUPABASE_ENABLED || typeof fetch === 'undefined') return null;
  const endpoint = `${SUPABASE_URL.replace(/\/$/, '')}/rest/v1/mavp_state?id=eq.${SUPABASE_ROW_ID}&select=data,updated_at`;
  const res = await fetch(endpoint, {
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
    },
  });
  if (!res.ok) return null;
  const rows = await res.json();
  return rows?.[0]?.data || null;
}

async function saveCloudState(data) {
  if (!SUPABASE_ENABLED || typeof fetch === 'undefined') return false;
  const endpoint = `${SUPABASE_URL.replace(/\/$/, '')}/rest/v1/mavp_state?on_conflict=id`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      'Content-Type': 'application/json',
      Prefer: 'resolution=merge-duplicates,return=minimal',
    },
    body: JSON.stringify([{ id: SUPABASE_ROW_ID, data, updated_at: new Date().toISOString() }]),
  });
  return res.ok;
}

const INITIAL_TERRITORIES = [
  {
    id: 'Цех №1',
    name: 'Цех №1',
    code: 'ТР-01',
    description: 'Основне виробництво: лінії, двигуни, частотні перетворювачі та ПЛК.',
  },
  {
    id: 'Котельня',
    name: 'Котельня',
    code: 'ТР-02',
    description: 'Парові та водогрійні котли, датчики тиску, температури й газоаналізатори.',
  },
  {
    id: 'Насосна станція',
    name: 'Насосна станція',
    code: 'ТР-03',
    description: 'Мережеві та підживлювальні насоси, АВР, датчики рівня та витрати.',
  },
  {
    id: 'Підстанція / РУ-10кВ',
    name: 'Підстанція / РУ-10кВ',
    code: 'ТР-04',
    description: 'Силові трансформатори, комірки КСО, релейний захист і облік електроенергії.',
  },
  {
    id: 'Складський комплекс',
    name: 'Складський комплекс',
    code: 'ТР-05',
    description: 'Зона резервного обладнання та матеріалів (виключно для резерву).',
    reserveOnly: true,
  },
];

const isReserveOnlyTerritory = (territoryId, territoriesList = INITIAL_TERRITORIES) => {
  if (territoryId === 'Складський комплекс') return true;
  const found = territoriesList.find((t) => t.id === territoryId || t.name === territoryId);
  return Boolean(found?.reserveOnly);
};

const INITIAL_EQUIPMENT = [
  {
    id: 'eq-1',
    name: 'Частотний перетворювач ПЧ-1 (Конвеєр)',
    invNumber: 'ЕЛ-1042',
    type: 'Електрочастина',
    location: 'Цех №1',
    model: 'Danfoss VLT FC 302 (15 кВт)',
    status: 'В роботі',
    params: [
      { label: 'Напруга живлення', value: '3×380 В, 50 Гц' },
      { label: 'Номінальний струм', value: '32 А' },
      { label: 'Інтерфейс зв’язку', value: 'Modbus RTU (RS-485)' },
    ],
    history: [
      { date: '12.11.2026', desc: 'Чистка радіатора охолодження, перевірка клем', tech: 'Іванов О.' },
      { date: '04.09.2026', desc: 'Заміна вентилятора охолодження', tech: 'Петренко В.' },
    ],
  },
  {
    id: 'eq-2',
    name: 'Датчик тиску пари PT-101',
    invNumber: 'КВП-2015',
    type: 'КВПіА',
    location: 'Котельня',
    model: 'Siemens SITRANS P200 (0–16 бар)',
    status: 'Потребує уваги',
    params: [
      { label: 'Вихідний сигнал', value: '4–20 мА' },
      { label: 'Діапазон вимірювання', value: '0...16 бар' },
      { label: 'Похибка', value: '±0.25%' },
    ],
    history: [
      { date: '18.12.2026', desc: 'Зафіксовано дрейф нуля +0.4 бар', tech: 'Коваленко С.' },
      { date: '01.08.2026', desc: 'Планова повірка в лабораторії', tech: 'Коваленко С.' },
    ],
  },
  {
    id: 'eq-3',
    name: 'ПЛК шафи керування котлом №2',
    invNumber: 'КВП-2004',
    type: 'КВПіА',
    location: 'Котельня',
    model: 'Siemens S7-1200 CPU 1214C',
    status: 'В роботі',
    params: [
      { label: 'Живлення', value: '24 В DC' },
      { label: 'Входи / Виходи', value: '14 DI / 10 DO / 2 AI' },
      { label: 'Мережа', value: 'PROFINET (192.168.10.22)' },
    ],
    history: [
      { date: '10.10.2026', desc: 'Резервне копіювання проєкту та архівів', tech: 'Мельник А.' },
    ],
  },
  {
    id: 'eq-4',
    name: 'Асинхронний двигун насоса Н-3',
    invNumber: 'ЕЛ-1108',
    type: 'Електрочастина',
    location: 'Насосна станція',
    model: 'АІР160M4 (18.5 кВт, 1500 об/хв)',
    status: 'В роботі',
    params: [
      { label: 'Схема з’єднання', value: 'Трикутник (Δ) 380 В' },
      { label: 'Ізоляція', value: 'Клас F, опір > 100 МОм' },
      { label: 'Підшипники', value: '6309-2Z / 6309-2Z' },
    ],
    history: [
      { date: '02.12.2026', desc: 'Замір вібрації та температури підшипників — норма', tech: 'Іванов О.' },
    ],
  },
  {
    id: 'eq-5',
    name: 'Реле захисту та автоматики РЗА-1',
    invNumber: 'ЕЛ-0012',
    type: 'Електрочастина',
    location: 'Підстанція / РУ-10кВ',
    model: 'Schneider Easergy P3U30',
    status: 'В роботі',
    params: [
      { label: 'Оперативний струм', value: '220 В DC' },
      { label: 'Струмові входи', value: '1 А / 5 А' },
      { label: 'Протокол', value: 'IEC 61850 / Modbus TCP' },
    ],
    history: [
      { date: '15.09.2026', desc: 'Перевірка уставок МСЗ та АВР', tech: 'Петренко В.' },
    ],
  },
  {
    id: 'eq-6',
    name: 'Датчик температури та вологості С-1',
    invNumber: 'КВП-3041',
    type: 'КВПіА',
    location: 'Складський комплекс',
    model: 'ОВЕН ПВТ110-Н4',
    status: 'В роботі',
    params: [
      { label: 'Вихід', value: '2 × 4–20 мА / RS-485' },
      { label: 'Температура', value: '-40...+80 °C' },
      { label: 'Вологість', value: '0...100% RH' },
    ],
    history: [
      { date: '20.11.2026', desc: 'Порівняння показів із еталонним термогігрометром', tech: 'Коваленко С.' },
    ],
  },
];

const INITIAL_TICKETS = [
  {
    id: 'TK-101',
    equipmentId: 'eq-2',
    equipmentName: 'Датчик тиску пари PT-101',
    location: 'Котельня',
    type: 'КВПіА',
    description: 'Завищені покази тиску на 0.4 бар відносно контрольного манометра.',
    priority: 'Високий',
    status: 'В роботі',
    approvedBy: 'Полинько М. (M&AVP)',
    assignee: 'Коваленко С.',
    createdAt: '20.12.2026',
  },
  {
    id: 'TK-102',
    equipmentId: 'eq-1',
    equipmentName: 'Частотний перетворювач ПЧ-1 (Конвеєр)',
    location: 'Цех №1',
    type: 'Електрочастина',
    description: 'Періодично з’являється попередження про перегрів радіатора (Alarm 29).',
    priority: 'Середній',
    status: 'В роботі',
    assignee: 'Іванов О.',
    createdAt: '19.12.2026',
  },
  {
    id: 'TK-103',
    equipmentId: 'eq-4',
    equipmentName: 'Асинхронний двигун насоса Н-3',
    location: 'Насосна станція',
    type: 'Електрочастина',
    description: 'Планова протяжка клем у коробці виводів та замір опору ізоляції.',
    priority: 'Низький',
    status: 'Виконано',
    assignee: 'Петренко В.',
    createdAt: '15.12.2026',
  },
];

const KNOWLEDGE_BASE = [
  {
    id: 'kb-8518',
    title: 'Щось для себе',
    category: 'КВПіА',
    desc: 'Погано працює',
    content: 'Поддиоддьтлдлрощлрлкллплплплпллплплпдплпдпдплплплпддпдп',
  },
  {
    id: 'kb-1',
    title: 'Коди помилок Danfoss VLT FC 302',
    category: 'Електрочастина',
    desc: 'Основні аварії (Alarm 14, 16, 29, 34) та порядок їх діагностики.',
    content: 'Alarm 29 — перегрів радіатора. Перевірте вентилятор охолодження та чистоту ребер.',
  },
  {
    id: 'kb-2',
    title: 'Калібрування датчиків 4–20 мА',
    category: 'КВПіА',
    desc: 'Покрокова інструкція перевірки струмової петлі калібратором.',
    content: 'Підключіть калібратор у розрив петлі 24 В DC та перевірте 4 мА (0%) і 20 мА (100%).',
  },
  {
    id: 'kb-3',
    title: 'Таблиця регістрів Modbus RTU (Котельня)',
    category: 'КВПіА',
    desc: 'Адреси параметрів тиску, температури та аварійних бітів ПЛК S7-1200.',
    content: '40001 — тиск пари, 40002 — температура, 00001 — аварія котла.',
  },
  {
    id: 'kb-4',
    title: 'Однолінійна схема РУ-10кВ та АВР',
    category: 'Електрочастина',
    desc: 'Актуальна редакція схеми електропостачання та уставок захисту.',
    content: 'Перевіряйте положення секційника та готовність резервного вводу перед перемиканням.',
  },
];

const INITIAL_SCHEMATICS = [
  {
    id: 'sch-1',
    title: 'Однолінійна схема РУ-10кВ та АВР 0.4 кВ',
    code: 'СХ-ЕЛ-01',
    category: 'Електрочастина',
    location: 'Підстанція / РУ-10кВ',
    folderId: 'fld-all-el',
    revision: 'Ред. 3.2 (2026)',
    url: '',
    notes: 'Секції шин I та II, трансформатори Т-1 / Т-2, логіка АВР та уставки МСЗ.',
  },
  {
    id: 'sch-2',
    title: 'Схема підключення ПЧ-1 (Danfoss VLT FC 302)',
    code: 'СХ-ЕЛ-04',
    category: 'Електрочастина',
    location: 'Цех №1',
    folderId: '',
    revision: 'Ред. 1.5',
    url: '',
    notes: 'Силові клеми U/V/W, дискретний пуск, аналогове завдання 0–10В, RS-485.',
  },
  {
    id: 'sch-3',
    title: 'Функціональна схема КВПіА котла №2',
    code: 'СХ-КВП-02',
    category: 'КВПіА',
    location: 'Котельня',
    folderId: 'fld-kvp',
    revision: 'Ред. 2.1',
    url: '',
    notes: 'Петлі 4–20 мА (PT-101, витратоміри), живлення 24В DC, сигнали аварії на ПЛК.',
  },
  {
    id: 'sch-4',
    title: 'Схема керування насосами Н-1..Н-3',
    code: 'СХ-ЕЛ-07',
    category: 'Електрочастина',
    location: 'Насосна станція',
    folderId: 'fld-motors',
    revision: 'Ред. 1.2',
    url: '',
    notes: 'Автоматична ротація насосів за тиском у колекторі, теплові реле.',
  },
];

const INITIAL_SCHEME_FOLDERS = [
  { id: 'fld-all-el', name: 'Однолінійні схеми', territoryId: 'Підстанція / РУ-10кВ' },
  { id: 'fld-kvp', name: 'КВПіА та автоматика', territoryId: 'Котельня' },
  { id: 'fld-motors', name: 'Приводи та насоси', territoryId: 'Насосна станція' },
];

const INITIAL_RESERVE_EQUIPMENT = [
  {
    id: 'res-1',
    name: 'Датчик тиску пари PT-101 (резерв)',
    invNumber: 'РЗ-КВП-01',
    type: 'КВПіА',
    location: 'Складський комплекс',
    model: 'Siemens SITRANS P200 (0–16 бар)',
    quantity: 2,
    condition: 'Новий',
    notes: 'У заводській упаковці, готовий до заміни на котлі. (Історія бекапу: Котельня)',
  },
  {
    id: 'res-2',
    name: 'Вентилятор охолодження частотника',
    invNumber: 'РЗ-ЕЛ-04',
    type: 'Електрочастина',
    location: 'Складський комплекс',
    model: 'Danfoss 130B2905 (24V DC)',
    quantity: 3,
    condition: 'Новий',
    notes: 'Підходить для ПЧ серії VLT FC 302. (Історія бекапу: Цех №1)',
  },
  {
    id: 'res-3',
    name: 'Модуль дискретних входів DI14',
    invNumber: 'РЗ-КВП-09',
    type: 'КВПіА',
    location: 'Складський комплекс',
    model: 'Siemens SIMATIC S7-1200',
    quantity: 1,
    condition: 'Перевірений',
    notes: 'Зберігається в антистатичному пакеті. (Історія бекапу: Котельня)',
  },
];

const INITIAL_ACTIVITY_LOG = [
  {
    id: 'act-1798092637226-787',
    role: 'admin',
    action: 'Вхід у систему',
    userId: 'u-admin',
    userName: 'Полинько М. (M&AVP)',
    timestamp: '24.12.2026 08:10',
  },
  {
    id: 'act-1798054446083-746',
    role: 'admin',
    action: 'Вхід у систему',
    userId: 'u-admin',
    userName: 'Полинько М. (M&AVP)',
    timestamp: '23.12.2026 21:34',
  },
  {
    id: 'act-1798028777936-528',
    role: 'admin',
    action: 'Підтвердив заявку TK-101',
    userId: 'u-admin',
    userName: 'Полинько М. (M&AVP)',
    timestamp: '23.12.2026 14:26',
  },
];

const DEMO_USERS = [
  {
    id: 'u-admin',
    name: 'Полинько М. (M&AVP)',
    role: 'admin',
    roleLabel: 'Адміністратор / Підтверджувач',
    pin: '1234',
    territoryId: 'Усі',
  },
  {
    id: 'u-engineer',
    name: 'Коваленко С. (Інженер КВПіА)',
    role: 'engineer',
    roleLabel: 'Інженер (заявки, база знань, резерв)',
    pin: '2222',
    territoryId: 'Котельня',
  },
  {
    id: 'u-kvpia',
    name: 'Мельник А. (Слюсар КВПіА)',
    role: 'kvpia',
    roleLabel: 'Слюсар КВПіА (заявки, база знань, резерв)',
    pin: '4444',
    territoryId: 'Котельня',
  },
  {
    id: 'u-electrician',
    name: 'Петренко В. (Електромонтер)',
    role: 'electrician',
    roleLabel: 'Електромонтер (заявки, база знань, резерв)',
    pin: '3333',
    territoryId: 'Цех №1',
  },
  {
    id: 'u-tech',
    name: 'Сидоренко М. (Оператор зміни)',
    role: 'requester',
    roleLabel: 'Заявник (подача заявок)',
    pin: '0000',
    territoryId: 'Цех №1',
  },
];

const getRoleLabel = (role) => {
  if (role === 'admin') return 'Адміністратор / Підтверджувач';
  if (role === 'engineer') return 'Інженер (заявки, база знань, резерв)';
  if (role === 'kvpia') return 'Слюсар КВПіА (заявки, база знань, резерв)';
  if (role === 'electrician') return 'Електромонтер (заявки, база знань, резерв)';
  return 'Заявник (подача заявок)';
};

const formatNow = () => {
  const now = new Date();
  return `${now.toLocaleDateString('uk-UA')} ${now.toLocaleTimeString('uk-UA', {
    hour: '2-digit',
    minute: '2-digit',
  })}`;
};

export default function App() {
  const saved = useMemo(() => loadSavedState(), []);

  const [activeTab, setActiveTab] = useState('dashboard');
  const [currentUser, setCurrentUser] = useState(null);
  const [users, setUsers] = useState(
    Array.isArray(saved?.users) && saved.users.length ? saved.users : DEMO_USERS
  );
  const [activityLog, setActivityLog] = useState(
    Array.isArray(saved?.activityLog) && saved.activityLog.length
      ? saved.activityLog
      : INITIAL_ACTIVITY_LOG
  );
  const [isAdmin, setIsAdmin] = useState(false);
  const [selectedTerritory, setSelectedTerritory] = useState(saved?.selectedTerritory || 'Усі');
  const [territories, setTerritories] = useState(() => {
    const base =
      Array.isArray(saved?.territories) && saved.territories.length
        ? saved.territories
        : INITIAL_TERRITORIES;
    return base.map((t) =>
      t.id === 'Складський комплекс' ? { ...t, reserveOnly: true } : t
    );
  });
  const [equipmentList, setEquipmentList] = useState(
    Array.isArray(saved?.equipmentList) ? saved.equipmentList : INITIAL_EQUIPMENT
  );
  const [reserveList, setReserveList] = useState(
    Array.isArray(saved?.reserveList) ? saved.reserveList : INITIAL_RESERVE_EQUIPMENT
  );
  const [tickets, setTickets] = useState(
    Array.isArray(saved?.tickets) ? saved.tickets : INITIAL_TICKETS
  );
  const [knowledgeBase, setKnowledgeBase] = useState(
    Array.isArray(saved?.knowledgeBase) ? saved.knowledgeBase : KNOWLEDGE_BASE
  );
  const [schematics, setSchematics] = useState(
    Array.isArray(saved?.schematics) && saved.schematics.length
      ? saved.schematics
      : INITIAL_SCHEMATICS
  );
  const [schemeFolders, setSchemeFolders] = useState(
    Array.isArray(saved?.schemeFolders) && saved.schemeFolders.length
      ? saved.schemeFolders
      : INITIAL_SCHEME_FOLDERS
  );
  const [cloudStatus, setCloudStatus] = useState(SUPABASE_ENABLED ? 'connecting' : 'offline');

  const isHydratingFromCloudRef = useRef(false);
  const hasLoadedCloudRef = useRef(false);

  const operationalTerritories = useMemo(
    () => territories.filter((t) => !isReserveOnlyTerritory(t.id, territories)),
    [territories]
  );

  const appendActivity = (user, action) => {
    if (!user) return;
    const entry = {
      id: `act-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      userId: user.id,
      userName: user.name,
      role: user.role,
      action,
      timestamp: formatNow(),
    };
    setActivityLog((prev) => [entry, ...prev].slice(0, 100));
  };

  const applySharedPayload = (payload) => {
    if (!payload || typeof payload !== 'object') return;
    isHydratingFromCloudRef.current = true;
    if (Array.isArray(payload.users) && payload.users.length) setUsers(payload.users);
    if (Array.isArray(payload.activityLog)) setActivityLog(payload.activityLog);
    if (Array.isArray(payload.territories) && payload.territories.length) {
      setTerritories(
        payload.territories.map((t) =>
          t.id === 'Складський комплекс' ? { ...t, reserveOnly: true } : t
        )
      );
    }
    if (Array.isArray(payload.equipmentList)) setEquipmentList(payload.equipmentList);
    if (Array.isArray(payload.reserveList)) setReserveList(payload.reserveList);
    if (Array.isArray(payload.tickets)) setTickets(payload.tickets);
    if (Array.isArray(payload.knowledgeBase)) setKnowledgeBase(payload.knowledgeBase);
    if (Array.isArray(payload.schematics)) setSchematics(payload.schematics);
    if (Array.isArray(payload.schemeFolders) && payload.schemeFolders.length) {
      setSchemeFolders(payload.schemeFolders);
    }
    setTimeout(() => {
      isHydratingFromCloudRef.current = false;
    }, 0);
  };

  useEffect(() => {
    if (!SUPABASE_ENABLED) return;
    let active = true;

    const pull = async () => {
      try {
        const remote = await fetchCloudState();
        if (!active) return;
        if (remote) {
          applySharedPayload(remote);
        }
        setCloudStatus('synced');
        hasLoadedCloudRef.current = true;
      } catch {
        if (active) setCloudStatus('error');
      }
    };

    pull();
    const timer = setInterval(pull, 5000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    const payload = {
      users,
      activityLog,
      territories,
      equipmentList,
      reserveList,
      tickets,
      knowledgeBase,
      schematics,
      schemeFolders,
    };

    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ ...payload, selectedTerritory })
        );
      }
    } catch {
      // Ігноруємо обмеження сховища
    }

    if (!SUPABASE_ENABLED || isHydratingFromCloudRef.current || !hasLoadedCloudRef.current) return;
    const timeout = setTimeout(async () => {
      try {
        const ok = await saveCloudState(payload);
        setCloudStatus(ok ? 'synced' : 'error');
      } catch {
        setCloudStatus('error');
      }
    }, 400);

    return () => clearTimeout(timeout);
  }, [
    selectedTerritory,
    users,
    activityLog,
    territories,
    equipmentList,
    reserveList,
    tickets,
    knowledgeBase,
    schematics,
    schemeFolders,
  ]);

  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('Усі');
  const [selectedEquipment, setSelectedEquipment] = useState(null);

  const [schemeSearch, setSchemeSearch] = useState('');
  const [selectedSchemeFolder, setSelectedSchemeFolder] = useState('Усі');
  const [newFolderName, setNewFolderName] = useState('');
  const [newFolderTerritoryId, setNewFolderTerritoryId] = useState(
    operationalTerritories[0]?.id || INITIAL_TERRITORIES[0].id
  );
  const [selectedScheme, setSelectedScheme] = useState(null);
  const [isSchemeModalOpen, setIsSchemeModalOpen] = useState(false);
  const [newScheme, setNewScheme] = useState({
    title: '',
    code: '',
    category: 'Електрочастина',
    location: operationalTerritories[0]?.id || INITIAL_TERRITORIES[0].id,
    folderId: '',
    revision: 'Ред. 1.0',
    url: '',
    notes: '',
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTicket, setNewTicket] = useState({
    equipmentName: '',
    description: '',
    priority: 'Середній',
    assignee: '',
  });

  const [isTerritoryModalOpen, setIsTerritoryModalOpen] = useState(false);
  const [newTerritory, setNewTerritory] = useState({ name: '', code: '', description: '' });

  const [isEquipmentModalOpen, setIsEquipmentModalOpen] = useState(false);
  const [newEquipment, setNewEquipment] = useState({
    name: '',
    invNumber: '',
    type: 'Електрочастина',
    location: operationalTerritories[0]?.id || INITIAL_TERRITORIES[0].id,
    model: '',
    status: 'В роботі',
  });

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authUserId, setAuthUserId] = useState(DEMO_USERS[0].id);
  const [authPin, setAuthPin] = useState('');
  const [authError, setAuthError] = useState('');
  const [authNotice, setAuthNotice] = useState('');

  const [selectedKnowledge, setSelectedKnowledge] = useState(null);
  const [isKnowledgeModalOpen, setIsKnowledgeModalOpen] = useState(false);
  const [newKnowledge, setNewKnowledge] = useState({
    title: '',
    category: 'Електрочастина',
    desc: '',
    content: '',
  });

  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const [newUserName, setNewUserName] = useState('');
  const [newUserRole, setNewUserRole] = useState('requester');
  const [newUserPin, setNewUserPin] = useState('');
  const [newUserTerritory, setNewUserTerritory] = useState(
    operationalTerritories[0]?.id || INITIAL_TERRITORIES[0].id
  );

  const [editingUserId, setEditingUserId] = useState(null);
  const [editUserName, setEditUserName] = useState('');
  const [editUserRole, setEditUserRole] = useState('requester');
  const [editUserPin, setEditUserPin] = useState('');
  const [editUserTerritory, setEditUserTerritory] = useState(
    operationalTerritories[0]?.id || INITIAL_TERRITORIES[0].id
  );

  const [isReserveModalOpen, setIsReserveModalOpen] = useState(false);
  const [newReserveItem, setNewReserveItem] = useState({
    name: '',
    invNumber: '',
    type: 'Електрочастина',
    location: 'Складський комплекс',
    model: '',
    quantity: 1,
    condition: 'Новий',
    notes: '',
  });

  const [territoryError, setTerritoryError] = useState('');
  const [importError, setImportError] = useState('');

  const isAdminActive = Boolean(isAdmin && currentUser?.role === 'admin');
  const isTerritoryLockedUser = Boolean(currentUser && currentUser.role !== 'admin');
  const userTerritoryId =
    currentUser && currentUser.role !== 'admin'
      ? currentUser.territoryId || operationalTerritories[0]?.id || 'Усі'
      : 'Усі';
  const effectiveTerritory = isTerritoryLockedUser ? userTerritoryId : selectedTerritory;

  const canViewTerritories = Boolean(currentUser && currentUser.role === 'admin');
  const canViewSchemes = Boolean(currentUser && currentUser.role !== 'requester');
  const canViewReserve = Boolean(
    currentUser && ['admin', 'engineer', 'kvpia', 'electrician'].includes(currentUser.role)
  );
  const canViewKnowledge = Boolean(
    currentUser && ['admin', 'engineer', 'kvpia', 'electrician'].includes(currentUser.role)
  );
  const canManageReserve = isAdminActive;
  const canApproveTickets = Boolean(
    currentUser && (currentUser.role === 'admin' || currentUser.role === 'engineer' || isAdmin)
  );
  const [approvingTicketId, setApprovingTicketId] = useState(null);
  const [approveType, setApproveType] = useState('Електромонтер');
  const [approveAssignee, setApproveAssignee] = useState('');
  const [approveError, setApproveError] = useState('');

  useEffect(() => {
    if (!currentUser) {
      setIsAdmin(false);
      setActiveTab('dashboard');
      return;
    }
    if (currentUser.role !== 'admin') {
      setIsAdmin(false);
    }
    if (isTerritoryLockedUser && selectedTerritory !== userTerritoryId) {
      setSelectedTerritory(userTerritoryId);
    }
    if (activeTab === 'territories' && !canViewTerritories) {
      setActiveTab('dashboard');
    }
    if (activeTab === 'schemes' && !canViewSchemes) {
      setActiveTab('dashboard');
    }
    if (activeTab === 'reserve' && !canViewReserve) {
      setActiveTab('dashboard');
    }
    if (activeTab === 'knowledge' && !canViewKnowledge) {
      setActiveTab('dashboard');
    }
  }, [
    currentUser,
    activeTab,
    canViewTerritories,
    canViewSchemes,
    canViewReserve,
    canViewKnowledge,
    isTerritoryLockedUser,
    userTerritoryId,
    selectedTerritory,
  ]);

  const visibleEquipment = useMemo(() => {
    if (effectiveTerritory === 'Усі') {
      return equipmentList.filter((eq) => !isReserveOnlyTerritory(eq.location, territories));
    }
    if (isReserveOnlyTerritory(effectiveTerritory, territories)) return [];
    return equipmentList.filter((eq) => eq.location === effectiveTerritory);
  }, [equipmentList, effectiveTerritory, territories]);

  const visibleTickets = useMemo(() => {
    if (effectiveTerritory === 'Усі') return tickets;
    return tickets.filter((tk) => tk.location === effectiveTerritory);
  }, [tickets, effectiveTerritory]);

  const visibleReserve = useMemo(() => {
    if (effectiveTerritory === 'Усі') return reserveList;
    return reserveList.filter(
      (item) =>
        item.location === effectiveTerritory ||
        isReserveOnlyTerritory(item.location, territories)
    );
  }, [reserveList, effectiveTerritory, territories]);

  const visibleSchemeFolders = useMemo(() => {
    if (effectiveTerritory === 'Усі') return schemeFolders;
    return schemeFolders.filter((f) => f.territoryId === effectiveTerritory);
  }, [schemeFolders, effectiveTerritory]);

  const visibleSchematicsByTerritory = useMemo(() => {
    if (effectiveTerritory === 'Усі') {
      return schematics.filter((s) => !isReserveOnlyTerritory(s.location, territories));
    }
    return schematics.filter((s) => s.location === effectiveTerritory);
  }, [schematics, effectiveTerritory, territories]);

  const filteredSchematics = useMemo(() => {
    const q = schemeSearch.trim().toLowerCase();
    return visibleSchematicsByTerritory.filter((s) => {
      const matchesFolder =
        selectedSchemeFolder === 'Усі' ||
        (selectedSchemeFolder === 'none' ? !s.folderId : s.folderId === selectedSchemeFolder);
      const matchesQ =
        !q ||
        s.title.toLowerCase().includes(q) ||
        s.code.toLowerCase().includes(q) ||
        s.notes.toLowerCase().includes(q);
      return matchesFolder && matchesQ;
    });
  }, [visibleSchematicsByTerritory, selectedSchemeFolder, schemeSearch]);

  useEffect(() => {
    if (effectiveTerritory !== 'Усі' && !isReserveOnlyTerritory(effectiveTerritory, territories)) {
      setNewFolderTerritoryId(effectiveTerritory);
    } else if (!operationalTerritories.some((t) => t.id === newFolderTerritoryId)) {
      setNewFolderTerritoryId(operationalTerritories[0]?.id || '');
    }
    if (
      selectedSchemeFolder !== 'Усі' &&
      selectedSchemeFolder !== 'none' &&
      !visibleSchemeFolders.some((f) => f.id === selectedSchemeFolder)
    ) {
      setSelectedSchemeFolder('Усі');
    }
  }, [
    effectiveTerritory,
    territories,
    operationalTerritories,
    newFolderTerritoryId,
    selectedSchemeFolder,
    visibleSchemeFolders,
  ]);

  const filteredEquipment = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return visibleEquipment.filter((eq) => {
      const matchesType = typeFilter === 'Усі' || eq.type === typeFilter;
      const matchesQuery =
        !query ||
        eq.name.toLowerCase().includes(query) ||
        eq.invNumber.toLowerCase().includes(query) ||
        eq.model.toLowerCase().includes(query);
      return matchesType && matchesQuery;
    });
  }, [visibleEquipment, typeFilter, searchQuery]);

  const stats = useMemo(() => {
    const openTickets = visibleTickets.filter((tk) => tk.status !== 'Виконано').length;
    const criticalTickets = visibleTickets.filter(
      (tk) => tk.priority === 'Високий' && tk.status !== 'Виконано'
    ).length;
    const mediumTickets = visibleTickets.filter(
      (tk) => tk.priority === 'Середній' && tk.status !== 'Виконано'
    ).length;
    const lowTickets = visibleTickets.filter(
      (tk) => tk.priority === 'Низький' && tk.status !== 'Виконано'
    ).length;
    return { openTickets, criticalTickets, mediumTickets, lowTickets };
  }, [visibleTickets]);

  const handleExportJson = () => {
    const payload = {
      users,
      activityLog,
      territories,
      equipmentList,
      reserveList,
      tickets,
      knowledgeBase,
      schematics,
      schemeFolders,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mavp-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (e) => {
    const file = e.target.files?.[0];
    if (!file || !isAdminActive) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        applySharedPayload(JSON.parse(String(reader.result || '{}')));
        setImportError('');
      } catch {
        setImportError('Некоректний JSON-файл.');
      }
    };
    reader.readAsText(file);
  };

  const openAuthForSwitch = (notice = '') => {
    setAuthError('');
    setAuthNotice(notice);
    setAuthPin('');
    setEditingUserId(null);
    setIsAddUserOpen(false);
    setIsAuthModalOpen(true);
  };

  const openCreateTicketModal = (eqId) => {
    if (!currentUser) {
      openAuthForSwitch('Увійдіть у свій обліковий запис, щоб подати заявку.');
      return;
    }
    const foundEq = eqId ? equipmentList.find((item) => item.id === eqId) : null;
    setNewTicket({
      equipmentName: foundEq ? foundEq.name : '',
      description: '',
      priority: 'Середній',
      assignee: '',
    });
    setIsModalOpen(true);
  };

  const handleCreateTicket = (e) => {
    e.preventDefault();
    if (!currentUser || !newTicket.equipmentName.trim() || !newTicket.description.trim()) return;
    const fallbackLoc = isTerritoryLockedUser
      ? userTerritoryId
      : effectiveTerritory !== 'Усі' && !isReserveOnlyTerritory(effectiveTerritory, territories)
      ? effectiveTerritory
      : operationalTerritories[0]?.id || '';
    const created = {
      id: `TK-${Math.floor(104 + Math.random() * 890)}`,
      equipmentId: '',
      equipmentName: newTicket.equipmentName.trim(),
      location: fallbackLoc,
      type: 'Електрочастина',
      description: newTicket.description.trim(),
      priority: newTicket.priority,
      status: 'Нова',
      approvedBy: null,
      author: currentUser.name,
      assignee: newTicket.assignee,
      createdAt: new Date().toLocaleDateString('uk-UA'),
    };
    setTickets((prev) => [created, ...prev]);
    appendActivity(currentUser, `Створив заявку ${created.id}`);
    setIsModalOpen(false);
    setActiveTab('tickets');
  };

  const handleStatusChange = (ticketId, nextStatus) => {
    if (!canApproveTickets) return;
    setTickets((prev) =>
      prev.map((tk) =>
        tk.id === ticketId
          ? {
              ...tk,
              status: nextStatus,
              approvedBy: nextStatus === 'Виконано' ? currentUser?.name || 'Адмін' : tk.approvedBy,
            }
          : tk
      )
    );
    appendActivity(currentUser, `Змінив статус ${ticketId} на «${nextStatus}»`);
  };

  const handleApproveTicket = (ticketId) => {
    if (!canApproveTickets) return;
    const target = tickets.find((tk) => tk.id === ticketId);
    if (!target) return;
    setApprovingTicketId(ticketId);
    setApproveType(
      target.type === 'Слюсар КВПіА' || target.type === 'КВПіА'
        ? 'Слюсар КВПіА'
        : target.type === 'Інженер'
        ? 'Інженер'
        : 'Електромонтер'
    );
    setApproveAssignee(target.assignee || '');
    setApproveError('');
  };

  const handleConfirmApproveTicket = (e) => {
    e.preventDefault();
    if (!canApproveTickets || !approvingTicketId) return;
    if (!approveAssignee.trim()) {
      setApproveError('Оберіть виконавця.');
      return;
    }
    setTickets((prev) =>
      prev.map((tk) =>
        tk.id === approvingTicketId
          ? {
              ...tk,
              type: approveType,
              assignee: approveAssignee.trim(),
              status: 'В роботі',
              approvedBy: currentUser?.name || 'Інженер / Адмін',
            }
          : tk
      )
    );
    appendActivity(
      currentUser,
      `Підтвердив заявку ${approvingTicketId} (${approveType}) та призначив: ${approveAssignee.trim()}`
    );
    setApprovingTicketId(null);
    setApproveAssignee('');
    setApproveError('');
  };

  const handleLogin = (e) => {
    e.preventDefault();
    const user = users.find((u) => u.id === authUserId);
    if (!user) return;
    if (authPin.trim() !== user.pin) {
      setAuthError(`Невірний PIN-код. Підказка для демо: ${user.pin}`);
      return;
    }
    setCurrentUser(user);
    setIsAdmin(user.role === 'admin');
    if (user.role !== 'admin') {
      setSelectedTerritory(user.territoryId || operationalTerritories[0]?.id || 'Усі');
    }
    appendActivity(user, 'Вхід у систему');
    setAuthPin('');
    setAuthError('');
    setAuthNotice('');
    setEditingUserId(null);
    setIsAddUserOpen(false);
    setIsAuthModalOpen(false);
  };

  const handleLogout = () => {
    if (currentUser) {
      appendActivity(currentUser, 'Вихід із системи');
    }
    setSelectedEquipment(null);
    setSelectedKnowledge(null);
    setSelectedScheme(null);
    setIsModalOpen(false);
    setIsTerritoryModalOpen(false);
    setIsEquipmentModalOpen(false);
    setIsKnowledgeModalOpen(false);
    setIsSchemeModalOpen(false);
    setIsReserveModalOpen(false);
    setEditingUserId(null);
    setIsAddUserOpen(false);
    setIsAdmin(false);
    setCurrentUser(null);
    setActiveTab('dashboard');
    setAuthPin('');
    setAuthError('');
    setAuthNotice('');
    setIsAuthModalOpen(false);
  };

  const handleAddUser = (e) => {
    e.preventDefault();
    if (!isAdminActive) return;
    const trimmedName = newUserName.trim();
    const trimmedPin = newUserPin.trim();
    if (!trimmedName || trimmedPin.length < 4) {
      setAuthError('Вкажіть ПІБ/посаду та PIN-код (мінімум 4 символи).');
      return;
    }
    const territoryId =
      newUserRole === 'admin'
        ? 'Усі'
        : newUserTerritory || operationalTerritories[0]?.id || 'Усі';
    const createdUser = {
      id: `u-${Date.now().toString().slice(-5)}`,
      name: trimmedName,
      role: newUserRole,
      roleLabel: getRoleLabel(newUserRole),
      pin: trimmedPin,
      territoryId,
    };
    setUsers((prev) => [...prev, createdUser]);
    appendActivity(currentUser, `Додав користувача «${createdUser.name}» (${territoryId})`);
    setAuthUserId(createdUser.id);
    setNewUserName('');
    setNewUserPin('');
    setNewUserRole('requester');
    setNewUserTerritory(operationalTerritories[0]?.id || 'Усі');
    setAuthError('');
    setAuthNotice(`Користувача «${createdUser.name}» додано (PIN: ${createdUser.pin}).`);
    setIsAddUserOpen(false);
  };

  const handleStartEditUser = (user) => {
    if (!isAdminActive) return;
    setAuthError('');
    setAuthNotice('');
    setEditingUserId(user.id);
    setEditUserName(user.name);
    setEditUserRole(user.role);
    setEditUserPin(user.pin);
    setEditUserTerritory(user.territoryId || operationalTerritories[0]?.id || 'Усі');
  };

  const handleSaveEditUser = (e) => {
    e.preventDefault();
    if (!isAdminActive) return;
    const trimmedName = editUserName.trim();
    const trimmedPin = editUserPin.trim();
    if (!trimmedName || trimmedPin.length < 4) {
      setAuthError('Вкажіть ПІБ/посаду та PIN-код (мінімум 4 символи).');
      return;
    }
    const adminCount = users.filter((u) => u.role === 'admin').length;
    const targetUser = users.find((u) => u.id === editingUserId);
    if (targetUser?.role === 'admin' && editUserRole !== 'admin' && adminCount <= 1) {
      setAuthError('Неможливо забрати роль адміністратора в останнього адміна.');
      return;
    }
    const updatedRoleLabel = getRoleLabel(editUserRole);
    const territoryId =
      editUserRole === 'admin'
        ? 'Усі'
        : editUserTerritory || operationalTerritories[0]?.id || 'Усі';
    setUsers((prev) =>
      prev.map((u) =>
        u.id === editingUserId
          ? {
              ...u,
              name: trimmedName,
              role: editUserRole,
              roleLabel: updatedRoleLabel,
              pin: trimmedPin,
              territoryId,
            }
          : u
      )
    );
    if (currentUser?.id === editingUserId) {
      setCurrentUser((prev) =>
        prev
          ? {
              ...prev,
              name: trimmedName,
              role: editUserRole,
              roleLabel: updatedRoleLabel,
              pin: trimmedPin,
              territoryId,
            }
          : prev
      );
      if (editUserRole !== 'admin') setIsAdmin(false);
    }
    appendActivity(currentUser, `Оновив акаунт «${trimmedName}»`);
    setEditingUserId(null);
    setAuthError('');
    setAuthNotice(`Дані користувача «${trimmedName}» оновлено.`);
  };

  const handleDeleteUser = (userId) => {
    if (!isAdminActive) return;
    const target = users.find((u) => u.id === userId);
    if (!target) return;
    if (users.length <= 1) {
      setAuthError('Неможливо видалити єдиного користувача в системі.');
      return;
    }
    const adminCount = users.filter((u) => u.role === 'admin').length;
    if (target.role === 'admin' && adminCount <= 1) {
      setAuthError('Неможливо видалити останнього адміністратора.');
      return;
    }
    const remaining = users.filter((u) => u.id !== userId);
    setUsers(remaining);
    appendActivity(currentUser, `Видалив користувача «${target.name}»`);
    if (authUserId === userId) setAuthUserId(remaining[0].id);
    if (editingUserId === userId) setEditingUserId(null);
    if (currentUser?.id === userId) {
      handleLogout();
      return;
    }
    setAuthError('');
    setAuthNotice(`Користувача «${target.name}» видалено.`);
  };

  const handleCreateTerritory = (e) => {
    e.preventDefault();
    if (!isAdminActive || !newTerritory.name.trim()) return;
    const id = newTerritory.name.trim();
    const created = {
      id,
      name: id,
      code: newTerritory.code.trim() || `ТР-0${territories.length + 1}`,
      description: newTerritory.description.trim() || 'Виробнича дільниця / об’єкт підприємства.',
      reserveOnly: false,
    };
    setTerritories((prev) => [...prev, created]);
    setNewTerritory({ name: '', code: '', description: '' });
    setIsTerritoryModalOpen(false);
  };

  const handleDeleteTerritory = (e, territoryId) => {
    e.stopPropagation();
    if (!isAdminActive) return;
    if (isReserveOnlyTerritory(territoryId, territories)) {
      setTerritoryError('Складський комплекс є зоною резерву і не може бути видалений.');
      return;
    }
    const hasEquipment = equipmentList.some((eq) => eq.location === territoryId);
    const hasTickets = tickets.some((tk) => tk.location === territoryId);
    if (hasEquipment || hasTickets) {
      setTerritoryError(
        `Неможливо видалити «${territoryId}»: до неї прив’язане обладнання або заявки.`
      );
      return;
    }
    setTerritoryError('');
    setTerritories((prev) => prev.filter((t) => t.id !== territoryId));
    if (selectedTerritory === territoryId) setSelectedTerritory('Усі');
  };

  const handleCreateEquipment = (e) => {
    e.preventDefault();
    if (!isAdminActive || !newEquipment.name.trim()) return;
    const loc = isReserveOnlyTerritory(newEquipment.location, territories)
      ? operationalTerritories[0]?.id || ''
      : newEquipment.location;
    const created = {
      id: `eq-${Date.now().toString().slice(-4)}`,
      name: newEquipment.name.trim(),
      invNumber:
        newEquipment.invNumber.trim() ||
        `${newEquipment.type === 'КВПіА' ? 'КВП' : 'ЕЛ'}-${Math.floor(1000 + Math.random() * 9000)}`,
      type: newEquipment.type,
      location: loc,
      model: newEquipment.model.trim() || 'Модель не вказана',
      status: newEquipment.status,
      params: [
        { label: 'Статус', value: newEquipment.status },
        { label: 'Тип обліку', value: newEquipment.type },
      ],
      history: [
        {
          date: new Date().toLocaleDateString('uk-UA'),
          desc: 'Додано до реєстру (Адміністратор)',
          tech: currentUser?.name || 'Адмін',
        },
      ],
    };
    setEquipmentList((prev) => [created, ...prev]);
    setNewEquipment({
      name: '',
      invNumber: '',
      type: 'Електрочастина',
      location: operationalTerritories[0]?.id || '',
      model: '',
      status: 'В роботі',
    });
    setIsEquipmentModalOpen(false);
  };

  const handleCreateKnowledge = (e) => {
    e.preventDefault();
    if (!isAdminActive || !newKnowledge.title.trim()) return;
    const created = {
      id: `kb-${Date.now().toString().slice(-4)}`,
      title: newKnowledge.title.trim(),
      category: newKnowledge.category,
      desc: newKnowledge.desc.trim() || 'Інструкція / технічна довідка.',
      content: newKnowledge.content.trim() || 'Детальний текст інструкції ще не заповнено.',
    };
    setKnowledgeBase((prev) => [created, ...prev]);
    setNewKnowledge({ title: '', category: 'Електрочастина', desc: '', content: '' });
    setIsKnowledgeModalOpen(false);
  };

  const handleCreateScheme = (e) => {
    e.preventDefault();
    if (!isAdminActive || !newScheme.title.trim()) return;
    const loc = isReserveOnlyTerritory(newScheme.location, territories)
      ? operationalTerritories[0]?.id || ''
      : newScheme.location;
    const created = {
      id: `sch-${Date.now().toString().slice(-4)}`,
      title: newScheme.title.trim(),
      code:
        newScheme.code.trim() ||
        `СХ-${newScheme.category === 'КВПіА' ? 'КВП' : 'ЕЛ'}-${Math.floor(10 + Math.random() * 89)}`,
      category: newScheme.category,
      location: loc,
      folderId: newScheme.folderId || '',
      revision: newScheme.revision.trim() || 'Ред. 1.0',
      url: newScheme.url.trim(),
      notes: newScheme.notes.trim() || 'Технічна схема об’єкта.',
    };
    setSchematics((prev) => [created, ...prev]);
    appendActivity(currentUser, `Додав схему «${created.title}»`);
    setNewScheme({
      title: '',
      code: '',
      category: 'Електрочастина',
      location: operationalTerritories[0]?.id || '',
      folderId: '',
      revision: 'Ред. 1.0',
      url: '',
      notes: '',
    });
    setIsSchemeModalOpen(false);
  };

  const handleCreateSchemeFolder = (e) => {
    e.preventDefault();
    if (!isAdminActive || !newFolderName.trim()) return;
    const targetTerritory =
      effectiveTerritory !== 'Усі' && !isReserveOnlyTerritory(effectiveTerritory, territories)
        ? effectiveTerritory
        : newFolderTerritoryId || operationalTerritories[0]?.id || '';
    if (!targetTerritory) return;
    const folder = {
      id: `fld-${Date.now().toString().slice(-4)}`,
      name: newFolderName.trim(),
      territoryId: targetTerritory,
    };
    setSchemeFolders((prev) => [...prev, folder]);
    setSelectedSchemeFolder(folder.id);
    setNewScheme((prev) => ({
      ...prev,
      location: targetTerritory,
      folderId: folder.id,
    }));
    appendActivity(currentUser, `Створив папку схем «${folder.name}» (${targetTerritory})`);
    setNewFolderName('');
  };

  const handleDeleteSchemeFolder = (folderId) => {
    if (!isAdminActive) return;
    setSchemeFolders((prev) => prev.filter((f) => f.id !== folderId));
    setSchematics((prev) =>
      prev.map((s) => (s.folderId === folderId ? { ...s, folderId: '' } : s))
    );
    if (selectedSchemeFolder === folderId) setSelectedSchemeFolder('Усі');
  };

  const handleCreateReserveItem = (e) => {
    e.preventDefault();
    if (!isAdminActive || !newReserveItem.name.trim()) return;
    const qty = Math.max(1, Number(newReserveItem.quantity) || 1);
    const created = {
      id: `res-${Date.now().toString().slice(-4)}`,
      name: newReserveItem.name.trim(),
      invNumber:
        newReserveItem.invNumber.trim() ||
        `РЗ-${newReserveItem.type === 'КВПіА' ? 'КВП' : 'ЕЛ'}-${Math.floor(10 + Math.random() * 89)}`,
      type: newReserveItem.type,
      location: 'Складський комплекс',
      model: newReserveItem.model.trim() || 'Модель не вказана',
      quantity: qty,
      condition: newReserveItem.condition,
      notes: newReserveItem.notes.trim() || 'Резервна одиниця на складі.',
    };
    setReserveList((prev) => [created, ...prev]);
    setNewReserveItem({
      name: '',
      invNumber: '',
      type: 'Електрочастина',
      location: 'Складський комплекс',
      model: '',
      quantity: 1,
      condition: 'Новий',
      notes: '',
    });
    setIsReserveModalOpen(false);
  };

  const handleAdjustReserveQty = (itemId, delta) => {
    if (!isAdminActive) return;
    setReserveList((prev) =>
      prev
        .map((item) =>
          item.id === itemId ? { ...item, quantity: Math.max(0, item.quantity + delta) } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleIssueReserveToEquipment = (itemId) => {
    if (!isAdminActive) return;
    const item = reserveList.find((r) => r.id === itemId);
    if (!item || item.quantity <= 0) return;
    const targetLoc =
      effectiveTerritory !== 'Усі' && !isReserveOnlyTerritory(effectiveTerritory, territories)
        ? effectiveTerritory
        : operationalTerritories[0]?.id || 'Цех №1';
    const promotedEquipment = {
      id: `eq-${Date.now().toString().slice(-4)}`,
      name: item.name.replace(/\s*\(резерв\)\s*$/i, ''),
      invNumber: item.invNumber,
      type: item.type,
      location: targetLoc,
      model: item.model,
      status: 'В роботі',
      params: [
        { label: 'Стан при видачі', value: item.condition },
        { label: 'Джерело', value: 'Складський комплекс (резерв)' },
      ],
      history: [
        {
          date: new Date().toLocaleDateString('uk-UA'),
          desc: `Видано зі Складського комплексу (${item.notes || 'без приміток'})`,
          tech: currentUser?.name || 'Адмін',
        },
      ],
    };
    setEquipmentList((prev) => [promotedEquipment, ...prev]);
    setReserveList((prev) =>
      prev
        .map((r) => (r.id === itemId ? { ...r, quantity: r.quantity - 1 } : r))
        .filter((r) => r.quantity > 0)
    );
  };

  const navItems = useMemo(() => {
    const base = [{ id: 'dashboard', label: 'Дашборд', icon: LayoutDashboard }];
    if (canViewTerritories) {
      base.push({ id: 'territories', label: 'Території', icon: MapPin });
    }
    if (canViewReserve) {
      base.push({
        id: 'reserve',
        label: 'Резерв',
        icon: PackageCheck,
        badge: visibleReserve.reduce((acc, item) => acc + item.quantity, 0),
      });
    }
    base.push({ id: 'tickets', label: 'Заявки', icon: ClipboardList, badge: stats.openTickets });
    if (canViewSchemes) {
      base.push({ id: 'schemes', label: 'Схеми', icon: Layers, badge: filteredSchematics.length });
    }
    if (canViewKnowledge) {
      base.push({ id: 'knowledge', label: 'База знань', icon: BookOpen });
    }
    return base;
  }, [
    canViewTerritories,
    canViewReserve,
    visibleReserve,
    stats.openTickets,
    canViewSchemes,
    filteredSchematics.length,
    canViewKnowledge,
  ]);

  const priorityBadge = (priority) => {
    if (priority === 'Високий') return 'bg-rose-50 text-rose-700 border-rose-200';
    if (priority === 'Середній') return 'bg-amber-50 text-amber-700 border-amber-200';
    return 'bg-slate-100 text-slate-600 border-slate-200';
  };

  const statusBadge = (status) => {
    if (status === 'Виконано') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (status === 'В роботі') return 'bg-blue-50 text-blue-700 border-blue-200';
    return 'bg-amber-50 text-amber-700 border-amber-200';
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 flex items-center justify-center p-4">
        <form
          onSubmit={handleLogin}
          className="bg-white rounded-2xl max-w-md w-full shadow-lg border border-slate-200 overflow-hidden"
        >
          <div className="p-6 border-b border-slate-100 flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-indigo-600 to-emerald-600 flex items-center justify-center text-white shadow-sm">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-bold text-slate-900 text-lg leading-tight">M&AVP</h1>
              <p className="text-xs text-slate-500">Вхід у обліковий запис обов’язковий</p>
            </div>
          </div>

          <div className="p-6 space-y-4">
            {authError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700">
                {authError}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Оберіть обліковий запис
              </label>
              <select
                value={authUserId}
                onChange={(e) => {
                  setAuthUserId(e.target.value);
                  setAuthError('');
                }}
                className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl bg-white"
              >
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} — {u.roleLabel}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                PIN-код доступу *
              </label>
              <input
                type="password"
                required
                autoFocus
                placeholder="Введіть PIN-код"
                value={authPin}
                onChange={(e) => setAuthPin(e.target.value)}
                className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
              <p className="text-[11px] text-slate-400 mt-1.5">
                Демо-PIN: <b>Адмін</b> <code>1234</code>, <b>Інженер</b> <code>2222</code>,{' '}
                <b>Електромонтер</b> <code>3333</code>, <b>Заявник</b> <code>0000</code>.
              </p>
            </div>
          </div>

          <div className="p-5 bg-slate-50 border-t border-slate-100 flex justify-end">
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-sm"
            >
              <LogIn className="w-4 h-4" /> Увійти в систему
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col md:flex-row">
      {/* Бокове меню (ПК) */}
      <aside className="hidden md:flex md:w-72 md:flex-col md:shrink-0 bg-white border-r border-slate-200 p-4 justify-between sticky top-0 h-screen overflow-y-auto">
        <div className="space-y-5">
          <div className="flex items-center gap-3 px-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-emerald-600 flex items-center justify-center text-white shadow-sm">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-bold text-slate-900 text-base leading-tight">M&AVP</h1>
              <p className="text-[11px] text-slate-500">Електро • КВПіА • ТОіР</p>
            </div>
          </div>

          <div
            className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-medium flex items-center gap-1.5 ${
              SUPABASE_ENABLED && cloudStatus === 'synced'
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : SUPABASE_ENABLED && cloudStatus === 'error'
                ? 'bg-rose-50 text-rose-700 border-rose-200'
                : 'bg-slate-50 text-slate-600 border-slate-200'
            }`}
          >
            {SUPABASE_ENABLED ? (
              <Cloud className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <CloudOff className="w-3.5 h-3.5 shrink-0" />
            )}
            <span className="truncate">
              {SUPABASE_ENABLED
                ? `Supabase: ${
                    cloudStatus === 'synced'
                      ? 'підключено'
                      : cloudStatus === 'error'
                      ? 'помилка'
                      : 'з’єднання...'
                  }`
                : 'Локальний режим'}
            </span>
          </div>

          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 space-y-1.5">
            <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-indigo-600" /> Територія
            </label>
            {isTerritoryLockedUser ? (
              <div className="w-full px-2.5 py-2 text-xs font-semibold bg-slate-100 border border-slate-200 rounded-lg text-slate-700">
                {userTerritoryId} (закріплена)
              </div>
            ) : (
              <select
                value={selectedTerritory}
                onChange={(e) => setSelectedTerritory(e.target.value)}
                className="w-full px-2.5 py-2 text-xs font-semibold bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 text-slate-800"
              >
                <option value="Усі">Усі території</option>
                {operationalTerritories.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            )}
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                    active
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </span>
                  {typeof item.badge === 'number' && item.badge > 0 && (
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-indigo-600 text-white">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2.5 pt-4 border-t border-slate-100">
          <div className="flex items-center justify-between gap-2 px-2 py-1.5 rounded-xl bg-slate-50 border border-slate-200/80">
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-800 truncate">{currentUser.name}</p>
              <p className="text-[10px] text-slate-500 truncate">{currentUser.roleLabel}</p>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => openAuthForSwitch('Оберіть інший обліковий запис для входу.')}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white border border-slate-200 text-slate-700 text-[11px] font-semibold hover:bg-slate-100"
                title="Змінити користувача"
              >
                Змінити
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white border border-slate-200 text-slate-600 text-[11px] font-semibold hover:bg-slate-100"
                title="Вийти"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {currentUser.role === 'admin' && (
            <>
              <button
                type="button"
                onClick={() => setIsAdmin((prev) => !prev)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-colors border ${
                  isAdmin
                    ? 'bg-amber-50 text-amber-800 border-amber-200'
                    : 'bg-slate-50 text-slate-600 border-slate-200'
                }`}
              >
                <span className="flex items-center gap-1.5">
                  {isAdmin ? (
                    <ShieldCheck className="w-4 h-4 text-amber-600" />
                  ) : (
                    <Shield className="w-4 h-4 text-slate-400" />
                  )}
                  Режим Адміна: {isAdmin ? 'УВІМК' : 'ВИМК'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  openAuthForSwitch('');
                  setIsAddUserOpen(true);
                }}
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-colors border bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100"
              >
                <span className="flex items-center gap-1.5">
                  <UserPlus className="w-4 h-4" />
                  Додати користувача ({users.length})
                </span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>

              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={handleExportJson}
                  className="px-2 py-1.5 rounded-lg border border-slate-200 bg-white text-[11px] font-semibold text-slate-700 hover:bg-slate-50 flex items-center justify-center gap-1"
                >
                  <Download className="w-3.5 h-3.5" /> Експорт
                </button>
                <label className="px-2 py-1.5 rounded-lg border border-slate-200 bg-white text-[11px] font-semibold text-slate-700 hover:bg-slate-50 flex items-center justify-center gap-1 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" /> Імпорт
                  <input
                    type="file"
                    accept="application/json"
                    onChange={handleImportJson}
                    className="hidden"
                  />
                </label>
              </div>
            </>
          )}

          <button
            type="button"
            onClick={() => openCreateTicketModal()}
            className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold py-2.5 px-4 rounded-xl shadow-sm transition-colors"
          >
            <Plus className="w-4 h-4" />
            Нова заявка
          </button>
        </div>
      </aside>

      {/* Мобільна шапка */}
      <header className="md:hidden sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-slate-200 px-4 py-3 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-600 to-emerald-600 flex items-center justify-center text-white shrink-0">
              <Settings className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="font-bold text-slate-900 text-sm block leading-tight">M&AVP</span>
              <span
                className={`inline-flex items-center gap-1 text-[10px] font-medium ${
                  SUPABASE_ENABLED && cloudStatus === 'synced'
                    ? 'text-emerald-600'
                    : SUPABASE_ENABLED && cloudStatus === 'error'
                    ? 'text-rose-600'
                    : 'text-slate-400'
                }`}
              >
                {SUPABASE_ENABLED ? (
                  <Cloud className="w-3 h-3" />
                ) : (
                  <CloudOff className="w-3 h-3" />
                )}
                {SUPABASE_ENABLED
                  ? cloudStatus === 'synced'
                    ? 'БД: ОК'
                    : cloudStatus === 'error'
                    ? 'БД: помилка'
                    : 'БД: ...'
                  : 'Локально'}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => openAuthForSwitch('Оберіть обліковий запис для входу.')}
              className="px-2 py-1.5 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 border-emerald-200"
              title="Змінити користувача"
            >
              <LogIn className="w-3.5 h-3.5" />
              {currentUser.role === 'admin' ? 'Адмін' : 'Вхід'}
            </button>
            <button
              onClick={handleLogout}
              className="p-1.5 rounded-lg border bg-slate-50 text-slate-600 border-slate-200"
              title="Вийти"
            >
              <LogOut className="w-4 h-4" />
            </button>
            {currentUser.role === 'admin' && (
              <button
                onClick={() => setIsAdmin((prev) => !prev)}
                className={`p-1.5 rounded-lg border ${
                  isAdmin
                    ? 'bg-amber-50 text-amber-700 border-amber-200'
                    : 'bg-slate-50 text-slate-500 border-slate-200'
                }`}
                title={isAdmin ? 'Адмін-режим увімкнено' : 'Увімкнути адмін-режим'}
              >
                {isAdmin ? <ShieldCheck className="w-4 h-4" /> : <Shield className="w-4 h-4" />}
              </button>
            )}
            <button
              onClick={() => openCreateTicketModal()}
              className="flex items-center gap-1 bg-indigo-600 text-white text-xs font-semibold px-3 py-1.5 rounded-lg shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              Заявка
            </button>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <MapPin className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
          {isTerritoryLockedUser ? (
            <div className="w-full px-2.5 py-1.5 text-xs font-medium bg-slate-100 border border-slate-200 rounded-lg text-slate-700">
              {userTerritoryId} (закріплена)
            </div>
          ) : (
            <select
              value={selectedTerritory}
              onChange={(e) => setSelectedTerritory(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 text-slate-800"
            >
              <option value="Усі">Усі території</option>
              {operationalTerritories.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          )}
        </div>
      </header>

      {/* Основний контент */}
      <main className="flex-1 p-4 md:p-8 pb-24 md:pb-8 max-w-6xl w-full mx-auto">
        {importError && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700 flex items-center justify-between">
            <span>{importError}</span>
            <button onClick={() => setImportError('')} className="font-semibold">
              Закрити
            </button>
          </div>
        )}

        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">Огляд стану</h2>
                <p className="text-sm text-slate-500 mt-0.5">
                  Територія:{' '}
                  <span className="font-semibold text-indigo-600">
                    {effectiveTerritory === 'Усі'
                      ? 'Усі території підприємства'
                      : effectiveTerritory}
                  </span>
                </p>
              </div>
              {canViewTerritories && (
                <button
                  onClick={() => setActiveTab('territories')}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                >
                  Змінити територію <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-slate-500">Відкриті заявки</span>
                  <ClipboardList className="w-4 h-4 text-blue-600" />
                </div>
                <p className="text-2xl font-bold text-slate-900">{stats.openTickets}</p>
              </div>

              <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-slate-500">Критичні</span>
                  <AlertTriangle className="w-4 h-4 text-rose-600" />
                </div>
                <p className="text-2xl font-bold text-rose-600">{stats.criticalTickets}</p>
              </div>

              <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-slate-500">Середній рівень</span>
                  <AlertTriangle className="w-4 h-4 text-amber-500" />
                </div>
                <p className="text-2xl font-bold text-amber-600">{stats.mediumTickets}</p>
              </div>

              <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-slate-500">Низький рівень</span>
                  <ClipboardList className="w-4 h-4 text-emerald-600" />
                </div>
                <p className="text-2xl font-bold text-emerald-600">{stats.lowTickets}</p>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                <h3 className="font-bold text-slate-900">Останні заявки</h3>
                <button
                  onClick={() => setActiveTab('tickets')}
                  className="text-xs font-semibold text-indigo-600 hover:underline"
                >
                  Усі заявки
                </button>
              </div>
              <div className="divide-y divide-slate-100">
                {visibleTickets.length === 0 ? (
                  <p className="p-6 text-sm text-slate-500 text-center">
                    За обраною територією заявок немає.
                  </p>
                ) : (
                  visibleTickets.slice(0, 4).map((tk) => (
                    <div
                      key={tk.id}
                      className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-slate-50/60"
                    >
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-bold text-slate-400">{tk.id}</span>
                          <span className="font-semibold text-sm text-slate-900">
                            {tk.equipmentName}
                          </span>
                          <span
                            className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${priorityBadge(
                              tk.priority
                            )}`}
                          >
                            {tk.priority}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-1">{tk.description}</p>
                      </div>
                      <span
                        className={`self-start sm:self-center text-xs font-semibold px-2.5 py-1 rounded-full border ${statusBadge(
                          tk.status
                        )}`}
                      >
                        {tk.status}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {isAdminActive && (
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                  <h3 className="font-bold text-slate-900 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-indigo-600" /> Журнал відвідувань та дій
                  </h3>
                  <span className="text-xs text-slate-400">{activityLog.length} записів</span>
                </div>
                <div className="divide-y divide-slate-100 max-h-64 overflow-y-auto">
                  {activityLog.length === 0 ? (
                    <p className="p-5 text-sm text-slate-500 text-center">
                      Поки що немає записів про входи або дії.
                    </p>
                  ) : (
                    activityLog.slice(0, 15).map((entry) => (
                      <div
                        key={entry.id}
                        className="px-4 py-2.5 flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="min-w-0">
                          <span className="font-semibold text-slate-800">{entry.userName}</span>{' '}
                          <span className="text-slate-500">— {entry.action}</span>
                        </div>
                        <span className="text-[11px] text-slate-400 shrink-0">
                          {entry.timestamp}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'territories' && canViewTerritories && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">Території та об'єкти</h2>
                <p className="text-sm text-slate-500 mt-0.5">
                  Оберіть цех або дільницю, щоб відфільтрувати обладнання, заявки та статистику
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {selectedTerritory !== 'Усі' && (
                  <button
                    onClick={() => setSelectedTerritory('Усі')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 shadow-sm"
                  >
                    Показати всі території
                  </button>
                )}
                {isAdminActive && (
                  <button
                    onClick={() => {
                      setTerritoryError('');
                      setIsTerritoryModalOpen(true);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    Додати територію
                  </button>
                )}
              </div>
            </div>

            {territoryError && (
              <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700 flex items-center justify-between gap-3">
                <span>{territoryError}</span>
                <button
                  onClick={() => setTerritoryError('')}
                  className="text-rose-600 hover:text-rose-800 font-semibold shrink-0"
                >
                  Закрити
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {territories.map((t) => {
                const isReserveZone = isReserveOnlyTerritory(t.id, territories);
                const eqItems = equipmentList.filter((e) => e.location === t.id);
                const elCount = eqItems.filter((e) => e.type === 'Електрочастина').length;
                const kvpCount = eqItems.filter((e) => e.type === 'КВПіА').length;
                const reserveQty = reserveList
                  .filter((r) => r.location === t.id)
                  .reduce((sum, r) => sum + r.quantity, 0);
                const openCount = tickets.filter(
                  (tk) => tk.location === t.id && tk.status !== 'Виконано'
                ).length;
                const isSelected = selectedTerritory === t.id;

                return (
                  <div
                    key={t.id}
                    onClick={() => {
                      if (isReserveZone) {
                        setActiveTab('reserve');
                      } else {
                        setSelectedTerritory(t.id);
                        setActiveTab('dashboard');
                      }
                    }}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        if (isReserveZone) {
                          setActiveTab('reserve');
                        } else {
                          setSelectedTerritory(t.id);
                          setActiveTab('dashboard');
                        }
                      }
                    }}
                    className={`cursor-pointer text-left bg-white rounded-2xl p-5 border transition-all shadow-sm hover:shadow-md ${
                      isSelected
                        ? 'border-indigo-500 ring-2 ring-indigo-500/20'
                        : isReserveZone
                        ? 'border-amber-200 hover:border-amber-400'
                        : 'border-slate-200 hover:border-indigo-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                          isReserveZone
                            ? 'bg-amber-50 text-amber-600'
                            : 'bg-indigo-50 text-indigo-600'
                        }`}
                      >
                        {isReserveZone ? (
                          <PackageCheck className="w-5 h-5" />
                        ) : (
                          <Building2 className="w-5 h-5" />
                        )}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                          {t.code}
                        </span>
                        {isAdminActive && !isReserveZone && (
                          <button
                            type="button"
                            onClick={(e) => handleDeleteTerritory(e, t.id)}
                            className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                            title="Видалити територію"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                    <h3 className="font-bold text-slate-900 text-base">{t.name}</h3>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2">{t.description}</p>
                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                      {isReserveZone ? (
                        <>
                          <span className="text-amber-700 font-semibold">
                            Резерв: <b>{reserveQty} шт.</b>
                          </span>
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                            Лише резерв
                          </span>
                        </>
                      ) : (
                        <>
                          <span className="text-slate-600">
                            ЕЛ: <b>{elCount}</b> • КВП: <b>{kvpCount}</b>
                          </span>
                          <span
                            className={`font-semibold ${
                              openCount > 0 ? 'text-rose-600' : 'text-emerald-600'
                            }`}
                          >
                            {openCount > 0 ? `${openCount} відкр.` : 'Без заявок'}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'reserve' && canViewReserve && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                  <PackageCheck className="w-6 h-6 text-amber-600" /> База резервного обладнання
                </h2>
                <p className="text-sm text-slate-500 mt-0.5">
                  Складський комплекс (резерв) • Територія: <b>{effectiveTerritory}</b>
                  {!canManageReserve && ' • Режим перегляду'}
                </p>
              </div>
              {canManageReserve && (
                <button
                  onClick={() => {
                    setNewReserveItem((prev) => ({
                      ...prev,
                      location: 'Складський комплекс',
                    }));
                    setIsReserveModalOpen(true);
                  }}
                  className="inline-flex items-center justify-center gap-2 bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl shadow-sm transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Додати в резерв
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {visibleReserve.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl p-4 border border-amber-200/80 shadow-sm flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[11px] font-bold text-amber-700">{item.invNumber}</p>
                        <h3 className="font-bold text-slate-900 text-sm">{item.name}</h3>
                        <p className="text-xs text-slate-500 mt-0.5">{item.model}</p>
                      </div>
                      <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 shrink-0">
                        {item.quantity} шт.
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-2">{item.notes}</p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 flex-wrap">
                    <div className="text-[11px] text-slate-500 flex items-center gap-2">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> {item.location}
                      </span>
                      <span>•</span>
                      <span className="font-semibold text-slate-700">{item.condition}</span>
                    </div>

                    {canManageReserve ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleAdjustReserveQty(item.id, -1)}
                          className="px-2 py-1 text-xs font-bold rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100"
                          title="Зменшити кількість"
                        >
                          −
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAdjustReserveQty(item.id, 1)}
                          className="px-2 py-1 text-xs font-bold rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100"
                          title="Збільшити кількість"
                        >
                          +
                        </button>
                        <button
                          type="button"
                          onClick={() => handleIssueReserveToEquipment(item.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white"
                        >
                          <ArrowRightLeft className="w-3.5 h-3.5" /> У роботу
                        </button>
                      </div>
                    ) : (
                      <span className="text-[11px] font-medium text-slate-400">Лише перегляд</span>
                    )}
                  </div>
                </div>
              ))}
              {visibleReserve.length === 0 && (
                <div className="md:col-span-2 bg-white rounded-2xl p-8 text-center text-sm text-slate-500 border border-slate-200">
                  У базі резерву позицій немає.
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'tickets' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">Журнал заявок</h2>
                <p className="text-sm text-slate-500 mt-0.5">
                  Облік дефектів та робіт ({effectiveTerritory})
                </p>
              </div>
              <button
                onClick={() => openCreateTicketModal()}
                className="inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl shadow-sm transition-colors"
              >
                <Plus className="w-4 h-4" />
                Створити заявку
              </button>
            </div>

            <div className="space-y-3">
              {visibleTickets.map((tk) => (
                <div
                  key={tk.id}
                  className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-bold text-slate-400">{tk.id}</span>
                      <span className="font-bold text-slate-900 text-sm">{tk.equipmentName}</span>
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${priorityBadge(
                          tk.priority
                        )}`}
                      >
                        {tk.priority}
                      </span>
                      <span className="text-[11px] text-slate-500 inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> {tk.location}
                      </span>
                    </div>
                    <p className="text-sm text-slate-600">{tk.description}</p>
                    <p className="text-xs text-slate-400">
                      Створив: <b className="text-slate-600">{tk.author || 'Не вказано'}</b> • Контур:{' '}
                      <b className="text-slate-600">{tk.type || 'Не визначено'}</b> • Виконавець:{' '}
                      <b className="text-slate-600">{tk.assignee || 'Не призначено'}</b> • Створено:{' '}
                      {tk.createdAt}
                      {tk.approvedBy ? ` • Підтвердив: ${tk.approvedBy}` : ''}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 flex-wrap">
                    {tk.status === 'Нова' && canApproveTickets && (
                      <button
                        onClick={() => handleApproveTicket(tk.id)}
                        className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition-colors"
                      >
                        <UserCheck className="w-3.5 h-3.5" /> Підтвердити
                      </button>
                    )}
                    <select
                      value={tk.status}
                      disabled={!canApproveTickets}
                      onChange={(e) => handleStatusChange(tk.id, e.target.value)}
                      className={`text-xs font-semibold px-3 py-1.5 rounded-xl border focus:outline-none disabled:opacity-60 ${statusBadge(
                        tk.status
                      )}`}
                    >
                      <option value="Нова">Нова</option>
                      <option value="В роботі">В роботі</option>
                      <option value="Виконано">Виконано</option>
                    </select>
                  </div>
                </div>
              ))}
              {visibleTickets.length === 0 && (
                <div className="bg-white rounded-2xl p-8 text-center text-sm text-slate-500 border border-slate-200">
                  За обраною територією заявок немає.
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'schemes' && canViewSchemes && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                  <Layers className="w-6 h-6 text-indigo-600" /> Схеми
                </h2>
                <p className="text-sm text-slate-500 mt-0.5">
                  Папки всередині території • Територія: <b>{effectiveTerritory}</b>
                </p>
              </div>
              {isAdminActive && (
                <button
                  onClick={() => {
                    const defaultLoc =
                      effectiveTerritory !== 'Усі' &&
                      !isReserveOnlyTerritory(effectiveTerritory, territories)
                        ? effectiveTerritory
                        : operationalTerritories[0]?.id || '';
                    const defaultFolder =
                      selectedSchemeFolder !== 'Усі' && selectedSchemeFolder !== 'none'
                        ? selectedSchemeFolder
                        : '';
                    setNewScheme((prev) => ({
                      ...prev,
                      location: defaultLoc,
                      folderId: defaultFolder,
                    }));
                    setIsSchemeModalOpen(true);
                  }}
                  className="inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl shadow-sm transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Додати схему
                </button>
              )}
            </div>

            {isAdminActive && (
              <form
                onSubmit={handleCreateSchemeFolder}
                className="bg-white p-3 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row gap-2"
              >
                {effectiveTerritory === 'Усі' && (
                  <select
                    value={newFolderTerritoryId}
                    onChange={(e) => setNewFolderTerritoryId(e.target.value)}
                    className="px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
                  >
                    {operationalTerritories.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                )}
                <input
                  type="text"
                  placeholder="Назва нової папки всередині території..."
                  value={newFolderName}
                  onChange={(e) => setNewFolderName(e.target.value)}
                  className="flex-1 px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-xl bg-slate-900 hover:bg-slate-800 text-white"
                >
                  <Plus className="w-4 h-4" /> Створити папку
                </button>
              </form>
            )}

            <div className="flex flex-wrap items-center gap-2">
              {visibleSchemeFolders.map((folder) => {
                const count = visibleSchematicsByTerritory.filter(
                  (s) => s.folderId === folder.id
                ).length;
                const active = selectedSchemeFolder === folder.id;
                return (
                  <div
                    key={folder.id}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                      active
                        ? 'bg-indigo-50 text-indigo-700 border-indigo-300'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <button type="button" onClick={() => setSelectedSchemeFolder(folder.id)}>
                      {folder.name}
                      {effectiveTerritory === 'Усі' && folder.territoryId
                        ? ` · ${folder.territoryId}`
                        : ''}{' '}
                      ({count})
                    </button>
                    {isAdminActive && (
                      <button
                        type="button"
                        onClick={() => handleDeleteSchemeFolder(folder.id)}
                        className="text-slate-400 hover:text-rose-600"
                        title="Видалити папку"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                );
              })}
              <button
                type="button"
                onClick={() => setSelectedSchemeFolder('none')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                  selectedSchemeFolder === 'none'
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                Без папки ({visibleSchematicsByTerritory.filter((s) => !s.folderId).length})
              </button>
            </div>

            <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Пошук за шифром, назвою або приміткою..."
                  value={schemeSearch}
                  onChange={(e) => setSchemeSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
              {!isTerritoryLockedUser && (
                <select
                  value={selectedTerritory}
                  onChange={(e) => setSelectedTerritory(e.target.value)}
                  className="px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                >
                  <option value="Усі">Усі території</option>
                  {operationalTerritories.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredSchematics.map((sch) => {
                const folderName =
                  schemeFolders.find((f) => f.id === sch.folderId)?.name || 'Без папки';
                return (
                  <button
                    key={sch.id}
                    onClick={() => setSelectedScheme(sch)}
                    className="text-left bg-white rounded-2xl p-5 border border-slate-200 hover:border-indigo-300 shadow-sm hover:shadow-md transition-all"
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                        {sch.code}
                      </span>
                      <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600">
                        {folderName}
                      </span>
                    </div>
                    <h3 className="font-bold text-slate-900 text-base">{sch.title}</h3>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2">{sch.notes}</p>
                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1 font-medium text-slate-600">
                        <MapPin className="w-3 h-3" /> {sch.location}
                      </span>
                      <span>{sch.revision}</span>
                    </div>
                  </button>
                );
              })}
              {filteredSchematics.length === 0 && (
                <div className="md:col-span-2 bg-white rounded-2xl p-8 text-center text-sm text-slate-500 border border-slate-200">
                  Схем за заданими фільтрами не знайдено.
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'knowledge' && canViewKnowledge && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">База знань</h2>
                <p className="text-sm text-slate-500 mt-0.5">
                  Інструкції, схеми та коди помилок для швидкої діагностики
                </p>
              </div>
              {isAdminActive && (
                <button
                  onClick={() => setIsKnowledgeModalOpen(true)}
                  className="inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl shadow-sm transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Додати статтю
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {knowledgeBase.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setSelectedKnowledge(item)}
                  className="text-left bg-white rounded-2xl p-5 border border-slate-200 hover:border-indigo-300 shadow-sm transition-colors"
                >
                  <div className="flex items-center justify-between mb-2">
                    <FileText className="w-5 h-5 text-indigo-600" />
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600">
                      {item.category}
                    </span>
                  </div>
                  <h3 className="font-bold text-slate-900">{item.title}</h3>
                  <p className="text-xs text-slate-500 mt-1">{item.desc}</p>
                </button>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Мобільна нижня навігація */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-20 bg-white border-t border-slate-200 flex justify-around py-2 px-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-semibold ${
                active ? 'text-indigo-600' : 'text-slate-500'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Модалка перегляду схеми */}
      {selectedScheme && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full shadow-xl border border-slate-200 overflow-hidden max-h-[90vh] flex flex-col">
            <div className="p-5 border-b border-slate-100 flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                    {selectedScheme.code}
                  </span>
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600">
                    {selectedScheme.category} • {selectedScheme.location}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 mt-1.5">{selectedScheme.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedScheme(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4 overflow-y-auto text-sm text-slate-700">
              <p className="text-slate-600">{selectedScheme.notes}</p>
              <p className="text-xs text-slate-400">Редакція: {selectedScheme.revision}</p>

              {selectedScheme.url ? (
                <div className="space-y-2">
                  <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-50">
                    <img
                      src={selectedScheme.url}
                      alt={selectedScheme.title}
                      className="w-full max-h-[420px] object-contain"
                    />
                  </div>
                  <a
                    href={selectedScheme.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:underline"
                  >
                    Відкрити оригінал у новій вкладці <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              ) : (
                <div className="p-6 rounded-xl border border-dashed border-slate-300 bg-slate-50 text-center text-xs text-slate-500">
                  Посилання на файл/зображення схеми ще не додано. У режимі адміна натисніть{' '}
                  <b>«Додати схему»</b> та вкажіть URL.
                </div>
              )}
            </div>
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedScheme(null)}
                className="px-4 py-2 text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl"
              >
                Закрити
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Модалка додавання схеми */}
      {isSchemeModalOpen && isAdminActive && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateScheme}
            className="bg-white rounded-2xl max-w-md w-full shadow-xl border border-slate-200 overflow-hidden"
          >
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 flex items-center gap-2">
                <Layers className="w-5 h-5 text-indigo-600" /> Нова схема
              </h3>
              <button
                type="button"
                onClick={() => setIsSchemeModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Назва *</label>
                <input
                  type="text"
                  required
                  placeholder="Наприклад: Однолінійна схема ВРП-1"
                  value={newScheme.title}
                  onChange={(e) => setNewScheme({ ...newScheme, title: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Шифр</label>
                  <input
                    type="text"
                    placeholder="СХ-ЕЛ-08"
                    value={newScheme.code}
                    onChange={(e) => setNewScheme({ ...newScheme, code: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Редакція</label>
                  <input
                    type="text"
                    placeholder="Ред. 1.0"
                    value={newScheme.revision}
                    onChange={(e) => setNewScheme({ ...newScheme, revision: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Напрям</label>
                  <select
                    value={newScheme.category}
                    onChange={(e) => setNewScheme({ ...newScheme, category: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
                  >
                    <option value="Електрочастина">Електрочастина</option>
                    <option value="КВПіА">КВПіА</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Територія</label>
                  <select
                    value={newScheme.location}
                    onChange={(e) =>
                      setNewScheme({ ...newScheme, location: e.target.value, folderId: '' })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
                  >
                    {operationalTerritories.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Папка</label>
                <select
                  value={newScheme.folderId}
                  onChange={(e) => setNewScheme({ ...newScheme, folderId: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
                >
                  <option value="">Без папки</option>
                  {schemeFolders
                    .filter((f) => f.territoryId === newScheme.location)
                    .map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.name}
                      </option>
                    ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Посилання на зображення / PDF
                </label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={newScheme.url}
                  onChange={(e) => setNewScheme({ ...newScheme, url: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Примітка</label>
                <textarea
                  rows={2}
                  placeholder="Короткий опис схеми..."
                  value={newScheme.notes}
                  onChange={(e) => setNewScheme({ ...newScheme, notes: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                />
              </div>
            </div>
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsSchemeModalOpen(false)}
                className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-200/70 rounded-xl"
              >
                Скасувати
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-sm"
              >
                Зберегти схему
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Модалка картки обладнання */}
      {selectedEquipment && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-xl border border-slate-200 overflow-hidden max-h-[90vh] flex flex-col">
            <div className="p-5 border-b border-slate-100 flex items-start justify-between">
              <div>
                <p className="text-xs font-bold text-indigo-600">{selectedEquipment.invNumber}</p>
                <h3 className="text-lg font-bold text-slate-900">{selectedEquipment.name}</h3>
                <p className="text-xs text-slate-500 mt-0.5">{selectedEquipment.model}</p>
              </div>
              <button
                onClick={() => setSelectedEquipment(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-5 overflow-y-auto">
              <div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Основні параметри
                </h4>
                <div className="bg-slate-50 rounded-xl p-3 space-y-2 border border-slate-100">
                  {selectedEquipment.params.map((p, idx) => (
                    <div key={idx} className="flex justify-between text-sm">
                      <span className="text-slate-500">{p.label}</span>
                      <span className="font-semibold text-slate-800">{p.value}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Історія обслуговування
                </h4>
                <div className="space-y-2">
                  {selectedEquipment.history.map((h, idx) => (
                    <div key={idx} className="text-xs border-l-2 border-indigo-400 pl-3 py-1">
                      <p className="font-semibold text-slate-800">{h.desc}</p>
                      <p className="text-slate-400">
                        {h.date} • {h.tech}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="w-12 h-12 bg-white border border-slate-300 rounded-lg flex items-center justify-center">
                  <QrCode className="w-8 h-8 text-slate-800" />
                </div>
                <div className="text-xs">
                  <p className="font-bold text-slate-800">QR-мітка обладнання</p>
                  <p className="text-slate-500">ID: {selectedEquipment.invNumber}</p>
                </div>
              </div>
            </div>
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
              <button
                onClick={() => setSelectedEquipment(null)}
                className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-200/70 rounded-xl"
              >
                Закрити
              </button>
              <button
                onClick={() => {
                  const id = selectedEquipment.id;
                  setSelectedEquipment(null);
                  openCreateTicketModal(id);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-sm"
              >
                <Wrench className="w-4 h-4" /> Створити заявку
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Модалка нової заявки */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateTicket}
            className="bg-white rounded-2xl max-w-md w-full shadow-xl border border-slate-200 overflow-hidden"
          >
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-900">Нова заявка на ремонт / ТО</h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Обладнання *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Введіть назву обладнання вручну..."
                  value={newTicket.equipmentName}
                  onChange={(e) => setNewTicket({ ...newTicket, equipmentName: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Опис несправності *
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="Опишіть проблему або потрібні роботи..."
                  value={newTicket.description}
                  onChange={(e) => setNewTicket({ ...newTicket, description: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Пріоритет
                  </label>
                  <select
                    value={newTicket.priority}
                    onChange={(e) => setNewTicket({ ...newTicket, priority: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
                  >
                    <option value="Низький">Низький</option>
                    <option value="Середній">Середній</option>
                    <option value="Високий">Високий</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Виконавець
                  </label>
                  <input
                    type="text"
                    placeholder="Не призначено"
                    value={newTicket.assignee}
                    onChange={(e) => setNewTicket({ ...newTicket, assignee: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                  />
                </div>
              </div>
            </div>
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-200/70 rounded-xl"
              >
                Скасувати
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-sm"
              >
                Зберегти заявку
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Модалка підтвердження заявки та призначення виконавця */}
      {approvingTicketId && canApproveTickets && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleConfirmApproveTicket}
            className="bg-white rounded-2xl max-w-md w-full shadow-xl border border-slate-200 overflow-hidden"
          >
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-emerald-600" /> Підтвердити заявку{' '}
                {approvingTicketId}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setApprovingTicketId(null);
                  setApproveError('');
                }}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              {approveError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700">
                  {approveError}
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Напрям / роль виконавця *
                </label>
                <select
                  value={approveType}
                  onChange={(e) => {
                    setApproveType(e.target.value);
                    setApproveAssignee('');
                  }}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
                >
                  <option value="Слюсар КВПіА">Слюсар КВПіА</option>
                  <option value="Електромонтер">Електромонтер</option>
                  <option value="Інженер">Інженер</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {approveType} *
                </label>
                <select
                  value={approveAssignee}
                  onChange={(e) => {
                    setApproveAssignee(e.target.value);
                    setApproveError('');
                  }}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
                >
                  <option value="">Оберіть виконавця...</option>
                  {users
                    .filter((u) => {
                      if (approveType === 'Слюсар КВПіА') {
                        return u.role === 'kvpia' || u.role === 'admin';
                      }
                      if (approveType === 'Електромонтер') {
                        return u.role === 'electrician' || u.role === 'admin';
                      }
                      return u.role === 'engineer' || u.role === 'admin';
                    })
                    .map((u) => (
                      <option key={u.id} value={u.name}>
                        {u.name}
                      </option>
                    ))}
                </select>
              </div>
            </div>
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setApprovingTicketId(null);
                  setApproveError('');
                }}
                className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-200/70 rounded-xl"
              >
                Скасувати
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-sm"
              >
                <UserCheck className="w-4 h-4" /> Підтвердити та призначити
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Модалка нової території */}
      {isTerritoryModalOpen && isAdminActive && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateTerritory}
            className="bg-white rounded-2xl max-w-md w-full shadow-xl border border-slate-200 overflow-hidden"
          >
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-amber-600" /> Нова територія / дільниця
              </h3>
              <button
                type="button"
                onClick={() => setIsTerritoryModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Назва території *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Наприклад: Цех №2"
                  value={newTerritory.name}
                  onChange={(e) => setNewTerritory({ ...newTerritory, name: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Код об’єкта</label>
                <input
                  type="text"
                  placeholder="Наприклад: ТР-06"
                  value={newTerritory.code}
                  onChange={(e) => setNewTerritory({ ...newTerritory, code: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Короткий опис
                </label>
                <textarea
                  rows={2}
                  placeholder="Що розташовано на цій дільниці..."
                  value={newTerritory.description}
                  onChange={(e) =>
                    setNewTerritory({ ...newTerritory, description: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                />
              </div>
            </div>
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsTerritoryModalOpen(false)}
                className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-200/70 rounded-xl"
              >
                Скасувати
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-sm"
              >
                Додати територію
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Модалка нового обладнання */}
      {isEquipmentModalOpen && isAdminActive && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateEquipment}
            className="bg-white rounded-2xl max-w-md w-full shadow-xl border border-slate-200 overflow-hidden"
          >
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-amber-600" /> Нове обладнання
              </h3>
              <button
                type="button"
                onClick={() => setIsEquipmentModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Назва приладу / обладнання *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Наприклад: Частотник вентиляції №3"
                  value={newEquipment.name}
                  onChange={(e) => setNewEquipment({ ...newEquipment, name: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Напрям</label>
                  <select
                    value={newEquipment.type}
                    onChange={(e) => setNewEquipment({ ...newEquipment, type: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
                  >
                    <option value="Електрочастина">Електрочастина</option>
                    <option value="КВПіА">КВПіА</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Інвентарний №
                  </label>
                  <input
                    type="text"
                    placeholder="ЕЛ-0501"
                    value={newEquipment.invNumber}
                    onChange={(e) =>
                      setNewEquipment({ ...newEquipment, invNumber: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Територія
                </label>
                <select
                  value={newEquipment.location}
                  onChange={(e) => setNewEquipment({ ...newEquipment, location: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
                >
                  {operationalTerritories.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Модель / марка
                  </label>
                  <input
                    type="text"
                    placeholder="Siemens / Danfoss..."
                    value={newEquipment.model}
                    onChange={(e) => setNewEquipment({ ...newEquipment, model: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Статус</label>
                  <select
                    value={newEquipment.status}
                    onChange={(e) => setNewEquipment({ ...newEquipment, status: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
                  >
                    <option value="В роботі">В роботі</option>
                    <option value="Потребує уваги">Потребує уваги</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsEquipmentModalOpen(false)}
                className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-200/70 rounded-xl"
              >
                Скасувати
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-sm"
              >
                Додати в реєстр
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Модалка статті бази знань */}
      {selectedKnowledge && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-xl border border-slate-200 overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-start justify-between gap-2">
              <div>
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600">
                  {selectedKnowledge.category}
                </span>
                <h3 className="text-lg font-bold text-slate-900 mt-1.5">{selectedKnowledge.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedKnowledge(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-sm text-slate-700">
              <p className="font-medium text-slate-900">{selectedKnowledge.desc}</p>
              <p className="whitespace-pre-line text-slate-600 leading-relaxed">
                {selectedKnowledge.content ||
                  'Детальна інструкція буде додана в наступному оновленні.'}
              </p>
            </div>
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedKnowledge(null)}
                className="px-4 py-2 text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl"
              >
                Закрити
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Модалка додавання статті в базу знань */}
      {isKnowledgeModalOpen && isAdminActive && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateKnowledge}
            className="bg-white rounded-2xl max-w-md w-full shadow-xl border border-slate-200 overflow-hidden"
          >
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-indigo-600" /> Нова стаття бази знань
              </h3>
              <button
                type="button"
                onClick={() => setIsKnowledgeModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Назва *</label>
                <input
                  type="text"
                  required
                  placeholder="Наприклад: Перевірка АВР 0.4 кВ"
                  value={newKnowledge.title}
                  onChange={(e) => setNewKnowledge({ ...newKnowledge, title: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Категорія</label>
                <select
                  value={newKnowledge.category}
                  onChange={(e) => setNewKnowledge({ ...newKnowledge, category: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
                >
                  <option value="Електрочастина">Електрочастина</option>
                  <option value="КВПіА">КВПіА</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Короткий опис
                </label>
                <input
                  type="text"
                  placeholder="Коротко про що стаття..."
                  value={newKnowledge.desc}
                  onChange={(e) => setNewKnowledge({ ...newKnowledge, desc: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Текст інструкції
                </label>
                <textarea
                  rows={4}
                  placeholder="Кроки діагностики, параметри, посилання..."
                  value={newKnowledge.content}
                  onChange={(e) => setNewKnowledge({ ...newKnowledge, content: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                />
              </div>
            </div>
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsKnowledgeModalOpen(false)}
                className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-200/70 rounded-xl"
              >
                Скасувати
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-sm"
              >
                Зберегти статтю
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Модалка додавання в резерв */}
      {isReserveModalOpen && isAdminActive && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateReserveItem}
            className="bg-white rounded-2xl max-w-md w-full shadow-xl border border-slate-200 overflow-hidden"
          >
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 flex items-center gap-2">
                <PackageCheck className="w-5 h-5 text-amber-600" /> Нова позиція в резерві
              </h3>
              <button
                type="button"
                onClick={() => setIsReserveModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Назва резервного обладнання *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Наприклад: Автоматичний вимикач 3×63А"
                  value={newReserveItem.name}
                  onChange={(e) => setNewReserveItem({ ...newReserveItem, name: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Напрям</label>
                  <select
                    value={newReserveItem.type}
                    onChange={(e) => setNewReserveItem({ ...newReserveItem, type: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
                  >
                    <option value="Електрочастина">Електрочастина</option>
                    <option value="КВПіА">КВПіА</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Кількість (шт.) *
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={newReserveItem.quantity}
                    onChange={(e) =>
                      setNewReserveItem({ ...newReserveItem, quantity: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Зона зберігання
                  </label>
                  <input
                    type="text"
                    readOnly
                    value="Складський комплекс"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-slate-100 text-slate-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Стан</label>
                  <select
                    value={newReserveItem.condition}
                    onChange={(e) =>
                      setNewReserveItem({ ...newReserveItem, condition: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
                  >
                    <option value="Новий">Новий</option>
                    <option value="Перевірений">Перевірений</option>
                    <option value="Після ремонту">Після ремонту</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Модель / інвентарний код резерву
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Модель..."
                    value={newReserveItem.model}
                    onChange={(e) => setNewReserveItem({ ...newReserveItem, model: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                  />
                  <input
                    type="text"
                    placeholder="РЗ-ЕЛ-12"
                    value={newReserveItem.invNumber}
                    onChange={(e) =>
                      setNewReserveItem({ ...newReserveItem, invNumber: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Примітка</label>
                <input
                  type="text"
                  placeholder="Де лежить або під який вузол..."
                  value={newReserveItem.notes}
                  onChange={(e) => setNewReserveItem({ ...newReserveItem, notes: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                />
              </div>
            </div>
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsReserveModalOpen(false)}
                className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-200/70 rounded-xl"
              >
                Скасувати
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-semibold bg-amber-600 hover:bg-amber-700 text-white rounded-xl shadow-sm"
              >
                Зберегти в резерв
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Модалка авторизації / зміни користувача */}
      {isAuthModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={isAddUserOpen ? handleAddUser : handleLogin}
            className="bg-white rounded-2xl max-w-md w-full shadow-xl border border-slate-200 overflow-hidden"
          >
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 flex items-center gap-2">
                {isAddUserOpen ? (
                  <>
                    <UserPlus className="w-5 h-5 text-amber-600" /> Новий користувач (Адмін)
                  </>
                ) : (
                  <>
                    <Lock className="w-5 h-5 text-indigo-600" /> Авторизація в M&AVP
                  </>
                )}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setIsAddUserOpen(false);
                  setEditingUserId(null);
                  setAuthError('');
                  setIsAuthModalOpen(false);
                }}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              {authError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700">
                  {authError}
                </div>
              )}
              {authNotice && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-700">
                  {authNotice}
                </div>
              )}

              {isAdminActive && (
                <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-amber-50/70 border border-amber-200/80">
                  <span className="text-[11px] font-semibold text-amber-900">
                    Керування акаунтами ({users.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthError('');
                      setAuthNotice('');
                      setEditingUserId(null);
                      setIsAddUserOpen((prev) => !prev);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    {isAddUserOpen ? 'До входу' : 'Додати користувача'}
                  </button>
                </div>
              )}

              {isAdminActive && !isAddUserOpen && (
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {users.map((u) => {
                    const isEditing = editingUserId === u.id;
                    return (
                      <div
                        key={u.id}
                        className="p-2.5 rounded-xl border border-slate-200 bg-slate-50/80 space-y-2"
                      >
                        {isEditing ? (
                          <div className="space-y-2">
                            <input
                              type="text"
                              value={editUserName}
                              onChange={(e) => setEditUserName(e.target.value)}
                              placeholder="ПІБ та посада"
                              className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
                            />
                            <div className="grid grid-cols-2 gap-2">
                              <select
                                value={editUserRole}
                                onChange={(e) => setEditUserRole(e.target.value)}
                                className="px-2 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
                              >
                                <option value="requester">Заявник</option>
                                <option value="engineer">Інженер</option>
                                <option value="kvpia">Слюсар КВПіА</option>
                                <option value="electrician">Електромонтер</option>
                                <option value="admin">Адміністратор</option>
                              </select>
                              <input
                                type="text"
                                minLength={4}
                                value={editUserPin}
                                onChange={(e) => setEditUserPin(e.target.value)}
                                placeholder="PIN (мін. 4)"
                                className="px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
                              />
                            </div>
                            {editUserRole !== 'admin' && (
                              <select
                                value={editUserTerritory}
                                onChange={(e) => setEditUserTerritory(e.target.value)}
                                className="w-full px-2 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
                              >
                                {operationalTerritories.map((t) => (
                                  <option key={t.id} value={t.id}>
                                    Територія: {t.name}
                                  </option>
                                ))}
                              </select>
                            )}
                            <div className="flex justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => setEditingUserId(null)}
                                className="px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-200/70 rounded-lg"
                              >
                                Скасувати
                              </button>
                              <button
                                type="button"
                                onClick={handleSaveEditUser}
                                className="px-2.5 py-1 text-[11px] font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg"
                              >
                                Зберегти
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-center justify-between gap-2">
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-slate-800 truncate">{u.name}</p>
                              <p className="text-[11px] text-slate-500">
                                {u.roleLabel} •{' '}
                                {u.role === 'admin'
                                  ? 'Усі території'
                                  : u.territoryId || 'Не вказано'}{' '}
                                • PIN: <code>{u.pin}</code>
                              </p>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => handleStartEditUser(u)}
                                className="px-2 py-1 text-[11px] font-semibold rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-100"
                              >
                                Змінити
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteUser(u.id)}
                                className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                                title="Видалити користувача"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {isAddUserOpen && isAdminActive ? (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      ПІБ та посада *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Наприклад: Сидоренко П. (Електромонтер)"
                      value={newUserName}
                      onChange={(e) => setNewUserName(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Роль у системі
                    </label>
                    <select
                      value={newUserRole}
                      onChange={(e) => setNewUserRole(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
                    >
                      <option value="requester">Заявник (подача заявок)</option>
                      <option value="engineer">Інженер (заявки, база знань, резерв)</option>
                      <option value="kvpia">Слюсар КВПіА (заявки, база знань, резерв)</option>
                      <option value="electrician">Електромонтер (заявки, база знань, резерв)</option>
                      <option value="admin">Адміністратор / Підтверджувач</option>
                    </select>
                  </div>
                  {newUserRole !== 'admin' && (
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Закріплена територія *
                      </label>
                      <select
                        value={newUserTerritory}
                        onChange={(e) => setNewUserTerritory(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
                      >
                        {operationalTerritories.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      PIN-код доступу (мін. 4 символи) *
                    </label>
                    <input
                      type="text"
                      required
                      minLength={4}
                      placeholder="Наприклад: 2468"
                      value={newUserPin}
                      onChange={(e) => setNewUserPin(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                    />
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Оберіть обліковий запис
                    </label>
                    <select
                      value={authUserId}
                      onChange={(e) => {
                        setAuthUserId(e.target.value);
                        setAuthError('');
                      }}
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
                    >
                      {users.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.name} — {u.roleLabel}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      PIN-код доступу *
                    </label>
                    <input
                      type="password"
                      required
                      placeholder="Введіть PIN (наприклад: 1234 або 0000)"
                      value={authPin}
                      onChange={(e) => setAuthPin(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                    />
                    <p className="text-[11px] text-slate-400 mt-1.5">
                      Демо-PIN: <b>Адмін</b> <code>1234</code>, <b>Інженер</b> <code>2222</code>,{' '}
                      <b>Електромонтер</b> <code>3333</code>, <b>Заявник</b> <code>0000</code>.
                    </p>
                  </div>
                </>
              )}
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsAddUserOpen(false);
                  setEditingUserId(null);
                  setAuthError('');
                  setIsAuthModalOpen(false);
                }}
                className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-200/70 rounded-xl"
              >
                Скасувати
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-sm"
              >
                {isAddUserOpen ? (
                  <>
                    <UserPlus className="w-4 h-4" /> Зберегти користувача
                  </>
                ) : (
                  <>
                    <LogIn className="w-4 h-4" /> Увійти
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}