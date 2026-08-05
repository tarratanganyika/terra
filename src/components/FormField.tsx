import { cn } from '@/lib/utils';
import type { FormField as FormFieldData } from '@/types/content';

/**
 * The one text control on the site, shared by `NewsletterBand` and
 * `EnquiryModal`. asilia had no forms to port — its newsletter CTA opens a
 * Gravity Forms panel that was on the do-not-clone list — so this is new, built
 * to the same pill/rhythm vocabulary as `Button`.
 *
 * Two tones, because the two call sites sit on opposite grounds: `light` over the
 * newsletter's background photograph, `dark` on the modal's paper.
 *
 * **Nothing posts anywhere.** The spec's non-goals rule out a backend, so both
 * forms validate in the browser and stop there. `required` and the input `type`
 * still come from the content data and still drive native validation, which is
 * the honest half of the behaviour.
 *
 * The original's newsletter field is `name="form_fields[name]"` `type="text"`
 * while both its label and placeholder read "Enter Your Email Address" — a name
 * field collecting emails with no validation. That defect is decision F and is
 * carried in the *data*, not here: whatever `field.type` says is what renders.
 */

const TONES = {
  light: 'border-white/40 bg-white/10 text-white placeholder:text-white/70 focus:border-gold',
  dark: 'border-stone-dark bg-white text-ink placeholder:text-ink-muted focus:border-gold',
} as const;

export interface TextFieldProps {
  field: FormFieldData;
  tone?: keyof typeof TONES;
  className?: string;
}

export function TextField({ field, tone = 'dark', className }: TextFieldProps) {
  const id = `field-${field.name}`;
  const shared = cn(
    'w-full border px-5 py-3 text-body outline-none transition-all focus:ring-2 focus:ring-gold/40',
    TONES[tone],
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
