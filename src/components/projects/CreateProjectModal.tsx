import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { useProjects } from '../../contexts/ProjectContext';
import { useNavigate } from 'react-router-dom';
import { PROJECT_COLORS } from '../../lib/utils';
import { useTheme } from '../../contexts/ThemeContext';
import toast from 'react-hot-toast';

const schema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(60, 'Too long'),
  description: z.string().max(200, 'Too long').optional(),
});

type FormData = z.infer<typeof schema>;

interface Props {
  onClose: () => void;
}

export default function CreateProjectModal({ onClose }: Props) {
  const { createProject } = useProjects();
  const navigate = useNavigate();
  const { theme } = useTheme();
  const [selectedColor, setSelectedColor] = useState(PROJECT_COLORS[0]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isDark = theme !== 'aurora-light';

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    setIsSubmitting(true);
    const project = await createProject({
      name: data.name,
      description: data.description || '',
      color: selectedColor,
    });
    setIsSubmitting(false);

    if (project) {
      toast.success('Project created');
      onClose();
      navigate(`/projects/${project.id}`);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.97, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.97, y: 12 }}
          transition={{ duration: 0.18 }}
          className={`w-full max-w-md rounded-2xl border p-6 shadow-xl ${
            isDark
              ? 'border-white/10 bg-[rgb(var(--theme-card))]'
              : 'border-[rgb(var(--theme-border))] bg-[rgb(var(--theme-surface))]'
          }`}
        >
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-base font-bold text-[rgb(var(--theme-text))]">New Project</h2>
            <button
              onClick={onClose}
              className="rounded-lg p-1 text-[rgb(var(--theme-muted))] transition-colors hover:bg-[rgb(var(--theme-bg))] hover:text-[rgb(var(--theme-text))]"
            >
              <X size={16} />
            </button>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[rgb(var(--theme-muted))]">
                Project name
              </label>
              <input
                {...register('name')}
                type="text"
                placeholder="e.g. Q4 Product Roadmap"
                className="w-full rounded-xl border border-[rgb(var(--theme-border))] bg-[rgb(var(--theme-surface))] px-3.5 py-2.5 text-sm text-[rgb(var(--theme-text))] transition placeholder-[rgb(var(--theme-muted))] focus:border-[rgb(var(--theme-primary))] focus:outline-none focus:ring-2 focus:ring-[rgb(var(--theme-primary))]/20"
                autoFocus
              />
              {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name.message}</p>}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[rgb(var(--theme-muted))]">
                Description
              </label>
              <textarea
                {...register('description')}
                placeholder="What is this project about?"
                rows={3}
                className="w-full resize-none rounded-xl border border-[rgb(var(--theme-border))] bg-[rgb(var(--theme-surface))] px-3.5 py-2.5 text-sm text-[rgb(var(--theme-text))] transition placeholder-[rgb(var(--theme-muted))] focus:border-[rgb(var(--theme-primary))] focus:outline-none focus:ring-2 focus:ring-[rgb(var(--theme-primary))]/20"
              />
              {errors.description && (
                <p className="mt-1 text-xs text-red-500">{errors.description.message}</p>
              )}
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold text-[rgb(var(--theme-muted))]">
                Color
              </label>
              <div className="flex gap-2 flex-wrap">
                {PROJECT_COLORS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setSelectedColor(color)}
                    className={`h-8 w-8 rounded-full transition-transform ${
                      selectedColor === color
                        ? 'scale-110 ring-2 ring-offset-2 ring-[rgb(var(--theme-primary))]'
                        : 'hover:scale-105'
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>

            <div
              className={`flex items-center gap-3 rounded-xl p-3 ${
                isDark ? 'bg-white/5' : 'bg-[rgb(var(--theme-bg))]'
              }`}
            >
              <div
                className="h-8 w-8 shrink-0 rounded-xl"
                style={{ backgroundColor: selectedColor }}
              />
              <div>
                <p className="text-xs font-bold text-[rgb(var(--theme-text))]">Preview</p>
                <p className="text-xs text-[rgb(var(--theme-muted))]">
                  Your project will appear in the sidebar
                </p>
              </div>
            </div>

            <div className="flex gap-3 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 rounded-xl border border-[rgb(var(--theme-border))] px-4 py-2.5 text-sm font-semibold text-[rgb(var(--theme-muted))] transition-colors hover:bg-[rgb(var(--theme-bg))]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[rgb(var(--theme-primary))] py-2.5 text-sm font-semibold text-white shadow-lg shadow-[rgb(var(--theme-primary))]/20 transition-all hover:opacity-90 disabled:opacity-60"
              >
                {isSubmitting ? (
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                ) : (
                  'Create Project'
                )}
              </button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
