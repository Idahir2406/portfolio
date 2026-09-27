import type { ContentProvider, Portfolio } from '../types';
import { site } from '@data/site';
import { stats } from '@data/stats';
import { about, codeStack } from '@data/about';
import { work, projects } from '@data/projects';
import { experienceSection, experience } from '@data/experience';
import { stackSection, stackRows, capabilities } from '@data/stack';
import { contact } from '@data/contact';

const byOrder = <T extends { order: number }>(a: T, b: T) => a.order - b.order;

/** Proveedor por defecto: lee los archivos tipados de src/data */
export const localProvider: ContentProvider = {
  name: 'local',
  async getPortfolio(): Promise<Portfolio> {
    return {
      site,
      stats,
      about,
      codeStack,
      work,
      projects: [...projects].sort(byOrder),
      experienceSection,
      experience: [...experience].sort(byOrder),
      stackSection,
      stackRows,
      capabilities,
      contact,
    };
  },
};
