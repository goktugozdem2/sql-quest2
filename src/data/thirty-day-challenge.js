// 30-Day SQL Mastery Challenge Curriculum
window.thirtyDayChallenge = {
  title: "Master SQL 30-Day Challenge",
  description: "Transform from SQL beginner to expert in 30 days with our structured curriculum",
  
  weeks: [
    {
      id: 1,
      title: "SQL for Data Analysis",
      subtitle: "Days 1-7: Fundamentals",
      color: "from-blue-500 to-cyan-500",
      icon: "📊"
    },
    {
      id: 2,
      title: "Intermediate SQL",
      subtitle: "Days 8-14: Level Up",
      color: "from-green-500 to-emerald-500",
      icon: "📈"
    },
    {
      id: 3,
      title: "Advanced SQL",
      subtitle: "Days 15-21: Pro Skills",
      color: "from-purple-500 to-pink-500",
      icon: "🚀"
    },
    {
      id: 4,
      title: "SQL for Data Analysis",
      subtitle: "Days 22-28: Analytics",
      color: "from-orange-500 to-red-500",
      icon: "🔬"
    },
    {
      id: 5,
      title: "Best Practices",
      subtitle: "Days 29-30: Mastery",
      color: "from-yellow-500 to-amber-500",
      icon: "🏆"
    }
  ],
  
  // No `days` here (removed 2026-12-09). The 30-Day screen reads
  // window.sqlChallenge30Days first (thirty-day-complete-1.js / -2.js, five
  // questions a day); its fallback to this object only ever reached `weeks`
  // and `rewards`, which sqlChallenge30Days lacks. The 30-day list that sat
  // here was never shown and cost ~14 kB of data.js gzipped.
  // tests/thirty-day-data.test.js pins all three facts.

  // Rewards for completing milestones
  rewards: {
    daily: 25, // Base XP per day
    weekComplete: 100, // Bonus for completing a week
    perfectDay: 10, // Bonus for no hints used
    challengeComplete: 500, // Completing all 30 days
    speedBonus: 50 // Completing ahead of schedule
  }
};
