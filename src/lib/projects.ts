import { storage } from './storage';
import { Client } from './clients';

export type ProjectStatus = 'planning' | 'in-progress' | 'on-hold' | 'completed' | 'cancelled';

export interface Project {
  id: string;
  companyId: string;
  clientId: string;
  name: string;
  code: string;
  startDate: string;
  endDate: string;
  budget: number;
  actualCosts: number;
  status: ProjectStatus;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

const PROJECTS_KEY = 'projects';

// Demo data
const demoProjects: Project[] = [
  {
    id: '1',
    companyId: '1',
    clientId: '1',
    name: 'Office Building Renovation',
    code: 'PRJ-001',
    startDate: new Date(2024, 0, 15).toISOString(),
    endDate: new Date(2024, 6, 30).toISOString(),
    budget: 250000,
    actualCosts: 180000,
    status: 'in-progress',
    description: 'Complete renovation of office building including HVAC and electrical systems',
    createdAt: new Date(2024, 0, 10).toISOString(),
    updatedAt: new Date(2024, 0, 10).toISOString()
  },
  {
    id: '2',
    companyId: '1',
    clientId: '2',
    name: 'Retail Space Construction',
    code: 'PRJ-002',
    startDate: new Date(2024, 2, 1).toISOString(),
    endDate: new Date(2024, 8, 30).toISOString(),
    budget: 500000,
    actualCosts: 320000,
    status: 'in-progress',
    description: 'New retail space construction in downtown area',
    createdAt: new Date(2024, 1, 25).toISOString(),
    updatedAt: new Date(2024, 1, 25).toISOString()
  },
  {
    id: '3',
    companyId: '1',
    clientId: '3',
    name: 'Home Kitchen Remodel',
    code: 'PRJ-003',
    startDate: new Date(2024, 3, 1).toISOString(),
    endDate: new Date(2024, 4, 15).toISOString(),
    budget: 45000,
    actualCosts: 45000,
    status: 'completed',
    description: 'Full kitchen renovation with custom cabinets',
    createdAt: new Date(2024, 2, 28).toISOString(),
    updatedAt: new Date(2024, 4, 15).toISOString()
  },
  {
    id: '4',
    companyId: '1',
    clientId: '4',
    name: 'Bathroom Addition',
    code: 'PRJ-004',
    startDate: new Date(2024, 5, 1).toISOString(),
    endDate: new Date(2024, 7, 30).toISOString(),
    budget: 35000,
    actualCosts: 12000,
    status: 'in-progress',
    description: 'Adding new bathroom to existing home',
    createdAt: new Date(2024, 4, 20).toISOString(),
    updatedAt: new Date(2024, 4, 20).toISOString()
  }
];

// Initialize demo data
if (!storage.get(PROJECTS_KEY)) {
  storage.set(PROJECTS_KEY, demoProjects);
}

export const projectsService = {
  getAll: (): Project[] => {
    return storage.get<Project[]>(PROJECTS_KEY) || [];
  },

  getById: (id: string): Project | null => {
    const projects = projectsService.getAll();
    return projects.find(p => p.id === id) || null;
  },

  getByClientId: (clientId: string): Project[] => {
    const projects = projectsService.getAll();
    return projects.filter(p => p.clientId === clientId);
  },

  create: (projectData: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>): Project => {
    const projects = projectsService.getAll();
    const newProject: Project = {
      ...projectData,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    projects.push(newProject);
    storage.set(PROJECTS_KEY, projects);
    return newProject;
  },

  update: (id: string, projectData: Partial<Project>): Project | null => {
    const projects = projectsService.getAll();
    const index = projects.findIndex(p => p.id === id);
    
    if (index === -1) return null;
    
    projects[index] = {
      ...projects[index],
      ...projectData,
      id,
      updatedAt: new Date().toISOString()
    };
    
    storage.set(PROJECTS_KEY, projects);
    return projects[index];
  },

  delete: (id: string): boolean => {
    const projects = projectsService.getAll();
    const filtered = projects.filter(p => p.id !== id);
    
    if (filtered.length === projects.length) return false;
    
    storage.set(PROJECTS_KEY, filtered);
    return true;
  },

  search: (query: string): Project[] => {
    const projects = projectsService.getAll();
    const lowerQuery = query.toLowerCase();
    
    return projects.filter(p => 
      p.name.toLowerCase().includes(lowerQuery) ||
      p.code.toLowerCase().includes(lowerQuery) ||
      p.description?.toLowerCase().includes(lowerQuery)
    );
  },

  getBudgetStats: () => {
    const projects = projectsService.getAll();
    const activeProjects = projects.filter(p => p.status === 'in-progress');
    
    const totalBudget = activeProjects.reduce((sum, p) => sum + p.budget, 0);
    const totalActual = activeProjects.reduce((sum, p) => sum + p.actualCosts, 0);
    const totalRemaining = totalBudget - totalActual;
    
    return {
      totalBudget,
      totalActual,
      totalRemaining,
      utilizationRate: totalBudget > 0 ? (totalActual / totalBudget) * 100 : 0
    };
  }
};
