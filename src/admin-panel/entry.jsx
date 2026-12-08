/** @jsx R.createElement */
/** @jsxFrag R.Fragment */
// The admin panel — the lazy half (2026-12-09, app.js slim).
//
// Built into public/admin-panel.js (vite.admin-panel.config.js), NOT into
// app.js: the panel opens only on `?admin=true` or Ctrl+Shift+A, and no
// learner ever reaches it, yet its two renders (the sign-in screen's and
// the app's) were ~7.7 kB of app.js gzipped. The app injects this file
// through the retrying loader (followUpsLoader, name SQLQuestAdminPanel)
// the first time the panel opens, and shows a "Loading the admin panel…"
// overlay until it lands. Every state, setter and handler stays in
// src/app.jsx (hooks above the early returns); this file only renders.
//
// window.SQLQuestAdminPanel:
//   auth(React, bag) → the panel over the sign-in screen (users only)
//   main(React, bag) → the panel over the app (users, challenges, referrals)
// `bag` carries the app's state and handlers by name (ADMIN_PANEL_NAMES);
// React stays the app's (passed in, never bundled). The JSX below is the
// app's own, moved verbatim, so styles.css is unchanged (Tailwind reads
// src/**/*.jsx).

// The admin panel over the sign-in screen (no tabs: user management only).
function auth(R, a) {
  const {
    adminError, adminPassword, allUsers, authenticateAdmin, closeAdminPanel, deleteUser,
    exportAllUsers, exportUserData, isAdminAuthenticated, loadAllUsers, newPasswordForReset, resetUserPassword,
    selectedUserForReset, setAdminPassword, setNewPasswordForReset, setSelectedUserForReset, unlockUser,
  } = a;
  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4" onClick={closeAdminPanel}>
      <div className="bg-gray-900 rounded-2xl border border-red-500/30 p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-red-400">🔐 Admin Panel</h2>
          <button onClick={closeAdminPanel} className="text-gray-400 hover:text-[#F2F0EA] text-xl">✕</button>
        </div>

        {!isAdminAuthenticated ? (
          <div className="max-w-md mx-auto">
            <p className="text-gray-400 mb-4 text-center">Enter admin password to access user management.</p>
            <input
              type="password"
              value={adminPassword}
              onChange={(e) => setAdminPassword(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && authenticateAdmin()}
              placeholder="Admin password"
              className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-[#F2F0EA] mb-3 focus:border-red-500 focus:outline-none"
              autoFocus
            />
            {adminError && <p className="text-red-400 text-sm mb-3">{adminError}</p>}
            <button
              onClick={authenticateAdmin}
              className="w-full py-3 bg-red-600 hover:bg-red-700 rounded-lg font-bold transition-all"
            >
              Access Admin Panel
            </button>
          </div>
        ) : (
          <div>
            <div className="flex items-center justify-between mb-4 p-3 bg-gray-800/50 rounded-lg">
              <div className="text-sm text-gray-400">
                <span className="font-bold text-[#F2F0EA]">{allUsers.length}</span> registered users
              </div>
              <div className="flex gap-2">
                <button onClick={loadAllUsers} className="px-3 py-1.5 bg-gray-700 hover:bg-gray-600 rounded text-sm">🔄 Refresh</button>
                <button onClick={exportAllUsers} className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 rounded text-sm">📥 Export All</button>
              </div>
            </div>

            {adminError && <p className="text-red-400 text-sm mb-3 p-2 bg-red-500/10 rounded">{adminError}</p>}

            {selectedUserForReset && (
              <div className="mb-4 p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                <h4 className="font-bold text-yellow-400 mb-2">Reset Password for "{selectedUserForReset}"</h4>
                <div className="flex gap-2">
                  <input type="text" value={newPasswordForReset} onChange={(e) => setNewPasswordForReset(e.target.value)} placeholder="New password (min 6 chars)" className="flex-1 px-3 py-2 bg-gray-800 border border-gray-700 rounded text-[#F2F0EA] text-sm focus:border-yellow-500 focus:outline-none" />
                  <button onClick={() => resetUserPassword(selectedUserForReset)} className="px-4 py-2 bg-yellow-600 hover:bg-yellow-700 rounded text-sm font-medium">Reset</button>
                  <button onClick={() => { setSelectedUserForReset(null); setNewPasswordForReset(''); }} className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded text-sm">Cancel</button>
                </div>
              </div>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-700 text-left">
                    <th className="py-3 px-2 text-gray-400">Username</th>
                    <th className="py-3 px-2 text-gray-400">XP</th>
                    <th className="py-3 px-2 text-gray-400">Challenges</th>
                    <th className="py-3 px-2 text-gray-400">Status</th>
                    <th className="py-3 px-2 text-gray-400">Last Active</th>
                    <th className="py-3 px-2 text-gray-400">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {allUsers.map((user, idx) => (
                    <tr key={user.username} className={`border-b border-gray-800 ${idx % 2 === 0 ? 'bg-gray-800/30' : ''}`}>
                      <td className="py-3 px-2">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-xs font-bold">{user.username.charAt(0).toUpperCase()}</div>
                          <span className="font-medium">{user.username}</span>
                          {user.hasPassword && <span className="text-green-400 text-xs">🔒</span>}
                        </div>
                      </td>
                      <td className="py-3 px-2 text-yellow-400 font-medium">{user.xp.toLocaleString()}</td>
                      <td className="py-3 px-2">{user.challengesSolved}</td>
                      <td className="py-3 px-2">
                        {user.isPermanentLock ? (
                          <span className="text-red-400 text-xs font-medium">🚫 LOCKED</span>
                        ) : user.isLocked ? (
                          <span className="text-yellow-400 text-xs">⏳ Temp Lock</span>
                        ) : (
                          <span className="text-green-400 text-xs">✓ OK</span>
                        )}
                      </td>
                      <td className="py-3 px-2 text-gray-400 text-xs">{user.lastActive}</td>
                      <td className="py-3 px-2">
                        <div className="flex gap-1">
                          {user.isLocked && (
                            <button onClick={() => unlockUser(user.username)} className="px-2 py-1 bg-green-600/20 hover:bg-green-600/40 text-green-400 rounded text-xs" title="Unlock account">🔓</button>
                          )}
                          <button onClick={() => setSelectedUserForReset(user.username)} className="px-2 py-1 bg-yellow-600/20 hover:bg-yellow-600/40 text-yellow-400 rounded text-xs" title="Reset password">🔑</button>
                          <button onClick={() => exportUserData(user.username)} className="px-2 py-1 bg-blue-600/20 hover:bg-blue-600/40 text-blue-400 rounded text-xs" title="Export">📥</button>
                          <button onClick={() => deleteUser(user.username)} className="px-2 py-1 bg-red-600/20 hover:bg-red-600/40 text-red-400 rounded text-xs" title="Delete">🗑️</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {allUsers.length === 0 && <div className="text-center py-8 text-gray-500">No users found</div>}
            </div>

            <div className="mt-6 p-4 bg-gray-800/50 rounded-lg text-xs text-gray-500">
              <p><strong>Note:</strong> User data is stored in browser localStorage. Passwords are hashed with SHA-256 + salt.</p>
              <p className="mt-1"><strong>Security:</strong> 5 failed attempts within 5 minutes = 5 minute lock.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// The admin panel over the app: users, challenges, referrals.
function main(R, a) {
  const {
    adminChallenges, adminError, adminPassword, adminTab, allUsers, authenticateAdmin,
    challengeForm, closeAdminPanel, currentUser, deleteChallenge, deleteUser, duplicateChallenge,
    editingChallenge, exportAllUsers, exportChallenges, exportUserData, importChallenges, isAdminAuthenticated,
    loadAdminChallenges, loadAllUsers, loadReferrals, newPasswordForReset, openEditChallengeForm, openNewChallengeForm,
    referralsAuthed, referralsError, referralsLoading, referralsPassword, referralsRows, referralsSinceDays,
    referralsTotals, resetChallengeForm, resetUserPassword, saveChallengeForm, selectedUserForReset, setAdminError,
    setAdminPassword, setAdminTab, setChallengeForm, setEditingChallenge, setNewPasswordForReset, setReferralsPassword,
    setReferralsSinceDays, setSelectedUserForReset, setShowChallengeForm, showChallengeForm, unlockUser,
  } = a;
  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4" onClick={closeAdminPanel}>
      <div className="bg-gray-900 rounded-2xl border border-red-500/30 p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-red-400">🔐 Admin Panel</h2>
          <button onClick={closeAdminPanel} className="text-gray-400 hover:text-[#F2F0EA] text-xl">✕</button>
        </div>

        {!isAdminAuthenticated ? (
          <div className="max-w-md mx-auto">
            <p className="text-gray-400 mb-4 text-center">Enter admin password to access user management.</p>
            <input
              type="password"
              value={adminPassword}
              onChange={(e) => setAdminPassword(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && authenticateAdmin()}
              placeholder="Admin password"
              className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-[#F2F0EA] mb-3 focus:border-red-500 focus:outline-none"
            />
            {adminError && <p className="text-red-400 text-sm mb-3">{adminError}</p>}
            <button
              onClick={authenticateAdmin}
              className="w-full py-3 bg-red-600 hover:bg-red-700 rounded-lg font-bold transition-all"
            >
              Access Admin Panel
            </button>
          </div>
        ) : (
          <div>
            {/* Admin Tabs */}
            <div className="flex gap-2 mb-4">
              <button
                onClick={() => { setAdminTab('users'); loadAllUsers(); }}
                className={`px-4 py-2 rounded-lg font-medium transition-all ${adminTab === 'users' ? 'bg-red-600 text-[#F2F0EA]' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}
              >
                👥 Users
              </button>
              <button
                onClick={() => { setAdminTab('challenges'); loadAdminChallenges(); }}
                className={`px-4 py-2 rounded-lg font-medium transition-all ${adminTab === 'challenges' ? 'bg-red-600 text-[#F2F0EA]' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}
              >
                📅 Daily Challenges
              </button>
              <button
                onClick={() => { setAdminTab('referrals'); }}
                className={`px-4 py-2 rounded-lg font-medium transition-all ${adminTab === 'referrals' ? 'bg-red-600 text-[#F2F0EA]' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}
              >
                💸 Referrals
              </button>
            </div>

            {adminError && <p className="text-red-400 text-sm mb-3 p-2 bg-red-500/10 rounded">{adminError}</p>}

            {adminTab === 'users' ? (
              <>
                {/* Admin Actions Bar */}
                <div className="flex items-center justify-between mb-4 p-3 bg-gray-800/50 rounded-lg">
                  <div className="text-sm text-gray-400">
                    <span className="font-bold text-[#F2F0EA]">{allUsers.length}</span> registered users
                  </div>
                  <div className="flex gap-2">
                    <button onClick={loadAllUsers} className="px-3 py-1.5 bg-gray-700 hover:bg-gray-600 rounded text-sm">🔄 Refresh</button>
                    <button onClick={exportAllUsers} className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 rounded text-sm">📥 Export All</button>
                  </div>
                </div>

                {/* Password Reset Modal */}
                {selectedUserForReset && (
                  <div className="mb-4 p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                    <h4 className="font-bold text-yellow-400 mb-2">Reset Password for "{selectedUserForReset}"</h4>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newPasswordForReset}
                        onChange={(e) => setNewPasswordForReset(e.target.value)}
                        placeholder="New password (min 6 chars)"
                        className="flex-1 px-3 py-2 bg-gray-800 border border-gray-700 rounded text-[#F2F0EA] text-sm focus:border-yellow-500 focus:outline-none"
                      />
                      <button onClick={() => resetUserPassword(selectedUserForReset)} className="px-4 py-2 bg-yellow-600 hover:bg-yellow-700 rounded text-sm font-medium">Reset</button>
                      <button onClick={() => { setSelectedUserForReset(null); setNewPasswordForReset(''); }} className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded text-sm">Cancel</button>
                    </div>
                  </div>
                )}

                {/* Users Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-gray-700 text-left">
                        <th className="py-3 px-2 text-gray-400 font-medium">Username</th>
                        <th className="py-3 px-2 text-gray-400 font-medium">XP</th>
                        <th className="py-3 px-2 text-gray-400 font-medium">Challenges</th>
                        <th className="py-3 px-2 text-gray-400 font-medium">Status</th>
                        <th className="py-3 px-2 text-gray-400 font-medium">Last Active</th>
                        <th className="py-3 px-2 text-gray-400 font-medium">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {allUsers.map((user, idx) => (
                        <tr key={user.username} className={`border-b border-gray-800 ${idx % 2 === 0 ? 'bg-gray-800/30' : ''}`}>
                          <td className="py-3 px-2">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-xs font-bold">
                                {user.username.charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <span className="font-medium">{user.username}</span>
                                {user.hasPassword && <span className="ml-1 text-green-400 text-xs">🔒</span>}
                                {user.username === currentUser && <span className="ml-1 text-yellow-400 text-xs">(you)</span>}
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-2 text-yellow-400 font-medium">{user.xp.toLocaleString()}</td>
                          <td className="py-3 px-2">{user.challengesSolved}</td>
                          <td className="py-3 px-2">
                            {user.isPermanentLock ? (
                              <span className="text-red-400 text-xs font-medium">🚫 LOCKED</span>
                            ) : user.isLocked ? (
                              <span className="text-yellow-400 text-xs">⏳ Temp Lock</span>
                            ) : user.lockoutCount > 0 ? (
                              <span className="text-orange-400 text-xs">⚠️ {user.lockoutCount}/3</span>
                            ) : (
                              <span className="text-green-400 text-xs">✓ OK</span>
                            )}
                          </td>
                          <td className="py-3 px-2 text-gray-400 text-xs">{user.lastActive}</td>
                          <td className="py-3 px-2">
                            <div className="flex gap-1">
                              {user.isLocked && (
                                <button onClick={() => unlockUser(user.username)} className="px-2 py-1 bg-green-600/20 hover:bg-green-600/40 text-green-400 rounded text-xs" title="Unlock">🔓</button>
                              )}
                              <button onClick={() => setSelectedUserForReset(user.username)} className="px-2 py-1 bg-yellow-600/20 hover:bg-yellow-600/40 text-yellow-400 rounded text-xs" title="Reset password">🔑</button>
                              <button onClick={() => exportUserData(user.username)} className="px-2 py-1 bg-blue-600/20 hover:bg-blue-600/40 text-blue-400 rounded text-xs" title="Export">📥</button>
                              <button onClick={() => deleteUser(user.username)} className="px-2 py-1 bg-red-600/20 hover:bg-red-600/40 text-red-400 rounded text-xs" title="Delete" disabled={user.username === currentUser}>🗑️</button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {allUsers.length === 0 && <div className="text-center py-8 text-gray-500">No users found</div>}
                </div>
              </>
            ) : adminTab === 'challenges' ? (
              <>
                {/* Daily Challenges Management */}
                <div className="flex items-center justify-between mb-4 p-3 bg-gray-800/50 rounded-lg">
                  <div className="text-sm text-gray-400">
                    <span className="font-bold text-[#F2F0EA]">{adminChallenges.length}</span> daily challenges
                    <span className="ml-2 text-yellow-400">({adminChallenges.filter(c => c.isCustom).length} custom)</span>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={openNewChallengeForm} className="px-3 py-1.5 bg-green-600 hover:bg-green-700 rounded text-sm font-medium">➕ Add New</button>
                    <button onClick={exportChallenges} className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 rounded text-sm">📥 Export</button>
                    <label className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 rounded text-sm cursor-pointer">
                      📤 Import
                      <input type="file" accept=".json" onChange={importChallenges} className="hidden" />
                    </label>
                  </div>
                </div>

                {/* Challenge Form Modal */}
                {showChallengeForm && (
                  <div className="mb-4 p-4 bg-gray-800/80 border border-yellow-500/30 rounded-xl">
                    <h4 className="font-bold text-yellow-400 mb-4">{editingChallenge ? '✏️ Edit Challenge' : '➕ New Challenge'}</h4>

                    {/* Basic Info */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                      <div>
                        <label className="block text-xs text-gray-400 mb-1">Day</label>
                        <select value={challengeForm.day} onChange={e => setChallengeForm({...challengeForm, day: e.target.value})} className="w-full px-2 py-1.5 bg-gray-700 border border-gray-600 rounded text-sm">
                          {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(d => <option key={d}>{d}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs text-gray-400 mb-1">Difficulty</label>
                        <select value={challengeForm.difficulty} onChange={e => setChallengeForm({...challengeForm, difficulty: e.target.value})} className="w-full px-2 py-1.5 bg-gray-700 border border-gray-600 rounded text-sm">
                          {['Easy', 'Medium', 'Hard', 'Mixed'].map(d => <option key={d}>{d}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs text-gray-400 mb-1">Topic *</label>
                        <input value={challengeForm.topic} onChange={e => setChallengeForm({...challengeForm, topic: e.target.value})} placeholder="e.g. JOIN Basics" className="w-full px-2 py-1.5 bg-gray-700 border border-gray-600 rounded text-sm" />
                      </div>
                      <div>
                        <label className="block text-xs text-gray-400 mb-1">Dataset</label>
                        <select value={challengeForm.core.dataset} onChange={e => setChallengeForm({...challengeForm, core: {...challengeForm.core, dataset: e.target.value}})} className="w-full px-2 py-1.5 bg-gray-700 border border-gray-600 rounded text-sm">
                          {['titanic', 'movies', 'employees', 'ecommerce'].map(d => <option key={d}>{d}</option>)}
                        </select>
                      </div>
                    </div>

                    {/* Warm-up Section */}
                    <div className="mb-4 p-3 bg-blue-500/10 border border-blue-500/30 rounded-lg">
                      <h5 className="font-medium text-blue-400 mb-2">🔥 Warm-up Question</h5>
                      <div className="mb-2">
                        <label className="block text-xs text-gray-400 mb-1">Type</label>
                        <select value={challengeForm.warmup.type} onChange={e => setChallengeForm({...challengeForm, warmup: {...challengeForm.warmup, type: e.target.value}})} className="w-full px-2 py-1.5 bg-gray-700 border border-gray-600 rounded text-sm">
                          <option value="mcq">Multiple Choice</option>
                          <option value="truefalse">True/False</option>
                          <option value="debug">Debug Code</option>
                        </select>
                      </div>
                      <div className="mb-2">
                        <label className="block text-xs text-gray-400 mb-1">Question</label>
                        <input value={challengeForm.warmup.question} onChange={e => setChallengeForm({...challengeForm, warmup: {...challengeForm.warmup, question: e.target.value}})} placeholder="Enter warm-up question" className="w-full px-2 py-1.5 bg-gray-700 border border-gray-600 rounded text-sm" />
                      </div>
                      {challengeForm.warmup.type !== 'truefalse' && (
                        <div className="grid grid-cols-2 gap-2 mb-2">
                          {challengeForm.warmup.options.map((opt, i) => (
                            <div key={i} className="flex items-center gap-1">
                              <input type="radio" name="warmupCorrect" checked={challengeForm.warmup.correct === i} onChange={() => setChallengeForm({...challengeForm, warmup: {...challengeForm.warmup, correct: i}})} />
                              <input value={opt} onChange={e => { const opts = [...challengeForm.warmup.options]; opts[i] = e.target.value; setChallengeForm({...challengeForm, warmup: {...challengeForm.warmup, options: opts}}); }} placeholder={`Option ${i+1}`} className="flex-1 px-2 py-1 bg-gray-700 border border-gray-600 rounded text-xs" />
                            </div>
                          ))}
                        </div>
                      )}
                      {challengeForm.warmup.type === 'truefalse' && (
                        <div className="flex gap-4 mb-2">
                          <label className="flex items-center gap-2"><input type="radio" name="warmupTF" checked={challengeForm.warmup.correct === true} onChange={() => setChallengeForm({...challengeForm, warmup: {...challengeForm.warmup, correct: true}})} /> True</label>
                          <label className="flex items-center gap-2"><input type="radio" name="warmupTF" checked={challengeForm.warmup.correct === false} onChange={() => setChallengeForm({...challengeForm, warmup: {...challengeForm.warmup, correct: false}})} /> False</label>
                        </div>
                      )}
                      <div>
                        <label className="block text-xs text-gray-400 mb-1">Explanation</label>
                        <input value={challengeForm.warmup.explanation} onChange={e => setChallengeForm({...challengeForm, warmup: {...challengeForm.warmup, explanation: e.target.value}})} placeholder="Explain the answer" className="w-full px-2 py-1.5 bg-gray-700 border border-gray-600 rounded text-sm" />
                      </div>
                    </div>

                    {/* Core Challenge Section */}
                    <div className="mb-4 p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                      <h5 className="font-medium text-yellow-400 mb-2">💻 SQL Challenge</h5>
                      <div className="grid grid-cols-2 gap-3 mb-2">
                        <div>
                          <label className="block text-xs text-gray-400 mb-1">Title *</label>
                          <input value={challengeForm.core.title} onChange={e => setChallengeForm({...challengeForm, core: {...challengeForm.core, title: e.target.value}})} placeholder="e.g. Find Top Customers" className="w-full px-2 py-1.5 bg-gray-700 border border-gray-600 rounded text-sm" />
                        </div>
                        <div>
                          <label className="block text-xs text-gray-400 mb-1">Concept</label>
                          <input value={challengeForm.core.concept} onChange={e => setChallengeForm({...challengeForm, core: {...challengeForm.core, concept: e.target.value}})} placeholder="e.g. GROUP BY with HAVING" className="w-full px-2 py-1.5 bg-gray-700 border border-gray-600 rounded text-sm" />
                        </div>
                      </div>
                      <div className="mb-2">
                        <label className="block text-xs text-gray-400 mb-1">Description (use **bold** for emphasis)</label>
                        <textarea value={challengeForm.core.description} onChange={e => setChallengeForm({...challengeForm, core: {...challengeForm.core, description: e.target.value}})} placeholder="Describe the challenge..." rows={2} className="w-full px-2 py-1.5 bg-gray-700 border border-gray-600 rounded text-sm" />
                      </div>
                      <div className="mb-2">
                        <label className="block text-xs text-gray-400 mb-1">Solution SQL *</label>
                        <textarea value={challengeForm.core.solution} onChange={e => setChallengeForm({...challengeForm, core: {...challengeForm.core, solution: e.target.value}})} placeholder="SELECT ... FROM ..." rows={2} className="w-full px-2 py-1.5 bg-gray-700 border border-gray-600 rounded text-sm font-mono" />
                      </div>
                      <div>
                        <label className="block text-xs text-gray-400 mb-1">Hint</label>
                        <input value={challengeForm.core.hint} onChange={e => setChallengeForm({...challengeForm, core: {...challengeForm.core, hint: e.target.value}})} placeholder="A helpful hint for users" className="w-full px-2 py-1.5 bg-gray-700 border border-gray-600 rounded text-sm" />
                      </div>
                    </div>

                    {/* Insight Check Section */}
                    <div className="mb-4 p-3 bg-purple-500/10 border border-purple-500/30 rounded-lg">
                      <h5 className="font-medium text-purple-400 mb-2">🧠 Insight Check</h5>
                      <div className="mb-2">
                        <label className="block text-xs text-gray-400 mb-1">Question</label>
                        <input value={challengeForm.insight.question} onChange={e => setChallengeForm({...challengeForm, insight: {...challengeForm.insight, question: e.target.value}})} placeholder="Test conceptual understanding" className="w-full px-2 py-1.5 bg-gray-700 border border-gray-600 rounded text-sm" />
                      </div>
                      <div className="grid grid-cols-2 gap-2 mb-2">
                        {challengeForm.insight.options.map((opt, i) => (
                          <div key={i} className="flex items-center gap-1">
                            <input type="radio" name="insightCorrect" checked={challengeForm.insight.correct === i} onChange={() => setChallengeForm({...challengeForm, insight: {...challengeForm.insight, correct: i}})} />
                            <input value={opt} onChange={e => { const opts = [...challengeForm.insight.options]; opts[i] = e.target.value; setChallengeForm({...challengeForm, insight: {...challengeForm.insight, options: opts}}); }} placeholder={`Option ${i+1}`} className="flex-1 px-2 py-1 bg-gray-700 border border-gray-600 rounded text-xs" />
                          </div>
                        ))}
                      </div>
                      <div>
                        <label className="block text-xs text-gray-400 mb-1">Explanation</label>
                        <input value={challengeForm.insight.explanation} onChange={e => setChallengeForm({...challengeForm, insight: {...challengeForm.insight, explanation: e.target.value}})} placeholder="Explain why this is correct" className="w-full px-2 py-1.5 bg-gray-700 border border-gray-600 rounded text-sm" />
                      </div>
                    </div>

                    {/* Form Actions */}
                    <div className="flex gap-2">
                      <button onClick={saveChallengeForm} className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded font-medium">💾 Save Challenge</button>
                      <button onClick={() => { setShowChallengeForm(false); setEditingChallenge(null); resetChallengeForm(); setAdminError(''); }} className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded">Cancel</button>
                    </div>
                  </div>
                )}

                {/* Challenges List */}
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {adminChallenges.map((challenge, idx) => (
                    <div key={challenge.id} className={`p-3 rounded-lg border ${challenge.isCustom ? 'bg-yellow-500/5 border-yellow-500/30' : 'bg-gray-800/50 border-gray-700'}`}>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-sm font-bold text-[#F2F0EA]">#{idx + 1}</span>
                            <span className={`px-2 py-0.5 rounded text-xs ${
                              challenge.difficulty === 'Easy' ? 'bg-green-500/20 text-green-400' :
                              challenge.difficulty === 'Medium' ? 'bg-yellow-500/20 text-yellow-400' :
                              challenge.difficulty === 'Hard' ? 'bg-red-500/20 text-red-400' :
                              'bg-gray-500/20 text-gray-400'
                            }`}>{challenge.difficulty}</span>
                            <span className="text-gray-400 text-xs">{challenge.day}</span>
                            {challenge.isCustom && <span className="px-1.5 py-0.5 bg-yellow-500/30 text-yellow-400 rounded text-xs">Custom</span>}
                          </div>
                          <p className="font-medium text-yellow-400">{challenge.core?.title || challenge.topic}</p>
                          <p className="text-xs text-gray-400 mt-1">{challenge.topic} • {challenge.core?.dataset}</p>
                        </div>
                        <div className="flex gap-1 ml-2">
                          <button onClick={() => openEditChallengeForm(challenge)} className="px-2 py-1 bg-blue-600/20 hover:bg-blue-600/40 text-blue-400 rounded text-xs" title="Edit">✏️</button>
                          <button onClick={() => duplicateChallenge(challenge)} className="px-2 py-1 bg-purple-600/20 hover:bg-purple-600/40 text-purple-400 rounded text-xs" title="Duplicate">📋</button>
                          {challenge.isCustom && (
                            <button onClick={() => deleteChallenge(challenge.id)} className="px-2 py-1 bg-red-600/20 hover:bg-red-600/40 text-red-400 rounded text-xs" title="Delete">🗑️</button>
                          )}
                        </div>
                      </div>

                      {/* Expandable Details */}
                      <details className="mt-2">
                        <summary className="text-xs text-gray-500 cursor-pointer hover:text-gray-400">View details</summary>
                        <div className="mt-2 p-2 bg-gray-900/50 rounded text-xs space-y-2">
                          <div>
                            <span className="text-blue-400">Warm-up:</span>
                            <span className="text-gray-300 ml-1">{challenge.warmup?.question}</span>
                          </div>
                          <div>
                            <span className="text-yellow-400">Challenge:</span>
                            <span className="text-gray-300 ml-1">{challenge.core?.description}</span>
                          </div>
                          <div>
                            <span className="text-green-400">Solution:</span>
                            <code className="text-green-300 ml-1 bg-gray-800 px-1 rounded">{challenge.core?.solution}</code>
                          </div>
                          <div>
                            <span className="text-purple-400">Insight:</span>
                            <span className="text-gray-300 ml-1">{challenge.insight?.question}</span>
                          </div>
                        </div>
                      </details>
                    </div>
                  ))}

                  {adminChallenges.length === 0 && (
                    <div className="text-center py-8 text-gray-500">
                      No challenges found. Click "Add New" to create one!
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="mt-4 p-3 bg-gray-800/50 rounded-lg text-xs text-gray-500">
                  <p><strong>💡 Tip:</strong> Custom challenges are stored in your browser. Export them to save a backup!</p>
                  <p className="mt-1"><strong>📅 Schedule:</strong> Challenges cycle through in order. Add more to extend the rotation.</p>
                </div>
              </>
            ) : (
              <>
                {/* Referrals (affiliate) Dashboard */}
                {!referralsAuthed ? (
                  <div className="max-w-md mx-auto">
                    <p className="text-gray-400 mb-4 text-center">
                      Enter the <code className="text-yellow-400">REFERRALS_ADMIN_PASSWORD</code> Supabase secret to load partner stats.
                    </p>
                    <input
                      type="password"
                      value={referralsPassword}
                      onChange={(e) => setReferralsPassword(e.target.value)}
                      onKeyDown={(e) => { if (e.key === 'Enter') loadReferrals(); }}
                      placeholder="Referrals admin password"
                      className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-[#F2F0EA] mb-3 focus:border-red-500 focus:outline-none"
                      autoFocus
                    />
                    {referralsError && <p className="text-red-400 text-sm mb-3">{referralsError}</p>}
                    <button
                      onClick={() => loadReferrals()}
                      disabled={referralsLoading}
                      className="w-full py-3 bg-red-600 hover:bg-red-700 disabled:opacity-50 rounded-lg font-bold transition-all"
                    >
                      {referralsLoading ? 'Loading…' : 'Load Referrals'}
                    </button>
                  </div>
                ) : (
                  <>
                    {/* Filters + Refresh */}
                    <div className="flex items-center justify-between mb-4 p-3 bg-gray-800/50 rounded-lg flex-wrap gap-2">
                      <div className="flex items-center gap-2 text-sm">
                        <span className="text-gray-400">Window:</span>
                        <select
                          value={referralsSinceDays}
                          onChange={(e) => setReferralsSinceDays(parseInt(e.target.value, 10) || 90)}
                          className="px-2 py-1 bg-gray-800 border border-gray-700 rounded text-[#F2F0EA] text-sm"
                        >
                          <option value={7}>Last 7 days</option>
                          <option value={30}>Last 30 days</option>
                          <option value={90}>Last 90 days</option>
                          <option value={365}>Last 365 days</option>
                        </select>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => loadReferrals()}
                          disabled={referralsLoading}
                          className="px-3 py-1.5 bg-gray-700 hover:bg-gray-600 disabled:opacity-50 rounded text-sm"
                        >
                          {referralsLoading ? '…' : '🔄 Refresh'}
                        </button>
                        <button
                          onClick={() => {
                            const blob = new Blob([JSON.stringify({ totals: referralsTotals, rows: referralsRows }, null, 2)], { type: 'application/json' });
                            const url = URL.createObjectURL(blob);
                            const a = document.createElement('a');
                            a.href = url;
                            a.download = `referrals-${referralsSinceDays}d-${Date.now()}.json`;
                            document.body.appendChild(a); a.click(); document.body.removeChild(a);
                            URL.revokeObjectURL(url);
                          }}
                          className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 rounded text-sm"
                        >
                          📥 Export JSON
                        </button>
                      </div>
                    </div>

                    {/* Totals strip */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                      {[
                        { label: 'Clicks',      value: referralsTotals.clicks.toLocaleString(),       color: 'text-gray-200' },
                        { label: 'Signups',     value: referralsTotals.signups.toLocaleString(),      color: 'text-blue-400' },
                        { label: 'Conversions', value: referralsTotals.conversions.toLocaleString(),  color: 'text-green-400' },
                        { label: 'Revenue',     value: '$' + ((referralsTotals.mrr_cents || 0) / 100).toFixed(2), color: 'text-yellow-400' },
                      ].map(t => (
                        <div key={t.label} className="p-3 bg-gray-800/50 rounded-lg">
                          <div className="text-xs text-gray-400 uppercase tracking-wider">{t.label}</div>
                          <div className={`text-2xl font-bold ${t.color}`}>{t.value}</div>
                        </div>
                      ))}
                    </div>

                    {referralsError && <p className="text-red-400 text-sm mb-3 p-2 bg-red-500/10 rounded">{referralsError}</p>}

                    {/* Per-partner table */}
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-gray-700 text-left">
                            <th className="py-3 px-2 text-gray-400 font-medium">Ref Code</th>
                            <th className="py-3 px-2 text-gray-400 font-medium">Partner</th>
                            <th className="py-3 px-2 text-gray-400 font-medium">Channel</th>
                            <th className="py-3 px-2 text-gray-400 font-medium text-right">Clicks</th>
                            <th className="py-3 px-2 text-gray-400 font-medium text-right">Signups</th>
                            <th className="py-3 px-2 text-gray-400 font-medium text-right">Conv.</th>
                            <th className="py-3 px-2 text-gray-400 font-medium text-right">Click→Conv</th>
                            <th className="py-3 px-2 text-gray-400 font-medium text-right">Revenue</th>
                            <th className="py-3 px-2 text-gray-400 font-medium text-right">Commission</th>
                            <th className="py-3 px-2 text-gray-400 font-medium">Last seen</th>
                          </tr>
                        </thead>
                        <tbody>
                          {referralsRows.map((row, idx) => {
                            const clicks = Number(row.clicks) || 0;
                            const signups = Number(row.signups) || 0;
                            const conversions = Number(row.conversions) || 0;
                            const mrr = Number(row.mrr_cents) || 0;
                            const commissionPct = Number(row.commission_pct) || 0;
                            const commission = mrr * commissionPct / 100;
                            const clickToConv = clicks > 0 ? (conversions / clicks * 100).toFixed(1) + '%' : '—';
                            return (
                              <tr key={row.ref_code} className={`border-b border-gray-800 ${idx % 2 === 0 ? 'bg-gray-800/30' : ''}`}>
                                <td className="py-3 px-2 font-mono text-xs">{row.ref_code}</td>
                                <td className="py-3 px-2">
                                  {row.display_name || <span className="text-gray-600 italic">unregistered</span>}
                                  {row.active === false && <span className="ml-1 text-red-400 text-xs">⏸</span>}
                                </td>
                                <td className="py-3 px-2 text-gray-400 text-xs">{row.channel || '—'}</td>
                                <td className="py-3 px-2 text-right">{clicks.toLocaleString()}</td>
                                <td className="py-3 px-2 text-right text-blue-400">{signups.toLocaleString()}</td>
                                <td className="py-3 px-2 text-right text-green-400 font-medium">{conversions.toLocaleString()}</td>
                                <td className="py-3 px-2 text-right text-gray-400">{clickToConv}</td>
                                <td className="py-3 px-2 text-right text-yellow-400 font-medium">${(mrr / 100).toFixed(2)}</td>
                                <td className="py-3 px-2 text-right text-purple-400">${(commission / 100).toFixed(2)}</td>
                                <td className="py-3 px-2 text-gray-500 text-xs">
                                  {row.last_event_at ? new Date(row.last_event_at).toLocaleDateString() : '—'}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                      {referralsRows.length === 0 && !referralsLoading && (
                        <div className="text-center py-8 text-gray-500">No referral activity in this window.</div>
                      )}
                    </div>

                    <div className="mt-4 p-3 bg-gray-800/50 rounded-lg text-xs text-gray-500">
                      <p><strong>💡 Setup:</strong> Add a partner via SQL — <code>insert into referral_partners (ref_code, display_name, channel, commission_pct) values (...);</code></p>
                      <p className="mt-1"><strong>🔗 Share link:</strong> <code>sqlquest.app/?ref=&lt;ref_code&gt;</code> — anonymous click + signup + conversion all auto-attributed.</p>
                    </div>
                  </>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// Every name each panel reads from the app (tests/admin-panel-bundle.test.js
// checks the app's bag carries all of them).
export const ADMIN_PANEL_NAMES = {
  auth: ['adminError', 'adminPassword', 'allUsers', 'authenticateAdmin', 'closeAdminPanel', 'deleteUser', 'exportAllUsers', 'exportUserData', 'isAdminAuthenticated', 'loadAllUsers', 'newPasswordForReset', 'resetUserPassword', 'selectedUserForReset', 'setAdminPassword', 'setNewPasswordForReset', 'setSelectedUserForReset', 'unlockUser'],
  main: ['adminChallenges', 'adminError', 'adminPassword', 'adminTab', 'allUsers', 'authenticateAdmin', 'challengeForm', 'closeAdminPanel', 'currentUser', 'deleteChallenge', 'deleteUser', 'duplicateChallenge', 'editingChallenge', 'exportAllUsers', 'exportChallenges', 'exportUserData', 'importChallenges', 'isAdminAuthenticated', 'loadAdminChallenges', 'loadAllUsers', 'loadReferrals', 'newPasswordForReset', 'openEditChallengeForm', 'openNewChallengeForm', 'referralsAuthed', 'referralsError', 'referralsLoading', 'referralsPassword', 'referralsRows', 'referralsSinceDays', 'referralsTotals', 'resetChallengeForm', 'resetUserPassword', 'saveChallengeForm', 'selectedUserForReset', 'setAdminError', 'setAdminPassword', 'setAdminTab', 'setChallengeForm', 'setEditingChallenge', 'setNewPasswordForReset', 'setReferralsPassword', 'setReferralsSinceDays', 'setSelectedUserForReset', 'setShowChallengeForm', 'showChallengeForm', 'unlockUser'],
};

export const adminPanelApi = { auth, main };

if (typeof window !== 'undefined') window.SQLQuestAdminPanel = adminPanelApi;
