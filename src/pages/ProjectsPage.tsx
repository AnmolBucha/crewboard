import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Plus, Search, FolderKanban, Users, CheckSquare, Sparkles } from 'lucide-react';
import { useProjects } from '../contexts/ProjectContext';
import CreateProjectModal from '../components/projects/CreateProjectModal';
import type { ProjectWithMeta } from '../lib/database.types';

function ProjectCard({ project, index }: { project: ProjectWithMeta; index: number }) {
  const pct =
    project.task_count > 0
      ? Math.round((project.completed_count / project.task_count) * 100)
      : 0;

  return (
    <Link to={`/projects/${project.id}`}>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.04 }}
        whileHover={{ y: -3 }}
        className="group rounded-2xl border border-[rgb(var(--theme-border))] bg-[rgb(var(--theme-card))] p-5 shadow-sm transition-all hover:shadow-md hover:border-[rgb(var(--theme-primary))]/20"
      >
        <div className="mb-4 flex items-start gap-3">
          <div
            className="h-10 w-10 shrink-0 rounded-xl"
            style={{ backgroundColor: project.color }}
          />
          <div className="min-w-0 flex-1">
            <h3 className="text-sm font-bold text-[rgb(var(--theme-text))] truncate">
              {project.name}
            </h3>
            <p className="mt-0.5 text-xs text-[rgb(var(--theme-muted))] line-clamp-2">
              {project.description || 'No description'}
            </p>
          </div>
        </div>

        <div className="mb-3">
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-xs text-[rgb(var(--theme-muted))]">{pct}%</span>
            <span className="text-xs text-[rgb(var(--theme-muted))]">
              {project.completed_count}/{project.task_count} tasks
            </span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-[rgb(var(--theme-border))]">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${pct}%`, backgroundColor: project.color }}
            />
          </div>
        </div>

        <div className="flex items-center gap-4 border-t border-[rgb(var(--theme-border))]/50 pt-3">
          <div className="flex items-center gap-1.5 text-xs text-[rgb(var(--theme-muted))]">
            <Users size={12} />
            <span>
              {project.member_count} member{project.member_count !== 1 ? 's' : ''}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-[rgb(var(--theme-muted))]">
            <CheckSquare size={12} />
            <span>
              {project.task_count} task{project.task_count !== 1 ? 's' : ''}
            </span>
          </div>
        </div>
      </motion.div>
    </Link>
  );
}

export default function ProjectsPage() {
  const { projects, loadingProjects } = useProjects();
  const [search, setSearch] = useState('');
  const [showCreate, setShowCreate] = useState(false);

  const filtered = projects.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-5 lg:p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <div className="mb-1 inline-flex items-center gap-1.5 rounded-full border border-[rgb(var(--theme-border))] bg-[rgb(var(--theme-bg))] px-3 py-1 text-[11px] font-semibold text-[rgb(var(--theme-muted))]">
            <Sparkles size={12} className="text-[rgb(var(--theme-primary))]" />
            Workspaces
          </div>
          <h1 className="text-lg font-bold text-[rgb(var(--theme-text))]">Projects</h1>
          <p className="text-sm text-[rgb(var(--theme-muted))]">
            {projects.length} project{projects.length !== 1 ? 's' : ''}
          </p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 rounded-xl bg-[rgb(var(--theme-primary))] px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-[rgb(var(--theme-primary))]/20 transition-all hover:opacity-90"
        >
          <Plus size={15} />
          New Project
        </button>
      </div>

      <div className="mb-6 flex items-center gap-2 rounded-xl border border-[rgb(var(--theme-border))] bg-[rgb(var(--theme-surface))] px-3.5 py-2.5 max-w-sm">
        <Search size={14} className="text-[rgb(var(--theme-muted))]" />
        <input
          type="text"
          placeholder="Search projects..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 bg-transparent text-sm text-[rgb(var(--theme-text))] placeholder-[rgb(var(--theme-muted))] outline-none"
        />
      </div>

      {loadingProjects ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="animate-pulse rounded-2xl border border-[rgb(var(--theme-border))] bg-[rgb(var(--theme-card))] p-5"
            >
              <div className="mb-4 flex gap-3">
                <div className="h-10 w-10 rounded-xl bg-[rgb(var(--theme-border))]" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-32 rounded bg-[rgb(var(--theme-border))]" />
                  <div className="h-2 w-24 rounded bg-[rgb(var(--theme-border))]" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[rgb(var(--theme-primary))]/5 ring-1 ring-[rgb(var(--theme-primary))]/10">
            <FolderKanban size={24} className="text-[rgb(var(--theme-primary))]" />
          </div>
          <h3 className="mb-1 text-sm font-bold text-[rgb(var(--theme-text))]">
            {search ? 'No projects found' : 'No projects yet'}
          </h3>
          <p className="mb-6 text-xs text-[rgb(var(--theme-muted))]">
            {search
              ? 'Try a different search term'
              : 'Create your first project to get started'}
          </p>
          {!search && (
            <button
              onClick={() => setShowCreate(true)}
              className="flex items-center gap-2 rounded-xl bg-[rgb(var(--theme-primary))] px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-[rgb(var(--theme-primary))]/20 transition-all hover:opacity-90"
            >
              <Plus size={14} />
              Create Project
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((project, i) => (
            <ProjectCard key={project.id} project={project} index={i} />
          ))}
        </div>
      )}

      {showCreate && <CreateProjectModal onClose={() => setShowCreate(false)} />}
    </div>
  );
}
