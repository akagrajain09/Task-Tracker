




import 'dotenv/config';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import User from './models/User.js';
import Project from './models/Project.js';
import Task from './models/Task.js';
import Activity from './models/Activity.js';
import { STATUS_LABELS } from './services/taskStatus.js';
import { DAY, startOfToday } from './utils/dates.js';

if (!process.argv.includes('--reset')) {
  console.error('This deletes all data first. Run it as: npm run seed -- --reset');
  process.exit(1);
}

const DEMO_PASSWORD = 'demo1234';

const USERS = [
  { key: 'priya', name: 'Priya Sharma', email: 'manager@demo.com', role: 'manager' },
  { key: 'arjun', name: 'Arjun Mehta', email: 'arjun@demo.com', role: 'manager' },
  { key: 'neha', name: 'Neha Verma', email: 'member@demo.com', role: 'member' },
  { key: 'rahul', name: 'Rahul Gupta', email: 'rahul@demo.com', role: 'member' },
  { key: 'sara', name: 'Sara Khan', email: 'sara@demo.com', role: 'member' },
  { key: 'vikram', name: 'Vikram Rao', email: 'vikram@demo.com', role: 'member' },
];

const PROJECTS = [
  {
    key: 'WEB', name: 'Acme Corp website redesign', owner: 'priya',
    members: ['neha', 'rahul', 'sara'],
    description: 'New marketing site for Acme Corp: design, build and launch by mid-December.',
  },
  {
    key: 'APP', name: 'FreshCart mobile app', owner: 'arjun',
    members: ['neha', 'vikram'],
    description: 'Grocery ordering app for FreshCart, iOS and Android.',
  },
  {
    key: 'SEO', name: 'Lumen Clinics SEO retainer', owner: 'priya',
    members: ['sara', 'rahul'],
    description: 'Monthly SEO and content retainer.',
  },
  {
    key: 'ERP', name: 'Bharat Steel ERP migration', owner: 'arjun',
    members: ['vikram', 'rahul', 'neha'],
    description: 'Move inventory and billing data from the old ERP to the new one.',
  },
  {
    key: 'OLD', name: 'Zenith brochure site (finished)', owner: 'priya',
    members: ['sara'], archived: true,
    description: 'Delivered in September. Archived so it stays out of the default views.',
  },
];



const TASKS = [
  
  { p: 'WEB', ref: 'brief', title: 'Collect brand guidelines and content brief', priority: 'high', status: 'done', done: -48, created: -55, who: ['neha'] },
  { p: 'WEB', ref: 'sitemap', title: 'Agree sitemap with client', priority: 'high', status: 'done', done: -40, created: -50, who: ['sara'] },
  { p: 'WEB', ref: 'wire', title: 'Wireframes for home, services and contact', priority: 'medium', status: 'done', done: -33, created: -45, who: ['sara'] },
  { p: 'WEB', ref: 'design', title: 'Homepage visual design', priority: 'high', status: 'in_review', due: -2, created: -30, who: ['sara'], blockedBy: ['wire'] },
  { p: 'WEB', ref: 'build', title: 'Build homepage', description: 'Responsive, matches the approved design.', priority: 'high', status: 'in_progress', due: 4, created: -20, who: ['neha', 'rahul'], blockedBy: ['design'] },
  { p: 'WEB', ref: 'cms', title: 'Set up CMS and content types', priority: 'medium', status: 'done', done: -12, created: -25, who: ['rahul'] },
  { p: 'WEB', ref: 'copy', title: 'Write services page copy', priority: 'medium', status: 'blocked', blockedFrom: 'in_progress', due: -5, created: -18, who: ['neha'], comment: 'Waiting on the client to confirm which services to list.' },
  { p: 'WEB', ref: 'forms', title: 'Contact form with spam protection', priority: 'low', status: 'backlog', due: 9, created: -10, who: [] },
  { p: 'WEB', ref: 'launch', title: 'Launch checklist and DNS switch', priority: 'urgent', status: 'backlog', due: 16, created: -8, who: ['rahul'], blockedBy: ['build', 'copy'] },
  { p: 'WEB', ref: 'analytics', title: 'Add analytics and cookie banner', priority: 'low', status: 'backlog', created: -6, who: [] },

  
  { p: 'APP', ref: 'auth', title: 'Login with OTP', priority: 'urgent', status: 'done', done: -26, created: -40, who: ['vikram'] },
  { p: 'APP', ref: 'catalog', title: 'Product catalogue screens', priority: 'high', status: 'done', done: -19, created: -35, who: ['neha'] },
  { p: 'APP', ref: 'cart', title: 'Cart and checkout flow', priority: 'urgent', status: 'in_progress', due: -3, created: -22, who: ['vikram', 'neha'], blockedBy: ['catalog'], comment: 'Payment gateway sandbox keys arrived, starting integration.' },
  { p: 'APP', ref: 'push', title: 'Push notifications for order status', priority: 'medium', status: 'in_review', due: 2, created: -15, who: ['vikram'] },
  { p: 'APP', ref: 'store', title: 'Play Store and App Store listings', priority: 'medium', status: 'backlog', due: 20, created: -5, who: [], blockedBy: ['cart'] },
  { p: 'APP', ref: 'crash', title: 'Fix crash on Android 12 when camera opens', priority: 'high', status: 'done', done: 0, created: -9, who: ['vikram'] },

  
  { p: 'SEO', ref: 'audit', title: 'Technical SEO audit', priority: 'high', status: 'done', done: -52, created: -56, who: ['rahul'] },
  { p: 'SEO', ref: 'kw', title: 'Keyword research for 3 clinic locations', priority: 'medium', status: 'done', done: -38, created: -50, who: ['sara'] },
  { p: 'SEO', ref: 'blog1', title: 'Blog post: choosing a dermatologist', priority: 'low', status: 'done', done: -24, created: -30, who: ['sara'] },
  { p: 'SEO', ref: 'blog2', title: 'Blog post: skincare in winter', priority: 'low', status: 'done', done: -10, created: -16, who: ['sara'] },
  { p: 'SEO', ref: 'gmb', title: 'Update Google Business profiles', priority: 'medium', status: 'in_progress', due: -1, created: -7, who: ['rahul'] },
  { p: 'SEO', ref: 'report', title: 'November performance report', priority: 'high', status: 'backlog', due: 0, created: -3, who: ['sara', 'rahul'] },
  { p: 'SEO', ref: 'blog3', title: 'Blog post: laser treatment FAQ', priority: 'low', status: 'backlog', due: 12, created: -2, who: [] },

  
  { p: 'ERP', ref: 'map', title: 'Map old inventory fields to new schema', priority: 'high', status: 'done', done: -44, created: -54, who: ['vikram'] },
  { p: 'ERP', ref: 'script', title: 'Write inventory migration script', priority: 'high', status: 'done', done: -17, created: -42, who: ['vikram', 'rahul'], blockedBy: ['map'] },
  { p: 'ERP', ref: 'dry', title: 'Dry run on a copy of production data', priority: 'urgent', status: 'in_review', due: -8, created: -14, who: ['vikram'], blockedBy: ['script'], comment: 'Dry run finished, 312 rows failed on unit conversion. Reviewing.' },
  { p: 'ERP', ref: 'billing', title: 'Migrate billing history', priority: 'high', status: 'blocked', blockedFrom: 'in_progress', due: 6, created: -12, who: ['vikram'], blockedBy: ['dry'] },
  { p: 'ERP', ref: 'train', title: 'Train warehouse staff on the new screens', priority: 'medium', status: 'backlog', due: 25, created: -4, who: ['neha'] },
  { p: 'ERP', ref: 'signoff', title: 'Client sign-off on migrated data', priority: 'high', status: 'backlog', due: 30, created: -4, who: [], blockedBy: ['billing'] },

  
  { p: 'OLD', ref: 'zprint', title: 'Print-ready PDF of the brochure', priority: 'medium', status: 'done', done: -70, created: -90, who: ['sara'] },
  { p: 'OLD', ref: 'zfix', title: 'Fix typo on pricing page', priority: 'low', status: 'backlog', due: -60, created: -75, who: ['sara'] },
];


const PATH = {
  backlog: ['backlog'],
  in_progress: ['backlog', 'in_progress'],
  in_review: ['backlog', 'in_progress', 'in_review'],
  done: ['backlog', 'in_progress', 'in_review', 'done'],
};

const today = startOfToday();
const at = (days, hour = 10) => new Date(today.getTime() + days * DAY + hour * 60 * 60 * 1000);
const dayString = (date) => date.toISOString().slice(0, 10);


const doneAt = (days) => (days === 0 ? new Date(Date.now() - 60000) : at(days, 16));

async function seed() {
  await connectDB(process.env.MONGODB_URI);
  
  await Promise.all([
    User.deleteMany({}),
    Project.deleteMany({}),
    Task.deleteMany({}),
    Activity.collection.deleteMany({}),
  ]);

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
  const users = {};
  for (const u of USERS) users[u.key] = await User.create({ ...u, passwordHash });

  const projects = {};
  for (const p of PROJECTS) {
    projects[p.key] = await Project.create({
      ...p,
      owner: users[p.owner]._id,
      members: p.members.map((m) => users[m]._id),
    });
  }

  
  const tasks = {};
  for (const t of TASKS) {
    const project = projects[t.p];
    tasks[t.ref] = await Task.create({
      project: project._id,
      title: t.title,
      description: t.description || '',
      priority: t.priority,
      status: t.status,
      blockedFrom: t.blockedFrom || null,
      dueDate: t.due === undefined ? null : at(t.due, 0),
      completedAt: t.done === undefined ? null : doneAt(t.done),
      assignees: t.who.map((w) => users[w]._id),
      createdBy: project.owner,
    });
  }

  
  const activities = [];
  for (const t of TASKS) {
    const task = tasks[t.ref];
    const project = projects[t.p];
    const owner = project.owner;
    const worker = t.who.length ? users[t.who[0]]._id : owner;
    const created = at(t.created, 9);
    const end = t.done !== undefined ? doneAt(t.done) : at(-1, 15);
    const log = (time, data) =>
      activities.push({ task: task._id, project: project._id, createdAt: time, ...data });

    log(created, { type: 'created', actor: owner });
    t.who.forEach((w, i) =>
      log(new Date(created.getTime() + (i + 1) * 60000), { type: 'assigned', actor: owner, user: users[w]._id })
    );
    if (t.due !== undefined) {
      log(new Date(created.getTime() + 5 * 60000), {
        type: 'field_change', actor: owner, field: 'dueDate', from: null, to: dayString(at(t.due, 0)),
      });
    }

    
    const path = t.status === 'blocked' ? [...PATH[t.blockedFrom], 'blocked'] : PATH[t.status];
    
    const step = (end - created) / Math.max(1, path.length - 1);
    for (let i = 1; i < path.length; i++) {
      log(new Date(created.getTime() + step * i), {
        type: 'field_change', actor: worker, field: 'status',
        from: STATUS_LABELS[path[i - 1]], to: STATUS_LABELS[path[i]],
      });
    }
    if (t.comment) log(new Date(end.getTime() - 30 * 60000), { type: 'comment', actor: worker, text: t.comment });

    const blockedBy = (t.blockedBy || []).map((ref) => tasks[ref]._id);
    
    await Task.collection.updateOne(
      { _id: task._id },
      { $set: { blockedBy, createdAt: created, updatedAt: end } }
    );
  }
  
  await Activity.collection.insertMany(activities);

  console.log(`Seeded ${USERS.length} users, ${PROJECTS.length} projects, ${TASKS.length} tasks, ${activities.length} timeline entries.`);
  console.log(`Every demo account uses the password "${DEMO_PASSWORD}":`);
  for (const u of USERS) console.log(`  ${u.role.padEnd(8)} ${u.email}`);
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
