import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "./api.js";

function Icon({ name, size = 20 }) {
  const paths = {
    home: <><path d="m3 10 9-7 9 7" /><path d="M5 9v11h14V9M9 20v-6h6v6" /></>,
    book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 1 4 17.5z" /><path d="M4 16.5A2.5 2.5 0 0 1 6.5 14H20M8 7h8" /></>,
    sparkles: <><path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" /><path d="m19 14 .9 2.1L22 17l-2.1.9L19 20l-.9-2.1L16 17l2.1-.9z" /></>,
    chart: <><path d="M4 19V5M4 19h17" /><path d="m7 15 4-4 3 2 6-7" /></>,
    arrow: <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    headphones: <><path d="M3 14v-3a9 9 0 0 1 18 0v3" /><rect x="3" y="13" width="4" height="7" rx="2" /><rect x="17" y="13" width="4" height="7" rx="2" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    sprout: <><path d="M12 21v-9" /><path d="M12 12C8 12 5 9 5 5c4 0 7 3 7 7Z" /><path d="M12 15c0-4 3-7 7-7 0 4-3 7-7 7Z" /></>,
    shapes: <><circle cx="8" cy="8" r="4" /><path d="M14 4h6v8h-6zM4 16h8v4H4z" /></>,
    chat: <><path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H6l-3 2v-6.5A7.5 7.5 0 1 1 20 11.5Z" /><path d="M8 11h.01M12 11h.01M16 11h.01" /></>,
    close: <><path d="m18 6-12 12M6 6l12 12" /></>,
    volume: <><path d="M11 5 6 9H3v6h3l5 4z" /><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" /></>,
    sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" /></>,
    leaf: <><path d="M20 4c-9 0-15 4-15 11a5 5 0 0 0 5 5c7 0 11-7 10-16Z" /><path d="M5 20c2-5 5-7 10-10" /></>,
  };
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {paths[name]}
    </svg>
  );
}

function formatApiError(error) {
  return error instanceof Error ? error.message : "The request could not be completed.";
}

function getCompleted(progress) {
  return new Set(progress.filter((record) => record.completed).map((record) => record.content_id));
}

function getLearningTotals(progress) {
  const totalSeconds = progress.reduce((sum, record) => sum + record.time_spent_seconds, 0);
  return {
    completed: progress.filter((record) => record.completed).length,
    attempts: progress.reduce((sum, record) => sum + record.attempts, 0),
    duration: formatDuration(totalSeconds),
  };
}

function formatDuration(seconds) {
  if (seconds === 0) return "0 min";
  if (seconds < 60) return `${seconds} sec`;
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return remainingSeconds ? `${minutes}m ${remainingSeconds}s` : `${minutes} min`;
}

function App() {
  const [user, setUser] = useState(null);
  const [booting, setBooting] = useState(true);
  const [serverError, setServerError] = useState("");
  const [lessons, setLessons] = useState([]);
  const [progress, setProgress] = useState([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [dataError, setDataError] = useState("");
  const [page, setPage] = useState("home");
  const [activeLesson, setActiveLesson] = useState(null);
  const [fontScale, setFontScale] = useState(1);
  const [focusMode, setFocusMode] = useState(false);
  const [notice, setNotice] = useState("");
  const [attemptResult, setAttemptResult] = useState(null);

  const refreshData = useCallback(async () => {
    setDataLoading(true);
    setDataError("");
    try {
      const [lessonData, progressData] = await Promise.all([api.lessons(), api.progress()]);
      setLessons(lessonData);
      setProgress(progressData);
      return true;
    } catch (error) {
      setDataError(formatApiError(error));
      return false;
    } finally {
      setDataLoading(false);
    }
  }, []);

  const checkSession = useCallback(async () => {
    setBooting(true);
    setServerError("");
    try {
      const session = await api.currentUser();
      if (session.authenticated) {
        setUser(session.user);
        await refreshData();
      } else {
        setUser(null);
      }
    } catch (error) {
      setServerError(`Could not connect to SomaRise: ${formatApiError(error)}`);
      setUser(null);
    } finally {
      setBooting(false);
    }
  }, [refreshData]);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  const handleAuthentication = async (action, details) => {
    setServerError("");
    try {
      const result = await action(details);
      setUser(result.user);
      setPage("home");
      await refreshData();
    } catch (error) {
      setServerError(formatApiError(error));
    }
  };

  const startLesson = (lesson) => {
    setActiveLesson(lesson);
    setAttemptResult(null);
    setPage("reading");
  };

  const beginPractice = (lesson) => {
    const candidate = lesson || activeLesson || lessons.find((item) => item.assessment?.questions?.length);
    if (!candidate?.assessment?.questions?.length) {
      setNotice("There are no published practice questions for this lesson yet.");
      return;
    }
    setActiveLesson(candidate);
    setPage("practice");
  };

  const submitAttempt = async (attempt) => {
    try {
      const result = await api.submitAttempt(attempt);
      setAttemptResult(result);
      setPage("progress");
      await refreshData();
    } catch (error) {
      throw new Error(formatApiError(error));
    }
  };

  const logOut = async () => {
    try {
      await api.logout();
      setUser(null);
      setLessons([]);
      setProgress([]);
      setActiveLesson(null);
      setAttemptResult(null);
      setServerError("");
      setPage("home");
    } catch (error) {
      setNotice(`Could not sign out: ${formatApiError(error)}`);
    }
  };

  if (booting) {
    return <div className="app-loading"><span className="brand-mark"><Icon name="leaf" size={23} /></span><strong>SomaRise</strong><p>Connecting to your learning space…</p></div>;
  }

  if (!user) {
    return (
      <AuthScreen
        serverError={serverError}
        onLogin={(details) => handleAuthentication(api.login, details)}
        onRegister={(details) => handleAuthentication(api.register, details)}
        onRetry={checkSession}
      />
    );
  }

  const navItems = [
    { id: "home", label: "My learning", icon: "home" },
    { id: "reading", label: "Read & learn", icon: "book" },
    { id: "practice", label: "Quick practice", icon: "sparkles" },
    { id: "progress", label: "My progress", icon: "chart" },
  ];
  const onNavigate = (id) => {
    if (id === "reading") {
      if (activeLesson) setPage("reading");
      else if (lessons[0]) startLesson(lessons[0]);
      else setNotice("No lessons have been published for your grade yet.");
    } else if (id === "practice") {
      beginPractice();
    } else {
      setPage(id);
    }
  };

  return (
    <div className={`app-shell ${focusMode ? "focus-mode" : ""}`}>
      <aside className="sidebar">
        <button className="brand brand-button" aria-label="Go to SomaRise home" onClick={() => setPage("home")}>
          <span className="brand-mark"><Icon name="leaf" size={23} /></span>
          <span>Soma<span className="brand-rise">Rise</span><small>LEARN AT YOUR PACE</small></span>
        </button>
        <div className="sidebar-label">YOUR SPACE</div>
        <nav className="side-nav" aria-label="Main navigation">
          {navItems.map((item) => (
            <button key={item.id} className={`nav-item ${page === item.id ? "active" : ""}`} aria-label={item.label} aria-current={page === item.id ? "page" : undefined} title={item.label} onClick={() => onNavigate(item.id)}>
              <Icon name={item.icon} size={19} />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="helper-card">
            <div className="helper-icon"><Icon name="headphones" size={19} /></div>
            <strong>Learning tip</strong>
            <p>It’s okay to take your time. Every small step counts.</p>
            <span className="tip-sparkle">✳</span>
          </div>
          <button className="profile-button" onClick={logOut} title="Sign out" aria-label={`Sign out ${user.first_name || user.username}`}>
            <span className="avatar">{(user.first_name || user.username).slice(0, 1).toUpperCase()}</span>
            <span className="profile-copy">
              <strong>{user.first_name || user.username}</strong>
              <small>{user.learner ? `Grade ${user.learner.grade_level} · Learner` : user.role}</small>
            </span>
            <span className="profile-menu">↪</span>
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumbs"><span>My learning</span><span className="crumb-slash">/</span><strong>{pageTitle(page)}</strong></div>
          <div className="top-actions">
            <button className="accessibility-toggle" onClick={() => setFocusMode((value) => !value)} aria-label={focusMode ? "Turn off reading comfort mode" : "Turn on reading comfort mode"} aria-pressed={focusMode}>
              <Icon name="sun" size={17} /> <span>{focusMode ? "Comfort on" : "Reading comfort"}</span>
            </button>
            {user.learner && <span className="streak">Grade {user.learner.grade_level}</span>}
            <button className="mobile-signout" aria-label="Sign out" onClick={logOut}>Sign out</button>
          </div>
        </header>

        {notice && <div className="notice" role="status">{notice}<button onClick={() => setNotice("")} aria-label="Dismiss message"><Icon name="close" size={15} /></button></div>}
        {dataError && (
          <div className="data-error" role="alert">
            <span>Learning data could not be loaded: {dataError}</span>
            <button className="button button-outline" onClick={refreshData} disabled={dataLoading}>{dataLoading ? "Loading…" : "Try again"}</button>
          </div>
        )}
        {dataLoading && <div className="data-loading" role="status">Loading your learning data…</div>}

        {!dataLoading && !dataError && page === "home" && (
          <Dashboard user={user} lessons={lessons} progress={progress} startLesson={startLesson} beginPractice={beginPractice} setPage={setPage} />
        )}
        {!dataLoading && !dataError && page === "reading" && activeLesson && (
          <Reading
            lesson={activeLesson}
            fontScale={fontScale}
            setFontScale={setFontScale}
            setNotice={setNotice}
            beginPractice={beginPractice}
            onBack={() => setPage("home")}
          />
        )}
        {!dataLoading && !dataError && page === "practice" && activeLesson && (
          <Practice key={activeLesson.id} lesson={activeLesson} onComplete={submitAttempt} />
        )}
        {!dataLoading && !dataError && page === "progress" && (
          <Progress lessons={lessons} progress={progress} result={attemptResult} startLesson={startLesson} />
        )}
      </main>
    </div>
  );
}

function pageTitle(page) {
  return {
    home: "My learning",
    reading: "Read & learn",
    practice: "Quick practice",
    progress: "My progress",
  }[page];
}

function AuthScreen({ serverError, onLogin, onRegister, onRetry }) {
  const [mode, setMode] = useState("login");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const isRegister = mode === "register";

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setFormError("");
    const form = new FormData(event.currentTarget);
    const data = Object.fromEntries(form.entries());
    try {
      if (isRegister) {
        await onRegister({
          username: data.username,
          password: data.password,
          password_confirm: data.password_confirm,
          first_name: data.first_name,
          last_name: data.last_name,
          email: data.email,
          grade_level: Number(data.grade_level),
          school_name: data.school_name,
        });
      } else {
        await onLogin({ username: data.username, password: data.password });
      }
    } catch (error) {
      setFormError(formatApiError(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-intro">
        <div className="auth-brand"><span className="brand-mark"><Icon name="leaf" size={23} /></span><span>Soma<span className="brand-rise">Rise</span></span></div>
        <div className="auth-intro-copy">
          <span className="section-kicker">A CALMER WAY TO LEARN</span>
          <h1>Small steps.<br />Bright futures.</h1>
          <p>Read, revise, and grow at your own pace. Your learning space is ready when you are.</p>
          <div className="auth-points"><span><Icon name="book" size={17} /> Gentle reading practice</span><span><Icon name="sparkles" size={17} /> Progress that celebrates effort</span></div>
        </div>
        <span className="auth-decoration auth-decoration-one">✦</span><span className="auth-decoration auth-decoration-two">✿</span>
      </section>
      <section className="auth-form-wrap">
        <form className="auth-form" onSubmit={handleSubmit}>
          <span className="section-kicker">{isRegister ? "LET’S GET YOU STARTED" : "WELCOME BACK"}</span>
          <h2>{isRegister ? "Create your account" : "Sign in to learn"}</h2>
          <p className="auth-subtitle">{isRegister ? "Your teacher can share lessons once you’re signed in." : "Use the student account linked to your class."}</p>
          {(serverError || formError) && <div className="auth-error" role="alert">{formError || serverError}</div>}
          {isRegister && (
            <>
              <label>First name<input name="first_name" autoComplete="given-name" required maxLength={150} /></label>
              <label>Last name <span className="optional-label">optional</span><input name="last_name" autoComplete="family-name" maxLength={150} /></label>
            </>
          )}
          <label>Username<input name="username" autoComplete="username" required maxLength={150} /></label>
          {isRegister && (
            <>
              <label>Email <span className="optional-label">optional</span><input name="email" type="email" autoComplete="email" /></label>
              <div className="auth-form-row">
                <label>Grade<select name="grade_level" defaultValue="4">{Array.from({ length: 8 }, (_, index) => <option value={index + 1} key={index}>Grade {index + 1}</option>)}</select></label>
                <label>School <span className="optional-label">optional</span><input name="school_name" maxLength={150} /></label>
              </div>
            </>
          )}
          <label>Password<input name="password" type="password" autoComplete={isRegister ? "new-password" : "current-password"} required /></label>
          {isRegister && <label>Confirm password<input name="password_confirm" type="password" autoComplete="new-password" required /></label>}
          <button className="button button-primary auth-submit" type="submit" disabled={submitting}>{submitting ? "Please wait…" : isRegister ? "Create account" : "Sign in"} <Icon name="arrow" size={16} /></button>
          <p className="auth-switch">
            {isRegister ? "Already have an account?" : "New to SomaRise?"}
            <button type="button" onClick={() => { setMode(isRegister ? "login" : "register"); setFormError(""); }}>{isRegister ? "Sign in" : "Create an account"}</button>
          </p>
          {serverError?.startsWith("Could not connect to SomaRise:") && <button className="auth-retry" type="button" onClick={onRetry}>Retry server connection</button>}
        </form>
        <p className="auth-footnote">Your learning information is connected to your school account.</p>
      </section>
    </main>
  );
}

function Dashboard({ user, lessons, progress, startLesson, beginPractice, setPage }) {
  const completed = getCompleted(progress);
  const totals = getLearningTotals(progress);
  const dateLabel = new Intl.DateTimeFormat("en-KE", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date()).toUpperCase();
  return (
    <div className="page-wrap">
      <section className="welcome-row">
        <div><div className="eyebrow"><span className="eyebrow-dot" /> {dateLabel}</div><h1>Habari, {user.first_name || user.username} <span className="wave">✦</span></h1><p className="welcome-subtitle">Ready for a little learning today?</p></div>
        {user.learner && <div className="week-pill"><span className="week-icon"><Icon name="book" size={16} /></span> Grade {user.learner.grade_level}</div>}
      </section>
      <section className="hero-card">
        <div className="hero-copy"><span className="hero-kicker">YOUR LITTLE STEPS ADD UP</span><h2>One page at a time.<br /><span>You’ve got this!</span></h2><p>Take a breath, get comfy, and let’s explore something new together.</p>{lessons[0] && <button className="button button-light" onClick={() => startLesson(lessons[0])}>Start learning <Icon name="arrow" size={17} /></button>}</div>
        <div className="hero-illustration" aria-hidden="true"><div className="sun-disc" /><div className="book-book"><div className="book-page left-page" /><div className="book-page right-page" /><span className="book-stem">✿</span></div><div className="floating-leaf leaf-one">✳</div><div className="floating-leaf leaf-two">✦</div><div className="hero-ground" /></div>
        <span className="hero-decoration decor-a">✳</span><span className="hero-decoration decor-b">✦</span>
      </section>
      <section className="dashboard-stats" aria-label="Learning summary">
        <div className="stat-card"><span className="stat-icon mint-icon"><Icon name="book" size={19} /></span><div><span className="stat-label">LESSONS FINISHED</span><strong>{totals.completed}<small> / {lessons.length}</small></strong></div><div className="stat-progress"><span style={{ width: `${lessons.length ? totals.completed * 100 / lessons.length : 0}%` }} /></div></div>
        <div className="stat-card"><span className="stat-icon yellow-icon">✦</span><div><span className="stat-label">PRACTICE ATTEMPTS</span><strong>{totals.attempts}<small> completed</small></strong></div><div className="stat-caption">Keep learning at your own pace.</div></div>
        <div className="stat-card"><span className="stat-icon lilac-icon"><Icon name="clock" size={19} /></span><div><span className="stat-label">TIME LEARNING</span><strong>{totals.duration}<small> recorded</small></strong></div><div className="stat-caption">Time from your saved lesson attempts.</div></div>
      </section>
      <section className="lesson-section">
        <div className="section-heading"><div><span className="section-kicker">YOUR CLASS CONTENT</span><h2>Your learning path</h2></div><button className="text-button" onClick={() => setPage("progress")}>See your progress <Icon name="arrow" size={16} /></button></div>
        {lessons.length === 0 ? (
          <div className="empty-state"><span className="empty-state-icon"><Icon name="book" size={24} /></span><h3>No lessons have been published yet</h3><p>Your teacher can publish learning content for Grade {user.learner?.grade_level ?? "your class"}. Check back once your lessons are ready.</p></div>
        ) : (
          <div className="lesson-grid">{lessons.map((lesson, index) => <LessonCard key={lesson.id} lesson={lesson} index={index} completed={completed.has(lesson.id)} startLesson={startLesson} beginPractice={beginPractice} />)}</div>
        )}
      </section>
      {lessons.length > 0 && <section className="bottom-nudge"><span className="nudge-icon"><Icon name="sparkles" size={19} /></span><div><strong>Ready to practise?</strong><p>Answer a few questions from one of your lessons.</p></div><button className="button button-outline" onClick={() => beginPractice()}>Try a quick practice <Icon name="arrow" size={16} /></button></section>}
    </div>
  );
}

function LessonCard({ lesson, index, completed, startLesson, beginPractice }) {
  const canPractice = Boolean(lesson.assessment?.questions?.length);
  return (
    <article className="lesson-card">
      <div className={`lesson-art ${colorForSubject(lesson.subject)}`}><Icon name={iconForSubject(lesson.subject)} size={29} /><span className="lesson-index">{String(index + 1).padStart(2, "0")}</span></div>
      <div className="lesson-body"><span className="lesson-subject">{lesson.subject}</span><h3>{lesson.title}</h3><p>{lesson.summary}</p><div className="lesson-footer"><span className="lesson-time"><Icon name="clock" size={14} /> {lesson.duration_minutes} min{completed ? " · Done" : ""}</span><div className="lesson-actions"><button className="round-arrow" aria-label={`Read ${lesson.title}`} onClick={() => startLesson(lesson)}><Icon name="arrow" size={17} /></button>{canPractice && <button className="round-arrow" aria-label={`Practise ${lesson.title}`} onClick={() => beginPractice(lesson)}><Icon name="sparkles" size={16} /></button>}</div></div></div>
    </article>
  );
}

function colorForSubject(subject = "") {
  const value = subject.toLowerCase();
  if (value.includes("math")) return "peach";
  if (value.includes("word") || value.includes("language")) return "lilac";
  return "mint";
}

function iconForSubject(subject = "") {
  const value = subject.toLowerCase();
  if (value.includes("math")) return "shapes";
  if (value.includes("word") || value.includes("language")) return "chat";
  return "sprout";
}

function Reading({ lesson, fontScale, setFontScale, setNotice, beginPractice, onBack }) {
  const exercise = lesson.reading_exercise;
  const questions = lesson.assessment?.questions || [];
  const speakPassage = () => {
    if (!("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") {
      setNotice("Read aloud is not supported by this browser. You can still use the text size controls.");
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(lesson.body);
    utterance.lang = "en-KE";
    utterance.rate = 0.82;
    utterance.onerror = (event) => {
      if (event.error !== "canceled" && event.error !== "interrupted") {
        setNotice("Read aloud could not start. Please try again or adjust the text size.");
      }
    };
    window.speechSynthesis.speak(utterance);
  };
  return (
    <div className="page-wrap reading-page">
      <button className="back-button" onClick={onBack}>← <span>Back to my learning</span></button>
      <div className="reading-header"><div><span className="section-kicker">{lesson.subject} · {lesson.duration_minutes} MIN</span><h1>{lesson.title}</h1><p>{lesson.summary}</p></div><span className="reading-progress-pill"><span /> Your reading</span></div>
      <div className="reading-layout">
        <section className="reading-card">
          <div className="reader-toolbar"><div className="toolbar-label"><span className="audio-dot" /> YOUR READING SPACE</div><div className="reader-controls"><button onClick={speakPassage}><Icon name="volume" size={17} /> Read to me</button><span className="control-divider" /><button aria-label="Make text smaller" onClick={() => setFontScale((size) => Math.max(0.9, +(size - 0.1).toFixed(1)))}>A−</button><button aria-label="Make text larger" onClick={() => setFontScale((size) => Math.min(1.4, +(size + 0.1).toFixed(1)))}>A+</button></div></div>
          <div className="story-content" style={{ "--reader-scale": fontScale }}><div className={`story-image ${colorForSubject(lesson.subject)}`} role="img" aria-label={`${lesson.title} illustration`}><span>✦</span><div className="story-sun" /><div className="story-hill" /><Icon name={iconForSubject(lesson.subject)} size={38} className="story-illustration-icon" /></div><span className="story-label">{lesson.subject}</span><h2>{lesson.title}</h2><div className="story-lines">{lesson.body.split(/\n+/).filter(Boolean).map((paragraph, index) => <p key={`${index}-${paragraph}`}>{paragraph}</p>)}</div><div className="story-note"><span>✦</span> You’re doing wonderfully. Pause whenever you need.</div></div>
        </section>
        <aside className="reading-aside">
          <div className="aside-card"><span className="aside-symbol"><Icon name="headphones" size={19} /></span><h3>Reading tip</h3><p>{exercise?.focus_tips?.[0] || "Try following each line with your finger. It can help your eyes stay on track."}</p></div>
          {exercise?.vocabulary_word && <div className="aside-card word-card"><span className="section-kicker">A WORD TO KNOW</span><strong>{exercise.vocabulary_word}</strong><p>{exercise.vocabulary_definition}</p>{exercise.vocabulary_example && <span className="word-example">{exercise.vocabulary_example}</span>}</div>}
          <div className="lesson-finish"><div className="finish-check"><Icon name="check" size={20} /></div><strong>Finished reading?</strong>{questions.length ? <><p>Let’s see what you remember.</p><button className="button button-primary" onClick={() => beginPractice(lesson)}>Try {questions.length} questions <Icon name="arrow" size={16} /></button></> : <p>Your teacher has not added practice questions to this lesson yet.</p>}</div>
        </aside>
      </div>
    </div>
  );
}

function Practice({ lesson, onComplete }) {
  const questions = lesson.assessment?.questions || [];
  const startedAt = useRef(Date.now());
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [selectedChoiceId, setSelectedChoiceId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const question = questions[index];

  const nextQuestion = async () => {
    if (!question || selectedChoiceId === null) return;
    const newAnswer = { question_id: question.id, choice_id: selectedChoiceId };
    const allAnswers = [...answers, newAnswer];
    setError("");
    if (index < questions.length - 1) {
      setAnswers(allAnswers);
      setIndex((current) => current + 1);
      setSelectedChoiceId(null);
      return;
    }
    setSubmitting(true);
    try {
      await onComplete({
        content_id: lesson.id,
        duration_seconds: Math.max(1, Math.round((Date.now() - startedAt.current) / 1000)),
        answers: allAnswers,
      });
    } catch (submissionError) {
      setError(formatApiError(submissionError));
      setAnswers(answers);
    } finally {
      setSubmitting(false);
    }
  };

  if (!question) return <div className="page-wrap"><div className="empty-state"><h2>No practice questions available</h2><p>Your teacher can add assessment questions to this lesson.</p></div></div>;

  return (
    <div className="page-wrap practice-page">
      <div className="practice-top"><span className="section-kicker">{lesson.title}</span><span className="practice-count">QUESTION {index + 1} <span>OF {questions.length}</span></span></div>
      <div className="practice-progress"><span style={{ width: `${(index + 1) / questions.length * 100}%` }} /></div>
      <section className="question-card">
        <div className="question-art"><span>✦</span><Icon name="book" size={31} /><span>✿</span></div>
        <div className="question-content"><span className="question-subtitle">{lesson.subject} · Think it through</span><h1>{question.prompt}</h1><p>Pick the answer that feels right. No rush!</p>
          <div className="answer-list">{question.choices.map((choice, choiceIndex) => <button key={choice.id} className={`answer-option ${selectedChoiceId === choice.id ? "selected" : ""}`} onClick={() => setSelectedChoiceId(choice.id)} aria-pressed={selectedChoiceId === choice.id}><span className="answer-letter">{String.fromCharCode(65 + choiceIndex)}</span>{choice.text}{selectedChoiceId === choice.id && <span className="answer-selected-check"><Icon name="check" size={16} /></span>}</button>)}</div>
          {error && <div className="auth-error practice-error" role="alert">{error}</div>}
          <button className="button button-primary answer-submit" disabled={selectedChoiceId === null || submitting} onClick={nextQuestion}>{submitting ? "Saving your result…" : index === questions.length - 1 ? "Submit my answers" : "Next question"} <Icon name="arrow" size={17} /></button>
          <p className="gentle-reminder"><Icon name="sparkles" size={14} /> Your answers are checked and saved to your learner account.</p>
        </div>
      </section>
    </div>
  );
}

function Progress({ lessons, progress, result, startLesson }) {
  const completed = getCompleted(progress);
  const totals = getLearningTotals(progress);
  const records = new Map(progress.map((record) => [record.content_id, record]));
  return (
    <div className="page-wrap progress-page">
      <div className="progress-heading"><div><span className="section-kicker">YOUR LEARNING ACTIVITY</span><h1>Your progress</h1><p>Your lessons and practice results saved by SomaRise.</p></div><div className="progress-celebration">✦<span>✿</span></div></div>
      {result && <div className="result-banner" role="status"><span className="summary-icon sun-summary">✦</span><div><strong>Practice submitted</strong><p>You got {result.correct_answers} of {result.total_questions} answers right ({result.score}%).</p></div></div>}
      <div className="progress-summary">
        <div className="progress-summary-card featured-summary"><span className="summary-icon"><Icon name="book" size={19} /></span><span className="stat-label">LESSONS FINISHED</span><strong>{totals.completed}<small> / {lessons.length}</small></strong><div className="summary-meter"><span style={{ width: `${lessons.length ? totals.completed * 100 / lessons.length : 0}%` }} /></div><p>Published learning for your class.</p></div>
        <div className="progress-summary-card"><span className="summary-icon sun-summary">✦</span><span className="stat-label">PRACTICE ATTEMPTS</span><strong>{totals.attempts}<small> completed</small></strong><p>Recorded from your assessments.</p></div>
        <div className="progress-summary-card"><span className="summary-icon streak-summary"><Icon name="clock" size={18} /></span><span className="stat-label">TIME LEARNING</span><strong>{totals.duration}<small> recorded</small></strong><p>Time submitted with your practice.</p></div>
      </div>
      <section className="weekly-card progress-lessons"><div className="weekly-header"><div><span className="section-kicker">LESSON BY LESSON</span><h2>Your learning path</h2></div><span className="weekly-total">{lessons.length}<small> lessons</small></span></div>
        {lessons.length === 0 ? <p className="empty-inline">No lessons have been published for your grade yet.</p> : <div className="progress-lesson-list">{lessons.map((lesson) => {
          const record = records.get(lesson.id);
          return <div className="progress-lesson-row" key={lesson.id}><span className={`progress-lesson-icon ${colorForSubject(lesson.subject)}`}><Icon name={iconForSubject(lesson.subject)} size={18} /></span><div className="progress-lesson-copy"><strong>{lesson.title}</strong><small>{lesson.subject}{record ? ` · ${record.attempts} practice ${record.attempts === 1 ? "attempt" : "attempts"}` : " · Not started"}</small></div>{record ? <span className="progress-result">{record.best_score}% best</span> : <button className="text-button" onClick={() => startLesson(lesson)}>Start <Icon name="arrow" size={14} /></button>}</div>;
        })}</div>}
      </section>
      <div className="progress-next"><div className="next-icon"><Icon name="sparkles" size={21} /></div><div><strong>Keep learning at your own pace</strong><p>Your teacher’s published lessons are ready whenever you are.</p></div>{lessons[0] && <button className="button button-primary" onClick={() => startLesson(lessons.find((lesson) => !completed.has(lesson.id)) || lessons[0])}>Read a lesson <Icon name="arrow" size={16} /></button>}</div>
    </div>
  );
}

export default App;
