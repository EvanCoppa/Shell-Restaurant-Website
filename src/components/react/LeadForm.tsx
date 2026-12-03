import { CircleCheck, LoaderCircle } from 'lucide-react';
import { useId, useState, type ReactNode, type SubmitEvent } from 'react';
import { track } from '@/lib/analytics';
import { readArrival } from '@/lib/attribution';
import { fieldErrors, leadSchema, type LeadFormId, type LeadInput } from '@/lib/leads';
import { cn } from '@/lib/utils';

/**
 * A lead form: name, email, phone, company and a message, posted to
 * `/api/lead` and on to Altora. The same schema checks it here and on the
 * server, how the visitor arrived rides along, and a sent form reports
 * `generate_lead` to analytics.
 *
 * Extra questions are `extraFields`: each is sent in `answers` under its
 * `name`, and lands in a custom field in Altora when the form's entry in
 * `LEAD_FORMS` maps it to one.
 */

export type ExtraField = {
	name: string;
	label: string;
	type?: 'text' | 'select';
	options?: string[];
	required?: boolean;
};

type Props = {
	form: LeadFormId;
	submitLabel?: string;
	/** Ask for the visitor's company. */
	company?: boolean;
	messageLabel?: string;
	extraFields?: ExtraField[];
};

type Status = 'idle' | 'sending' | 'sent';

const control =
	'border-line bg-ground placeholder:text-muted/70 h-11 w-full rounded-lg border px-3 text-base outline-none focus-visible:border-brand focus-visible:ring-brand/25 focus-visible:ring-4 aria-invalid:border-red-500';

export default function LeadForm({
	form,
	submitLabel = 'Send message',
	company = false,
	messageLabel = 'How can we help?',
	extraFields = []
}: Props) {
	const [status, setStatus] = useState<Status>('idle');
	const [errors, setErrors] = useState<Record<string, string>>({});
	const [failure, setFailure] = useState<string | null>(null);

	async function submit(event: SubmitEvent<HTMLFormElement>) {
		event.preventDefault();
		if (status === 'sending') return;
		const data = new FormData(event.currentTarget);
		const value = (name: string) => String(data.get(name) ?? '');

		const answers: Record<string, string> = {};
		const missing: Record<string, string> = {};
		for (const field of extraFields) {
			const answer = value(`answers.${field.name}`).trim();
			if (answer) answers[field.name] = answer;
			else if (field.required) missing[`answers.${field.name}`] = 'This one is required.';
		}

		const input: LeadInput = {
			form,
			name: value('name'),
			email: value('email'),
			phone: value('phone'),
			company: value('company'),
			message: value('message'),
			answers,
			arrival: readArrival(),
			website: value('website')
		};
		const parsed = leadSchema.safeParse(input);
		const problems = { ...(parsed.success ? {} : fieldErrors(parsed.error)), ...missing };
		setErrors(problems);
		setFailure(null);
		if (Object.keys(problems).length > 0) return;

		setStatus('sending');
		try {
			const response = await fetch('/api/lead', {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify(input)
			});
			const answer = (await response.json().catch(() => ({}))) as {
				error?: string;
				fields?: Record<string, string>;
			};
			if (!response.ok) {
				setErrors(answer.fields ?? {});
				setFailure(answer.error ?? 'Something went wrong. Please try again.');
				setStatus('idle');
				return;
			}
			track('generate_lead', { form });
			setStatus('sent');
		} catch {
			setFailure('We couldn’t reach the server. Check your connection and try again.');
			setStatus('idle');
		}
	}

	if (status === 'sent') {
		return (
			<div role="status" className="rounded-card border border-line bg-surface p-8 text-center">
				<CircleCheck className="mx-auto size-10 text-brand" aria-hidden="true" />
				<h3 className="mt-4 text-xl font-semibold">Thanks, we have it.</h3>
				<p className="mt-2 text-muted">We’ll get back to you within one business day.</p>
			</div>
		);
	}

	return (
		<form onSubmit={submit} noValidate className="grid gap-5 sm:grid-cols-2">
			<Field label="Name" error={errors.name}>
				{(props) => <input {...props} name="name" autoComplete="name" className={control} />}
			</Field>
			<Field label="Email" error={errors.email}>
				{(props) => (
					<input {...props} name="email" type="email" autoComplete="email" className={control} />
				)}
			</Field>
			<Field label="Phone" optional error={errors.phone}>
				{(props) => (
					<input {...props} name="phone" type="tel" autoComplete="tel" className={control} />
				)}
			</Field>
			{company && (
				<Field label="Company" optional error={errors.company}>
					{(props) => (
						<input {...props} name="company" autoComplete="organization" className={control} />
					)}
				</Field>
			)}
			{extraFields.map((field) => (
				<Field
					key={field.name}
					label={field.label}
					optional={!field.required}
					error={errors[`answers.${field.name}`]}
				>
					{(props) =>
						field.type === 'select' ? (
							<select {...props} name={`answers.${field.name}`} defaultValue="" className={control}>
								<option value="">Choose…</option>
								{(field.options ?? []).map((option) => (
									<option key={option}>{option}</option>
								))}
							</select>
						) : (
							<input {...props} name={`answers.${field.name}`} className={control} />
						)
					}
				</Field>
			))}
			<Field label={messageLabel} optional error={errors.message} className="sm:col-span-2">
				{(props) => (
					<textarea {...props} name="message" rows={5} className={cn(control, 'h-auto py-2.5')} />
				)}
			</Field>

			{/* The honeypot: off screen and out of the tab order, so only a bot fills it. */}
			<div aria-hidden="true" className="absolute -left-[9999px] size-px overflow-hidden">
				<label>
					Website
					<input name="website" tabIndex={-1} autoComplete="off" />
				</label>
			</div>

			<div className="sm:col-span-2">
				{failure && (
					<p role="alert" className="mb-4 text-sm text-red-600 dark:text-red-400">
						{failure}
					</p>
				)}
				<button
					type="submit"
					disabled={status === 'sending'}
					className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-brand px-6 font-medium text-brand-ink transition-opacity hover:opacity-90 disabled:opacity-60"
				>
					{status === 'sending' && (
						<LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
					)}
					{status === 'sending' ? 'Sending…' : submitLabel}
				</button>
			</div>
		</form>
	);
}

type ControlProps = { id: string; 'aria-invalid': boolean; 'aria-describedby': string | undefined };

/** A label, its control and its error, wired together for a screen reader. */
function Field({
	label,
	optional = false,
	error,
	className,
	children
}: {
	label: string;
	optional?: boolean;
	error?: string | undefined;
	className?: string;
	children: (props: ControlProps) => ReactNode;
}) {
	const id = useId();
	const errorId = `${id}-error`;
	return (
		<div className={className}>
			<label
				htmlFor={id}
				className="mb-1.5 flex items-baseline justify-between text-sm font-medium"
			>
				{label}
				{optional && <span className="font-normal text-muted">Optional</span>}
			</label>
			{children({
				id,
				'aria-invalid': Boolean(error),
				'aria-describedby': error ? errorId : undefined
			})}
			{error && (
				<p id={errorId} className="mt-1.5 text-sm text-red-600 dark:text-red-400">
					{error}
				</p>
			)}
		</div>
	);
}
