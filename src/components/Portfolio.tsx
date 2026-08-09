import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Tag, Layers, CheckCircle, Download } from 'lucide-react';
import { Project, ThemeColor } from '../types';
import { themeMap } from '../utils/theme';
import { handlePlayStoreRedirect } from '../utils/playstore';

interface PortfolioProps {
  projects: Project[];
  themeColor: ThemeColor;
  onSelectProject?: (title: string) => void;
}

export const Portfolio: React.FC<PortfolioProps> = ({
  projects,
  themeColor,
  onSelectProject,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('Todos');
  const [activeProjectModal, setActiveProjectModal] = useState<Project | null>(null);

  const theme = themeMap[themeColor];

  const categories = ['Todos', 'Aplicações Web', 'Lojas Virtuais', 'Landing Pages', 'Identidade Visual'];

  const filteredProjects = selectedCategory === 'Todos'
    ? projects
    : projects.filter(p => p.category === selectedCategory);

  return (
    <section id="portfolio" className="py-20 md:py-28 bg-slate-50 dark:bg-slate-950 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300">
            <Sparkles className={`w-3.5 h-3.5 ${theme.textPrimary}`} />
            <span>Casos de Sucesso</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Projetos Recentes que Geraram Resultados
          </h2>
          <p className="text-slate-600 dark:text-slate-300 text-base sm:text-lg">
            Navegue por nosso portfólio de projetos desenvolvidos com rigor técnico, design inovador e foco absoluto em conversão.
          </p>
        </div>

        {/* Category Filter Pills */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-2" id="portfolio-category-filters">
          {categories.map((category) => {
            const isActive = selectedCategory === category;
            return (
              <button
                key={category}
                id={`filter-btn-${category.toLowerCase().replace(/\s+/g, '-')}`}
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 cursor-pointer ${
                  isActive
                    ? `${theme.primary} shadow-md`
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Projects Grid */}
        <motion.div
          layout
          className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
          id="portfolio-grid"
        >
          <AnimatePresence>
            {filteredProjects.map((project) => (
              <motion.div
                key={project.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.3 }}
                className="bg-white dark:bg-slate-900 rounded-2xl overflow-hidden border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-xl transition-all duration-300 group flex flex-col justify-between"
              >
                <div>
                  {/* Image Container */}
                  <div className="relative aspect-[16/10] overflow-hidden bg-slate-100 dark:bg-slate-800">
                    <img
                      src={project.image}
                      alt={project.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute top-3 left-3">
                      <span className="text-xs font-semibold px-3 py-1 rounded-full bg-slate-900/80 text-white backdrop-blur-md">
                        {project.category}
                      </span>
                    </div>

                    {/* Metric overlay if present */}
                    {project.metrics && (
                      <div className="absolute bottom-3 right-3 bg-emerald-950/90 text-emerald-300 border border-emerald-500/30 text-xs font-bold px-3 py-1 rounded-lg backdrop-blur-md flex items-center gap-1">
                        <CheckCircle className="w-3.5 h-3.5" />
                        <span>{project.metrics}</span>
                      </div>
                    )}
                  </div>

                  {/* Body Content */}
                  <div className="p-6 space-y-3">
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                      {project.title}
                    </h3>
                    <p className="text-slate-600 dark:text-slate-300 text-sm line-clamp-2">
                      {project.description}
                    </p>

                    {/* Tags */}
                    <div className="flex flex-wrap gap-1.5 pt-2">
                      {project.tags.map((tag, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                        >
                          <Tag className="w-3 h-3" />
                          <span>{tag}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Footer Action */}
                <div className="px-6 pb-6 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <button
                    id={`btn-project-details-${project.id}`}
                    onClick={() => setActiveProjectModal(project)}
                    className="text-xs font-bold text-slate-700 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    <span>Ver Detalhes</span>
                    <Layers className="w-3.5 h-3.5" />
                  </button>

                  <button
                    id={`btn-project-cta-${project.id}`}
                    onClick={handlePlayStoreRedirect}
                    className={`text-xs font-bold uppercase tracking-wider px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer ${theme.textPrimary}`}
                  >
                    Baixar App
                  </button>
                </div>

              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

      </div>

      {/* Project Detail Modal */}
      {activeProjectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in" id="project-modal-overlay">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 dark:border-slate-800 relative space-y-6 max-h-[90vh] overflow-y-auto">
            
            <div className="relative rounded-xl overflow-hidden aspect-[16/9]">
              <img src={activeProjectModal.image} alt={activeProjectModal.title} className="w-full h-full object-cover" />
              <div className="absolute top-3 left-3">
                <span className="text-xs font-semibold px-3 py-1 rounded-full bg-slate-900/80 text-white backdrop-blur-md">
                  {activeProjectModal.category}
                </span>
              </div>
            </div>

            <div>
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
                {activeProjectModal.title}
              </h3>
              <p className="text-slate-600 dark:text-slate-300 mt-2 text-base leading-relaxed">
                {activeProjectModal.description}
              </p>
            </div>

            {activeProjectModal.metrics && (
              <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/50 flex items-center gap-3">
                <CheckCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <span className="text-sm font-semibold text-emerald-800 dark:text-emerald-300">
                  Métrica Principal: {activeProjectModal.metrics}
                </span>
              </div>
            )}

            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Recursos Destaque:</h4>
              <div className="flex flex-wrap gap-2">
                {activeProjectModal.tags.map((tag, i) => (
                  <span key={i} className="px-3 py-1 text-xs font-semibold rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3">
              <button
                id="btn-close-project-modal"
                onClick={() => setActiveProjectModal(null)}
                className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Fechar
              </button>
              <button
                id="btn-want-similar-project"
                onClick={() => {
                  setActiveProjectModal(null);
                  handlePlayStoreRedirect();
                }}
                className={`px-6 py-2 rounded-xl text-sm font-bold uppercase tracking-wider flex items-center gap-2 cursor-pointer ${theme.primary}`}
              >
                <span>Baixar na Play Store</span>
                <Download className="w-4 h-4" />
              </button>
            </div>

          </div>
        </div>
      )}
    </section>
  );
};
