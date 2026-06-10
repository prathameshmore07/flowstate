import { toCardId, toColumnId, toTagId } from './id';

const INITIAL_CREATED_AT = 1_735_689_600_000;

const INITIAL_TAGS = [
  { id: 'tag_1', label: 'Frontend', color: '#14B8A6' },
  { id: 'tag_2', label: 'Backend', color: '#8B5CF6' },
];
const PLAN_DATA = {
  FREE: {
    projects: [
      { id: 'proj_f1', name: 'Portfolio Website', color: '#14B8A6' },
      { id: 'proj_f2', name: 'DSA Practice', color: '#8B5CF6' }
    ],
    columns: [
      { id: 'col_f1', title: 'Backlog', color: '#71717a' },
      { id: 'col_f2', title: 'In Progress', color: '#3b82f6' },
      { id: 'col_f3', title: 'Done', color: '#22c55e' }
    ],
    cards: [
      { id: 'card_f1', title: 'Build Hero Section', columnId: 'col_f2', projectId: 'proj_f1', tagIds: ['tag_1'], priority: 'high', assigneeId: '__OWNER__' },
      { id: 'card_f2', title: 'Add Resume Download', columnId: 'col_f1', projectId: 'proj_f1', tagIds: ['tag_1'], priority: 'medium', assigneeId: '__OWNER__' },
      { id: 'card_f3', title: 'Deploy Portfolio', columnId: 'col_f1', projectId: 'proj_f1', tagIds: [], priority: 'urgent', assigneeId: '__OWNER__' },
      { id: 'card_f4', title: 'Solve Graph Problems', columnId: 'col_f2', projectId: 'proj_f2', tagIds: ['tag_2'], priority: 'high', assigneeId: '__OWNER__' },
      { id: 'card_f5', title: 'Practice Dynamic Programming', columnId: 'col_f1', projectId: 'proj_f2', tagIds: ['tag_2'], priority: 'medium', assigneeId: '__OWNER__' },
      { id: 'card_f6', title: 'Setup Tailwind CSS', columnId: 'col_f3', projectId: 'proj_f1', tagIds: ['tag_1'], priority: 'high', assigneeId: '__OWNER__' },
      { id: 'card_f7', title: 'Design Figma Mockups', columnId: 'col_f3', projectId: 'proj_f1', tagIds: [], priority: 'low', assigneeId: '__OWNER__' },
      { id: 'card_f8', title: 'Learn Dijkstra Algorithm', columnId: 'col_f3', projectId: 'proj_f2', tagIds: ['tag_2'], priority: 'medium', assigneeId: '__OWNER__' }
    ]
  },
  PREMIUM: {
    projects: [
      { id: 'proj_p1', name: 'Customer Dashboard', color: '#3B82F6' },
      { id: 'proj_p2', name: 'Mobile App', color: '#8B5CF6' },
      { id: 'proj_p3', name: 'API Service', color: '#F59E0B' }
    ],
    columns: [
      { id: 'col_p1', title: 'Backlog', color: '#71717a' },
      { id: 'col_p2', title: 'Todo', color: '#d4d4d8' },
      { id: 'col_p3', title: 'In Progress', color: '#3b82f6' },
      { id: 'col_p4', title: 'Review', color: '#f59e0b' },
      { id: 'col_p5', title: 'Done', color: '#22c55e' }
    ],
    cards: Array.from({ length: 20 }, (_, i) => {
      const pId = i % 3 === 0 ? 'proj_p1' : i % 3 === 1 ? 'proj_p2' : 'proj_p3';
      const cId = `col_p${(i % 5) + 1}`;
      const priorities = ['urgent', 'high', 'medium', 'low'];
      const assignees = ['mem_p1', 'mem_p2', 'mem_p3'];
      const titles = ['Authentication', 'Dashboard Analytics', 'User Profile', 'Push Notifications', 'Payment Integration', 'Bug Fixes', 'Reporting Module', 'Database Migration', 'UI Polish', 'App Store Submission'];
      return {
        id: `card_p${i}`,
        title: titles[i % titles.length] + ` - Part ${Math.floor(i/10) + 1}`,
        columnId: cId,
        projectId: pId,
        tagIds: i % 2 === 0 ? ['tag_1'] : ['tag_2'],
        priority: priorities[i % 4],
        assigneeId: assignees[i % 3]
      };
    })
  },
  PRO: {
    projects: [
      { id: 'proj_pr1', name: 'Frontend Platform', color: '#EF4444' },
      { id: 'proj_pr2', name: 'Backend Platform', color: '#3B82F6' },
      { id: 'proj_pr3', name: 'Mobile Platform', color: '#8B5CF6' },
      { id: 'proj_pr4', name: 'DevOps', color: '#10B981' },
      { id: 'proj_pr5', name: 'AI Services', color: '#F59E0B' },
      { id: 'proj_pr6', name: 'Internal Tools', color: '#6B7280' }
    ],
    columns: [
      { id: 'col_pr1', title: 'Backlog', color: '#71717a' },
      { id: 'col_pr2', title: 'Planned', color: '#d4d4d8' },
      { id: 'col_pr3', title: 'Todo', color: '#94a3b8' },
      { id: 'col_pr4', title: 'In Progress', color: '#3b82f6' },
      { id: 'col_pr5', title: 'QA', color: '#f59e0b' },
      { id: 'col_pr6', title: 'Review', color: '#8b5cf6' },
      { id: 'col_pr7', title: 'Staging', color: '#14b8a6' },
      { id: 'col_pr8', title: 'Done', color: '#22c55e' }
    ],
    cards: Array.from({ length: 50 }, (_, i) => {
      const pId = `proj_pr${(i % 6) + 1}`;
      const cId = `col_pr${(i % 8) + 1}`;
      const priorities = ['urgent', 'high', 'medium', 'low'];
      const assignees = ['mem_pr1', 'mem_pr2', 'mem_pr3', 'mem_pr4', 'mem_pr5', 'mem_pr6', 'mem_pr7'];
      const titles = ['OAuth Migration', 'Kubernetes Deployment', 'AI Recommendation Engine', 'Payment Microservice', 'Database Sharding', 'Analytics Dashboard', 'Mobile Redesign', 'CI/CD Rebuild', 'Security Audit', 'Performance Optimization', 'GraphQL Gateway', 'Rate Limiting'];
      return {
        id: `card_pr${i}`,
        title: titles[i % titles.length] + ` - Ticket #${1000 + i}`,
        columnId: cId,
        projectId: pId,
        tagIds: i % 3 === 0 ? ['tag_1'] : i % 3 === 1 ? ['tag_2'] : [],
        priority: priorities[i % 4],
        assigneeId: assignees[i % 7]
      };
    })
  }
};

export function createInitialBoard(isEmpty = false, owner = null) {
  const planData = owner && PLAN_DATA[owner.plan] ? PLAN_DATA[owner.plan] : PLAN_DATA.FREE;
  const initialCards = isEmpty ? [] : planData.cards;
  const initialColumns = planData.columns;
  const initialProjects = planData.projects;

  const cards = isEmpty ? {} : initialCards.reduce((accumulator, draft, index) => {
    accumulator[draft.id] = {
      id: draft.id,
      columnId: draft.columnId,
      title: draft.title,
      description: '',
      tagIds: draft.tagIds,
      priority: draft.priority,
      projectId: draft.projectId,
      assigneeId: draft.assigneeId === '__OWNER__' ? (owner ? owner.id : null) : draft.assigneeId,
      createdAt: INITIAL_CREATED_AT + index,
      updatedAt: INITIAL_CREATED_AT + index,
    };
    return accumulator;
  }, {});

  const columns = initialColumns.reduce((accumulator, column) => {
    accumulator[column.id] = {
      ...column,
      cardIds: isEmpty ? [] : initialCards.filter((card) => card.columnId === column.id).map(
        (card) => card.id,
      ),
    };
    return accumulator;
  }, {});

  const tags = INITIAL_TAGS.reduce((accumulator, tag) => {
    accumulator[tag.id] = tag;
    return accumulator;
  }, {});

  const projects = initialProjects.reduce((acc, proj) => {
    acc[proj.id] = proj;
    return acc;
  }, {});

  return {
    id: 'flowstate-board',
    name: 'Sprint Board',
    columnOrder: initialColumns.map((column) => column.id),
    projectOrder: initialProjects.map((proj) => proj.id),
    severityOrder: ['urgent', 'high', 'medium', 'low'],
    memberOrder: owner ? (
      owner.plan === 'FREE' ? [owner.id] :
      owner.plan === 'PREMIUM' ? [owner.id, 'mem_p1', 'mem_p2', 'mem_p3'] :
      owner.plan === 'PRO' ? [owner.id, 'mem_pr1', 'mem_pr2', 'mem_pr3'] :
      [owner.id]
    ) : [],
    columns,
    cards,
    tags,
    projects,
    severities: {
      urgent: { id: 'urgent', name: 'Urgent', color: '#ef4444' },
      high: { id: 'high', name: 'High', color: '#f59e0b' },
      medium: { id: 'medium', name: 'Medium', color: '#8b5cf6' },
      low: { id: 'low', name: 'Low', color: '#3b82f6' }
    },
    members: owner ? {
      [owner.id]: {
        id: owner.id,
        name: owner.name,
        email: owner.email,
        avatar: owner.avatar,
        role: 'Owner'
      },
      ...(!isEmpty && owner.plan === 'PREMIUM' ? {
        'mem_p1': { id: 'mem_p1', name: 'Sneha', email: 'sneha@dummy.com', role: 'Member', color: '#8B5CF6', avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Sneha' },
        'mem_p2': { id: 'mem_p2', name: 'Akash', email: 'akash@dummy.com', role: 'Member', color: '#F59E0B', avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Akash' },
        'mem_p3': { id: 'mem_p3', name: 'Neha', email: 'neha@dummy.com', role: 'Member', color: '#14B8A6', avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Neha' }
      } : {}),
      ...(!isEmpty && owner.plan === 'PRO' ? {
        'mem_pr1': { id: 'mem_pr1', name: 'Gaurav', email: 'gaurav@dummy.com', role: 'Member', color: '#EF4444', avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Gaurav' },
        'mem_pr2': { id: 'mem_pr2', name: 'Sneha', email: 'sneha@dummy.com', role: 'Member', color: '#3B82F6', avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Sneha2' },
        'mem_pr3': { id: 'mem_pr3', name: 'Rahul', email: 'rahul@dummy.com', role: 'Member', color: '#10B981', avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Rahul2' },
        'mem_pr4': { id: 'mem_pr4', name: 'Akash', email: 'akash@dummy.com', role: 'Member', color: '#F59E0B', avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Akash2' },
        'mem_pr5': { id: 'mem_pr5', name: 'Neha', email: 'neha@dummy.com', role: 'Member', color: '#8B5CF6', avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Neha2' },
        'mem_pr6': { id: 'mem_pr6', name: 'Amit', email: 'amit@dummy.com', role: 'Member', color: '#14B8A6', avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Amit' },
        'mem_pr7': { id: 'mem_pr7', name: 'Priya', email: 'priya@dummy.com', role: 'Member', color: '#EC4899', avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Priya' }
      } : {})
    } : {},
    createdAt: INITIAL_CREATED_AT,
    updatedAt: INITIAL_CREATED_AT,
  };
}
