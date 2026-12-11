import { Moon, CalendarDays, Calendar, Flame, Award, Trophy, Star, Sun, BookOpen, Feather, AlarmClock, Database, Activity, ShieldCheck, Target, Medal, Leaf, Cloud, Heart, User, Coffee, Smartphone, Thermometer, Lightbulb, Wind, Dumbbell, Bed, Droplets, Clock } from 'lucide-react';

export const VERSION = '1.1.0';

export const AVATARS = [
  { k: 'moon', l: 'Moon', i: Moon }, { k: 'sun', l: 'Sun', i: Sun }, { k: 'star', l: 'Star', i: Star }, { k: 'leaf', l: 'Leaf', i: Leaf },
  { k: 'feather', l: 'Feather', i: Feather }, { k: 'cloud', l: 'Cloud', i: Cloud }, { k: 'heart', l: 'Heart', i: Heart }, { k: 'user', l: 'Person', i: User }
];

export const WIDGETS = [
  { k: 'score', l: 'Last night' }, { k: 'timer', l: 'Sleep timer' }, { k: 'countdown', l: 'Bedtime countdown' },
  { k: 'stats', l: 'Key stats' }, { k: 'week', l: 'This week chart' }, { k: 'challenge', l: 'Daily challenge' },
  { k: 'actions', l: 'Quick actions' }, { k: 'tip', l: 'Tip of the day' }, { k: 'install', l: 'Install card' }
];

export const HOME_STATS = [
  { k: 'avg', l: 'Average sleep' }, { k: 'debt', l: 'Sleep debt' }, { k: 'streak', l: 'Streak' }, { k: 'cons', l: 'Consistency' },
  { k: 'bed', l: 'Average bedtime' }, { k: 'stab', l: 'Stability index' }, { k: 'longest', l: 'Longest streak' }, { k: 'score', l: 'Average score' }
];

export const WIND = ['Dim the lights', 'Put your phone on charge away from the bed', 'Set the room cool and dark', 'Prepare for tomorrow', 'Read or stretch for 10 minutes', 'Do a breathing exercise'];

export const TIPS = [
  { c: 'Routine', t: 'Keep one wake time', d: 'Waking at the same time every day, weekends included, anchors your body clock more than any other habit.', i: AlarmClock },
  { c: 'Routine', t: 'Build a wind-down hour', d: 'Keep the last hour before bed calm and dim. The wind-down checklist makes it automatic.', i: Moon },
  { c: 'Light', t: 'Get morning daylight', d: 'Ten minutes of outdoor light soon after waking helps you feel sleepy at the right time in the evening.', i: Sun },
  { c: 'Light', t: 'Dim screens at night', d: 'Bright screens late in the evening push your body clock later. Lower the brightness or put the phone away.', i: Smartphone },
  { c: 'Environment', t: 'Cool, dark and quiet', d: 'Most people sleep best in a room around 18 to 20 degrees Celsius with little light and noise.', i: Thermometer },
  { c: 'Environment', t: 'Keep the bed for sleep', d: 'If you cannot sleep after about 20 minutes, get up, do something calm in dim light and return when sleepy.', i: Bed },
  { c: 'Food', t: 'Watch the caffeine clock', d: 'Caffeine can stay in your system for six hours or more. Try to stop by early afternoon.', i: Coffee },
  { c: 'Food', t: 'Go easy on alcohol', d: 'Alcohol can make you drowsy but fragments sleep later in the night and lowers quality.', i: Droplets },
  { c: 'Food', t: 'Finish meals earlier', d: 'Large meals close to bedtime can disturb sleep. Aim to finish dinner two to three hours before bed.', i: Leaf },
  { c: 'Body', t: 'Move during the day', d: 'Regular exercise deepens sleep. Very intense workouts right before bed can have the opposite effect.', i: Dumbbell },
  { c: 'Mind', t: 'Park your worries', d: 'Write down tasks and worries before bed so your mind does not rehearse them in the dark.', i: BookOpen },
  { c: 'Mind', t: 'Breathe slowly', d: 'Slow breathing with a longer exhale calms the nervous system. Try the 4-7-8 pattern in Tools.', i: Wind },
  { c: 'Naps', t: 'Keep naps short and early', d: 'Naps of 20 to 30 minutes before mid afternoon refresh you without hurting night sleep.', i: Clock }
];

export const CHALLENGES = [
  { t: 'No caffeine after 2 PM today', i: Coffee },
  { t: 'Screens off 30 minutes before bed', i: Smartphone },
  { t: 'Go to bed within 15 minutes of your bedtime goal', i: Clock },
  { t: 'Get 10 minutes of daylight after waking', i: Sun },
  { t: 'Do the breathing exercise before bed', i: Wind },
  { t: 'Keep your bedroom cool tonight', i: Thermometer },
  { t: 'Move your body for 20 minutes', i: Dumbbell },
  { t: 'Write tomorrow\u2019s to do list before bed', i: BookOpen },
  { t: 'Finish dinner three hours before bed', i: Leaf },
  { t: 'Dim the lights an hour before bed', i: Lightbulb }
];

export const ACHIEVEMENTS = [
  { id: 'first', t: 'First night', d: 'Log your first night of sleep.', i: Moon, test: (c) => c.count >= 1 },
  { id: 'week', t: 'One week in', d: 'Log 7 nights.', i: CalendarDays, test: (c) => c.count >= 7 },
  { id: 'month', t: 'Month of data', d: 'Log 30 nights.', i: Calendar, test: (c) => c.count >= 30 },
  { id: 's3', t: 'On a roll', d: 'Reach a 3 night streak.', i: Flame, test: (c) => c.longest >= 3 },
  { id: 's7', t: 'Week streak', d: 'Reach a 7 night streak.', i: Award, test: (c) => c.longest >= 7 },
  { id: 's30', t: 'Unbroken month', d: 'Reach a 30 night streak.', i: Trophy, test: (c) => c.longest >= 30 },
  { id: 'h85', t: 'Healthy night', d: 'Score 85 or more on a night.', i: Star, test: (c) => c.best >= 85 },
  { id: 'h95', t: 'Near perfect', d: 'Score 95 or more on a night.', i: Medal, test: (c) => c.best >= 95 },
  { id: 'nap', t: 'Power nap', d: 'Log your first nap.', i: Sun, test: (c) => c.naps >= 1 },
  { id: 'dream', t: 'Dream keeper', d: 'Write your first dream journal entry.', i: BookOpen, test: (c) => c.dreams >= 1 },
  { id: 'dream10', t: 'Night storyteller', d: 'Write 10 dream journal entries.', i: Feather, test: (c) => c.dreams >= 10 },
  { id: 'ontime', t: 'Right on time', d: 'Go to bed within 30 minutes of your goal on 5 nights.', i: AlarmClock, test: (c) => c.onGoal >= 5 },
  { id: 'regular', t: 'Like clockwork', d: 'Reach a consistency score of 80 this week.', i: Activity, test: (c) => c.consistency >= 80 },
  { id: 'debt', t: 'Debt free week', d: 'Meet your goal on every night logged this week, with at least 5 nights.', i: ShieldCheck, test: (c) => c.debtFree },
  { id: 'chal', t: 'Challenger', d: 'Complete 5 daily challenges.', i: Target, test: (c) => c.challenges >= 5 },
  { id: 'backup', t: 'Safe keeper', d: 'Export your first backup.', i: Database, test: (c) => c.backedUp }
];

export const FAQ = [
  { q: 'Where is my data stored?', a: 'Only in this browser on this device, using local storage. Nothing is sent to a server. Export a backup regularly from Settings.' },
  { q: 'How is the sleep score calculated?', a: 'It adds five parts: duration (45 points), quality (25), time to fall asleep (10), interruptions (10) and bedtime match (10). The full breakdown is on the Insights page and in each record.' },
  { q: 'What do Healthy, Stable, Needs Improvement and Poor mean?', a: 'They are score bands: Healthy is 85 and above, Stable 70 to 84, Needs Improvement 50 to 69 and Poor below 50.' },
  { q: 'How is sleep debt worked out?', a: 'For each day with a logged night, any time short of your goal is added up. Days without a log are not counted.' },
  { q: 'What is a streak freeze?', a: 'You earn one freeze for every 7 nights you log and can hold up to 2. Use one on the Goals page to cover a missed night so your streak continues.' },
  { q: 'Do reminders work when the app is closed?', a: 'No. Reminders appear while the app is open. Web apps without a server cannot schedule alerts while closed.' },
  { q: 'Can I use it offline?', a: 'Yes. After the first visit the app works fully offline. Installing it adds it to your home screen.' },
  { q: 'How do I move my data to a new phone?', a: 'Export a JSON backup in Settings, copy the file to the new device and use Import backup there.' }
];

export const CHANGELOG = [
  { v: '1.1.0', d: 'December 2026', items: ['Insights with weekly, monthly and all time views, trend lines and a heatmap', 'Goals page with achievements, daily challenges and streak freezes', 'Sleep timer, bedtime countdown and smart suggested bedtime', 'Wind-down checklist, breathing guide and ambient sounds', 'Dream journal and sleep environment notes', 'Export, import, printable report and global search'] },
  { v: '1.0.0', d: 'December 2026', items: ['Sleep logging with custom pickers and automatic duration', 'Sleep score and status with clear explanations', 'History with search, filter, sort, edit and delete', 'Installable offline app with light and dark themes'] }
];
