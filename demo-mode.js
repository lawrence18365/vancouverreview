(() => {
  const STORAGE_KEY = "ratetap_demo_state_v2";
  const THEME_KEY = "ratetap_theme";
  const DEFAULT_PASSWORD = "demo123";

  const CHANNELS = ["NFC Tap Card", "Receipt QR", "SMS Follow-up", "Table Tablet"];
  const POSITIVE_COMMENTS = [
    "Super friendly service and quick check-ins.",
    "Great pacing from drinks to entrees.",
    "Our table felt looked after the entire night.",
    "Staff recommendations were spot on.",
    "Warm welcome and fast seating.",
    "Excellent communication during a busy rush."
  ];
  const IMPROVEMENT_COMMENTS = [
    "Wait time for drinks felt longer than expected.",
    "Our order had one incorrect side item.",
    "Could use faster follow-up after entrees arrived.",
    "Music was a bit loud for conversation.",
    "Host stand line moved slower than expected.",
    "Dessert order was missed and had to be reminded."
  ];
  const CUSTOMER_NAMES = [
    "Taylor", "Jordan", "Alex", "Riley", "Morgan", "Casey", "Drew", "Skyler", "Avery", "Quinn",
    "Sam", "Reese", "Cameron", "Logan", "Jules", "Parker", "Noah", "Mason", "Olivia", "Emma"
  ];

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function seeded(seed) {
    let value = seed >>> 0;
    return () => {
      value = (1664525 * value + 1013904223) >>> 0;
      return value / 4294967296;
    };
  }

  function randomFrom(list, rng) {
    return list[Math.floor(rng() * list.length)];
  }

  function clampRating(value) {
    const numeric = Number(value);
    if (!Number.isFinite(numeric)) return 5;
    return Math.max(1, Math.min(5, Math.round(numeric)));
  }

  function toDateKey(date) {
    const d = new Date(date);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  }

  function formatDate(dateInput) {
    const d = new Date(dateInput);
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  }

  function getWeekStart(nowInput = new Date()) {
    const now = new Date(nowInput);
    const copy = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const day = copy.getDay();
    const delta = day === 0 ? 6 : day - 1;
    copy.setDate(copy.getDate() - delta);
    copy.setHours(0, 0, 0, 0);
    return copy;
  }

  function baseState() {
    const staff = [
      { code: "AVA001", name: "Ava Morales", active: true, joinedAt: "2025-02-03T00:00:00.000Z" },
      { code: "NOAH002", name: "Noah Patel", active: true, joinedAt: "2025-03-14T00:00:00.000Z" },
      { code: "MIA003", name: "Mia Thompson", active: true, joinedAt: "2025-05-21T00:00:00.000Z" },
      { code: "LIAM004", name: "Liam Rivera", active: true, joinedAt: "2025-07-11T00:00:00.000Z" },
      { code: "ZOE005", name: "Zoe Chen", active: true, joinedAt: "2025-08-06T00:00:00.000Z" },
      { code: "ELI006", name: "Eli Brooks", active: true, joinedAt: "2025-09-24T00:00:00.000Z" },
      { code: "IVY007", name: "Ivy Carter", active: false, joinedAt: "2025-06-18T00:00:00.000Z" }
    ];

    return {
      version: 2,
      business: {
        name: "Harbor Blue Bistro",
        subtitle: "Restaurant Experience Intelligence",
        location: "Vancouver, BC",
        logoText: "HB"
      },
      settings: {
        googleThreshold: 4,
        reviewUrl: "https://example.com/review",
        timezone: "America/Vancouver"
      },
      adminPassword: DEFAULT_PASSWORD,
      staff,
      reviews: [],
      feedback: [],
      nextId: 1,
      generatedAt: new Date().toISOString()
    };
  }

  function generateSeedData(state) {
    const rng = seeded(20260213);
    const activeStaff = state.staff.filter((member) => member.active);
    const threshold = Number(state.settings.googleThreshold || 4);
    const now = new Date();
    const nowAtNoon = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12, 0, 0, 0);

    for (let dayOffset = 45; dayOffset >= 0; dayOffset -= 1) {
      const currentDay = new Date(nowAtNoon);
      currentDay.setDate(currentDay.getDate() - dayOffset);

      const dailyReviews = 14 + Math.floor(rng() * 15);
      for (let idx = 0; idx < dailyReviews; idx += 1) {
        const staffMember = randomFrom(activeStaff, rng);
        const hour = 11 + Math.floor(rng() * 10);
        const minute = Math.floor(rng() * 60);
        const timestamp = new Date(
          currentDay.getFullYear(),
          currentDay.getMonth(),
          currentDay.getDate(),
          hour,
          minute,
          0,
          0
        );

        const distribution = rng();
        let rating = 5;
        if (distribution > 0.55 && distribution <= 0.81) rating = 4;
        else if (distribution > 0.81 && distribution <= 0.92) rating = 3;
        else if (distribution > 0.92 && distribution <= 0.98) rating = 2;
        else if (distribution > 0.98) rating = 1;

        const review = {
          id: state.nextId++,
          timestamp: timestamp.toISOString(),
          rating,
          cardCode: staffMember.code,
          staffCode: staffMember.code,
          staffName: staffMember.name,
          customerName: randomFrom(CUSTOMER_NAMES, rng),
          channel: randomFrom(CHANNELS, rng),
          sentToGoogle: rating >= threshold
        };
        state.reviews.push(review);

        if (rating < threshold && rng() <= 0.52) {
          const statusRoll = rng();
          const status = statusRoll <= 0.45 ? "New" : statusRoll <= 0.8 ? "Contacted" : "Resolved";
          const feedback = {
            id: state.nextId++,
            timestamp: timestamp.toISOString(),
            date: formatDate(timestamp),
            rating,
            staffCode: staffMember.code,
            staffName: staffMember.name,
            customerName: review.customerName,
            customerEmail: "",
            feedback: randomFrom(IMPROVEMENT_COMMENTS, rng),
            status
          };
          state.feedback.push(feedback);
        } else if (rating >= threshold && rng() <= 0.12) {
          state.feedback.push({
            id: state.nextId++,
            timestamp: timestamp.toISOString(),
            date: formatDate(timestamp),
            rating,
            staffCode: staffMember.code,
            staffName: staffMember.name,
            customerName: review.customerName,
            customerEmail: "",
            feedback: randomFrom(POSITIVE_COMMENTS, rng),
            status: "Resolved"
          });
        }
      }
    }

    state.feedback.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    state.reviews.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
  }

  function buildInitialState() {
    const state = baseState();
    generateSeedData(state);
    return state;
  }

  function normalizeState(input) {
    if (!input || typeof input !== "object") {
      return buildInitialState();
    }

    const state = {
      version: 2,
      business: {
        name: input.business?.name || "Harbor Blue Bistro",
        subtitle: input.business?.subtitle || "Restaurant Experience Intelligence",
        location: input.business?.location || "Vancouver, BC",
        logoText: input.business?.logoText || "HB"
      },
      settings: {
        googleThreshold: Number(input.settings?.googleThreshold || 4),
        reviewUrl: input.settings?.reviewUrl || "https://example.com/review",
        timezone: input.settings?.timezone || "America/Vancouver"
      },
      adminPassword: input.adminPassword || DEFAULT_PASSWORD,
      staff: Array.isArray(input.staff) ? input.staff : [],
      reviews: Array.isArray(input.reviews) ? input.reviews : [],
      feedback: Array.isArray(input.feedback) ? input.feedback : [],
      nextId: Number(input.nextId || 1),
      generatedAt: input.generatedAt || new Date().toISOString()
    };

    if (state.staff.length === 0 || state.reviews.length === 0) {
      return buildInitialState();
    }

    let maxId = 0;
    state.reviews.forEach((item) => { if (item.id > maxId) maxId = item.id; });
    state.feedback.forEach((item) => { if (item.id > maxId) maxId = item.id; });
    state.nextId = Math.max(state.nextId, maxId + 1);

    return state;
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const initial = buildInitialState();
        saveState(initial);
        return initial;
      }
      return normalizeState(JSON.parse(raw));
    } catch (error) {
      const fallback = buildInitialState();
      saveState(fallback);
      return fallback;
    }
  }

  function saveState(state) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function resetState() {
    const fresh = buildInitialState();
    saveState(fresh);
    return fresh;
  }

  function getStaffMap(state) {
    const map = {};
    state.staff.forEach((member) => {
      map[member.code] = member.name;
    });
    return map;
  }

  function summarizeDashboard(state) {
    const threshold = Number(state.settings.googleThreshold || 4);
    const now = new Date();
    const weekStart = getWeekStart(now);

    const thisWeekReviews = state.reviews.filter((item) => new Date(item.timestamp) >= weekStart);
    const weeklyGoogle = thisWeekReviews.filter((item) => item.rating >= threshold);
    const weeklyPrivate = thisWeekReviews.filter((item) => item.rating < threshold);

    const totalReviews = state.reviews.length;
    const allGoogle = state.reviews.filter((item) => item.rating >= threshold).length;
    const averageRating = thisWeekReviews.length
      ? (thisWeekReviews.reduce((sum, item) => sum + Number(item.rating || 0), 0) / thisWeekReviews.length)
      : 0;
    const activeStaff = state.staff.filter((member) => member.active).length;
    const pendingFeedback = state.feedback.filter((item) => item.status === "New").length;
    const conversionRate = thisWeekReviews.length ? Math.round((weeklyGoogle.length / thisWeekReviews.length) * 100) : 100;

    const byStaff = {};
    state.staff.forEach((member) => {
      byStaff[member.code] = {
        code: member.code,
        name: member.name,
        active: member.active,
        thisWeek: 0,
        allTime: 0,
        avgRating: 0,
        ratingCount: 0,
        googleReady: 0
      };
    });

    state.reviews.forEach((item) => {
      if (!byStaff[item.staffCode]) {
        byStaff[item.staffCode] = {
          code: item.staffCode,
          name: item.staffName || item.staffCode,
          active: true,
          thisWeek: 0,
          allTime: 0,
          avgRating: 0,
          ratingCount: 0,
          googleReady: 0
        };
      }

      const bucket = byStaff[item.staffCode];
      const ts = new Date(item.timestamp);
      bucket.allTime += 1;
      bucket.avgRating += Number(item.rating || 0);
      bucket.ratingCount += 1;
      if (item.rating >= threshold) bucket.googleReady += 1;
      if (ts >= weekStart) bucket.thisWeek += 1;
    });

    const leaderboard = Object.values(byStaff)
      .map((entry) => ({
        code: entry.code,
        name: entry.name,
        active: entry.active,
        thisWeek: entry.thisWeek,
        allTime: entry.allTime,
        avgRating: entry.ratingCount ? (entry.avgRating / entry.ratingCount).toFixed(1) : "-",
        googleRate: entry.allTime ? Math.round((entry.googleReady / entry.allTime) * 100) : 0
      }))
      .sort((a, b) => {
        if (b.thisWeek !== a.thisWeek) return b.thisWeek - a.thisWeek;
        if (b.googleRate !== a.googleRate) return b.googleRate - a.googleRate;
        return b.allTime - a.allTime;
      });

    const recentFeedback = clone(state.feedback)
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, 8)
      .map((entry) => ({
        ...entry,
        date: formatDate(entry.timestamp)
      }));

    const ratingDistribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    state.reviews.forEach((item) => {
      const rating = clampRating(item.rating);
      ratingDistribution[rating] += 1;
    });

    const channelBreakdown = {};
    state.reviews.forEach((item) => {
      channelBreakdown[item.channel] = (channelBreakdown[item.channel] || 0) + 1;
    });

    const dailyTrend = [];
    const trendStart = new Date(now);
    trendStart.setDate(trendStart.getDate() - 13);
    for (let i = 0; i < 14; i += 1) {
      const day = new Date(trendStart);
      day.setDate(day.getDate() + i);
      const key = toDateKey(day);
      const dayReviews = state.reviews.filter((item) => toDateKey(item.timestamp) === key);
      const dayAverage = dayReviews.length
        ? dayReviews.reduce((sum, item) => sum + Number(item.rating || 0), 0) / dayReviews.length
        : 0;
      dailyTrend.push({
        key,
        label: formatDate(day),
        volume: dayReviews.length,
        avgRating: Number(dayAverage.toFixed(2))
      });
    }

    const dailyAverageVolume = state.reviews.length ? state.reviews.length / 46 : 0;

    return {
      business: clone(state.business),
      settings: clone(state.settings),
      stats: {
        thisWeekReviews: thisWeekReviews.length,
        googleReviews: weeklyGoogle.length,
        problemsCaught: weeklyPrivate.length,
        totalReviews,
        totalGoogleReviews: allGoogle,
        activeStaff,
        pendingFeedback,
        averageRating: Number(averageRating.toFixed(1)),
        conversionRate,
        protectionScore: conversionRate,
        weekStart: weekStart.toISOString(),
        monthlyProjection: Math.round(dailyAverageVolume * 30)
      },
      leaderboard,
      recentFeedback,
      analytics: {
        dailyTrend,
        ratingDistribution,
        channelBreakdown
      }
    };
  }

  function getDashboardData() {
    const state = loadState();
    return summarizeDashboard(state);
  }

  function getSettings() {
    const state = loadState();
    return clone(state.settings);
  }

  function updateSetting(key, value) {
    const state = loadState();

    if (key === "googleThreshold") {
      const threshold = Number(value);
      if (![4, 5].includes(threshold)) {
        return { success: false, message: "Threshold must be 4 or 5." };
      }
      state.settings.googleThreshold = threshold;
    } else if (key === "reviewUrl") {
      if (!String(value || "").trim()) {
        return { success: false, message: "Review URL cannot be empty." };
      }
      state.settings.reviewUrl = String(value).trim();
    } else {
      return { success: false, message: "Unknown setting." };
    }

    saveState(state);
    return { success: true };
  }

  function login(password) {
    const state = loadState();
    return {
      success: String(password || "") === String(state.adminPassword || DEFAULT_PASSWORD),
      message: "Invalid password"
    };
  }

  function getAllStaff() {
    const state = loadState();
    return clone(state.staff).sort((a, b) => a.name.localeCompare(b.name));
  }

  function addStaff(codeInput, nameInput) {
    const code = String(codeInput || "").trim().toUpperCase();
    const name = String(nameInput || "").trim();

    if (!code || !name) {
      return { success: false, message: "Code and name are required." };
    }
    if (!/^[A-Z0-9]+$/.test(code)) {
      return { success: false, message: "Code must contain only letters and numbers." };
    }

    const state = loadState();
    const exists = state.staff.find((member) => member.code === code);
    if (exists) {
      return { success: false, message: "Staff code already exists." };
    }

    state.staff.push({
      code,
      name,
      active: true,
      joinedAt: new Date().toISOString()
    });

    saveState(state);
    return { success: true, message: `${name} added.` };
  }

  function updateStaff(codeInput, updates = {}) {
    const code = String(codeInput || "").trim().toUpperCase();
    const state = loadState();
    const staff = state.staff.find((member) => member.code === code);

    if (!staff) {
      return { success: false, message: "Staff member not found." };
    }

    if (typeof updates.name === "string" && updates.name.trim()) {
      staff.name = updates.name.trim();
    }
    if (typeof updates.active === "boolean") {
      staff.active = updates.active;
    }

    state.reviews.forEach((review) => {
      if (review.staffCode === code) review.staffName = staff.name;
    });
    state.feedback.forEach((entry) => {
      if (entry.staffCode === code) entry.staffName = staff.name;
    });

    saveState(state);
    return { success: true };
  }

  function deleteStaff(codeInput) {
    const code = String(codeInput || "").trim().toUpperCase();
    const state = loadState();
    const existing = state.staff.find((member) => member.code === code);

    if (!existing) {
      return { success: false, message: "Staff member not found." };
    }

    state.staff = state.staff.filter((member) => member.code !== code);
    saveState(state);
    return { success: true };
  }

  function resolveStaff(cardCode, state) {
    const normalized = String(cardCode || "").trim().toUpperCase();
    if (!normalized) return null;
    return state.staff.find((member) => member.code === normalized) || null;
  }

  function submitRating(payload) {
    const rating = clampRating(payload.rating);
    const channel = String(payload.channel || "NFC Tap Card").trim();

    const state = loadState();
    const threshold = Number(state.settings.googleThreshold || 4);

    let staff = resolveStaff(payload.cardCode, state);
    if (!staff) {
      const activeStaff = state.staff.filter((member) => member.active);
      staff = activeStaff.length ? activeStaff[Math.floor(Math.random() * activeStaff.length)] : null;
    }

    const review = {
      id: state.nextId++,
      timestamp: new Date().toISOString(),
      rating,
      cardCode: payload.cardCode ? String(payload.cardCode).toUpperCase() : "",
      staffCode: staff ? staff.code : "UNASSIGNED",
      staffName: staff ? staff.name : "Unassigned",
      customerName: "",
      channel,
      sentToGoogle: rating >= threshold
    };

    state.reviews.push(review);
    saveState(state);

    return {
      success: true,
      next: rating >= threshold ? "google" : "feedback",
      threshold,
      reviewUrl: state.settings.reviewUrl,
      staffName: review.staffName,
      cardCode: review.cardCode
    };
  }

  function submitFeedback(payload) {
    const state = loadState();
    const rating = clampRating(payload.rating);

    const staff = resolveStaff(payload.cardCode, state);
    const staffName = payload.staffName || (staff ? staff.name : "Unassigned");
    const feedback = String(payload.feedback || "").trim();
    const issueCategory = String(payload.issueCategory || "").trim();
    const needsReply = Boolean(payload.needsReply);
    const contactMethodRaw = String(payload.contactMethod || "email").trim().toLowerCase();
    const contactMethod = contactMethodRaw === "phone" ? "phone" : "email";
    const contactValue = String(payload.contactValue || "").trim();

    let feedbackSummary = "";
    if (issueCategory && feedback) {
      feedbackSummary = `${issueCategory}: ${feedback}`;
    } else if (issueCategory) {
      feedbackSummary = `Issue selected: ${issueCategory}`;
    } else if (feedback) {
      feedbackSummary = feedback;
    } else {
      feedbackSummary = "No written message provided.";
    }

    state.feedback.unshift({
      id: state.nextId++,
      timestamp: new Date().toISOString(),
      date: formatDate(new Date()),
      rating,
      staffCode: staff ? staff.code : (payload.cardCode ? String(payload.cardCode).toUpperCase() : "UNASSIGNED"),
      staffName,
      customerName: String(payload.customerName || "").trim() || "Anonymous",
      customerEmail: String(payload.customerEmail || "").trim(),
      feedback: feedbackSummary,
      issueCategory,
      needsReply,
      contactMethod,
      contactValue: needsReply ? contactValue : "",
      status: "New"
    });

    saveState(state);
    return {
      success: true,
      preview: {
        channelLabel: "Slack (preview)",
        title: `New Guest Feedback — ${state.business.name}`,
        rating,
        issue: issueCategory || "General",
        message: feedback || "No written message provided.",
        replyRequested: needsReply
          ? `Yes (${contactMethod}: ${contactValue || "not provided"})`
          : "No"
      }
    };
  }

  function updateFeedbackStatus(feedbackId, status) {
    const allowed = ["New", "Contacted", "Resolved"];
    if (!allowed.includes(status)) {
      return { success: false, message: "Invalid status." };
    }

    const id = Number(feedbackId);
    const state = loadState();
    const target = state.feedback.find((entry) => Number(entry.id) === id);

    if (!target) {
      return { success: false, message: "Feedback item not found." };
    }

    target.status = status;
    saveState(state);
    return { success: true };
  }

  function getStaffDirectory() {
    const state = loadState();
    return getStaffMap(state);
  }

  function getBusiness() {
    const state = loadState();
    return clone(state.business);
  }

  function getTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === "dark" || saved === "light") {
      return saved;
    }
    return "dark";
  }

  function setTheme(theme) {
    const value = theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", value);
    localStorage.setItem(THEME_KEY, value);
    return value;
  }

  function toggleTheme() {
    const current = getTheme();
    return setTheme(current === "dark" ? "light" : "dark");
  }

  function resetDemoData() {
    resetState();
    return { success: true };
  }

  window.RateTapDemo = {
    DEFAULT_PASSWORD,
    CHANNELS: clone(CHANNELS),
    getTheme,
    setTheme,
    toggleTheme,
    getBusiness,
    getDashboardData,
    getSettings,
    updateSetting,
    login,
    getAllStaff,
    addStaff,
    updateStaff,
    deleteStaff,
    submitRating,
    submitFeedback,
    updateFeedbackStatus,
    getStaffDirectory,
    resetDemoData
  };

  setTheme(getTheme());
})();
