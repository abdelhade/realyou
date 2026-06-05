export interface UserProfile {
  id: string;
  username: string;
  code: string;
  avatarColor: string;
  createdAt: string;
}

export interface Rating {
  id: string;
  targetUserId: string;
  score: number;
  sentiment: 'positive' | 'negative';
  comment: string;
  anonymousAlias: string;
  createdAt: string;
}

const STORAGE_KEYS = {
  USERS: 'trust_game_users',
  RATINGS: 'trust_game_ratings',
  CURRENT_USER_ID: 'trust_game_current_user_id',
};

const AVATAR_COLORS = [
  'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  'linear-gradient(135deg, #ff9a9e 0%, #fecfef 99%, #fecfef 100%)',
  'linear-gradient(135deg, #f6d365 0%, #fda085 100%)',
  'linear-gradient(135deg, #a1c4fd 0%, #c2e9fb 100%)',
  'linear-gradient(135deg, #d4fc79 0%, #96e6a1 100%)',
  'linear-gradient(135deg, #84fab0 0%, #8fd3f4 100%)',
  'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
  'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
  'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
];

const ANONYMOUS_ADJECTIVES = [
  'سري', 'صامت', 'غامض', 'فضولي', 'مخفي', 'حذر',
  'خجول', 'نينجا', 'شبح', 'كوني', 'ظل', 'ذهبي', 'فضي',
  'برّي', 'ذكي', 'شجاع', 'لطيف', 'ماكر', 'هادئ', 'سريع'
];

const ANONYMOUS_NOUNS = [
  'ثعلب', 'باندا', 'نمر', 'بومة', 'ذئب', 'نسر', 'كوالا', 'أرنب',
  'أسد', 'صقر', 'فهد', 'دلفين', 'قضرب', 'قط', 'دب',
  'عنقاء', 'تنين', 'يونيكورن', 'أيل', 'غرير'
];

function generateAnonymousAlias(): string {
  const adj = ANONYMOUS_ADJECTIVES[Math.floor(Math.random() * ANONYMOUS_ADJECTIVES.length)];
  const noun = ANONYMOUS_NOUNS[Math.floor(Math.random() * ANONYMOUS_NOUNS.length)];
  const number = Math.floor(Math.random() * 900) + 100;
  return `${adj} ${noun} #${number}`;
}

function generateProfileCode(): string {
  const num = Math.floor(Math.random() * 9000) + 1000;
  return `TRUTH-${num}`;
}

const SEED_USERS: UserProfile[] = [
  {
    id: 'u1',
    username: 'سارة محمود',
    code: 'TRUTH-1024',
    avatarColor: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30).toISOString(),
  },
  {
    id: 'u2',
    username: 'خالد العلي',
    code: 'TRUTH-9271',
    avatarColor: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 20).toISOString(),
  },
  {
    id: 'u3',
    username: 'عمر حسن',
    code: 'TRUTH-5038',
    avatarColor: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 10).toISOString(),
  },
  {
    id: 'u4',
    username: 'ليلى فارس',
    code: 'TRUTH-8743',
    avatarColor: 'linear-gradient(135deg, #d4fc79 0%, #96e6a1 100%)',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(),
  }
];

const SEED_RATINGS: Rating[] = [
  {
    id: 'r1',
    targetUserId: 'u1',
    score: 9,
    sentiment: 'positive',
    comment: 'سارة موثوقة جداً. دائماً موجودة للمساعدة عند الحاجة!',
    anonymousAlias: 'ذئب صامت #482',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
  },
  {
    id: 'r2',
    targetUserId: 'u1',
    score: 8,
    sentiment: 'positive',
    comment: 'لاعبة فريق ممتازة. حصل سوء فهم بسيط مرة واحدة، لكن حلّيناه فوراً.',
    anonymousAlias: 'صقر شبح #901',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
  },
  {
    id: 'r3',
    targetUserId: 'u2',
    score: 6,
    sentiment: 'negative',
    comment: 'خالد بشكل عام جيد، لكن أحياناً ينسى الرد على الرسائل لأيام.',
    anonymousAlias: 'باندا فضولي #109',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(),
  },
  {
    id: 'r4',
    targetUserId: 'u2',
    score: 9,
    sentiment: 'positive',
    comment: 'شخص مبدع جداً! استمتعت بالتعاون معه في مشروع التصميم الأخير.',
    anonymousAlias: 'دب ذكي #334',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
  },
  {
    id: 'r5',
    targetUserId: 'u3',
    score: 4,
    sentiment: 'negative',
    comment: 'عمر وعد بإنهاء عمله في الوقت المحدد لكنه فات الموعد دون إبلاغ أحد.',
    anonymousAlias: 'بومة غامض #617',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString(),
  },
  {
    id: 'r6',
    targetUserId: 'u4',
    score: 10,
    sentiment: 'positive',
    comment: 'ليلى أسطورة حقيقية. قيادتها وطاقتها الإيجابية معدية!',
    anonymousAlias: 'عنقاء شجاع #772',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 1).toISOString(),
  }
];

export function initializeData(): void {
  if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(SEED_USERS));
  }
  if (!localStorage.getItem(STORAGE_KEYS.RATINGS)) {
    localStorage.setItem(STORAGE_KEYS.RATINGS, JSON.stringify(SEED_RATINGS));
  }
  if (!localStorage.getItem(STORAGE_KEYS.CURRENT_USER_ID)) {
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER_ID, SEED_USERS[0].id);
  }
}

export function getUsers(): UserProfile[] {
  initializeData();
  const usersJson = localStorage.getItem(STORAGE_KEYS.USERS);
  return usersJson ? JSON.parse(usersJson) : [];
}

export function getRatings(): Rating[] {
  initializeData();
  const ratingsJson = localStorage.getItem(STORAGE_KEYS.RATINGS);
  return ratingsJson ? JSON.parse(ratingsJson) : [];
}

export function getCurrentUser(): UserProfile {
  initializeData();
  const users = getUsers();
  const currentId = localStorage.getItem(STORAGE_KEYS.CURRENT_USER_ID);
  const user = users.find(u => u.id === currentId);
  return user || users[0];
}

export function setCurrentUser(userId: string): void {
  localStorage.setItem(STORAGE_KEYS.CURRENT_USER_ID, userId);
  // Dispatch custom event to notify React components of user session changes
  window.dispatchEvent(new Event('user_session_changed'));
}

export function getRatingsForUser(userId: string): Rating[] {
  const ratings = getRatings();
  return ratings
    .filter(r => r.targetUserId === userId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function addRating(ratingData: {
  targetUserId: string;
  score: number;
  sentiment: 'positive' | 'negative';
  comment: string;
}): Rating {
  const ratings = getRatings();
  const newRating: Rating = {
    id: 'r_' + Math.random().toString(36).substr(2, 9),
    targetUserId: ratingData.targetUserId,
    score: ratingData.score,
    sentiment: ratingData.sentiment,
    comment: ratingData.comment,
    anonymousAlias: generateAnonymousAlias(),
    createdAt: new Date().toISOString(),
  };

  ratings.push(newRating);
  localStorage.setItem(STORAGE_KEYS.RATINGS, JSON.stringify(ratings));
  window.dispatchEvent(new Event('ratings_updated'));
  return newRating;
}

export function createUserProfile(username: string): UserProfile {
  const users = getUsers();
  
  // Choose avatar color sequentially or randomly
  const avatarColor = AVATAR_COLORS[users.length % AVATAR_COLORS.length];
  
  // Ensure unique code
  let code = generateProfileCode();
  while (users.some(u => u.code.toUpperCase() === code.toUpperCase())) {
    code = generateProfileCode();
  }

  const newUser: UserProfile = {
    id: 'u_' + Math.random().toString(36).substr(2, 9),
    username,
    code,
    avatarColor,
    createdAt: new Date().toISOString(),
  };

  users.push(newUser);
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  
  // Automatically switch to the newly created user profile
  setCurrentUser(newUser.id);
  window.dispatchEvent(new Event('users_updated'));
  return newUser;
}

export function searchUserByCode(code: string): UserProfile | null {
  const users = getUsers();
  const searchCode = code.trim().toUpperCase();
  return users.find(u => u.code.toUpperCase() === searchCode) || null;
}
