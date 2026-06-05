import { useState, useEffect } from 'react';
import type { UserProfile } from './utils/storage';
import {
  getUsers,
  getCurrentUser,
  setCurrentUser,
  getRatingsForUser,
  addRating,
  createUserProfile,
  searchUserByCode
} from './utils/storage';

export default function App() {
  // Navigation & Sessions
  const [activeTab, setActiveTab] = useState<'profile' | 'search' | 'directory'>('profile');
  const [currentUser, setCurrentUserState] = useState<UserProfile>(getCurrentUser());
  const [allUsers, setAllUsers] = useState<UserProfile[]>(getUsers());
  
  // Search State
  const [searchCode, setSearchCode] = useState('');
  const [searchedUser, setSearchedUser] = useState<UserProfile | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  
  // Rating Form State
  const [ratingScore, setRatingScore] = useState<number>(8);
  const [ratingSentiment, setRatingSentiment] = useState<'positive' | 'negative'>('positive');
  const [ratingComment, setRatingComment] = useState('');
  const [ratingError, setRatingError] = useState('');
  const [showSuccessToast, setShowSuccessToast] = useState(false);

  // New Profile Creation State
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newUsername, setNewUsername] = useState('');
  const [createError, setCreateError] = useState('');

  // Copy Feedback State
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Load state and listen to updates
  useEffect(() => {
    const handleUserSessionChange = () => {
      setCurrentUserState(getCurrentUser());
    };
    const handleUsersUpdate = () => {
      setAllUsers(getUsers());
    };
    const handleRatingsUpdate = () => {
      // Force reload if ratings changed
      if (searchedUser) {
        setSearchedUser(searchUserByCode(searchedUser.code));
      }
      setCurrentUserState(getCurrentUser());
    };

    window.addEventListener('user_session_changed', handleUserSessionChange);
    window.addEventListener('users_updated', handleUsersUpdate);
    window.addEventListener('ratings_updated', handleRatingsUpdate);

    return () => {
      window.removeEventListener('user_session_changed', handleUserSessionChange);
      window.removeEventListener('users_updated', handleUsersUpdate);
      window.removeEventListener('ratings_updated', handleRatingsUpdate);
    };
  }, [searchedUser]);

  // Copy code utility
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedCode(text);
      setTimeout(() => setCopiedCode(null), 2000);
    });
  };

  // Switch Active User Session
  const handleUserSwitch = (userId: string) => {
    setCurrentUser(userId);
    setSearchCode('');
    setSearchedUser(null);
    setHasSearched(false);
  };

  // Create Profile
  const handleCreateProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUsername.trim()) {
      setCreateError('الرجاء إدخال اسم مستخدم');
      return;
    }
    try {
      createUserProfile(newUsername.trim());
      setNewUsername('');
      setCreateError('');
      setShowCreateModal(false);
      // Auto switch tabs to profile
      setActiveTab('profile');
    } catch (err) {
      setCreateError('فشل إنشاء الحساب. حاول مرة أخرى.');
    }
  };

  // Search User
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchCode.trim()) return;

    const user = searchUserByCode(searchCode);
    setSearchedUser(user);
    setHasSearched(true);
  };

  // Add Rating
  const handleRatingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchedUser) return;
    
    if (searchedUser.id === currentUser.id) {
      setRatingError('لا يمكنك تقييم ملفك الشخصي!');
      return;
    }

    if (!ratingComment.trim()) {
      setRatingError('الرجاء كتابة تعليق أو رأي قصير.');
      return;
    }

    try {
      addRating({
        targetUserId: searchedUser.id,
        score: ratingScore,
        sentiment: ratingSentiment,
        comment: ratingComment.trim(),
      });

      // Clear Form
      setRatingComment('');
      setRatingScore(8);
      setRatingSentiment('positive');
      setRatingError('');
      
      // Toast and fade
      setShowSuccessToast(true);
      setTimeout(() => setShowSuccessToast(false), 3000);
    } catch (err) {
      setRatingError('خطأ في حفظ التقييم.');
    }
  };

  // Calculations for current user stats
  const currentUserRatings = getRatingsForUser(currentUser.id);
  const currentUserAvgScore = currentUserRatings.length > 0
    ? (currentUserRatings.reduce((sum, r) => sum + r.score, 0) / currentUserRatings.length).toFixed(1)
    : '—';
  
  const currentUserPositives = currentUserRatings.filter(r => r.sentiment === 'positive').length;
  const currentUserNegatives = currentUserRatings.filter(r => r.sentiment === 'negative').length;
  const currentUserSentimentPercent = currentUserRatings.length > 0
    ? Math.round((currentUserPositives / currentUserRatings.length) * 100)
    : 100;

  // Rating descriptor mapping
  const getRatingDescriptor = (score: number) => {
    if (score >= 9) return { label: 'موثوق جداً', color: 'var(--success)' };
    if (score >= 7) return { label: 'موثوق', color: '#60a5fa' };
    if (score >= 5) return { label: 'متوسط/مقبول', color: '#fbbf24' };
    if (score >= 3) return { label: 'غير موثوق', color: '#f97316' };
    return { label: 'عديم الثقة', color: 'var(--danger)' };
  };

  return (
    <div className="app-container">
      {/* Top Navbar */}
      <header className="glass-panel" style={{ margin: '24px 24px 0 24px', padding: '16px 24px', borderBottom: '1px solid var(--border-color)', zIndex: 10 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '40px', height: '40px', background: 'var(--primary-gradient)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
              </svg>
            </div>
            <div>
              <h1 style={{ fontSize: '1.4rem', fontWeight: 800 }}>الثقة والصدق</h1>
              <p style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--primary)' }}>لعبة الآراء المجهولة</p>
            </div>
          </div>

          {/* User Session Switcher / Creation */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
            <div className="glass-panel" style={{ padding: '8px 16px', display: 'flex', alignItems: 'center', gap: '12px', background: 'rgba(255,255,255,0.01)', borderColor: 'var(--border-color)' }}>
              <span className="input-label" style={{ margin: 0, fontSize: '0.75rem' }}>التصفح كـ:</span>
              <select 
                value={currentUser.id} 
                onChange={(e) => handleUserSwitch(e.target.value)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'white',
                  fontWeight: 600,
                  fontSize: '0.9rem',
                  outline: 'none',
                  cursor: 'pointer'
                }}
              >
                {allUsers.map((u) => (
                  <option key={u.id} value={u.id} style={{ background: '#111827', color: 'white' }}>
                    {u.username} ({u.code})
                  </option>
                ))}
              </select>
            </div>

            <button className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '0.85rem' }} onClick={() => setShowCreateModal(true)}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="5" x2="12" y2="19"></line>
                <line x1="5" y1="12" x2="19" y2="12"></line>
              </svg>
              إنشاء حساب
            </button>
          </div>
        </div>
      </header>

      {/* Modal for Creating Profile */}
      {showCreateModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.7)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 100,
          padding: '20px'
        }}>
          <div className="glass-panel animate-success-pop" style={{ maxWidth: '400px', width: '100%', padding: '32px', border: '1px solid rgba(255,255,255,0.1)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h3>أنشئ صفحتك المجهولة</h3>
              <button 
                onClick={() => { setShowCreateModal(false); setCreateError(''); }} 
                style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '1.2rem' }}
              >
                &times;
              </button>
            </div>
            <form onSubmit={handleCreateProfileSubmit}>
              <div className="input-group">
                <label className="input-label">اسم المستخدم</label>
                <input 
                  type="text" 
                  className="input-field" 
                  placeholder="أدخل الاسم (مثال: هادي)" 
                  value={newUsername} 
                  onChange={(e) => setNewUsername(e.target.value)}
                  maxLength={20}
                />
              </div>
              {createError && <p style={{ color: 'var(--danger)', fontSize: '0.85rem', marginBottom: '16px' }}>{createError}</p>}
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-secondary" onClick={() => { setShowCreateModal(false); setCreateError(''); }}>إلغاء</button>
                <button type="submit" className="btn btn-primary">إنشاء وتسجيل الدخول</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Main Content Layout */}
      <main className="main-layout">
        {/* Navigation Sidebar */}
        <aside style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <h3 style={{ fontSize: '1.1rem', marginBottom: '16px', color: 'var(--text-secondary)' }}>التنقل</h3>
            
            <button 
              className={`btn ${activeTab === 'profile' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ justifyContent: 'flex-start', width: '100%' }}
              onClick={() => setActiveTab('profile')}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                <circle cx="12" cy="7" r="4"/>
              </svg>
              ملفي الشخصي
            </button>

            <button 
              className={`btn ${activeTab === 'search' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ justifyContent: 'flex-start', width: '100%' }}
              onClick={() => setActiveTab('search')}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8"/>
                <line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
              البحث والتقييم
            </button>

            <button 
              className={`btn ${activeTab === 'directory' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ justifyContent: 'flex-start', width: '100%' }}
              onClick={() => setActiveTab('directory')}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                <circle cx="9" cy="7" r="4"/>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
                <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
              </svg>
              دليل الثقة
            </button>
          </div>

          {/* Quick info panel */}
          <div className="glass-panel" style={{ padding: '24px', fontSize: '0.85rem' }}>
            <h4 style={{ marginBottom: '10px', fontSize: '0.95rem' }}>كيف تعمل اللعبة</h4>
            <ul style={{ listStyleType: 'none', display: 'flex', flexDirection: 'column', gap: '8px', color: 'var(--text-secondary)' }}>
              <li>🔒 تقييماتك وآرائك مجهولة 100%.</li>
              <li>🔍 شارك رمزك ليتمكن أصدقاؤك من تقييمك.</li>
              <li>📝 قيّم مستخدمين آخرين بإدخال رمزهم في <strong>البحث والتقييم</strong>.</li>
            </ul>
          </div>
        </aside>

        {/* Dynamic Panels */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* TAB 1: MY PROFILE */}
          {activeTab === 'profile' && (
            <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              {/* Profile Card */}
              <div className="glass-panel" style={{ padding: '32px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '24px', flexWrap: 'wrap' }}>
                  <div style={{
                    width: '90px',
                    height: '90px',
                    background: currentUser.avatarColor,
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '2.2rem',
                    fontWeight: 'bold',
                    color: 'white',
                    boxShadow: '0 0 20px rgba(255,255,255,0.05)'
                  }}>
                    {currentUser.username.charAt(0).toUpperCase()}
                  </div>

                  <div style={{ flex: 1 }}>
                    <h2 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '6px' }}>{currentUser.username}</h2>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                      <span className="glass-panel" style={{ padding: '4px 12px', fontSize: '0.85rem', fontWeight: 700, background: 'rgba(255,255,255,0.02)', color: 'var(--primary)' }}>
                        {currentUser.code}
                      </span>
                      <button 
                        className="btn" 
                        onClick={() => copyToClipboard(currentUser.code)}
                        style={{ padding: '4px 8px', fontSize: '0.75rem', background: 'rgba(255,255,255,0.05)', color: 'white', border: 'none', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                      >
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                          <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                        </svg>
                        {copiedCode === currentUser.code ? 'تم النسخ!' : 'نسخ الرمز'}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Score Stats Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '20px' }}>
                  {/* Trust Score circular stats */}
                  <div className="glass-panel" style={{ padding: '20px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                    <span className="input-label" style={{ fontSize: '0.75rem' }}>متوسط درجة الثقة</span>
                    <div style={{
                      fontSize: '2.5rem',
                      fontWeight: 800,
                      color: currentUserAvgScore === '—' ? 'var(--text-muted)' : (Number(currentUserAvgScore) >= 7 ? 'var(--success)' : (Number(currentUserAvgScore) >= 5 ? '#fbbf24' : 'var(--danger)')),
                      fontFamily: 'var(--font-heading)'
                    }}>
                      {currentUserAvgScore}
                    </div>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>من 10</span>
                  </div>

                  {/* Positive vs Negative Progress */}
                  <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '10px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                      <span className="input-label" style={{ margin: 0, fontSize: '0.75rem' }}>توازن المشاعر</span>
                      <span style={{ fontWeight: 700, color: 'var(--success)' }}>{currentUserSentimentPercent}% إيجابي</span>
                    </div>
                    
                    {/* Progress bar container */}
                    <div style={{ width: '100%', height: '8px', background: 'rgba(244, 63, 94, 0.2)', borderRadius: '4px', overflow: 'hidden', display: 'flex' }}>
                      <div style={{ width: `${currentUserSentimentPercent}%`, height: '100%', background: 'var(--success-gradient)' }} />
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      <span>👍 {currentUserPositives} إيجابي</span>
                      <span>👎 {currentUserNegatives} سلبي</span>
                    </div>
                  </div>

                  {/* Total Reviews Card */}
                  <div className="glass-panel" style={{ padding: '20px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                    <span className="input-label" style={{ fontSize: '0.75rem' }}>إجمالي التقييمات</span>
                    <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'white' }}>
                      {currentUserRatings.length}
                    </div>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>تقييمات مجهولة</span>
                  </div>
                </div>
              </div>

              {/* Comments Timeline */}
              <div className="glass-panel" style={{ padding: '32px' }}>
                <h3 style={{ marginBottom: '24px', fontSize: '1.25rem' }}>جدول الآراء المجهولة</h3>
                
                {currentUserRatings.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ marginBottom: '16px', opacity: 0.5 }}>
                      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                    </svg>
                    <p>لا توجد تقييمات أو تعليقات بعد.</p>
                    <p style={{ fontSize: '0.8rem', marginTop: '4px' }}>شارك رمز ملفك مع أصدقائك لتحصل على أول تقييماتك!</p>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {currentUserRatings.map((rating) => {
                      const desc = getRatingDescriptor(rating.score);
                      return (
                        <div key={rating.id} className="glass-panel glass-panel-hover" style={{ padding: '20px', borderLeft: `4px solid ${rating.sentiment === 'positive' ? 'var(--success)' : 'var(--danger)'}` }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px', marginBottom: '12px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <span style={{
                                width: '8px',
                                height: '8px',
                                borderRadius: '50%',
                                background: rating.sentiment === 'positive' ? 'var(--success)' : 'var(--danger)'
                              }} />
                              <span style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.9rem' }}>{rating.anonymousAlias}</span>
                              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                {new Date(rating.createdAt).toLocaleDateString('ar-SA', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                            
                            {/* Score Display */}
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <span style={{ fontSize: '0.75rem', fontWeight: 600, color: desc.color, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                {desc.label}
                              </span>
                              <div style={{
                                background: rating.sentiment === 'positive' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(244, 63, 94, 0.1)',
                                color: rating.sentiment === 'positive' ? 'var(--success)' : 'var(--danger)',
                                padding: '4px 10px',
                                borderRadius: '6px',
                                fontWeight: 700,
                                fontSize: '0.9rem'
                              }}>
                                {rating.score}/10
                              </div>
                            </div>
                          </div>
                          <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6, fontSize: '0.95rem', fontStyle: 'italic' }}>
                            &ldquo;{rating.comment}&rdquo;
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: SEARCH & RATE */}
          {activeTab === 'search' && (
            <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              
              {/* Search Bar Panel */}
              <div className="glass-panel" style={{ padding: '32px' }}>
                <h3 style={{ marginBottom: '16px', fontSize: '1.25rem' }}>ابحث عن ملف شخصي بالرمز</h3>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '24px', fontSize: '0.9rem' }}>
                  أدخل رمز الملف الشخصي لصديقك (مثال: <code>TRUTH-1024</code>) لعرض إحصائياته وتقييمه بشكل مجهول.
                </p>

                <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                  <input 
                    type="text" 
                    className="input-field" 
                    placeholder="أدخل الرمز (مثال: TRUTH-1024)" 
                    value={searchCode}
                    onChange={(e) => setSearchCode(e.target.value)}
                    style={{ flex: 1, textTransform: 'uppercase', minWidth: '200px' }}
                  />
                  <button type="submit" className="btn btn-primary" style={{ padding: '12px 24px' }}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <circle cx="11" cy="11" r="8"/>
                      <line x1="21" y1="21" x2="16.65" y2="16.65"/>
                    </svg>
                    بحث
                  </button>
                </form>
              </div>

              {/* Search Results / Rating Forms */}
              {hasSearched && (
                searchedUser ? (
                  <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                    {/* Searched Profile Info */}
                    <div className="glass-panel" style={{ padding: '32px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap', marginBottom: '24px' }}>
                        <div style={{
                          width: '70px',
                          height: '70px',
                          background: searchedUser.avatarColor,
                          borderRadius: '50%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '1.8rem',
                          fontWeight: 'bold',
                          color: 'white'
                        }}>
                          {searchedUser.username.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <h2 style={{ fontSize: '1.6rem', fontWeight: 800 }}>{searchedUser.username}</h2>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '4px' }}>
                            <span className="glass-panel" style={{ padding: '2px 8px', fontSize: '0.8rem', fontWeight: 700, color: 'var(--primary)' }}>
                              {searchedUser.code}
                            </span>
                            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                              انضم في {new Date(searchedUser.createdAt).toLocaleDateString('ar-SA')}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Display Overall Trust Stats of Searched User */}
                      {(() => {
                        const ratings = getRatingsForUser(searchedUser.id);
                        const avg = ratings.length > 0
                          ? (ratings.reduce((sum, r) => sum + r.score, 0) / ratings.length).toFixed(1)
                          : '—';
                        const scoreNum = Number(avg);
                        const sentimentPerc = ratings.length > 0
                          ? Math.round((ratings.filter(r => r.sentiment === 'positive').length / ratings.length) * 100)
                          : 100;
                        return (
                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
                            <div className="glass-panel" style={{ padding: '16px', display: 'flex', alignItems: 'center', gap: '16px', background: 'rgba(255,255,255,0.01)' }}>
                              <div style={{
                                width: '48px',
                                height: '48px',
                                borderRadius: '10px',
                                background: ratings.length === 0 ? 'rgba(255,255,255,0.05)' : (scoreNum >= 7 ? 'rgba(16, 185, 129, 0.1)' : (scoreNum >= 5 ? 'rgba(251, 191, 36, 0.1)' : 'rgba(244, 63, 94, 0.1)')),
                                color: ratings.length === 0 ? 'var(--text-muted)' : (scoreNum >= 7 ? 'var(--success)' : (scoreNum >= 5 ? '#fbbf24' : 'var(--danger)')),
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '1.4rem',
                                fontWeight: 800
                              }}>
                                {avg}
                              </div>
                              <div>
                                <h4 style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>درجة الثقة</h4>
                                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{ratings.length} تقييمات مجهولة</p>
                              </div>
                            </div>

                            <div className="glass-panel" style={{ padding: '16px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '6px', background: 'rgba(255,255,255,0.01)' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
                                <span className="input-label" style={{ margin: 0, fontSize: '0.7rem' }}>توازن المشاعر</span>
                                <span style={{ fontWeight: 700, color: 'var(--success)' }}>{sentimentPerc}% إيجابي</span>
                              </div>
                              <div style={{ width: '100%', height: '6px', background: 'rgba(244, 63, 94, 0.2)', borderRadius: '3px', overflow: 'hidden' }}>
                                <div style={{ width: `${sentimentPerc}%`, height: '100%', background: 'var(--success-gradient)' }} />
                              </div>
                            </div>
                          </div>
                        );
                      })()}
                    </div>

                    {/* Submit Rating Form */}
                    {searchedUser.id === currentUser.id ? (
                      <div className="glass-panel" style={{ padding: '32px', textAlign: 'center', borderColor: 'var(--primary)' }}>
                        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2" style={{ marginBottom: '12px' }}>
                          <circle cx="12" cy="12" r="10"/>
                          <line x1="12" y1="16" x2="12" y2="12"/>
                          <line x1="12" y1="8" x2="12.01" y2="8"/>
                        </svg>
                        <h4>هذا ملفك الشخصي!</h4>
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '6px' }}>
                          لا يمكنك تقييم ملفك الشخصي أو إضافة تعليقات مجهولة عليه. بدّل الحساب من الشريط العلوي لمحاكاة تقييم مستخدم آخر.
                        </p>
                      </div>
                    ) : (
                      <div className="glass-panel glow-violet" style={{ padding: '32px', position: 'relative' }}>
                        <h3 style={{ marginBottom: '24px', fontSize: '1.25rem' }}>إرسال رأي مجهول</h3>
                        
                        {showSuccessToast && (
                          <div className="glass-panel animate-success-pop" style={{
                            position: 'absolute',
                            top: '20px',
                            left: '20px',
                            right: '20px',
                            background: 'rgba(16, 185, 129, 0.95)',
                            color: 'white',
                            padding: '16px',
                            borderRadius: '12px',
                            textAlign: 'center',
                            zIndex: 20,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '10px',
                            fontWeight: 700
                          }}>
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                              <polyline points="20 6 9 17 4 12"></polyline>
                            </svg>
                            تم إرسال رأيك بنجاح! اسمك مخفي.
                          </div>
                        )}

                        <form onSubmit={handleRatingSubmit}>
                          {/* 1. Score Range Slider */}
                          <div className="range-slider-container">
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <label className="input-label">تقييم الثقة والصدق</label>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <span style={{ fontSize: '0.8rem', color: getRatingDescriptor(ratingScore).color, fontWeight: 700, textTransform: 'uppercase' }}>
                                  {getRatingDescriptor(ratingScore).label}
                                </span>
                                <span style={{
                                  fontSize: '1.4rem',
                                  fontWeight: 800,
                                  color: getRatingDescriptor(ratingScore).color,
                                  background: 'rgba(255,255,255,0.03)',
                                  padding: '4px 12px',
                                  borderRadius: '8px'
                                }}>
                                  {ratingScore}/10
                                </span>
                              </div>
                            </div>
                            <input 
                              type="range" 
                              min="1" 
                              max="10" 
                              className="rating-slider"
                              value={ratingScore} 
                              onChange={(e) => setRatingScore(Number(e.target.value))}
                            />
                            <div className="slider-labels">
                              <span>١ (الأسوأ)</span>
                              <span>٥</span>
                              <span>١٠ (الأفضل)</span>
                            </div>
                          </div>

                          {/* 2. Positive / Negative Toggle */}
                          <div className="input-group">
                            <label className="input-label">نوع المشاعر</label>
                            <div className="sentiment-selector">
                              <div 
                                className={`sentiment-option positive ${ratingSentiment === 'positive' ? 'active' : ''}`}
                                onClick={() => setRatingSentiment('positive')}
                              >
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                  <path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"/>
                                </svg>
                                تقييم إيجابي
                              </div>
                              <div 
                                className={`sentiment-option negative ${ratingSentiment === 'negative' ? 'active' : ''}`}
                                onClick={() => setRatingSentiment('negative')}
                              >
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                  <path d="M10 15v4a3 3 0 0 0 3 3l4-9V2H5.72a2 2 0 0 0-2 1.7l-1.38 9a2 2 0 0 0 2 2.3zm7-13h3a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-3"/>
                                </svg>
                                تقييم سلبي
                              </div>
                            </div>
                          </div>

                          {/* 3. Comment area */}
                          <div className="input-group">
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                              <label className="input-label">رأيك الصريح</label>
                              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>🔒 مجهول</span>
                            </div>
                            <textarea 
                              className="input-field" 
                              rows={4} 
                              placeholder="اكتب رأيك الصريح، إيجابياً أو سلبياً، عن هذا الشخص..."
                              value={ratingComment}
                              onChange={(e) => { setRatingComment(e.target.value); setRatingError(''); }}
                              style={{ resize: 'vertical' }}
                            />
                          </div>

                          {ratingError && <p style={{ color: 'var(--danger)', fontSize: '0.85rem', marginBottom: '16px' }}>{ratingError}</p>}

                          <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '14px' }}>
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                              <line x1="22" y1="2" x2="11" y2="13"></line>
                              <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                            </svg>
                            إرسال الرأي بشكل مجهول
                          </button>
                        </form>
                      </div>
                    )}

                    {/* Timeline of existing feedback for searched user */}
                    <div className="glass-panel" style={{ padding: '32px' }}>
                      <h3 style={{ marginBottom: '20px', fontSize: '1.1rem' }}>تقييمات الآخرين</h3>
                      {(() => {
                        const ratings = getRatingsForUser(searchedUser.id);
                        if (ratings.length === 0) {
                          return <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', textAlign: 'center', padding: '20px 0' }}>لا توجد تقييمات مجهولة لهذا المستخدم بعد. كن أول من يقيّم!</p>;
                        }
                        return (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            {ratings.map(r => {
                              const d = getRatingDescriptor(r.score);
                              return (
                                <div key={r.id} className="glass-panel" style={{ padding: '16px', background: 'rgba(255,255,255,0.01)', borderLeft: `3px solid ${r.sentiment === 'positive' ? 'var(--success)' : 'var(--danger)'}` }}>
                                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                                    <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)' }}>{r.anonymousAlias}</span>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                      <span style={{ fontSize: '0.75rem', fontWeight: 600, color: d.color }}>{r.score}/10</span>
                                    </div>
                                  </div>
                                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontStyle: 'italic' }}>&ldquo;{r.comment}&rdquo;</p>
                                </div>
                              );
                            })}
                          </div>
                        );
                      })()}
                    </div>
                  </div>
                ) : (
                  /* User Not Found */
                  <div className="glass-panel animate-fade-in" style={{ padding: '40px', textAlign: 'center', borderColor: 'var(--danger)' }}>
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--danger)" strokeWidth="2" style={{ marginBottom: '16px' }}>
                      <circle cx="12" cy="12" r="10"/>
                      <line x1="12" y1="8" x2="12" y2="12"/>
                      <line x1="12" y1="16" x2="12.01" y2="16"/>
                    </svg>
                    <h4>الملف الشخصي غير موجود</h4>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '6px' }}>
                      لم نجد أي ملف شخصي مطابق للرمز &ldquo;{searchCode}&rdquo;. تحقق من الرمز أو راجع تبويب دليل الثقة للرموز النشطة.
                    </p>
                  </div>
                )
              )}
            </div>
          )}

          {/* TAB 3: TRUST DIRECTORY */}
          {activeTab === 'directory' && (
            <div className="animate-fade-in glass-panel" style={{ padding: '32px' }}>
              <h3 style={{ marginBottom: '16px', fontSize: '1.25rem' }}>دليل المستخدمين (رموز تجريبية)</h3>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '24px', fontSize: '0.9rem' }}>
                للتجربة المحلية، هذه قائمة بجميع الملفات النشطة في النظام. يمكنك تبديل حسابك من القائمة العلوية للتصفح كمستخدم آخر، أو نسخ رمز أدناه للبحث عن مستخدم وترك تقييم مجهول.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {allUsers.map((user) => {
                  const ratings = getRatingsForUser(user.id);
                  const avg = ratings.length > 0
                    ? (ratings.reduce((sum, r) => sum + r.score, 0) / ratings.length).toFixed(1)
                    : '—';
                  const isCurrent = user.id === currentUser.id;

                  return (
                    <div 
                      key={user.id} 
                      className="glass-panel glass-panel-hover" 
                      style={{ 
                        padding: '16px 20px', 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'space-between', 
                        flexWrap: 'wrap', 
                        gap: '16px',
                        border: isCurrent ? '1px dashed var(--primary)' : '1px solid var(--border-color)'
                      }}
                    >
                      {/* Left: User details */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <div style={{
                          width: '40px',
                          height: '40px',
                          background: user.avatarColor,
                          borderRadius: '50%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: 700,
                          fontSize: '1rem',
                          color: 'white'
                        }}>
                          {user.username.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{user.username}</span>
                            {isCurrent && (
                              <span style={{ fontSize: '0.7rem', background: 'var(--primary-glow)', color: 'var(--primary)', padding: '2px 6px', borderRadius: '4px', fontWeight: 600 }}>
                                أنت
                              </span>
                            )}
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '2px' }}>
                            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>الرمز:</span>
                            <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'white' }}>{user.code}</span>
                          </div>
                        </div>
                      </div>

                      {/* Right: Actions and Score */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                        {/* Score indicator */}
                        <div style={{ textAlign: 'right' }}>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>درجة الثقة</span>
                          <span style={{ fontWeight: 800, color: avg === '—' ? 'var(--text-muted)' : (Number(avg) >= 7 ? 'var(--success)' : '#fbbf24') }}>{avg} / 10</span>
                        </div>

                        {/* Copy Code button */}
                        <button 
                          className="btn btn-secondary" 
                          onClick={() => {
                            copyToClipboard(user.code);
                            // Auto select search code and shift tab for convenience
                            setSearchCode(user.code);
                            const searched = searchUserByCode(user.code);
                            setSearchedUser(searched);
                            setHasSearched(true);
                            setActiveTab('search');
                          }}
                          style={{ padding: '8px 12px', fontSize: '0.8rem' }}
                        >
                          نسخ وتقييم
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

        </section>
      </main>
    </div>
  );
}
