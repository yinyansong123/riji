import { useEffect, useState } from 'preact/hooks';
import { applyHabitDraft, createHabit, generateId, NAME_MAX, nextOrder } from '../../domain';
import { useAppData } from '../../state/AppData';
import { Button } from '../../ui/Button';
import { ConfirmDialog } from '../../ui/ConfirmDialog';
import { hueStyle } from '../../ui/habitColor';
import { Sheet } from '../../ui/Sheet';
import { useToast } from '../../ui/Toast';
import { ColorField, EmojiField, FrequencyField, KindField } from './EditorFields';
import { emptyForm, formFromHabit, formToDraft, type HabitForm } from './habitForm';
import './editor.css';

interface HabitEditorSheetProps {
  readonly open: boolean;
  /** null 为新建 */
  readonly habitId: string | null;
  readonly onClose: () => void;
  readonly onDeleted: () => void;
}

/** 新建 / 编辑打卡项 */
export function HabitEditorSheet({ open, habitId, onClose, onDeleted }: HabitEditorSheetProps) {
  const { habits, byHabit, actions } = useAppData();
  const toast = useToast();
  const habit = habitId ? habits.find((h) => h.id === habitId) : undefined;
  const [form, setForm] = useState<HabitForm>(() => emptyForm(habits));
  const [error, setError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm(habit ? formFromHabit(habit) : emptyForm(habits));
    setError(null);
  }, [open, habitId]);

  const patch = (p: Partial<HabitForm>) => {
    setForm((f) => ({ ...f, ...p }));
    setError(null);
  };

  const save = async () => {
    const draft = formToDraft(form);
    if (!draft.ok) return setError(draft.error);
    const next = habit
      ? applyHabitDraft(habit, draft.value)
      : createHabit(draft.value, { id: generateId(), order: nextOrder(habits), now: new Date() });
    if (await actions.saveHabit(next)) {
      toast(habit ? '已保存' : `「${next.name}」已加入今天`);
      onClose();
    }
  };

  const remove = async () => {
    if (!habit || deleting) return;
    setDeleting(true);
    const ok = await actions.removeHabit(habit.id);
    setDeleting(false);
    setConfirming(false);
    if (ok) {
      toast(`已删除「${habit.name}」`);
      onDeleted();
    }
  };

  const recordCount = habit ? (byHabit.get(habit.id)?.length ?? 0) : 0;

  return (
    <Sheet
      open={open}
      onClose={onClose}
      label={habit ? '编辑打卡' : '新建打卡'}
      title={habit ? '编辑打卡' : '新建打卡'}
      subtitle={habit ? undefined : '给自己写一张小便签'}
      footer={
        <Button variant="primary" onClick={() => void save()}>
          {habit ? '保存' : '创建'}
        </Button>
      }
    >
      <form class="editor" style={hueStyle(form.color)} onSubmit={(e) => {
        e.preventDefault();
        void save();
      }}>
        <div class="editor-preview" aria-hidden="true">
          <span class="habit-badge">{form.emoji}</span>
          <span class={`editor-preview-name${form.name.trim() ? '' : ' is-placeholder'}`}>{form.name.trim() || '还没起名字'}</span>
        </div>
        <label class="field-label" for="habit-name">名称</label>
        <input
          id="habit-name"
          class="field-input"
          type="text"
          maxLength={NAME_MAX * 2}
          placeholder="比如：读十页书"
          value={form.name}
          onInput={(e) => patch({ name: e.currentTarget.value })}
        />
        <p class="field-label">图标</p>
        <EmojiField value={form.emoji} onChange={(emoji) => patch({ emoji })} />
        <p class="field-label">颜色</p>
        <ColorField value={form.color} onChange={(color) => patch({ color })} />
        <p class="field-label">类型</p>
        <KindField form={form} patch={patch} />
        <p class="field-label">频率</p>
        <FrequencyField form={form} patch={patch} />
        {error && <p class="field-error" role="alert">{error}</p>}
        {habit && (
          <div class="editor-danger">
            <Button variant="danger" block onClick={() => setConfirming(true)}>
              删除这个打卡
            </Button>
          </div>
        )}
      </form>
      <ConfirmDialog
        open={confirming}
        title={`删除「${habit?.name ?? ''}」？`}
        message={<>会同时删除它的全部 <b>{recordCount}</b> 条打卡记录和备注，且无法恢复。只是暂时不想做，可以改用「归档」。</>}
        confirmLabel="删除"
        danger
        busy={deleting}
        onConfirm={() => void remove()}
        onCancel={() => setConfirming(false)}
      />
    </Sheet>
  );
}
