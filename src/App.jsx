import React, { useState, useMemo, useEffect } from 'react';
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
  Globe,
  Download,
  Upload,
  History,
} from 'lucide-react';

const STORAGE_KEY = 'mavp_system_state_v2';

// Словник перекладів інтерфейсу (UK / EN)
const TRANSLATIONS = {
  uk: {
    appName: 'M&AVP',
    appSubtitle: 'Електро • КВПіА • ТОіР',
    requiredLogin: 'Вхід у обліковий запис обов’язковий',
    selectAccount: 'Оберіть обліковий запис',
    pinLabel: 'PIN-код доступу *',
    pinPlaceholder: 'Введіть PIN-код',
    loginBtn: 'Увійти в систему',
    loginShort: 'Увійти',
    logoutTitle: 'Вийти',
    changeUser: 'Змінити',
    territory: 'Територія',
    allTerritories: 'Усі території',
    allTerritoriesFull: 'Усі території підприємства',
    adminModeOn: 'Режим Адміна: УВІМК',
    adminModeOff: 'Режим Адміна: ВИМК',
    addUserBtn: 'Додати користувача',
    newTicketBtn: 'Нова заявка',
    createTicketBtn: 'Створити заявку',
    dashboard: 'Дашборд',
    territories: 'Території',
    equipment: 'Обладнання',
    reserve: 'Резерв',
    tickets: 'Заявки',
    knowledge: 'База знань',
    overview: 'Огляд стану',
    changeTerritory: 'Змінити територію',
    openTickets: 'Відкриті заявки',
    critical: 'Критичні',
    electro: 'Електрочастина',
    kvp: 'КВПіА',
    recentTickets: 'Останні заявки',
    allTickets: 'Усі заявки',
    noTickets: 'За обраною територією заявок немає.',
    inWork: 'В роботі',
    needsAttention: 'Потребує уваги',
    statusNew: 'Нова',
    statusInWork: 'В роботі',
    statusDone: 'Виконано',
    prioHigh: 'Високий',
    prioMedium: 'Середній',
    prioLow: 'Низький',
    approve: 'Підтвердити',
    save: 'Зберегти',
    cancel: 'Скасувати',
    close: 'Закрити',
    exportJson: 'Експорт JSON',
    importJson: 'Імпорт JSON',
    activityLog: 'Журнал дій',
    lockedTerritoryHint: 'Закріплено за вашим профілем',
    addTerritoryBtn: 'Додати територію',
    addEquipmentBtn: 'Додати обладнання',
    addReserveBtn: 'Додати в резерв',
    addArticleBtn: 'Додати статтю',
    autosaveActive: 'Автозбереження увімкнено',
  },
  en: {
    appName: 'M&AVP',
    appSubtitle: 'Electrical • I&C • Maintenance',
    requiredLogin: 'Sign in is required',
    selectAccount: 'Select account',
    pinLabel: 'Access PIN *',
    pinPlaceholder: 'Enter PIN',
    loginBtn: 'Sign in',
    loginShort: 'Sign in',
    logoutTitle: 'Sign out',
    changeUser: 'Switch',
    territory: 'Territory',
    allTerritories: 'All territories',
    allTerritoriesFull: 'All plant territories',
    adminModeOn: 'Admin Mode: ON',
    adminModeOff: 'Admin Mode: OFF',
    addUserBtn: 'Add user',
    newTicketBtn: 'New ticket',
    createTicketBtn: 'Create ticket',
    dashboard: 'Dashboard',
    territories: 'Territories',
    equipment: 'Equipment',
    reserve: 'Reserve',
    tickets: 'Tickets',
    knowledge: 'Knowledge Base',
    overview: 'System Overview',
    changeTerritory: 'Change territory',
    openTickets: 'Open tickets',
    critical: 'Critical',
    electro: 'Electrical',
    kvp: 'I&C',
    recentTickets: 'Recent tickets',
    allTickets: 'All tickets',
    noTickets: 'No tickets for the selected territory.',
    inWork: 'Operational',
    needsAttention: 'Needs attention',
    statusNew: 'New',
    statusInWork: 'In progress',
    statusDone: 'Completed',
    prioHigh: 'High',
    prioMedium: 'Medium',
    prioLow: 'Low',
    approve: 'Approve',
    save: 'Save',
    cancel: 'Cancel',
    close: 'Close',
    exportJson: 'Export JSON',
    importJson: 'Import JSON',
    activityLog: 'Activity log',
    lockedTerritoryHint: 'Locked to your profile',
    addTerritoryBtn: 'Add territory',
    addEquipmentBtn: 'Add equipment',
    addReserveBtn: 'Add to reserve',
    addArticleBtn: 'Add article',
    autosaveActive: 'Autosave enabled',
  },
};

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
    content: 'Alarm 29 — перегрів радіатора: перевірити вентилятори, пил на ребрах, температуру в щиті.',
  },
  {
    id: 'kb-2',
    title: 'Калібрування датчиків 4–20 мА',
    category: 'КВПіА',
    desc: 'Покрокова інструкція перевірки струмової петлі калібратором.',
    content: 'Підключити міліамперметр у розрив петлі 24 В DC, звірити 0% (4 мА) та 100% (20 мА).',
  },
  {
    id: 'kb-3',
    title: 'Таблиця регістрів Modbus RTU (Котельня)',
    category: 'КВПіА',
    desc: 'Адреси параметрів тиску, температури та аварійних бітів ПЛК S7-1200.',
    content: 'Baud: 9600, 8N1. Holding registers 40001–40020 — тиск та температура.',
  },
  {
    id: 'kb-4',
    title: 'Однолінійна схема РУ-10кВ та АВР',
    category: 'Електрочастина',
    desc: 'Актуальна редакція схеми електропостачання та уставок захисту.',
    content: 'Перед оперативними перемиканнями перевірити блокування роз’єднувачів та заземлення.',
  },
];

// Початкова база резервного обладнання
const INITIAL_RESERVE_EQUIPMENT = [
  {
    id: 'res-1',
    name: 'Датчик тиску пари PT-101 (резерв)',
    invNumber: 'РЗ-КВП-01',
    type: 'КВПіА',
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
    location: 'Котельня',
    model: 'Siemens SIMATIC S7-1200',
    quantity: 1,
    condition: 'Перевірений',
    notes: 'Зберігається в антистатичному пакеті.',
  },
];

// Демо-акаунти для авторизації (із жорсткою прив'язкою до території для не-адмінів)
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
    territory: 'Насосна станція',
    pin: '3333',
  },
  {
    id: 'u-tech',
    name: 'Сидоренко М. (Оператор зміни)',
    role: 'requester',
    roleLabel: 'Заявник (подача заявок)',
    territory: 'Цех №1',
    pin: '0000',
  },
];

const getRoleLabel = (role, lang = 'uk') => {
  if (lang === 'en') {
    if (role === 'admin') return 'Administrator / Approver';
    if (role === 'engineer') return 'I&C Engineer (tickets, KB, reserve)';
    if (role === 'electrician') return 'Electrician (tickets, KB, reserve)';
    return 'Requester (ticket submission)';
  }
  if (role === 'admin') return 'Адміністратор / Підтверджувач';
  if (role === 'engineer') return 'Інженер (заявки, база знань, резерв)';
  if (role === 'electrician') return 'Електромонтер (заявки, база знань, резерв)';
  return 'Заявник (подача заявок)';
};

const normalizeTerritory = (value) => (value || '').trim().toLowerCase();

const loadSavedState = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

export default function App() {
  const saved = useMemo(() => loadSavedState(), []);

  const [lang, setLang] = useState(saved?.lang === 'en' ? 'en' : 'uk');
  const t = (key) => TRANSLATIONS[lang]?.[key] || TRANSLATIONS.uk[key] || key;

  const [activeTab, setActiveTab] = useState('dashboard');
  const [currentUser, setCurrentUser] = useState(null);
  const [users, setUsers] = useState(() => {
    if (!Array.isArray(saved?.users) || saved.users.length === 0) return DEMO_USERS;
    return saved.users.map((u) => {
      if (u.role === 'admin') return { ...u, territory: 'Усі' };
      const demoMatch = DEMO_USERS.find((d) => d.id === u.id);
      const terr =
        u.territory && u.territory !== 'Усі'
          ? u.territory
          : demoMatch?.territory || 'Цех №1';
      return { ...u, territory: terr };
    });
  });

  const [isAdmin, setIsAdmin] = useState(false);
  const [selectedTerritory, setSelectedTerritory] = useState(saved?.selectedTerritory || 'Усі');
  const [territories, setTerritories] = useState(
    Array.isArray(saved?.territories) && saved.territories.length > 0
      ? saved.territories
      : INITIAL_TERRITORIES
  );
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
  const [activityLog, setActivityLog] = useState(
    Array.isArray(saved?.activityLog) ? saved.activityLog : []
  );

  // Автозбереження в localStorage
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          lang,
          selectedTerritory,
          users,
          territories,
          equipmentList,
          reserveList,
          tickets,
          knowledgeBase,
          activityLog,
        })
      );
    } catch {
      // Ігноруємо помилки квоти сховища
    }
  }, [
    lang,
    selectedTerritory,
    users,
    territories,
    equipmentList,
    reserveList,
    tickets,
    knowledgeBase,
    activityLog,
  ]);

  const pushLog = (text, actorName) => {
    const entry = {
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      time: new Date().toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' }),
      date: new Date().toLocaleDateString('uk-UA'),
      actor: actorName || currentUser?.name || 'Система',
      text,
    };
    setActivityLog((prev) => [entry, ...prev].slice(0, 50));
  };

  // Фільтри Реєстру обладнання
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('Усі');
  const [selectedEquipment, setSelectedEquipment] = useState(null);

  // Модальне вікно нової заявки
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [ticketFormError, setTicketFormError] = useState('');
  const [newTicket, setNewTicket] = useState({
    equipmentId: INITIAL_EQUIPMENT[0].id,
    equipmentName: '',
    location: INITIAL_TERRITORIES[0].id,
    type: 'Електрочастина',
    description: '',
    priority: 'Середній',
    assignee: 'Іванов О.',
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
  const [selectedKnowledge, setSelectedKnowledge] = useState(null);
  const [isKnowledgeModalOpen, setIsKnowledgeModalOpen] = useState(false);
  const [newKnowledge, setNewKnowledge] = useState({
    title: '',
    category: 'Електрочастина',
    desc: '',
    content: '',
  });

  // Керування користувачами (тільки під адміном)
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const [newUserName, setNewUserName] = useState('');
  const [newUserRole, setNewUserRole] = useState('requester');
  const [newUserTerritory, setNewUserTerritory] = useState(INITIAL_TERRITORIES[0].id);
  const [newUserPin, setNewUserPin] = useState('');

  const [editingUserId, setEditingUserId] = useState(null);
  const [editUserName, setEditUserName] = useState('');
  const [editUserRole, setEditUserRole] = useState('requester');
  const [editUserTerritory, setEditUserTerritory] = useState(INITIAL_TERRITORIES[0].id);
  const [editUserPin, setEditUserPin] = useState('');

  // Резерв
  const [isReserveModalOpen, setIsReserveModalOpen] = useState(false);
  const [newReserveItem, setNewReserveItem] = useState({
    name: '',
    invNumber: '',
    type: 'Електрочастина',
    location: INITIAL_TERRITORIES[0].id,
    model: '',
    quantity: 1,
    condition: 'Новий',
    notes: '',
  });

  const [territoryError, setTerritoryError] = useState('');
  const [importError, setImportError] = useState('');

  const isAdminActive = Boolean(isAdmin && currentUser?.role === 'admin');
  const canViewEquipment = Boolean(currentUser);
  const canViewReserve = Boolean(
    currentUser && ['admin', 'engineer', 'electrician'].includes(currentUser.role)
  );
  const canViewKnowledge = Boolean(
    currentUser && ['admin', 'engineer', 'electrician'].includes(currentUser.role)
  );
  const canManageReserve = isAdminActive;
  const canApproveTickets = Boolean(currentUser && (currentUser.role === 'admin' || isAdmin));

  const isTerritoryLocked = Boolean(currentUser && currentUser.role !== 'admin');

  const lockedTerritory = useMemo(() => {
    if (!currentUser || currentUser.role === 'admin') return 'Усі';
    const rawTerr =
      currentUser.territory && currentUser.territory !== 'Усі'
        ? currentUser.territory
        : DEMO_USERS.find((d) => d.id === currentUser.id)?.territory || 'Цех №1';
    const matched = territories.find(
      (tr) => normalizeTerritory(tr.id) === normalizeTerritory(rawTerr)
    );
    return matched ? matched.id : rawTerr;
  }, [currentUser, territories]);

  const activeTerritory = useMemo(() => {
    if (!currentUser) return 'Усі';
    if (isTerritoryLocked) return lockedTerritory;
    return selectedTerritory;
  }, [currentUser, isTerritoryLocked, lockedTerritory, selectedTerritory]);

  useEffect(() => {
    if (!currentUser) {
      setIsAdmin(false);
      setActiveTab('dashboard');
      return;
    }
    if (currentUser.role !== 'admin') {
      setIsAdmin(false);
      setSelectedTerritory(lockedTerritory);
    }
    if (activeTab === 'reserve' && !canViewReserve) {
      setActiveTab('dashboard');
    }
    if (activeTab === 'knowledge' && !canViewKnowledge) {
      setActiveTab('dashboard');
    }
  }, [currentUser, lockedTerritory, activeTab, canViewReserve, canViewKnowledge]);

  const visibleTerritories = useMemo(() => {
    if (!isTerritoryLocked) return territories;
    return territories.filter(
      (tr) => normalizeTerritory(tr.id) === normalizeTerritory(lockedTerritory)
    );
  }, [territories, isTerritoryLocked, lockedTerritory]);

  const visibleEquipment = useMemo(() => {
    if (activeTerritory === 'Усі') return equipmentList;
    return equipmentList.filter(
      (eq) => normalizeTerritory(eq.location) === normalizeTerritory(activeTerritory)
    );
  }, [equipmentList, activeTerritory]);

  const visibleTickets = useMemo(() => {
    if (activeTerritory === 'Усі') return tickets;
    return tickets.filter(
      (tk) => normalizeTerritory(tk.location) === normalizeTerritory(activeTerritory)
    );
  }, [tickets, activeTerritory]);

  const visibleReserve = useMemo(() => {
    if (activeTerritory === 'Усі') return reserveList;
    return reserveList.filter(
      (item) => normalizeTerritory(item.location) === normalizeTerritory(activeTerritory)
    );
  }, [reserveList, activeTerritory]);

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
    const parts = (currentUser.name || '').split(' ');
    setTicketFormError('');
    setNewTicket({
      equipmentId: eq ? eq.id : visibleEquipment[0]?.id || '',
      equipmentName: eq ? eq.name : '',
      location: isTerritoryLocked
        ? lockedTerritory
        : eq?.location || (activeTerritory !== 'Усі' ? activeTerritory : territories[0]?.id || ''),
      type: eq?.type || 'Електрочастина',
      description: '',
      priority: 'Середній',
      assignee: `${parts[0] || ''} ${parts[1] || ''}`.trim() || currentUser.name,
    });
    setIsModalOpen(true);
  };

  const handleCreateTicket = (e) => {
    e.preventDefault();
    if (!currentUser) return;
    const trimmedDesc = newTicket.description.trim();
    const matchedEq =
      equipmentList.find((item) => item.id === newTicket.equipmentId) ||
      equipmentList.find(
        (item) =>
          item.name.trim().toLowerCase() === (newTicket.equipmentName || '').trim().toLowerCase()
      );
    const finalEqName =
      (newTicket.equipmentName || '').trim() || matchedEq?.name || 'Не вказано';
    if (!trimmedDesc) {
      setTicketFormError('Вкажіть опис несправності.');
      return;
    }
    const targetLocation = isTerritoryLocked
      ? lockedTerritory
      : newTicket.location || matchedEq?.location || territories[0]?.id || 'Цех №1';
    const created = {
      id: `TK-${Date.now().toString().slice(-4)}`,
      equipmentId: matchedEq ? matchedEq.id : newTicket.equipmentId || '',
      equipmentName: finalEqName,
      location: targetLocation,
      type: matchedEq?.type || newTicket.type || 'Електрочастина',
      description: trimmedDesc,
      priority: newTicket.priority,
      status: 'Нова',
      approvedBy: null,
      author: currentUser.name,
      assignee: newTicket.assignee || currentUser.name,
      createdAt: new Date().toLocaleDateString('uk-UA'),
    };
    setTickets((prev) => [created, ...prev]);
    pushLog(`Створив заявку ${created.id} (${created.location})`, currentUser.name);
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
    pushLog(`Змінив статус ${ticketId} → ${nextStatus}`);
  };

  const handleApproveTicket = (ticketId) => {
    if (!canApproveTickets) return;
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
    const normalizedUser =
      user.role === 'admin'
        ? { ...user, territory: 'Усі' }
        : {
            ...user,
            territory:
              user.territory && user.territory !== 'Усі'
                ? user.territory
                : DEMO_USERS.find((d) => d.id === user.id)?.territory || 'Цех №1',
          };
    setCurrentUser(normalizedUser);
    setIsAdmin(normalizedUser.role === 'admin');
    setSelectedTerritory(
      normalizedUser.role === 'admin' ? 'Усі' : normalizedUser.territory
    );
    setAuthPin('');
    setAuthError('');
    setAuthNotice('');
    setEditingUserId(null);
    setIsAddUserOpen(false);
    setIsAuthModalOpen(false);
    pushLog('Увійшов у систему', normalizedUser.name);
  };

  const handleLogout = () => {
    setSelectedEquipment(null);
    setSelectedKnowledge(null);
    setIsModalOpen(false);
    setIsTerritoryModalOpen(false);
    setIsEquipmentModalOpen(false);
    setIsKnowledgeModalOpen(false);
    setIsReserveModalOpen(false);
    setEditingUserId(null);
    setIsAddUserOpen(false);
    setIsAdmin(false);
    setSelectedTerritory('Усі');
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
    const territoryValue =
      newUserRole === 'admin' ? 'Усі' : newUserTerritory || territories[0]?.id || 'Цех №1';
    const createdUser = {
      id: `u-${Date.now().toString().slice(-5)}`,
      name: trimmedName,
      role: newUserRole,
      roleLabel: getRoleLabel(newUserRole, lang),
      territory: territoryValue,
      pin: trimmedPin,
    };
    setUsers((prev) => [...prev, createdUser]);
    setAuthUserId(createdUser.id);
    setNewUserName('');
    setNewUserPin('');
    setNewUserRole('requester');
    setAuthError('');
    setAuthNotice(
      `Користувача «${createdUser.name}» додано (${territoryValue}, PIN: ${createdUser.pin}).`
    );
    pushLog(`Додав користувача ${createdUser.name} (${territoryValue})`);
    setIsAddUserOpen(false);
  };

  const handleStartEditUser = (user) => {
    if (!isAdminActive) return;
    setAuthError('');
    setAuthNotice('');
    setEditingUserId(user.id);
    setEditUserName(user.name);
    setEditUserRole(user.role);
    setEditUserTerritory(
      user.role === 'admin' ? 'Усі' : user.territory || territories[0]?.id || 'Цех №1'
    );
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
    const updatedRoleLabel = getRoleLabel(editUserRole, lang);
    const updatedTerritory =
      editUserRole === 'admin' ? 'Усі' : editUserTerritory || territories[0]?.id || 'Цех №1';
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
      if (editUserRole !== 'admin') {
        setIsAdmin(false);
        setSelectedTerritory(updatedTerritory);
      }
    }
    setEditingUserId(null);
    setAuthError('');
    setAuthNotice(`Дані користувача «${trimmedName}» оновлено.`);
    pushLog(`Оновив користувача ${trimmedName}`);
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
    pushLog(`Видалив користувача ${target.name}`);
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
    pushLog(`Додав територію ${created.name}`);
    setNewTerritory({ name: '', code: '', description: '' });
    setIsTerritoryModalOpen(false);
  };

  const handleDeleteTerritory = (e, territoryId) => {
    e.stopPropagation();
    if (!isAdminActive) return;
    const hasEquipment = equipmentList.some((eq) => eq.location === territoryId);
    const hasTickets = tickets.some((tk) => tk.location === territoryId);
    if (hasEquipment || hasTickets) {
      setTerritoryError(`Неможливо видалити «${territoryId}»: до неї прив’язане обладнання або заявки.`);
      return;
    }
    setTerritoryError('');
    setTerritories((prev) => prev.filter((t) => t.id !== territoryId));
    if (selectedTerritory === territoryId) setSelectedTerritory('Усі');
    pushLog(`Видалив територію ${territoryId}`);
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
    pushLog(`Додав обладнання ${created.name} (${created.location})`);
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
    e.stopPropagation();
    if (!isAdminActive) return;
    const target = equipmentList.find((item) => item.id === eqId);
    setEquipmentList((prev) => prev.filter((item) => item.id !== eqId));
    if (selectedEquipment?.id === eqId) setSelectedEquipment(null);
    if (target) pushLog(`Видалив обладнання ${target.name}`);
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
    pushLog(`Додав статтю в базу знань: ${created.title}`);
    setNewKnowledge({ title: '', category: 'Електрочастина', desc: '', content: '' });
    setIsKnowledgeModalOpen(false);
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
      location: newReserveItem.location || territories[0]?.id || '',
      model: newReserveItem.model.trim() || 'Модель не вказана',
      quantity: qty,
      condition: newReserveItem.condition,
      notes: newReserveItem.notes.trim() || 'Резервна одиниця на складі.',
    };
    setReserveList((prev) => [created, ...prev]);
    pushLog(`Додав у резерв ${created.name} (${qty} шт., ${created.location})`);
    setNewReserveItem({
      name: '',
      invNumber: '',
      type: 'Електрочастина',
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
    const target = reserveList.find((item) => item.id === itemId);
    setReserveList((prev) =>
      prev
        .map((item) =>
          item.id === itemId ? { ...item, quantity: Math.max(0, item.quantity + delta) } : item
        )
        .filter((item) => item.quantity > 0)
    );
    if (target) pushLog(`Змінив резерв ${target.name} (${delta > 0 ? `+${delta}` : delta})`);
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
    pushLog(`Перевів у роботу з резерву: ${promotedEquipment.name}`);
  };

  const handleExportJson = () => {
    try {
      const payload = {
        exportedAt: new Date().toISOString(),
        territories,
        equipmentList,
        reserveList,
        tickets,
        knowledgeBase,
        activityLog,
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `mavp-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      pushLog('Експортував резервну копію JSON');
    } catch {
      setImportError('Не вдалося експортувати дані.');
    }
  };

  const handleImportJson = (e) => {
    const file = e.target.files?.[0];
    if (!file || !isAdminActive) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        if (Array.isArray(parsed.territories)) setTerritories(parsed.territories);
        if (Array.isArray(parsed.equipmentList)) setEquipmentList(parsed.equipmentList);
        if (Array.isArray(parsed.reserveList)) setReserveList(parsed.reserveList);
        if (Array.isArray(parsed.tickets)) setTickets(parsed.tickets);
        if (Array.isArray(parsed.knowledgeBase)) setKnowledgeBase(parsed.knowledgeBase);
        if (Array.isArray(parsed.activityLog)) setActivityLog(parsed.activityLog);
        setImportError('');
        pushLog('Імпортував резервну копію JSON');
      } catch {
        setImportError('Некоректний JSON-файл.');
      }
    };
    reader.readAsText(file);
  };

  const navItems = useMemo(() => {
    const base = [
      { id: 'dashboard', label: t('dashboard'), icon: LayoutDashboard },
      { id: 'territories', label: t('territories'), icon: MapPin },
      { id: 'equipment', label: t('equipment'), icon: Cpu },
    ];
    if (canViewReserve) {
      base.push({
        id: 'reserve',
        label: t('reserve'),
        icon: PackageCheck,
        badge: visibleReserve.reduce((acc, item) => acc + item.quantity, 0),
      });
    }
    base.push({ id: 'tickets', label: t('tickets'), icon: ClipboardList, badge: stats.openTickets });
    if (canViewKnowledge) {
      base.push({ id: 'knowledge', label: t('knowledge'), icon: BookOpen });
    }
    return base;
  }, [lang, canViewReserve, visibleReserve, stats.openTickets, canViewKnowledge]);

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

  const translatePriority = (p) =>
    p === 'Високий' ? t('prioHigh') : p === 'Середній' ? t('prioMedium') : t('prioLow');
  const translateStatus = (s) =>
    s === 'Виконано' ? t('statusDone') : s === 'В роботі' ? t('statusInWork') : t('statusNew');

  // Екран обов'язкового входу
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 flex items-center justify-center p-4">
        <form
          onSubmit={handleLogin}
          className="bg-white rounded-2xl max-w-md w-full shadow-lg border border-slate-200 overflow-hidden"
        >
          <div className="p-6 border-b border-slate-100 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-indigo-600 to-emerald-600 flex items-center justify-center text-white shadow-sm">
                <Settings className="w-5 h-5" />
              </div>
              <div>
                <h1 className="font-bold text-slate-900 text-lg leading-tight">{t('appName')}</h1>
                <p className="text-xs text-slate-500">{t('requiredLogin')}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setLang((prev) => (prev === 'uk' ? 'en' : 'uk'))}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              <Globe className="w-3.5 h-3.5 text-indigo-600" />
              {lang === 'uk' ? 'EN' : 'UK'}
            </button>
          </div>

          <div className="p-6 space-y-4">
            {authError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700">
                {authError}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                {t('selectAccount')}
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
                    {u.name} — {u.role === 'admin' ? t('allTerritories') : u.territory}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                {t('pinLabel')}
              </label>
              <input
                type="password"
                required
                autoFocus
                placeholder={t('pinPlaceholder')}
                value={authPin}
                onChange={(e) => setAuthPin(e.target.value)}
                className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
              <p className="text-[11px] text-slate-400 mt-1.5">
                Демо-PIN: <b>Адмін</b> <code>1234</code>, <b>Інженер</b> <code>2222</code>,{' '}
                <b>Електромонтер</b> <code>3333</code>, <b>Заявник (Цех №1)</b> <code>0000</code>.
              </p>
            </div>
          </div>

          <div className="p-5 bg-slate-50 border-t border-slate-100 flex justify-end">
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-sm"
            >
              <LogIn className="w-4 h-4" /> {t('loginBtn')}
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
          <div className="flex items-center justify-between gap-2 px-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-emerald-600 flex items-center justify-center text-white shadow-sm">
                <Settings className="w-5 h-5" />
              </div>
              <div>
                <h1 className="font-bold text-slate-900 text-base leading-tight">{t('appName')}</h1>
                <p className="text-[11px] text-slate-500">{t('appSubtitle')}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setLang((prev) => (prev === 'uk' ? 'en' : 'uk'))}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-slate-200 text-[11px] font-bold text-slate-700 hover:bg-slate-50"
              title="Switch language"
            >
              <Globe className="w-3.5 h-3.5 text-indigo-600" />
              {lang === 'uk' ? 'EN' : 'UK'}
            </button>
          </div>

          {/* Глобальний перемикач території */}
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 space-y-1.5">
            <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-indigo-600" /> {t('territory')}
            </label>
            {isTerritoryLocked ? (
              <div className="px-2.5 py-2 text-xs font-semibold bg-slate-100 border border-slate-200 rounded-lg text-slate-700 flex items-center justify-between">
                <span>{lockedTerritory}</span>
                <Lock className="w-3.5 h-3.5 text-slate-400" />
              </div>
            ) : (
              <select
                value={selectedTerritory}
                onChange={(e) => setSelectedTerritory(e.target.value)}
                className="w-full px-2.5 py-2 text-xs font-semibold bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 text-slate-800"
              >
                <option value="Усі">{t('allTerritories')}</option>
                {territories.map((tr) => (
                  <option key={tr.id} value={tr.id}>
                    {tr.name}
                  </option>
                ))}
              </select>
            )}
            {isTerritoryLocked && (
              <p className="text-[10px] text-slate-400">{t('lockedTerritoryHint')}</p>
            )}
          </div>

          {/* Навігація */}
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

        {/* Блок авторизації та дій */}
        <div className="space-y-2.5 pt-4 border-t border-slate-100">
          <div className="flex items-center justify-between gap-2 px-2 py-1.5 rounded-xl bg-slate-50 border border-slate-200/80">
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-800 truncate">{currentUser.name}</p>
              <p className="text-[10px] text-slate-500 truncate">
                {getRoleLabel(currentUser.role, lang)}
              </p>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => openAuthForSwitch('Оберіть інший обліковий запис для входу.')}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white border border-slate-200 text-slate-700 text-[11px] font-semibold hover:bg-slate-100"
              >
                {t('changeUser')}
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white border border-slate-200 text-slate-600 text-[11px] font-semibold hover:bg-slate-100"
                title={t('logoutTitle')}
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <p className="text-[10px] text-emerald-700 bg-emerald-50 border border-emerald-200/70 rounded-lg px-2.5 py-1 font-medium">
            {t('autosaveActive')}
          </p>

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
                  {isAdmin ? t('adminModeOn') : t('adminModeOff')}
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
                  {t('addUserBtn')} ({users.length})
                </span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>

              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={handleExportJson}
                  className="inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg border border-slate-200 bg-white text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Download className="w-3.5 h-3.5" /> {t('exportJson')}
                </button>
                <label className="inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg border border-slate-200 bg-white text-[11px] font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" /> {t('importJson')}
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
            {t('newTicketBtn')}
          </button>
        </div>
      </aside>

      {/* Мобільна шапка */}
      <header className="md:hidden sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-slate-200 px-4 py-3 space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-600 to-emerald-600 flex items-center justify-center text-white">
              <Settings className="w-4 h-4" />
            </div>
            <span className="font-bold text-slate-900 text-sm">{t('appName')}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setLang((prev) => (prev === 'uk' ? 'en' : 'uk'))}
              className="px-2 py-1.5 rounded-lg border border-slate-200 text-[11px] font-bold text-slate-700"
            >
              {lang === 'uk' ? 'EN' : 'UK'}
            </button>
            <button
              onClick={() => openAuthForSwitch('Оберіть обліковий запис для входу.')}
              className="px-2 py-1.5 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 border-emerald-200"
            >
              <LogIn className="w-3.5 h-3.5" />
              {currentUser.role === 'admin' ? 'Admin' : t('loginShort')}
            </button>
            <button
              onClick={handleLogout}
              className="p-1.5 rounded-lg border bg-slate-50 text-slate-600 border-slate-200"
              title={t('logoutTitle')}
            >
              <LogOut className="w-4 h-4" />
            </button>
            <button
              onClick={() => openCreateTicketModal()}
              className="flex items-center gap-1 bg-indigo-600 text-white text-xs font-semibold px-3 py-1.5 rounded-lg shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              {t('tickets')}
            </button>
          </div>
        </div>

        {currentUser.role === 'admin' && (
          <div className="flex items-center gap-2 pt-0.5">
            <button
              type="button"
              onClick={() => setIsAdmin((prev) => !prev)}
              className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1 ${
                isAdmin
                  ? 'bg-amber-50 text-amber-800 border-amber-200'
                  : 'bg-slate-50 text-slate-600 border-slate-200'
              }`}
            >
              {isAdmin ? <ShieldCheck className="w-3.5 h-3.5" /> : <Shield className="w-3.5 h-3.5" />}
              {isAdmin ? 'Admin ON' : 'Admin OFF'}
            </button>
            <button
              type="button"
              onClick={handleExportJson}
              className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Download className="w-3.5 h-3.5" /> {t('exportJson')}
            </button>
            <label className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-[11px] font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer">
              <Upload className="w-3.5 h-3.5" /> {t('importJson')}
              <input
                type="file"
                accept="application/json"
                onChange={handleImportJson}
                className="hidden"
              />
            </label>
          </div>
        )}

        <div className="flex items-center gap-2">
          <MapPin className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
          {isTerritoryLocked ? (
            <div className="w-full px-2.5 py-1.5 text-xs font-semibold bg-slate-100 border border-slate-200 rounded-lg text-slate-700 flex items-center justify-between">
              <span>{lockedTerritory}</span>
              <Lock className="w-3.5 h-3.5 text-slate-400" />
            </div>
          ) : (
            <select
              value={selectedTerritory}
              onChange={(e) => setSelectedTerritory(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 text-slate-800"
            >
              <option value="Усі">{t('allTerritories')}</option>
              {territories.map((tr) => (
                <option key={tr.id} value={tr.id}>
                  {tr.name}
                </option>
              ))}
            </select>
          )}
        </div>
      </header>

      {/* Основний контент */}
      <main className="flex-1 p-4 md:p-8 pb-24 md:pb-8 max-w-6xl w-full mx-auto">
        {importError && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700 flex items-center justify-between">
            <span>{importError}</span>
            <button onClick={() => setImportError('')} className="underline">
              {t('close')}
            </button>
          </div>
        )}

        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">{t('overview')}</h2>
                <p className="text-sm text-slate-500 mt-0.5">
                  {t('territory')}:{' '}
                  <span className="font-semibold text-indigo-600">
                    {activeTerritory === 'Усі' ? t('allTerritoriesFull') : activeTerritory}
                  </span>
                </p>
              </div>
              {!isTerritoryLocked && (
                <button
                  onClick={() => setActiveTab('territories')}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                >
                  {t('changeTerritory')} <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-slate-500">{t('openTickets')}</span>
                  <ClipboardList className="w-4 h-4 text-blue-600" />
                </div>
                <p className="text-2xl font-bold text-slate-900">{stats.openTickets}</p>
              </div>

              <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-slate-500">{t('critical')}</span>
                  <AlertTriangle className="w-4 h-4 text-rose-600" />
                </div>
                <p className="text-2xl font-bold text-rose-600">{stats.criticalTickets}</p>
              </div>

              <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-slate-500">{t('electro')}</span>
                  <Zap className="w-4 h-4 text-amber-500" />
                </div>
                <p className="text-2xl font-bold text-slate-900">{stats.electroCount}</p>
              </div>

              <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-slate-500">{t('kvp')}</span>
                  <Gauge className="w-4 h-4 text-emerald-600" />
                </div>
                <p className="text-2xl font-bold text-slate-900">{stats.kvpCount}</p>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                <h3 className="font-bold text-slate-900">{t('recentTickets')}</h3>
                <button
                  onClick={() => setActiveTab('tickets')}
                  className="text-xs font-semibold text-indigo-600 hover:underline"
                >
                  {t('allTickets')}
                </button>
              </div>
              <div className="divide-y divide-slate-100">
                {visibleTickets.length === 0 ? (
                  <p className="p-6 text-sm text-slate-500 text-center">{t('noTickets')}</p>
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
                            {translatePriority(tk.priority)}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-1">{tk.description}</p>
                      </div>
                      <span
                        className={`self-start sm:self-center text-xs font-semibold px-2.5 py-1 rounded-full border ${statusBadge(
                          tk.status
                        )}`}
                      >
                        {translateStatus(tk.status)}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {isAdminActive && activityLog.length > 0 && (
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-slate-100 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <History className="w-4 h-4 text-slate-500" />
                    <h3 className="font-bold text-slate-900 text-sm">{t('activityLog')}</h3>
                  </div>
                  <span className="text-[11px] text-slate-400">
                    {activityLog.length}
                  </span>
                </div>
                <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
                  {activityLog.map((entry) => (
                    <div
                      key={entry.id}
                      className="px-4 py-2.5 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-3"
                    >
                      <span className="text-slate-700">
                        <b>{entry.actor}</b>: {entry.text}
                      </span>
                      <span className="text-slate-400 shrink-0">
                        {entry.date} {entry.time}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'territories' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">{t('territories')}</h2>
                <p className="text-sm text-slate-500 mt-0.5">
                  {isTerritoryLocked
                    ? `Ваш профіль закріплений за територією: ${lockedTerritory}`
                    : 'Оберіть цех або дільницю, щоб відфільтрувати обладнання, заявки та статистику'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {!isTerritoryLocked && activeTerritory !== 'Усі' && (
                  <button
                    onClick={() => setSelectedTerritory('Усі')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 shadow-sm"
                  >
                    {t('allTerritories')}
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
                    {t('addTerritoryBtn')}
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
                  {t('close')}
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {visibleTerritories.map((tr) => {
                const eqItems = equipmentList.filter(
                  (e) => normalizeTerritory(e.location) === normalizeTerritory(tr.id)
                );
                const elCount = eqItems.filter((e) => e.type === 'Електрочастина').length;
                const kvpCount = eqItems.filter((e) => e.type === 'КВПіА').length;
                const openCount = tickets.filter(
                  (tk) =>
                    normalizeTerritory(tk.location) === normalizeTerritory(tr.id) &&
                    tk.status !== 'Виконано'
                ).length;
                const isSelected = activeTerritory === tr.id;

                return (
                  <div
                    key={tr.id}
                    onClick={() => {
                      if (!isTerritoryLocked) setSelectedTerritory(tr.id);
                      setActiveTab('dashboard');
                    }}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        if (!isTerritoryLocked) setSelectedTerritory(tr.id);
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
                          {tr.code}
                        </span>
                        {isAdminActive && (
                          <button
                            type="button"
                            onClick={(e) => handleDeleteTerritory(e, tr.id)}
                            className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                            title="Видалити територію"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                    <h3 className="font-bold text-slate-900 text-base">{tr.name}</h3>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2">{tr.description}</p>
                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                      <span className="text-slate-600">
                        ЕЛ: <b>{elCount}</b> • КВП: <b>{kvpCount}</b>
                      </span>
                      <span
                        className={`font-semibold ${
                          openCount > 0 ? 'text-rose-600' : 'text-emerald-600'
                        }`}
                      >
                        {openCount > 0 ? `${openCount}` : 'OK'}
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
                <h2 className="text-2xl font-bold text-slate-900">{t('equipment')}</h2>
                <p className="text-sm text-slate-500 mt-0.5">
                  {t('territory')}: <b>{activeTerritory}</b>
                </p>
              </div>
              {isAdminActive && (
                <button
                  onClick={() => {
                    setNewEquipment((prev) => ({
                      ...prev,
                      location:
                        activeTerritory !== 'Усі' ? activeTerritory : territories[0]?.id || '',
                    }));
                    setIsEquipmentModalOpen(true);
                  }}
                  className="inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl shadow-sm transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  {t('addEquipmentBtn')}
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
                <option value="Електрочастина">{t('electro')}</option>
                <option value="КВПіА">{t('kvp')}</option>
              </select>
              {!isTerritoryLocked && (
                <select
                  value={selectedTerritory}
                  onChange={(e) => setSelectedTerritory(e.target.value)}
                  className="px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                >
                  <option value="Усі">{t('allTerritories')}</option>
                  {territories.map((tr) => (
                    <option key={tr.id} value={tr.id}>
                      {tr.name}
                    </option>
                  ))}
                </select>
              )}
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
                        {eq.status === 'В роботі' ? t('inWork') : t('needsAttention')}
                      </span>
                      {isAdminActive && (
                        <button
                          type="button"
                          onClick={(e) => handleDeleteEquipment(e, eq.id)}
                          className="p-1 text-slate-400 hover:text-rose-600 rounded-lg"
                          title="Видалити"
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
                  <PackageCheck className="w-6 h-6 text-amber-600" /> {t('reserve')}
                </h2>
                <p className="text-sm text-slate-500 mt-0.5">
                  {t('territory')}: <b>{activeTerritory}</b>
                </p>
              </div>
              {canManageReserve && (
                <button
                  onClick={() => {
                    setNewReserveItem((prev) => ({
                      ...prev,
                      location:
                        activeTerritory !== 'Усі' ? activeTerritory : territories[0]?.id || '',
                    }));
                    setIsReserveModalOpen(true);
                  }}
                  className="inline-flex items-center justify-center gap-2 bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl shadow-sm transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  {t('addReserveBtn')}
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
                        >
                          −
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAdjustReserveQty(item.id, 1)}
                          className="px-2 py-1 text-xs font-bold rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100"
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
                  У базі резерву за обраною територією позицій немає.
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'tickets' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">{t('tickets')}</h2>
                <p className="text-sm text-slate-500 mt-0.5">
                  {t('territory')}: <b>{activeTerritory}</b>
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {!isTerritoryLocked && (
                  <select
                    value={selectedTerritory}
                    onChange={(e) => setSelectedTerritory(e.target.value)}
                    aria-label={t('territory')}
                    className="px-3 py-2.5 text-sm font-semibold border border-slate-200 rounded-xl bg-white text-slate-800 focus:outline-none focus:border-indigo-500 shadow-sm"
                  >
                    <option value="Усі">{t('allTerritories')}</option>
                    {territories.map((tr) => (
                      <option key={tr.id} value={tr.id}>
                        {tr.name}
                      </option>
                    ))}
                  </select>
                )}
                <button
                  onClick={() => openCreateTicketModal()}
                  className="inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl shadow-sm transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  {t('createTicketBtn')}
                </button>
              </div>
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
                        {translatePriority(tk.priority)}
                      </span>
                      <span className="text-[11px] text-slate-500 inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> {tk.location}
                      </span>
                    </div>
                    <p className="text-sm text-slate-600">{tk.description}</p>
                    <p className="text-xs text-slate-400">
                      {tk.assignee} • {tk.createdAt}
                      {tk.approvedBy ? ` • ${tk.approvedBy}` : ''}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 flex-wrap">
                    {tk.status === 'Нова' && canApproveTickets && (
                      <button
                        onClick={() => handleApproveTicket(tk.id)}
                        className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition-colors"
                      >
                        <UserCheck className="w-3.5 h-3.5" /> {t('approve')}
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
                      <option value="Нова">{t('statusNew')}</option>
                      <option value="В роботі">{t('statusInWork')}</option>
                      <option value="Виконано">{t('statusDone')}</option>
                    </select>
                  </div>
                </div>
              ))}
              {visibleTickets.length === 0 && (
                <div className="bg-white rounded-2xl p-8 text-center text-sm text-slate-500 border border-slate-200">
                  {t('noTickets')}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'knowledge' && canViewKnowledge && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">{t('knowledge')}</h2>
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
                  {t('addArticleBtn')}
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
                  Параметри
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
                {t('close')}
              </button>
              <button
                onClick={() => {
                  const id = selectedEquipment.id;
                  setSelectedEquipment(null);
                  openCreateTicketModal(id);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-sm"
              >
                <Wrench className="w-4 h-4" /> {t('createTicketBtn')}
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
              <h3 className="font-bold text-slate-900">{t('newTicketBtn')}</h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              {ticketFormError && (
                <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
                  {ticketFormError}
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {t('equipment')}
                </label>
                <input
                  type="text"
                  list="mavp-equipment-datalist"
                  placeholder="Оберіть або введіть назву обладнання..."
                  value={newTicket.equipmentName}
                  onChange={(e) => {
                    const val = e.target.value;
                    const found = equipmentList.find(
                      (item) => item.name.toLowerCase() === val.trim().toLowerCase()
                    );
                    setNewTicket((prev) => ({
                      ...prev,
                      equipmentName: val,
                      equipmentId: found ? found.id : '',
                      type: found ? found.type : prev.type,
                      location: isTerritoryLocked
                        ? lockedTerritory
                        : found
                        ? found.location
                        : prev.location,
                    }));
                  }}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
                />
                <datalist id="mavp-equipment-datalist">
                  {equipmentList
                    .filter(
                      (item) =>
                        !isTerritoryLocked ||
                        normalizeTerritory(item.location) === normalizeTerritory(lockedTerritory)
                    )
                    .map((item) => (
                      <option key={item.id} value={item.name} />
                    ))}
                </datalist>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {t('territory')}
                </label>
                <select
                  value={newTicket.location}
                  disabled={isTerritoryLocked}
                  onChange={(e) => setNewTicket({ ...newTicket, location: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white disabled:bg-slate-100"
                >
                  {visibleTerritories.map((tr) => (
                    <option key={tr.id} value={tr.id}>
                      {tr.name}
                    </option>
                  ))}
                </select>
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
                    <option value="Низький">{t('prioLow')}</option>
                    <option value="Середній">{t('prioMedium')}</option>
                    <option value="Високий">{t('prioHigh')}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Виконавець
                  </label>
                  <input
                    type="text"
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
                {t('cancel')}
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-sm"
              >
                {t('save')}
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
                {t('cancel')}
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-sm"
              >
                {t('save')}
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
                    <option value="Електрочастина">{t('electro')}</option>
                    <option value="КВПіА">{t('kvp')}</option>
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
                  {t('territory')}
                </label>
                <select
                  value={newEquipment.location}
                  onChange={(e) => setNewEquipment({ ...newEquipment, location: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
                >
                  {territories.map((tr) => (
                    <option key={tr.id} value={tr.id}>
                      {tr.name}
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
                    <option value="В роботі">{t('inWork')}</option>
                    <option value="Потребує уваги">{t('needsAttention')}</option>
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
                {t('cancel')}
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-sm"
              >
                {t('save')}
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
                {t('close')}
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
                  <option value="Електрочастина">{t('electro')}</option>
                  <option value="КВПіА">{t('kvp')}</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Короткий опис
                </label>
                <input
                  type="text"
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
                {t('cancel')}
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-sm"
              >
                {t('save')}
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
                    <option value="Електрочастина">{t('electro')}</option>
                    <option value="КВПіА">{t('kvp')}</option>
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
                    {t('territory')}
                  </label>
                  <select
                    value={newReserveItem.location}
                    onChange={(e) =>
                      setNewReserveItem({ ...newReserveItem, location: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
                  >
                    {territories.map((tr) => (
                      <option key={tr.id} value={tr.id}>
                        {tr.name}
                      </option>
                    ))}
                  </select>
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
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Примітка</label>
                <input
                  type="text"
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
                {t('cancel')}
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-semibold bg-amber-600 hover:bg-amber-700 text-white rounded-xl shadow-sm"
              >
                {t('save')}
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
                    <UserPlus className="w-5 h-5 text-amber-600" /> {t('addUserBtn')}
                  </>
                ) : (
                  <>
                    <Lock className="w-5 h-5 text-indigo-600" /> {t('loginBtn')}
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
                    Акаунти ({users.length})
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
                    {isAddUserOpen ? t('loginShort') : t('addUserBtn')}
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
                              className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
                            />
                            <div className="grid grid-cols-2 gap-2">
                              <select
                                value={editUserRole}
                                onChange={(e) => {
                                  const nextRole = e.target.value;
                                  setEditUserRole(nextRole);
                                  if (nextRole === 'admin') setEditUserTerritory('Усі');
                                }}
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
                                className="px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
                              />
                            </div>
                            {editUserRole !== 'admin' && (
                              <select
                                value={editUserTerritory}
                                onChange={(e) => setEditUserTerritory(e.target.value)}
                                className="w-full px-2 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
                              >
                                {territories.map((tr) => (
                                  <option key={tr.id} value={tr.id}>
                                    {tr.name}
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
                                {t('cancel')}
                              </button>
                              <button
                                type="button"
                                onClick={handleSaveEditUser}
                                className="px-2.5 py-1 text-[11px] font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg"
                              >
                                {t('save')}
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-center justify-between gap-2">
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-slate-800 truncate">{u.name}</p>
                              <p className="text-[11px] text-slate-500">
                                {u.role === 'admin' ? t('allTerritories') : u.territory} • PIN:{' '}
                                <code>{u.pin}</code>
                              </p>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => handleStartEditUser(u)}
                                className="px-2 py-1 text-[11px] font-semibold rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-100"
                              >
                                {t('changeUser')}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteUser(u.id)}
                                className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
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
                      onChange={(e) => {
                        const nextRole = e.target.value;
                        setNewUserRole(nextRole);
                        if (nextRole === 'admin') setNewUserTerritory('Усі');
                        else if (newUserTerritory === 'Усі')
                          setNewUserTerritory(territories[0]?.id || 'Цех №1');
                      }}
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
                    >
                      <option value="requester">Заявник</option>
                      <option value="engineer">Інженер</option>
                      <option value="electrician">Електромонтер</option>
                      <option value="admin">Адміністратор</option>
                    </select>
                  </div>
                  {newUserRole !== 'admin' && (
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        {t('territory')} *
                      </label>
                      <select
                        value={newUserTerritory}
                        onChange={(e) => setNewUserTerritory(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
                      >
                        {territories.map((tr) => (
                          <option key={tr.id} value={tr.id}>
                            {tr.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      PIN-код (мін. 4 символи) *
                    </label>
                    <input
                      type="text"
                      required
                      minLength={4}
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
                      {t('selectAccount')}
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
                          {u.name} — {u.role === 'admin' ? t('allTerritories') : u.territory}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      {t('pinLabel')}
                    </label>
                    <input
                      type="password"
                      required
                      value={authPin}
                      onChange={(e) => setAuthPin(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                    />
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
                {t('cancel')}
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-sm"
              >
                {isAddUserOpen ? t('save') : t('loginShort')}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}