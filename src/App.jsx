import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  LayoutDashboard,
  MapPin,
  Cpu,
  ClipboardList,
  BookOpen,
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
} from 'lucide-react';

const STORAGE_KEY = 'mavp_system_state_v1';

// Початковий довідник територій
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
    description: 'Освітлення, ворота, вентиляція, щити ВРП та датчики мікроклімату.',
  },
];

// Початковий реєстр обладнання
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

// Початковий журнал заявок
const INITIAL_TICKETS = [
  {
    id: 'TK-101',
    equipmentId: 'eq-2',
    equipmentName: 'Датчик тиску пари PT-101',
    location: 'Котельня',
    type: 'КВПіА',
    description: 'Завищені покази тиску на 0.4 бар відносно контрольного манометра.',
    priority: 'Високий',
    status: 'Нова',
    author: 'Сидоренко М. (Оператор зміни)',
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
    author: 'Сидоренко М. (Оператор зміни)',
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
    author: 'Полинько М. (M&AVP)',
    assignee: 'Петренко В.',
    createdAt: '15.12.2026',
  },
];

// База знань / документація
const KNOWLEDGE_BASE = [
  {
    id: 'kb-1',
    title: 'Коди помилок Danfoss VLT FC 302',
    category: 'Електрочастина',
    desc: 'Основні аварії (Alarm 14, 16, 29, 34) та порядок їх діагностики.',
  },
  {
    id: 'kb-2',
    title: 'Калібрування датчиків 4–20 мА',
    category: 'КВПіА',
    desc: 'Покрокова інструкція перевірки струмової петлі калібратором.',
  },
  {
    id: 'kb-3',
    title: 'Таблиця регістрів Modbus RTU (Котельня)',
    category: 'КВПіА',
    desc: 'Адреси параметрів тиску, температури та аварійних бітів ПЛК S7-1200.',
  },
  {
    id: 'kb-4',
    title: 'Однолінійна схема РУ-10кВ та АВР',
    category: 'Електрочастина',
    desc: 'Актуальна редакція схеми електропостачання та уставок захисту.',
  },
];

// Початкова база резервного обладнання
const INITIAL_RESERVE_EQUIPMENT = [
  {
    id: 'res-1',
    name: 'Датчик тиску пари PT-101 (резерв)',
    invNumber: 'РЗ-КВП-01',
    type: 'КВПіА',
    category: 'Давачі',
    location: 'Котельня',
    model: 'Siemens SITRANS P200 (0–16 бар)',
    quantity: 2,
    condition: 'Новий',
    notes: 'У заводській упаковці, готовий до заміни на котлі.',
  },
  {
    id: 'res-2',
    name: 'Вентилятор охолодження частотника',
    invNumber: 'РЗ-ЕЛ-04',
    type: 'Електрочастина',
    category: 'Інше',
    location: 'Цех №1',
    model: 'Danfoss 130B2905 (24V DC)',
    quantity: 3,
    condition: 'Новий',
    notes: 'Підходить для ПЧ серії VLT FC 302.',
  },
  {
    id: 'res-3',
    name: 'Модуль дискретних входів DI14',
    invNumber: 'РЗ-КВП-09',
    type: 'КВПіА',
    category: 'Модулі',
    location: 'Котельня',
    model: 'Siemens SIMATIC S7-1200',
    quantity: 1,
    condition: 'Перевірений',
    notes: 'Зберігається в антистатичному пакеті.',
  },
];

const INITIAL_RESERVE_CATEGORIES = [
  'Контролери',
  'Модулі',
  'Давачі',
  'Автоматика / Приводи',
  'Інше',
];

// Демо-акаунти для авторизації
const DEMO_USERS = [
  {
    id: 'u-admin',
    name: 'Полинько М. (M&AVP)',
    role: 'admin',
    roleLabel: 'Адміністратор / Підтверджувач',
    territory: 'Усі',
    pin: '1234',
  },
  {
    id: 'u-engineer',
    name: 'Коваленко С. (Інженер КВПіА)',
    role: 'engineer',
    roleLabel: 'Інженер (заявки, база знань, резерв)',
    territory: 'Котельня',
    pin: '2222',
  },
  {
    id: 'u-electrician',
    name: 'Петренко В. (Електромонтер)',
    role: 'electrician',
    roleLabel: 'Електромонтер (заявки, база знань, резерв)',
    territory: 'Цех №1',
    pin: '3333',
  },
  {
    id: 'u-tech',
    name: 'Сидоренко М. (Оператор зміни)',
    role: 'requester',
    roleLabel: 'Заявник (подача заявок)',
    territory: 'Складський комплекс',
    pin: '0000',
  },
];

const getRoleLabel = (role) => {
  if (role === 'admin') return 'Адміністратор / Підтверджувач';
  if (role === 'engineer') return 'Інженер (заявки, база знань, резерв)';
  if (role === 'electrician') return 'Електромонтер (заявки, база знань, резерв)';
  return 'Заявник (подача заявок)';
};

const isReactElementLike = (value) =>
  Boolean(
    value &&
      typeof value === 'object' &&
      ('$$typeof' in value || '_owner' in value || '_store' in value)
  );

const sanitizeArray = (value, fallback = []) => {
  if (!Array.isArray(value)) return fallback;
  return value.filter((item) => item !== null && item !== undefined && !isReactElementLike(item));
};

const sanitizeLogEntries = (value) =>
  sanitizeArray(value, []).map((entry, idx) => ({
    id: typeof entry?.id === 'string' ? entry.id : `log-${idx}`,
    time: typeof entry?.time === 'string' ? entry.time : '',
    actor: typeof entry?.actor === 'string' ? entry.actor : 'Система',
    action: typeof entry?.action === 'string' ? entry.action : '',
  }));

const loadSavedState = () => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !isReactElementLike(parsed) ? parsed : null;
  } catch {
    return null;
  }
};

export default function App() {
  const saved = useMemo(() => loadSavedState(), []);
  const importInputRef = useRef(null);

  const [activeTab, setActiveTab] = useState('dashboard');
  const [currentUser, setCurrentUser] = useState(null);
  const [users, setUsers] = useState(() => {
    const clean = sanitizeArray(saved?.users, []);
    return clean.length ? clean : DEMO_USERS;
  });
  const [isAdmin, setIsAdmin] = useState(false);
  const [selectedTerritory, setSelectedTerritory] = useState('Усі');
  const [territories, setTerritories] = useState(() => {
    const clean = sanitizeArray(saved?.territories, []);
    return clean.length ? clean : INITIAL_TERRITORIES;
  });
  const [equipmentList, setEquipmentList] = useState(() => {
    const clean = sanitizeArray(saved?.equipmentList, []);
    return clean.length ? clean : INITIAL_EQUIPMENT;
  });
  const [reserveCategories, setReserveCategories] = useState(() => {
    const clean = sanitizeArray(saved?.reserveCategories, []).filter(
      (cat) => typeof cat === 'string' && cat.trim().length > 0
    );
    return clean.length ? clean : INITIAL_RESERVE_CATEGORIES;
  });
  const [selectedReserveCategory, setSelectedReserveCategory] = useState('Усі');
  const [isReserveCategoryModalOpen, setIsReserveCategoryModalOpen] = useState(false);
  const [newReserveCategoryName, setNewReserveCategoryName] = useState('');
  const [reserveList, setReserveList] = useState(() =>
    sanitizeArray(saved?.reserveList, INITIAL_RESERVE_EQUIPMENT)
  );
  const [tickets, setTickets] = useState(() => sanitizeArray(saved?.tickets, INITIAL_TICKETS));
  const [activityLog, setActivityLog] = useState(() => sanitizeLogEntries(saved?.activityLog));

  // Автозбереження даних у localStorage
  useEffect(() => {
    try {
      const payload = {
        users,
        territories,
        equipmentList,
        reserveCategories,
        reserveList,
        tickets,
        activityLog,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ігноруємо помилки квоти
    }
  }, [
    users,
    territories,
    equipmentList,
    reserveCategories,
    reserveList,
    tickets,
    activityLog,
  ]);

  // Фільтри Реєстру обладнання
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('Усі');
  const [selectedEquipment, setSelectedEquipment] = useState(null);

  // Фільтри та пошук у Журналі заявок
  const [ticketStatusFilter, setTicketStatusFilter] = useState('Усі');
  const [ticketSearchQuery, setTicketSearchQuery] = useState('');

  // Модальне вікно нової заявки
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [ticketFormError, setTicketFormError] = useState('');
  const [newTicket, setNewTicket] = useState({
    equipmentId: '',
    equipmentName: '',
    location: INITIAL_TERRITORIES[0].id,
    type: 'Електрочастина',
    description: '',
    priority: 'Середній',
  });

  // Модальне вікно нової території (Адмін)
  const [isTerritoryModalOpen, setIsTerritoryModalOpen] = useState(false);
  const [newTerritory, setNewTerritory] = useState({ name: '', code: '', description: '' });

  // Модальне вікно нового обладнання (Адмін)
  const [isEquipmentModalOpen, setIsEquipmentModalOpen] = useState(false);
  const [newEquipment, setNewEquipment] = useState({
    name: '',
    invNumber: '',
    type: 'Електрочастина',
    location: INITIAL_TERRITORIES[0].id,
    model: '',
    status: 'В роботі',
  });

  // Модальне вікно авторизації
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authUserId, setAuthUserId] = useState(DEMO_USERS[0].id);
  const [authPin, setAuthPin] = useState('');
  const [authError, setAuthError] = useState('');
  const [authNotice, setAuthNotice] = useState('');

  // База знань
  const [knowledgeBase, setKnowledgeBase] = useState(() => {
    const clean = sanitizeArray(saved?.knowledgeBase, []);
    return clean.length ? clean : KNOWLEDGE_BASE;
  });
  useEffect(() => {
    try {
      const existing = loadSavedState() || {};
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...existing, knowledgeBase }));
    } catch {
      // ignore
    }
  }, [knowledgeBase]);

  const [selectedKnowledge, setSelectedKnowledge] = useState(null);
  const [isKnowledgeModalOpen, setIsKnowledgeModalOpen] = useState(false);
  const [editingKnowledgeId, setEditingKnowledgeId] = useState(null);
  const [knowledgeError, setKnowledgeError] = useState('');
  const [newKnowledge, setNewKnowledge] = useState({
    title: '',
    category: 'Електрочастина',
    desc: '',
    content: '',
    pdfName: '',
    pdfDataUrl: '',
  });

  // Керування користувачами (тільки під адміном)
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const [newUserName, setNewUserName] = useState('');
  const [newUserRole, setNewUserRole] = useState('requester');
  const [newUserTerritory, setNewUserTerritory] = useState('Усі');
  const [newUserPin, setNewUserPin] = useState('');

  const [editingUserId, setEditingUserId] = useState(null);
  const [editUserName, setEditUserName] = useState('');
  const [editUserRole, setEditUserRole] = useState('requester');
  const [editUserTerritory, setEditUserTerritory] = useState('Усі');
  const [editUserPin, setEditUserPin] = useState('');

  // Резерв
  const [isReserveModalOpen, setIsReserveModalOpen] = useState(false);
  const [newReserveItem, setNewReserveItem] = useState({
    name: '',
    invNumber: '',
    type: 'Електрочастина',
    category: INITIAL_RESERVE_CATEGORIES[0],
    location: INITIAL_TERRITORIES[0].id,
    model: '',
    quantity: 1,
    condition: 'Новий',
    notes: '',
  });

  const [territoryError, setTerritoryError] = useState('');

  // Модальне вікно опису виконаних робіт при закритті заявки
  const [completingTicket, setCompletingTicket] = useState(null);
  const [completionReport, setCompletionReport] = useState('');
  const [usedReserveId, setUsedReserveId] = useState('');
  const [usedReserveQty, setUsedReserveQty] = useState(1);

  const isAdminActive = Boolean(isAdmin && currentUser?.role === 'admin');
  const canViewReserve = Boolean(
    currentUser && ['admin', 'engineer', 'electrician'].includes(currentUser.role)
  );
  const canViewKnowledge = Boolean(
    currentUser && ['admin', 'engineer', 'electrician'].includes(currentUser.role)
  );
  const canViewEquipment = Boolean(
    currentUser && ['admin', 'engineer', 'electrician'].includes(currentUser.role)
  );
  const canManageReserve = isAdminActive;
  const canApproveTickets = Boolean(currentUser && (currentUser.role === 'admin' || isAdmin));
  const canApproveTicket = (tk) =>
    Boolean(currentUser && (canApproveTickets || (tk?.author && tk.author === currentUser.name)));
  const canTakeTickets = Boolean(
    currentUser && ['admin', 'engineer', 'electrician'].includes(currentUser.role)
  );

  // Ефективна територія резерву
  const effectiveReserveTerritory = useMemo(() => {
    const userTerritory = currentUser?.territory;
    if (userTerritory && userTerritory !== 'Усі') {
      return userTerritory;
    }
    return selectedTerritory;
  }, [currentUser, selectedTerritory]);

  const pushLog = (action, actorOverride = null) => {
    const actor = actorOverride || currentUser?.name || 'Система';
    const time = new Date().toLocaleTimeString('uk-UA', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    setActivityLog((prev) => [
      {
        id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        time,
        actor,
        action,
      },
      ...prev.slice(0, 29),
    ]);
  };

  const handleExportJson = () => {
    if (!isAdminActive) return;
    const backup = {
      exportedAt: new Date().toISOString(),
      users,
      territories,
      equipmentList,
      reserveCategories,
      reserveList,
      tickets,
      knowledgeBase,
      activityLog,
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mavp-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushLog('Експортував резервну копію JSON');
  };

  const handleImportJson = (e) => {
    if (!isAdminActive) return;
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const backup = JSON.parse(typeof reader.result === 'string' ? reader.result : '{}');
        if (Array.isArray(backup.users) && backup.users.length) {
          setUsers(sanitizeArray(backup.users, users));
        }
        if (Array.isArray(backup.territories) && backup.territories.length) {
          setTerritories(sanitizeArray(backup.territories, territories));
        }
        if (Array.isArray(backup.equipmentList) && backup.equipmentList.length) {
          setEquipmentList(sanitizeArray(backup.equipmentList, equipmentList));
        }
        if (Array.isArray(backup.reserveCategories) && backup.reserveCategories.length) {
          const cleanCats = sanitizeArray(backup.reserveCategories, []).filter(
            (cat) => typeof cat === 'string' && cat.trim().length > 0
          );
          if (cleanCats.length) setReserveCategories(cleanCats);
        }
        if (Array.isArray(backup.reserveList)) {
          setReserveList(sanitizeArray(backup.reserveList, []));
        }
        if (Array.isArray(backup.tickets)) {
          setTickets(sanitizeArray(backup.tickets, []));
        }
        if (Array.isArray(backup.knowledgeBase) && backup.knowledgeBase.length) {
          setKnowledgeBase(sanitizeArray(backup.knowledgeBase, knowledgeBase));
        }
        if (Array.isArray(backup.activityLog)) {
          setActivityLog(sanitizeLogEntries(backup.activityLog));
        }

        pushLog('Імпортував резервну копію JSON');
      } catch {
        pushLog('Помилка імпорту JSON-файлу');
      } finally {
        e.target.value = '';
      }
    };
    reader.readAsText(file);
  };

  const handleKnowledgePdfChange = (e) => {
    if (!isAdminActive) return;
    const file = e.target.files?.[0];
    if (!file) return;

    const isPdf =
      file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      setKnowledgeError('Оберіть файл у форматі PDF.');
      e.target.value = '';
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setKnowledgeError('Розмір PDF-файлу не повинен перевищувати 10 МБ.');
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setKnowledgeError('');
      setNewKnowledge((prev) => ({
        ...prev,
        pdfName: file.name,
        pdfDataUrl: typeof reader.result === 'string' ? reader.result : '',
      }));
    };
    reader.onerror = () => {
      setKnowledgeError('Не вдалося прочитати PDF-файл.');
    };
    reader.readAsDataURL(file);
  };

  const handleSaveKnowledge = (e) => {
    e.preventDefault();
    if (!isAdminActive || !newKnowledge.title.trim()) return;

    const payload = {
      title: newKnowledge.title.trim(),
      category: newKnowledge.category,
      desc: newKnowledge.desc.trim() || 'Інструкція / технічна довідка.',
      content: newKnowledge.content.trim(),
      pdfName: newKnowledge.pdfName || '',
      pdfDataUrl: newKnowledge.pdfDataUrl || '',
    };

    if (editingKnowledgeId) {
      setKnowledgeBase((prev) =>
        prev.map((item) =>
          item.id === editingKnowledgeId ? { ...item, ...payload } : item
        )
      );
      pushLog(`Оновив статтю бази знань «${payload.title}»`);
    } else {
      const created = {
        id: `kb-${Date.now().toString().slice(-4)}`,
        ...payload,
      };
      setKnowledgeBase((prev) => [created, ...prev]);
      pushLog(`Додав статтю бази знань «${payload.title}»`);
    }

    setEditingKnowledgeId(null);
    setNewKnowledge({
      title: '',
      category: 'Електрочастина',
      desc: '',
      content: '',
      pdfName: '',
      pdfDataUrl: '',
    });
    setKnowledgeError('');
    setIsKnowledgeModalOpen(false);
  };

  const handleCreateReserveCategory = (e) => {
    e.preventDefault();
    if (!isAdminActive) return;
    const trimmed = newReserveCategoryName.trim();
    if (!trimmed) return;
    if (!reserveCategories.includes(trimmed)) {
      setReserveCategories((prev) => [...prev, trimmed]);
    }
    setSelectedReserveCategory(trimmed);
    setNewReserveItem((prev) => ({ ...prev, category: trimmed }));
    setNewReserveCategoryName('');
    setIsReserveCategoryModalOpen(false);
  };

  const handleCreateReserveItem = (e) => {
    e.preventDefault();
    if (!isAdminActive || !newReserveItem.name.trim()) return;
    const qty = Math.max(1, Number(newReserveItem.quantity) || 1);
    const category =
      newReserveItem.category ||
      (selectedReserveCategory !== 'Усі'
        ? selectedReserveCategory
        : reserveCategories[0] || 'Інше');
    const created = {
      id: `res-${Date.now().toString().slice(-4)}`,
      name: newReserveItem.name.trim(),
      invNumber:
        newReserveItem.invNumber.trim() ||
        `РЗ-${newReserveItem.type === 'КВПіА' ? 'КВП' : 'ЕЛ'}-${Math.floor(10 + Math.random() * 89)}`,
      type: newReserveItem.type,
      category,
      location: newReserveItem.location || territories[0]?.id || '',
      model: newReserveItem.model.trim() || 'Модель не вказана',
      quantity: qty,
      condition: newReserveItem.condition,
      notes: newReserveItem.notes.trim() || 'Резервна одиниця на складі.',
    };
    setReserveList((prev) => [created, ...prev]);
    pushLog(`Додав у резерв «${created.name}» (${qty} шт., ${category})`);
    setNewReserveItem({
      name: '',
      invNumber: '',
      type: 'Електрочастина',
      category: reserveCategories[0] || 'Інше',
      location: territories[0]?.id || '',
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
    const promotedEquipment = {
      id: `eq-${Date.now().toString().slice(-4)}`,
      name: item.name.replace(/\s*\(резерв\)\s*$/i, ''),
      invNumber: item.invNumber,
      type: item.type,
      location: item.location,
      model: item.model,
      status: 'В роботі',
      params: [
        { label: 'Стан при видачі', value: item.condition },
        { label: 'Джерело', value: 'База резерву' },
      ],
      history: [
        {
          date: new Date().toLocaleDateString('uk-UA'),
          desc: `Видано з бази резервного обладнання (${item.notes || 'без приміток'})`,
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

  useEffect(() => {
    if (!currentUser) {
      setIsAdmin(false);
      setActiveTab('dashboard');
      return;
    }
    if (currentUser.role !== 'admin') {
      setIsAdmin(false);
    }
    if (activeTab === 'reserve' && !canViewReserve) {
      setActiveTab('dashboard');
    }
    if (activeTab === 'knowledge' && !canViewKnowledge) {
      setActiveTab('dashboard');
    }
    if (activeTab === 'equipment' && !canViewEquipment) {
      setActiveTab('dashboard');
    }
  }, [currentUser, activeTab, canViewReserve, canViewKnowledge, canViewEquipment]);

  const visibleEquipment = useMemo(() => {
    if (selectedTerritory === 'Усі') return equipmentList;
    return equipmentList.filter((eq) => eq.location === selectedTerritory);
  }, [equipmentList, selectedTerritory]);

  const visibleTickets = useMemo(() => {
    const cleanTickets = sanitizeArray(tickets, []);
    const byTerritory =
      selectedTerritory === 'Усі'
        ? cleanTickets
        : cleanTickets.filter(
            (tk) =>
              String(tk?.location || '').trim().toLowerCase() ===
              String(selectedTerritory).trim().toLowerCase()
          );

    const byStatus = byTerritory.filter((tk) => {
      if (ticketStatusFilter === 'Усі') return true;
      if (ticketStatusFilter === 'Мої') {
        return (
          tk.author === currentUser?.name ||
          tk.takenBy === currentUser?.name ||
          tk.assignee === currentUser?.name
        );
      }
      return tk.status === ticketStatusFilter;
    });

    const q = ticketSearchQuery.trim().toLowerCase();
    if (!q) return byStatus;
    return byStatus.filter(
      (tk) =>
        String(tk.id || '').toLowerCase().includes(q) ||
        String(tk.equipmentName || '').toLowerCase().includes(q) ||
        String(tk.description || '').toLowerCase().includes(q) ||
        String(tk.author || '').toLowerCase().includes(q)
    );
  }, [tickets, selectedTerritory, ticketStatusFilter, ticketSearchQuery, currentUser]);

  const visibleReserve = useMemo(() => {
    if (!canViewReserve) return [];
    const byTerritory =
      effectiveReserveTerritory === 'Усі'
        ? reserveList
        : reserveList.filter((item) => item.location === effectiveReserveTerritory);
    if (selectedReserveCategory === 'Усі') return byTerritory;
    return byTerritory.filter((item) => (item.category || 'Інше') === selectedReserveCategory);
  }, [canViewReserve, reserveList, effectiveReserveTerritory, selectedReserveCategory]);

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
    const electroCount = visibleEquipment.filter((eq) => eq.type === 'Електрочастина').length;
    const kvpCount = visibleEquipment.filter((eq) => eq.type === 'КВПіА').length;
    return { openTickets, criticalTickets, electroCount, kvpCount };
  }, [visibleTickets, visibleEquipment]);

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
    const eq = eqId ? equipmentList.find((item) => item.id === eqId) : null;
    setTicketFormError('');
    setNewTicket({
      equipmentId: eq ? eq.id : '',
      equipmentName: eq ? eq.name : '',
      location:
        eq?.location || (selectedTerritory !== 'Усі' ? selectedTerritory : territories[0]?.id || ''),
      type: eq?.type || 'Електрочастина',
      description: '',
      priority: 'Середній',
    });
    setIsModalOpen(true);
  };

  const handleCreateTicket = (e) => {
    e.preventDefault();
    if (!currentUser) {
      setTicketFormError('Спочатку увійдіть у свій обліковий запис.');
      return;
    }
    const trimmedEquipment = (newTicket.equipmentName || '').trim();
    const trimmedDescription = (newTicket.description || '').trim();
    if (!trimmedEquipment || !trimmedDescription) {
      setTicketFormError('Вкажіть назву обладнання та опис несправності.');
      return;
    }

    const matchedEq = equipmentList.find(
      (item) =>
        item.id === newTicket.equipmentId ||
        item.name.toLowerCase() === trimmedEquipment.toLowerCase()
    );
    const resolvedLocation =
      newTicket.location ||
      matchedEq?.location ||
      (selectedTerritory !== 'Усі' ? selectedTerritory : territories[0]?.id || 'Без території');

    const created = {
      id: `TK-${Date.now().toString().slice(-4)}`,
      equipmentId: matchedEq ? matchedEq.id : '',
      equipmentName: trimmedEquipment,
      location: resolvedLocation,
      type: newTicket.type || matchedEq?.type || 'Електрочастина',
      description: trimmedDescription,
      priority: newTicket.priority || 'Середній',
      status: 'Нова',
      approvedBy: null,
      takenBy: null,
      takenAt: null,
      author: currentUser.name,
      assignee: '',
      createdAt: new Date().toLocaleDateString('uk-UA'),
    };

    setTickets((prev) => [created, ...prev]);
    pushLog(`Створив заявку ${created.id} (${created.equipmentName})`);
    setTicketFormError('');
    setIsModalOpen(false);
    if (selectedTerritory !== 'Усі' && selectedTerritory !== resolvedLocation) {
      setSelectedTerritory('Усі');
    }
    setActiveTab('tickets');
  };

  const handleTakeTicket = (ticketId) => {
    if (!canTakeTickets || !currentUser) return;
    const takenAt = new Date().toLocaleString('uk-UA', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
    setTickets((prev) =>
      prev.map((tk) =>
        tk.id === ticketId
          ? {
              ...tk,
              status: tk.status === 'Нова' ? 'В роботі' : tk.status,
              assignee: currentUser.name,
              takenBy: currentUser.name,
              takenAt,
            }
          : tk
      )
    );
    pushLog(`Взяв у роботу заявку ${ticketId}`);
  };

  const handleStatusChange = (ticketId, nextStatus) => {
    if (!canApproveTickets && !canTakeTickets) return;
    if (nextStatus === 'Виконано') {
      const target = tickets.find((tk) => tk.id === ticketId);
      if (target) {
        setCompletingTicket(target);
        setCompletionReport(target.resolution || '');
      }
      return;
    }
    setTickets((prev) =>
      prev.map((tk) =>
        tk.id === ticketId
          ? {
              ...tk,
              status: nextStatus,
            }
          : tk
      )
    );
    pushLog(`Змінив статус заявки ${ticketId} на «${nextStatus}»`);
  };

  const handleConfirmCompleteTicket = (e) => {
    e.preventDefault();
    if (!completingTicket) return;
    const reportText = completionReport.trim();
    if (!reportText) return;
    const completedAt = new Date().toLocaleString('uk-UA', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
    const completedBy = currentUser?.name || 'Адмін';

    setTickets((prev) =>
      prev.map((tk) =>
        tk.id === completingTicket.id
          ? {
              ...tk,
              status: 'Виконано',
              resolution: reportText,
              completedBy,
              completedAt,
              approvedBy: completedBy,
            }
          : tk
      )
    );

    pushLog(`Виконав заявку ${completingTicket.id}: ${reportText}`);
    setCompletingTicket(null);
    setCompletionReport('');
    setUsedReserveId('');
    setUsedReserveQty(1);
  };

  const handlePrintQrLabel = (eq) => {
    if (!eq) return;
    const win = window.open('', '_blank', 'width=360,height=280');
    if (!win) return;
    win.document.write(`<!doctype html><html lang="uk"><head><meta charset="utf-8"><title>QR ${eq.invNumber}</title>
      <style>body{font-family:sans-serif;padding:16px;text-align:center;color:#0f172a}
      .box{border:2px dashed #94a3b8;border-radius:12px;padding:16px}
      .inv{font-size:18px;font-weight:800;margin:0 0 6px}
      .name{font-size:14px;font-weight:700;margin:0 0 4px}
      .meta{font-size:11px;color:#475569;margin:0 0 12px}
      .code{display:inline-block;padding:10px 14px;border:2px solid #0f172a;border-radius:8px;font-family:monospace;font-size:12px;font-weight:700}
      </style></head><body><div class="box">
      <p class="inv">${eq.invNumber}</p>
      <p class="name">${eq.name}</p>
      <p class="meta">${eq.model} • ${eq.location}</p>
      <div class="code">M&amp;AVP • ${eq.invNumber}</div>
      </div><script>window.print();</script></body></html>`);
    win.document.close();
  };

  const handleApproveTicket = (ticketId) => {
    const target = tickets.find((tk) => tk.id === ticketId);
    if (!target || !canApproveTicket(target)) return;
    setTickets((prev) =>
      prev.map((tk) =>
        tk.id === ticketId
          ? { ...tk, status: 'В роботі', approvedBy: currentUser?.name || 'Адмін' }
          : tk
      )
    );
    pushLog(`Підтвердив заявку ${ticketId}`);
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
    if (user.territory && user.territory !== 'Усі') {
      setSelectedTerritory(user.territory);
    }
    setAuthPin('');
    setAuthError('');
    setAuthNotice('');
    setEditingUserId(null);
    setIsAddUserOpen(false);
    setIsAuthModalOpen(false);
    pushLog('Увійшов у систему', user.name);
  };

  const handleLogout = () => {
    setSelectedEquipment(null);
    setSelectedKnowledge(null);
    setIsModalOpen(false);
    setIsTerritoryModalOpen(false);
    setIsEquipmentModalOpen(false);
    setIsKnowledgeModalOpen(false);
    setIsReserveModalOpen(false);
    setIsReserveCategoryModalOpen(false);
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
    const createdUser = {
      id: `u-${Date.now().toString().slice(-5)}`,
      name: trimmedName,
      role: newUserRole,
      roleLabel: getRoleLabel(newUserRole),
      territory: newUserTerritory || 'Усі',
      pin: trimmedPin,
    };
    setUsers((prev) => [...prev, createdUser]);
    setAuthUserId(createdUser.id);
    setNewUserName('');
    setNewUserPin('');
    setNewUserRole('requester');
    setNewUserTerritory('Усі');
    setAuthError('');
    setAuthNotice(`Користувача «${createdUser.name}» додано (PIN: ${createdUser.pin}).`);
    setIsAddUserOpen(false);
    pushLog(`Додав користувача «${createdUser.name}» (${createdUser.territory})`);
  };

  const handleStartEditUser = (user) => {
    if (!isAdminActive) return;
    setAuthError('');
    setAuthNotice('');
    setEditingUserId(user.id);
    setEditUserName(user.name);
    setEditUserRole(user.role);
    setEditUserTerritory(user.territory || 'Усі');
    setEditUserPin(user.pin);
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
    const updatedTerritory = editUserTerritory || 'Усі';
    setUsers((prev) =>
      prev.map((u) =>
        u.id === editingUserId
          ? {
              ...u,
              name: trimmedName,
              role: editUserRole,
              roleLabel: updatedRoleLabel,
              territory: updatedTerritory,
              pin: trimmedPin,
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
              territory: updatedTerritory,
              pin: trimmedPin,
            }
          : prev
      );
      if (editUserRole !== 'admin') setIsAdmin(false);
    }
    setEditingUserId(null);
    setAuthError('');
    setAuthNotice(`Дані користувача «${trimmedName}» оновлено.`);
    pushLog(`Оновив користувача «${trimmedName}»`);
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
    if (authUserId === userId) setAuthUserId(remaining[0].id);
    if (editingUserId === userId) setEditingUserId(null);
    if (currentUser?.id === userId) {
      handleLogout();
      return;
    }
    setAuthError('');
    setAuthNotice(`Користувача «${target.name}» видалено.`);
    pushLog(`Видалив користувача «${target.name}»`);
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
    };
    setTerritories((prev) => [...prev, created]);
    pushLog(`Додав територію «${created.name}»`);
    setNewTerritory({ name: '', code: '', description: '' });
    setIsTerritoryModalOpen(false);
  };

  const handleDeleteTerritory = (e, territoryId) => {
    e.stopPropagation();
    if (!isAdminActive) return;

    const eqCount = equipmentList.filter((eq) => eq.location === territoryId).length;
    const tkCount = tickets.filter((tk) => tk.location === territoryId).length;
    const resCount = reserveList.filter((r) => r.location === territoryId).length;

    const remainingTerritories = territories.filter((t) => t.id !== territoryId);
    const fallbackLocation = remainingTerritories[0]?.id || 'Без території';

    if (eqCount > 0) {
      setEquipmentList((prev) =>
        prev.map((eq) => (eq.location === territoryId ? { ...eq, location: fallbackLocation } : eq))
      );
    }
    if (tkCount > 0) {
      setTickets((prev) =>
        prev.map((tk) => (tk.location === territoryId ? { ...tk, location: fallbackLocation } : tk))
      );
    }
    if (resCount > 0) {
      setReserveList((prev) =>
        prev.map((r) => (r.location === territoryId ? { ...r, location: fallbackLocation } : r))
      );
    }

    setTerritoryError('');
    setTerritories(remainingTerritories);
    if (selectedTerritory === territoryId) setSelectedTerritory('Усі');
    pushLog(
      eqCount || tkCount || resCount
        ? `Видалив територію «${territoryId}» (об’єкти перенесено в «${fallbackLocation}»)`
        : `Видалив територію «${territoryId}»`
    );
  };

  const handleCreateEquipment = (e) => {
    e.preventDefault();
    if (!isAdminActive || !newEquipment.name.trim()) return;
    const created = {
      id: `eq-${Date.now().toString().slice(-4)}`,
      name: newEquipment.name.trim(),
      invNumber:
        newEquipment.invNumber.trim() ||
        `${newEquipment.type === 'КВПіА' ? 'КВП' : 'ЕЛ'}-${Math.floor(1000 + Math.random() * 9000)}`,
      type: newEquipment.type,
      location: newEquipment.location,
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
    pushLog(`Додав обладнання «${created.name}»`);
    setNewEquipment({
      name: '',
      invNumber: '',
      type: 'Електрочастина',
      location: territories[0]?.id || '',
      model: '',
      status: 'В роботі',
    });
    setIsEquipmentModalOpen(false);
  };

  const handleDeleteEquipment = (e, eqId) => {
    if (e) e.stopPropagation();
    if (!isAdminActive) return;
    const target = equipmentList.find((item) => item.id === eqId);
    setEquipmentList((prev) => prev.filter((item) => item.id !== eqId));
    if (selectedEquipment?.id === eqId) setSelectedEquipment(null);
    pushLog(`Видалив обладнання «${target?.name || eqId}»`);
  };

  const openCreateKnowledgeModal = () => {
    if (!isAdminActive) return;
    setEditingKnowledgeId(null);
    setKnowledgeError('');
    setNewKnowledge({
      title: '',
      category: 'Електрочастина',
      desc: '',
      content: '',
      pdfName: '',
      pdfDataUrl: '',
    });
    setIsKnowledgeModalOpen(true);
  };

  const openEditKnowledgeModal = (item) => {
    if (!isAdminActive || !item) return;
    setSelectedKnowledge(null);
    setEditingKnowledgeId(item.id);
    setKnowledgeError('');
    setNewKnowledge({
      title: item.title || '',
      category: item.category || 'Електрочастина',
      desc: item.desc || '',
      content: item.content || '',
      pdfName: item.pdfName || '',
      pdfDataUrl: item.pdfDataUrl || '',
    });
    setIsKnowledgeModalOpen(true);
  };

  const handleDeleteKnowledge = (id) => {
    if (!isAdminActive) return;
    setKnowledgeBase((prev) => prev.filter((item) => item.id !== id));
    if (selectedKnowledge?.id === id) setSelectedKnowledge(null);
    pushLog('Видалив статтю бази знань');
  };

  const navItems = useMemo(() => {
    const base = [
      { id: 'dashboard', label: 'Дашборд', icon: LayoutDashboard },
      { id: 'territories', label: 'Території', icon: MapPin },
    ];
    if (canViewEquipment) {
      base.push({ id: 'equipment', label: 'Обладнання', icon: Cpu });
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
    if (canViewKnowledge) {
      base.push({ id: 'knowledge', label: 'База знань', icon: BookOpen });
    }
    return base;
  }, [canViewEquipment, canViewReserve, visibleReserve, stats.openTickets, canViewKnowledge]);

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

  const kipaBackgroundStyle = {
    backgroundColor: '#eef3f8',
    backgroundImage: [
      'radial-gradient(ellipse 68% 52% at 12% 10%, rgba(37, 99, 235, 0.16), transparent 60%)',
      'radial-gradient(ellipse 60% 48% at 90% 16%, rgba(13, 148, 136, 0.14), transparent 62%)',
      'radial-gradient(ellipse 65% 55% at 72% 94%, rgba(79, 70, 229, 0.13), transparent 60%)',
      'linear-gradient(to right, rgba(15, 23, 42, 0.045) 1px, transparent 1px)',
      'linear-gradient(to bottom, rgba(15, 23, 42, 0.045) 1px, transparent 1px)',
      'linear-gradient(to right, rgba(37, 99, 235, 0.085) 1px, transparent 1px)',
      'linear-gradient(to bottom, rgba(37, 99, 235, 0.085) 1px, transparent 1px)',
    ].join(', '),
    backgroundSize: '100% 100%, 100% 100%, 100% 100%, 16px 16px, 16px 16px, 80px 80px, 80px 80px',
  };

  const kipaOverlayPattern =
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='440' height='360' viewBox='0 0 440 360'%3E%3Cg fill='none' stroke='%231e3a8a' stroke-opacity='0.075' stroke-width='1.35' stroke-linecap='round' stroke-linejoin='round'%3E%3Ccircle cx='86' cy='92' r='44'/%3E%3Ccircle cx='86' cy='92' r='36' stroke-dasharray='3 5'/%3E%3Cpath d='M58 106 A34 34 0 0 1 114 106'/%3E%3Cpath d='M86 92 L106 72' stroke-width='1.7'/%3E%3Crect x='76' y='136' width='20' height='14' rx='2'/%3E%3Cpath d='M86 150 v18'/%3E%3Crect x='250' y='44' width='78' height='112' rx='6'/%3E%3Cline x1='289' y1='44' x2='289' y2='156'/%3E%3Crect x='260' y='62' width='20' height='10' rx='1.5'/%3E%3Cpath d='M260 84 h20M260 94 h15M298 68 h20M298 78 h16'/%3E%3Ccircle cx='306' cy='132' r='6'/%3E%3Cpath d='M72 268 h24 v-36 h20 v36 h24'/%3E%3Ccircle cx='96' cy='250' r='16'/%3E%3Ccircle cx='120' cy='250' r='16'/%3E%3Crect x='314' y='234' width='56' height='42' rx='8'/%3E%3Ccircle cx='342' cy='255' r='11'/%3E%3Cpath d='M342 276 v28 M330 304 h24'/%3E%3Cpath d='M188 118 h14 M195 111 v14' stroke-opacity='0.09'/%3E%3Cpath d='M212 292 h14 M219 285 v14' stroke-opacity='0.09'/%3E%3Cpath d='M130 92 h120 M328 100 h46 v134' stroke-dasharray='5 5' stroke-opacity='0.055'/%3E%3C/g%3E%3C/svg%3E\")";

  if (!currentUser) {
    return (
      <div
        className="relative min-h-screen text-slate-900 flex items-center justify-center p-4 overflow-hidden"
        style={kipaBackgroundStyle}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-90"
          style={{
            backgroundImage: kipaOverlayPattern,
            backgroundRepeat: 'repeat',
            backgroundSize: '440px 360px',
          }}
        />
        <form
          onSubmit={handleLogin}
          className="relative z-10 bg-white/90 backdrop-blur-md rounded-2xl max-w-md w-full shadow-xl border border-white/80 ring-1 ring-slate-900/5 overflow-hidden"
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
    <div
      className="relative min-h-screen text-slate-900 flex flex-col md:flex-row overflow-x-hidden"
      style={kipaBackgroundStyle}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 opacity-80"
        style={{
          backgroundImage: kipaOverlayPattern,
          backgroundRepeat: 'repeat',
          backgroundSize: '440px 360px',
        }}
      />
      {/* Бокове меню (ПК) */}
      <aside className="relative z-10 hidden md:flex md:w-72 md:flex-col md:shrink-0 bg-white/90 backdrop-blur-md border-r border-slate-200/80 p-4 justify-between sticky top-0 h-screen">
        <div className="space-y-6">
          <div className="flex items-center gap-3 px-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-emerald-600 flex items-center justify-center text-white shadow-sm">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-bold text-slate-900 text-base leading-tight">M&AVP</h1>
              <p className="text-[11px] text-slate-500">Електро • КВПіА • ТОіР</p>
            </div>
          </div>

          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 space-y-1.5">
            <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-indigo-600" /> Територія
            </label>
            <select
              value={selectedTerritory}
              onChange={(e) => setSelectedTerritory(e.target.value)}
              className="w-full px-2.5 py-2 text-xs font-semibold bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 text-slate-800"
            >
              <option value="Усі">Усі території</option>
              {territories.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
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
      <header className="relative z-10 md:hidden sticky top-0 bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-4 py-3 space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-600 to-emerald-600 flex items-center justify-center text-white">
              <Settings className="w-4 h-4" />
            </div>
            <span className="font-bold text-slate-900 text-sm">M&AVP</span>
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
          <select
            value={selectedTerritory}
            onChange={(e) => setSelectedTerritory(e.target.value)}
            className="w-full px-2.5 py-1.5 text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 text-slate-800"
          >
            <option value="Усі">Усі території</option>
            {territories.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </div>
      </header>

      {/* Основний контент */}
      <main className="relative z-10 flex-1 p-4 md:p-8 pb-24 md:pb-8 max-w-6xl w-full mx-auto">
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">Огляд стану</h2>
                <p className="text-sm text-slate-500 mt-0.5">
                  Територія:{' '}
                  <span className="font-semibold text-indigo-600">
                    {selectedTerritory === 'Усі' ? 'Усі території підприємства' : selectedTerritory}
                  </span>
                </p>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                {isAdminActive && (
                  <>
                    <button
                      type="button"
                      onClick={handleExportJson}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 shadow-sm"
                    >
                      <Download className="w-3.5 h-3.5" /> Експорт JSON
                    </button>
                    <button
                      type="button"
                      onClick={() => importInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 shadow-sm"
                    >
                      <Upload className="w-3.5 h-3.5" /> Імпорт JSON
                    </button>
                    <input
                      ref={importInputRef}
                      type="file"
                      accept="application/json,.json"
                      onChange={handleImportJson}
                      className="hidden"
                    />
                  </>
                )}
                <button
                  onClick={() => setActiveTab('territories')}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 px-2 py-1.5"
                >
                  Території <ChevronRight className="w-4 h-4" />
                </button>
              </div>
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
                  <span className="text-xs font-medium text-slate-500">Електрочастина</span>
                  <Zap className="w-4 h-4 text-amber-500" />
                </div>
                <p className="text-2xl font-bold text-slate-900">{stats.electroCount}</p>
              </div>

              <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-slate-500">Прилади КВПіА</span>
                  <Gauge className="w-4 h-4 text-emerald-600" />
                </div>
                <p className="text-2xl font-bold text-slate-900">{stats.kvpCount}</p>
              </div>
            </div>

            {canViewReserve && (
              <div className="bg-white rounded-2xl border border-amber-200/80 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-amber-100 flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2">
                    <PackageCheck className="w-4 h-4 text-amber-600" />
                    <h3 className="font-bold text-slate-900">
                      Наявний резерв ({effectiveReserveTerritory})
                    </h3>
                  </div>
                  <button
                    onClick={() => setActiveTab('reserve')}
                    className="text-xs font-semibold text-amber-700 hover:underline"
                  >
                    Відкрити резерв
                  </button>
                </div>
                <div className="divide-y divide-slate-100">
                  {visibleReserve.length === 0 ? (
                    <p className="p-5 text-xs text-slate-500 text-center">
                      Для території «{effectiveReserveTerritory}» позицій у резерві немає.
                    </p>
                  ) : (
                    visibleReserve.slice(0, 4).map((item) => (
                      <div
                        key={item.id}
                        className="p-3.5 flex items-center justify-between gap-3 hover:bg-amber-50/30"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-[11px] font-bold text-amber-700">
                              {item.invNumber}
                            </span>
                            <span className="text-sm font-semibold text-slate-900 truncate">
                              {item.name}
                            </span>
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                              {item.category || 'Інше'}
                            </span>
                            {item.quantity <= 1 && (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
                                Критично
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {item.location} • {item.condition}
                          </p>
                        </div>
                        <span
                          className={`text-xs font-bold px-2.5 py-1 rounded-full border shrink-0 ${
                            item.quantity <= 1
                              ? 'bg-rose-50 text-rose-700 border-rose-200'
                              : 'bg-amber-50 text-amber-800 border-amber-200'
                          }`}
                        >
                          {item.quantity} шт.
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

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
                  <h3 className="font-bold text-slate-900">Журнал змін (автозбереження у браузері)</h3>
                  <span className="text-xs text-slate-400">{activityLog.length} записів</span>
                </div>
                <div className="divide-y divide-slate-100 max-h-60 overflow-y-auto">
                  {activityLog.length === 0 ? (
                    <p className="p-5 text-xs text-slate-500 text-center">
                      Поки що змін не зафіксовано. Дані автоматично зберігаються у браузері.
                    </p>
                  ) : (
                    activityLog.map((entry) => (
                      <div
                        key={entry.id}
                        className="px-4 py-2.5 flex items-center justify-between gap-3 text-xs"
                      >
                        <span className="text-slate-700">
                          <b className="font-semibold text-slate-900">{entry.actor}</b> — {entry.action}
                        </span>
                        <span className="text-slate-400 shrink-0 font-mono">{entry.time}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'territories' && (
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
                const eqItems = equipmentList.filter((e) => e.location === t.id);
                const elCount = eqItems.filter((e) => e.type === 'Електрочастина').length;
                const kvpCount = eqItems.filter((e) => e.type === 'КВПіА').length;
                const openCount = tickets.filter(
                  (tk) => tk.location === t.id && tk.status !== 'Виконано'
                ).length;
                const isSelected = selectedTerritory === t.id;

                return (
                  <div
                    key={t.id}
                    onClick={() => {
                      setSelectedTerritory(t.id);
                      setActiveTab('dashboard');
                    }}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedTerritory(t.id);
                        setActiveTab('dashboard');
                      }
                    }}
                    className={`cursor-pointer text-left bg-white rounded-2xl p-5 border transition-all shadow-sm hover:shadow-md ${
                      isSelected
                        ? 'border-indigo-500 ring-2 ring-indigo-500/20'
                        : 'border-slate-200 hover:border-indigo-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                        <Building2 className="w-5 h-5" />
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                          {t.code}
                        </span>
                        {isAdminActive && (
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
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'equipment' && canViewEquipment && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">Реєстр обладнання</h2>
                <p className="text-sm text-slate-500 mt-0.5">
                  Пошук за назвою, моделлю або інвентарним номером
                </p>
              </div>
              {isAdminActive && (
                <button
                  onClick={() => {
                    setNewEquipment((prev) => ({
                      ...prev,
                      location:
                        selectedTerritory !== 'Усі' ? selectedTerritory : territories[0]?.id || '',
                    }));
                    setIsEquipmentModalOpen(true);
                  }}
                  className="inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl shadow-sm transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Додати обладнання
                </button>
              )}
            </div>

            <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Пошук обладнання..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                <option value="Усі">Усі напрями</option>
                <option value="Електрочастина">Електрочастина</option>
                <option value="КВПіА">КВПіА</option>
              </select>
              <select
                value={selectedTerritory}
                onChange={(e) => setSelectedTerritory(e.target.value)}
                className="px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                <option value="Усі">Усі території</option>
                {territories.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredEquipment.map((eq) => (
                <div
                  key={eq.id}
                  onClick={() => setSelectedEquipment(eq)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedEquipment(eq);
                    }
                  }}
                  className="cursor-pointer text-left bg-white rounded-2xl p-4 border border-slate-200 hover:border-indigo-300 shadow-sm hover:shadow-md transition-all"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                          eq.type === 'КВПіА'
                            ? 'bg-emerald-50 text-emerald-600'
                            : 'bg-amber-50 text-amber-600'
                        }`}
                      >
                        {eq.type === 'КВПіА' ? (
                          <Gauge className="w-5 h-5" />
                        ) : (
                          <Zap className="w-5 h-5" />
                        )}
                      </div>
                      <div>
                        <p className="text-[11px] font-bold text-slate-400">{eq.invNumber}</p>
                        <h3 className="font-bold text-slate-900 text-sm">{eq.name}</h3>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                          eq.status === 'В роботі'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}
                      >
                        {eq.status}
                      </span>
                      {isAdminActive && (
                        <button
                          type="button"
                          onClick={(e) => handleDeleteEquipment(e, eq.id)}
                          className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                          title="Видалити обладнання"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
                    <span>{eq.model}</span>
                    <span className="inline-flex items-center gap-1 font-medium text-slate-600">
                      <MapPin className="w-3 h-3" /> {eq.location}
                    </span>
                  </div>
                </div>
              ))}
              {filteredEquipment.length === 0 && (
                <div className="md:col-span-2 bg-white rounded-2xl p-8 text-center text-sm text-slate-500 border border-slate-200">
                  Обладнання за заданими фільтрами не знайдено.
                </div>
              )}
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
                  Складський резерв для швидкої заміни • Територія: <b>{effectiveReserveTerritory}</b>
                  {!canManageReserve && ' • Режим перегляду'}
                </p>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                {canManageReserve && (
                  <>
                    <button
                      type="button"
                      onClick={() => setIsReserveCategoryModalOpen(true)}
                      className="inline-flex items-center justify-center gap-1.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-semibold px-3 py-2.5 rounded-xl shadow-sm transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Підпункт
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setNewReserveItem((prev) => ({
                          ...prev,
                          category:
                            selectedReserveCategory !== 'Усі'
                              ? selectedReserveCategory
                              : reserveCategories[0] || 'Інше',
                          location:
                            effectiveReserveTerritory !== 'Усі'
                              ? effectiveReserveTerritory
                              : territories[0]?.id || '',
                        }));
                        setIsReserveModalOpen(true);
                      }}
                      className="inline-flex items-center justify-center gap-2 bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl shadow-sm transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                      Додати в резерв
                    </button>
                  </>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {['Усі', ...reserveCategories].map((cat) => {
                const active = selectedReserveCategory === cat;
                const count =
                  cat === 'Усі'
                    ? reserveList.filter(
                        (item) =>
                          effectiveReserveTerritory === 'Усі' ||
                          item.location === effectiveReserveTerritory
                      ).length
                    : reserveList.filter(
                        (item) =>
                          (effectiveReserveTerritory === 'Усі' ||
                            item.location === effectiveReserveTerritory) &&
                          (item.category || 'Інше') === cat
                      ).length;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedReserveCategory(cat)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                      active
                        ? 'bg-amber-600 text-white border-amber-600'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <span>{cat}</span>
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                        active ? 'bg-amber-700 text-amber-50' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {Number(count) || 0}
                    </span>
                  </button>
                );
              })}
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
                      <span
                        className={`text-xs font-bold px-2.5 py-1 rounded-full border shrink-0 ${
                          item.quantity <= 1
                            ? 'bg-rose-50 text-rose-700 border-rose-200'
                            : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}
                      >
                        {item.quantity <= 1 ? '⚠ ' : ''}
                        {item.quantity} шт.
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-2">{item.notes}</p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 flex-wrap">
                    <div className="text-[11px] text-slate-500 flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200/70">
                        {item.category || 'Інше'}
                      </span>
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
                  У базі резерву за обраною територією або підпунктом позицій немає.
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
                  Облік дефектів та робіт ({selectedTerritory}) • Показано: <b>{visibleTickets.length}</b> з{' '}
                  <b>{tickets.length}</b>
                </p>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                {selectedTerritory !== 'Усі' && tickets.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSelectedTerritory('Усі')}
                    className="inline-flex items-center justify-center gap-1.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-semibold px-3 py-2.5 rounded-xl shadow-sm transition-colors"
                  >
                    Показати всі ({tickets.length})
                  </button>
                )}
                <button
                  onClick={() => openCreateTicketModal()}
                  className="inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl shadow-sm transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Створити заявку
                </button>
              </div>
            </div>

            {/* Пошук та фільтри заявок */}
            <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-sm space-y-3">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Пошук за номером (TK-...), обладнанням або описом..."
                  value={ticketSearchQuery}
                  onChange={(e) => setTicketSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                {['Усі', 'Нова', 'В роботі', 'Виконано', 'Мої'].map((status) => {
                  const active = ticketStatusFilter === status;
                  return (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setTicketStatusFilter(status)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                        active
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {status === 'Мої' ? 'Мої заявки' : status}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3">
              {visibleTickets.map((tk) => (
                <div
                  key={tk.id}
                  className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-start justify-between gap-4"
                >
                  <div className="space-y-1.5 min-w-0">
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
                        <MapPin className="w-3 h-3" /> {tk.location || 'Без території'}
                      </span>
                    </div>
                    <p className="text-sm text-slate-600 break-words">{tk.description}</p>
                    <p className="text-xs text-slate-500">
                      Створив: <b>{tk.author || 'Не вказано'}</b> • Створено: {tk.createdAt}
                      {tk.takenBy ? (
                        <>
                          {' '}
                          • Взяв на опрацювання: <b>{tk.takenBy}</b>
                          {tk.takenAt ? ` (${tk.takenAt})` : ''}
                        </>
                      ) : tk.assignee ? (
                        <>
                          {' '}
                          • Виконавець: <b>{tk.assignee}</b>
                        </>
                      ) : null}
                      {tk.approvedBy ? ` • Підтвердив: ${tk.approvedBy}` : ''}
                    </p>
                    {tk.resolution && (
                      <div className="mt-2 p-2.5 rounded-xl bg-emerald-50/80 border border-emerald-200/80 text-xs text-emerald-900">
                        <b>Виконано:</b> {tk.resolution}
                        {tk.completedBy ? (
                          <span className="text-emerald-700">
                            {' '}
                            — {tk.completedBy}
                            {tk.completedAt ? ` (${tk.completedAt})` : ''}
                          </span>
                        ) : null}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0 flex-wrap">
                    {tk.status !== 'Виконано' && canTakeTickets && !tk.takenBy && (
                      <button
                        type="button"
                        onClick={() => handleTakeTicket(tk.id)}
                        className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 transition-colors"
                      >
                        <Wrench className="w-3.5 h-3.5" /> Взяти заявку
                      </button>
                    )}
                    {tk.status === 'Нова' && canApproveTicket(tk) && (
                      <button
                        onClick={() => handleApproveTicket(tk.id)}
                        className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition-colors"
                      >
                        <UserCheck className="w-3.5 h-3.5" /> Підтвердити
                      </button>
                    )}
                    {(canApproveTickets || canTakeTickets) && (
                      <button
                        type="button"
                        onClick={() => {
                          setCompletingTicket(tk);
                          setCompletionReport(tk.resolution || '');
                        }}
                        className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 transition-colors"
                      >
                        {tk.status === 'Виконано' ? 'Редагувати звіт' : 'Виконано / опис'}
                      </button>
                    )}
                    <select
                      value={tk.status}
                      disabled={!canApproveTickets && !canTakeTickets}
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
                <div className="bg-white rounded-2xl p-8 text-center text-sm text-slate-500 border border-slate-200 space-y-2">
                  <p>За обраною територією заявок немає.</p>
                  {tickets.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setSelectedTerritory('Усі')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100"
                    >
                      Показати всі заявки ({tickets.length})
                    </button>
                  )}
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
                  Спільні інструкції, схеми та PDF-документи (без прив’язки до територій)
                </p>
              </div>
              {isAdminActive && (
                <button
                  type="button"
                  onClick={openCreateKnowledgeModal}
                  className="inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl shadow-sm transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Додати статтю
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {knowledgeBase.map((item) => (
                <div
                  key={item.id}
                  onClick={() => setSelectedKnowledge(item)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedKnowledge(item);
                    }
                  }}
                  className="cursor-pointer text-left bg-white rounded-2xl p-5 border border-slate-200 hover:border-indigo-300 shadow-sm transition-colors flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <FileText className="w-5 h-5 text-indigo-600 shrink-0" />
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {item.pdfName && (
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
                            PDF
                          </span>
                        )}
                        <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600">
                          {item.category}
                        </span>
                      </div>
                    </div>
                    <h3 className="font-bold text-slate-900">{item.title}</h3>
                    <p className="text-xs text-slate-500 mt-1">{item.desc}</p>
                  </div>

                  {isAdminActive && (
                    <div
                      className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => openEditKnowledgeModal(item)}
                        className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200"
                      >
                        Редагувати
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteKnowledge(item.id)}
                        className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200"
                      >
                        Видалити
                      </button>
                    </div>
                  )}
                </div>
              ))}
              {knowledgeBase.length === 0 && (
                <div className="md:col-span-2 bg-white rounded-2xl p-8 text-center text-sm text-slate-500 border border-slate-200">
                  У базі знань ще немає статей.
                </div>
              )}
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
              <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-white border border-slate-300 rounded-lg flex items-center justify-center">
                    <QrCode className="w-8 h-8 text-slate-800" />
                  </div>
                  <div className="text-xs">
                    <p className="font-bold text-slate-800">QR-мітка обладнання</p>
                    <p className="text-slate-500">ID: {selectedEquipment.invNumber}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handlePrintQrLabel(selectedEquipment)}
                  className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-100"
                >
                  Друк QR
                </button>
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
                onClick={() => {
                  setTicketFormError('');
                  setIsModalOpen(false);
                }}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              {ticketFormError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700">
                  {ticketFormError}
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Обладнання *
                </label>
                <input
                  type="text"
                  required
                  list="equipment-suggestions"
                  placeholder="Наприклад: Насос Н-3 або Щит освітлення №2"
                  value={newTicket.equipmentName}
                  onChange={(e) => {
                    setTicketFormError('');
                    setNewTicket({
                      ...newTicket,
                      equipmentId: '',
                      equipmentName: e.target.value,
                    });
                  }}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
                <datalist id="equipment-suggestions">
                  {equipmentList.map((eq) => (
                    <option key={eq.id} value={eq.name} />
                  ))}
                </datalist>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Територія
                  </label>
                  <select
                    value={newTicket.location}
                    onChange={(e) => setNewTicket({ ...newTicket, location: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
                  >
                    {territories.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Напрям
                  </label>
                  <select
                    value={newTicket.type}
                    onChange={(e) => setNewTicket({ ...newTicket, type: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
                  >
                    <option value="Електрочастина">Електрочастина</option>
                    <option value="КВПіА">КВПіА</option>
                  </select>
                </div>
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
                    Заявник (акаунт)
                  </label>
                  <div className="px-3 py-2 text-sm border border-slate-200 rounded-xl bg-slate-50 text-slate-700 font-medium truncate">
                    {currentUser.name}
                  </div>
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
                Створити заявку
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Модалка створення нової території */}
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
                  placeholder="Наприклад: Цех №2 (Фасування)"
                  value={newTerritory.name}
                  onChange={(e) => setNewTerritory({ ...newTerritory, name: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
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
                  {territories.map((t) => (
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

      {/* Модалка створення нового підпункту резерву */}
      {isReserveCategoryModalOpen && isAdminActive && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateReserveCategory}
            className="bg-white rounded-2xl max-w-sm w-full shadow-xl border border-slate-200 overflow-hidden"
          >
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 flex items-center gap-2">
                <PackageCheck className="w-5 h-5 text-amber-600" /> Новий підпункт резерву
              </h3>
              <button
                type="button"
                onClick={() => setIsReserveCategoryModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Назва підпункту *
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  placeholder="Наприклад: Контролери, Модулі, Давачі, Блоки живлення"
                  value={newReserveCategoryName}
                  onChange={(e) => setNewReserveCategoryName(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                />
              </div>
            </div>
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsReserveCategoryModalOpen(false)}
                className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-200/70 rounded-xl"
              >
                Скасувати
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-semibold bg-amber-600 hover:bg-amber-700 text-white rounded-xl shadow-sm"
              >
                Створити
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
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Підпункт</label>
                  <select
                    value={newReserveItem.category}
                    onChange={(e) => setNewReserveItem({ ...newReserveItem, category: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
                  >
                    {reserveCategories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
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
              </div>
              <div className="grid grid-cols-2 gap-3">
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
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Територія
                  </label>
                  <select
                    value={newReserveItem.location}
                    onChange={(e) =>
                      setNewReserveItem({ ...newReserveItem, location: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
                  >
                    {territories.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>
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
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Модель</label>
                  <input
                    type="text"
                    placeholder="Модель..."
                    value={newReserveItem.model}
                    onChange={(e) =>
                      setNewReserveItem({ ...newReserveItem, model: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Інвентарний код
                  </label>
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

      {/* Модалка статті бази знань */}
      {selectedKnowledge && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full shadow-xl border border-slate-200 overflow-hidden max-h-[90vh] flex flex-col">
            <div className="p-5 border-b border-slate-100 flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600">
                    {selectedKnowledge.category}
                  </span>
                  {selectedKnowledge.pdfName && (
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
                      PDF: {selectedKnowledge.pdfName}
                    </span>
                  )}
                </div>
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
            <div className="p-5 space-y-4 text-sm text-slate-700 overflow-y-auto">
              <p className="font-medium text-slate-900">{selectedKnowledge.desc}</p>
              {selectedKnowledge.content && (
                <p className="whitespace-pre-line text-slate-600 leading-relaxed">
                  {selectedKnowledge.content}
                </p>
              )}
              {selectedKnowledge.pdfDataUrl ? (
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-600">
                      Прикріплений PDF-документ
                    </span>
                    <a
                      href={selectedKnowledge.pdfDataUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-semibold text-indigo-600 hover:underline"
                    >
                      Відкрити PDF у новій вкладці
                    </a>
                  </div>
                  <iframe
                    src={selectedKnowledge.pdfDataUrl}
                    title={selectedKnowledge.pdfName || selectedKnowledge.title}
                    className="w-full h-96 rounded-xl border border-slate-200 bg-slate-50"
                  />
                </div>
              ) : (
                !selectedKnowledge.content && (
                  <p className="text-slate-500">
                    Детальна інструкція або PDF-файл ще не додані.
                  </p>
                )
              )}
            </div>
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
              {isAdminActive && (
                <>
                  <button
                    type="button"
                    onClick={() => openEditKnowledgeModal(selectedKnowledge)}
                    className="px-4 py-2 text-sm font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-xl"
                  >
                    Редагувати
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteKnowledge(selectedKnowledge.id)}
                    className="mr-auto px-4 py-2 text-sm font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-xl"
                  >
                    Видалити
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => setSelectedKnowledge(null)}
                className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-200/70 rounded-xl"
              >
                Закрити
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Модалка створення / редагування статті в базі знань (тільки Admin) */}
      {isKnowledgeModalOpen && isAdminActive && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveKnowledge}
            className="bg-white rounded-2xl max-w-lg w-full shadow-xl border border-slate-200 overflow-hidden max-h-[90vh] flex flex-col"
          >
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-indigo-600" />
                {editingKnowledgeId ? 'Редагування статті бази знань' : 'Нова стаття бази знань'}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setIsKnowledgeModalOpen(false);
                  setEditingKnowledgeId(null);
                  setKnowledgeError('');
                }}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4 overflow-y-auto">
              {knowledgeError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700">
                  {knowledgeError}
                </div>
              )}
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
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Прикріпити PDF-файл (необов’язково, до 10 МБ)
                </label>
                <input
                  type="file"
                  accept="application/pdf,.pdf"
                  onChange={handleKnowledgePdfChange}
                  className="w-full text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                />
                {newKnowledge.pdfName && (
                  <p className="text-[11px] text-emerald-700 mt-1">
                    Прикріплено: <b>{newKnowledge.pdfName}</b>
                  </p>
                )}
              </div>
            </div>
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsKnowledgeModalOpen(false);
                  setEditingKnowledgeId(null);
                  setKnowledgeError('');
                }}
                className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-200/70 rounded-xl"
              >
                Скасувати
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-sm"
              >
                {editingKnowledgeId ? 'Зберегти зміни' : 'Зберегти статтю'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Модалка опису виконаних робіт */}
      {completingTicket && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleConfirmCompleteTicket}
            className="bg-white rounded-2xl max-w-md w-full shadow-xl border border-slate-200 overflow-hidden"
          >
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900">Завершення заявки {completingTicket.id}</h3>
                <p className="text-xs text-slate-500 mt-0.5">{completingTicket.equipmentName}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setCompletingTicket(null);
                  setCompletionReport('');
                }}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-3">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-1">
                <p>
                  <b className="text-slate-800">Створив:</b> {completingTicket.author || 'Не вказано'}
                </p>
                <p>
                  <b className="text-slate-800">Взяв на опрацювання:</b>{' '}
                  {completingTicket.takenBy || currentUser?.name || 'Не вказано'}
                </p>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Опишіть, що було виконано *
                </label>
                <textarea
                  required
                  autoFocus
                  rows={4}
                  placeholder="Наприклад: замінено вентилятор охолодження, протягнуто клеми, перевірено роботу під навантаженням..."
                  value={completionReport}
                  onChange={(e) => setCompletionReport(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
            </div>
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setCompletingTicket(null);
                  setCompletionReport('');
                }}
                className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-200/70 rounded-xl"
              >
                Скасувати
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-sm"
              >
                Підтвердити виконання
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
                            <select
                              value={editUserTerritory}
                              onChange={(e) => setEditUserTerritory(e.target.value)}
                              className="w-full px-2 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
                            >
                              <option value="Усі">Усі території</option>
                              {territories.map((t) => (
                                <option key={t.id} value={t.id}>
                                  {t.name}
                                </option>
                              ))}
                            </select>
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
                                {u.roleLabel} • Територія: <b>{u.territory || 'Усі'}</b> • PIN:{' '}
                                <code>{u.pin}</code>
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
                      <option value="electrician">Електромонтер (заявки, база знань, резерв)</option>
                      <option value="admin">Адміністратор / Підтверджувач</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Прив’язка до території
                    </label>
                    <select
                      value={newUserTerritory}
                      onChange={(e) => setNewUserTerritory(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
                    >
                      <option value="Усі">Усі території</option>
                      {territories.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name}
                        </option>
                      ))}
                    </select>
                  </div>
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