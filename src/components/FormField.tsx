import { cn } from '@/lib/utils';
import type { FormField as FormFieldData } from '@/types/content';

/**
 * The site's shared text control, currently used by `EnquiryModal`. It follows
 * the same pill/rhythm vocabulary as `Button`.
 *
 * **Nothing posts anywhere.** The spec's non-goals rule out a backend, so the
 * form validates in the browser and stops there. `required` and the input `type`
 * still come from the content data and still drive native validation, which is
 * the honest half of the behaviour.
 *
 * Whatever `field.type` says is what renders, so native validation stays a
 * property of content data rather than of this control.
 */

/* Placeholder in slate (14.35:1 on white), not `ink-muted` (3.80:1). The
   uplift retired `--color-ink-muted` as a text colour outright: nomad has no
   muted tier, and a placeholder is the one role with no size or weight lever
   to de-emphasise with instead. */
const TEXT_FIELD_CLASS =
  'border-stone-dark bg-white text-ink placeholder:text-slate focus:border-gold';

export interface TextFieldProps {
  field: FormFieldData;
  className?: string;
}

export function TextField({ field, className }: TextFieldProps) {
  const id = `field-${field.name}`;
  const shared = cn(
    'w-full border px-5 py-3 text-body outline-none transition-[border-color,box-shadow] focus:ring-2 focus:ring-gold/40',
    TEXT_FIELD_CLASS,
    className,
  );

  return (
    <div className="w-full">
      {/* Visually hidden rather than absent: every field on the original carries
          a real label, and the placeholder repeats it. A placeholder is not a
          label — it disappears on first keystroke. */}
      <label htmlFor={id} className="sr-only">
        {field.label}
      </label>
      {field.type === 'textarea' ? (
        <textarea
          id={id}
          name={field.name}
          placeholder={field.placeholder}
          required={field.required}
          rows={5}
          className={cn(shared, 'resize-y rounded-card')}
        />
      ) : (
        <input
          id={id}
          type={field.type}
          name={field.name}
          placeholder={field.placeholder}
          required={field.required}
          className={cn(shared, 'rounded-pill')}
        />
      )}
    </div>
  );
}
