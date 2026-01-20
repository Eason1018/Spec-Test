import { useState } from 'react';
import type { CancellationTask } from '@/models/types';
import { validateCancellationTask } from '@/utils/validation';
import { createCancellationTask, toggleTaskCompletion } from '@/storage/tasksRepo';

interface CancellationChecklistProps {
  subscriptionId: string;
  tasks: CancellationTask[];
  onUpdate: () => void;
}

export function CancellationChecklist({ subscriptionId, tasks, onUpdate }: CancellationChecklistProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [newTaskLabel, setNewTaskLabel] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const validation = validateCancellationTask(newTaskLabel);

    if (!validation.valid) {
      setError(validation.errors[0].message);
      return;
    }

    try {
      await createCancellationTask(subscriptionId, newTaskLabel);
      setNewTaskLabel('');
      setIsAdding(false);
      onUpdate();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add task');
    }
  };

  const handleToggle = async (taskId: string) => {
    try {
      await toggleTaskCompletion(taskId);
      onUpdate();
    } catch (err) {
      console.error('Failed to toggle task:', err);
    }
  };

  const completedCount = tasks.filter((t) => t.isComplete).length;

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="font-semibold text-calm-900">Cancellation Checklist</h3>
          <p className="text-sm text-calm-600">
            {completedCount} of {tasks.length} completed
          </p>
        </div>
        {!isAdding && (
          <button
            onClick={() => setIsAdding(true)}
            className="text-accent-blue hover:text-blue-600 text-sm font-medium"
          >
            + Add Task
          </button>
        )}
      </div>

      {isAdding && (
        <form onSubmit={handleAddTask} className="card bg-calm-50 space-y-2">
          {error && <p className="text-sm text-red-600">{error}</p>}

          <input
            type="text"
            className="input text-sm"
            value={newTaskLabel}
            onChange={(e) => setNewTaskLabel(e.target.value)}
            placeholder="e.g., Contact support to cancel"
            autoFocus
          />

          <div className="flex gap-2">
            <button type="submit" className="btn-primary text-sm px-3 py-1.5">
              Add
            </button>
            <button
              type="button"
              onClick={() => {
                setIsAdding(false);
                setNewTaskLabel('');
                setError(null);
              }}
              className="btn-secondary text-sm px-3 py-1.5"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {tasks.length === 0 ? (
        <p className="text-sm text-calm-600 text-center py-4">
          No checklist items yet. Add steps to remember when canceling.
        </p>
      ) : (
        <div className="space-y-2">
          {tasks.map((task) => (
            <div
              key={task.id}
              className="flex items-start gap-3 p-3 bg-white rounded-lg border border-calm-200"
            >
              <input
                type="checkbox"
                checked={task.isComplete}
                onChange={() => handleToggle(task.id)}
                className="mt-1 w-4 h-4 text-accent-blue rounded focus:ring-2 focus:ring-accent-blue"
              />
              <label
                className={`flex-1 cursor-pointer ${
                  task.isComplete ? 'line-through text-calm-500' : 'text-calm-900'
                }`}
                onClick={() => handleToggle(task.id)}
              >
                {task.label}
              </label>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
