import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import axios from 'axios';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, CircleCheck, Mail, MapPin, Phone, Send, TriangleAlert } from 'lucide-react';
import CurioIllustration from '../components/graphics/CurioIllustration';
import PageHeader from '../components/ui/PageHeader';
import Reveal from '../components/ui/Reveal';
import Spark from '../components/ui/Spark';
import { programs } from '../data/home';
import { site } from '../data/site';

const programOptions = [...programs.map((p) => p.title), 'FIRST Tech Challenge (FTC)'];
const grades = ['Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5', 'Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10', 'Grade 11', 'Grade 12'];

function initialState(search) {
  const q = new URLSearchParams(search);
  const program = q.get('program') || '';
  const topic = q.get('topic') || '';
  const form = q.get('form') === 'register' ? 'register' : 'enquiry';
  let message = '';
  if (program) message = `Interested in enrolling our team in the ${program} program.`;
  else if (topic === 'school') message = "We'd like to book a meeting about STEM labs and programs for our school.";
  const wanted = program.toLowerCase();
  const matched =
    programOptions.find((p) => p.toLowerCase() === wanted) || programOptions.find((p) => wanted && p.toLowerCase().includes(wanted)) || '';
  return {
    form,
    enquiry: { name: '', email: '', phone: '', school: '', message },
    register: { studentName: '', parentName: '', email: '', phone: '', age: '', grade: '', program: program ? matched : '', school: '', message: '' },
  };
}

function mailtoFor(form, data) {
  const lines =
    form === 'register'
      ? [
          `Student: ${data.studentName}`,
          `Parent: ${data.parentName}`,
          `Age / grade: ${data.age} / ${data.grade}`,
          `Program: ${data.program}`,
          `School: ${data.school}`,
          `Phone: ${data.phone}`,
          '',
          data.message,
        ]
      : [`Name: ${data.name}`, `Phone: ${data.phone}`, `School: ${data.school}`, '', data.message];
  const subject = form === 'register' ? `Registration: ${data.program || 'program'}` : 'Enquiry from the website';
  return `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n'))}`;
}

function Field({ label, id, required, children }) {
  return (
    <div>
      <label htmlFor={id} className="field-label">
        {label}
        {required ? <span className="text-brand-gold-deep"> *</span> : <span className="font-normal text-brand-ink/45"> (optional)</span>}
      </label>
      {children}
    </div>
  );
}

function Forms({ search }) {
  const [state, setState] = useState(() => initialState(search));
  const [status, setStatus] = useState({ type: 'idle', message: '' });
  const { form } = state;
  const data = state[form];

  const update = (e) => {
    const { name, value } = e.target;
    setState((s) => ({ ...s, [form]: { ...s[form], [name]: value } }));
  };
  const switchTo = (next) => {
    setState((s) => ({ ...s, form: next }));
    setStatus({ type: 'idle', message: '' });
  };

  const submit = async (e) => {
    e.preventDefault();
    setStatus({ type: 'sending', message: '' });
    try {
      if (form === 'register') {
        await axios.post('/api/registrations', { ...data, age: Number(data.age) });
        setStatus({ type: 'success', message: `Thank you! ${data.studentName}'s registration for ${data.program} has been received. A mentor will contact you shortly with the schedule details.` });
      } else {
        await axios.post('/api/enquiries', data);
        setStatus({ type: 'success', message: 'Thank you! Your enquiry has been received. Our team will contact you shortly.' });
      }
    } catch {
      setStatus({ type: 'error', message: 'We couldn’t send that just now. Your details are still here: try again, or send them as an email instead.' });
    }
  };

  const reset = () => {
    setState((s) => ({ ...initialState(''), form: s.form }));
    setStatus({ type: 'idle', message: '' });
  };

  if (status.type === 'success') {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="sheet flex flex-col items-center p-10 text-center" role="status">
        <CurioIllustration className="h-44 w-auto" />
        <CircleCheck className="mt-4 h-9 w-9 text-brand-gold" aria-hidden="true" />
        <h2 className="mt-3 font-heading text-2xl font-bold text-brand-navy">Message received</h2>
        <p className="mt-2 max-w-md text-[15px] leading-relaxed text-brand-ink/70">{status.message}</p>
        <button type="button" onClick={reset} className="btn-ghost mt-7">
          Send another
        </button>
      </motion.div>
    );
  }

  const sending = status.type === 'sending';

  return (
    <div className="sheet p-6 sm:p-8 md:p-10">
      <div className="relative grid grid-cols-2 rounded-full bg-brand-navy/[0.06] p-1" role="tablist" aria-label="What would you like to do?">
        {[
          ['enquiry', 'Send an enquiry', 'Enquiry'],
          ['register', 'Register a student', 'Register'],
        ].map(([key, label, short]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={form === key}
            aria-controls="contact-form"
            onClick={() => switchTo(key)}
            className={`relative min-h-[44px] rounded-full px-3 font-heading text-sm font-semibold transition-colors ${form === key ? 'text-white' : 'text-brand-navy/70 hover:text-brand-navy'}`}
          >
            {form === key && <motion.span layoutId="contact-tab" className="absolute inset-0 rounded-full bg-brand-navy" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
            <span className="relative sm:hidden">{short}</span>
            <span className="relative hidden sm:inline">{label}</span>
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.form
          key={form}
          id="contact-form"
          role="tabpanel"
          onSubmit={submit}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.25 }}
          className="mt-8 flex flex-col gap-5"
        >
          {form === 'enquiry' ? (
            <>
              <div className="grid gap-5 md:grid-cols-2">
                <Field label="Your name" id="name" required>
                  <input id="name" name="name" autoComplete="name" value={data.name} onChange={update} required className="field" />
                </Field>
                <Field label="Email address" id="email" required>
                  <input id="email" name="email" type="email" autoComplete="email" value={data.email} onChange={update} required className="field" />
                </Field>
                <Field label="Phone number" id="phone" required>
                  <input id="phone" name="phone" type="tel" autoComplete="tel" value={data.phone} onChange={update} required className="field" />
                </Field>
                <Field label="School / Institute" id="school">
                  <input id="school" name="school" autoComplete="organization" value={data.school} onChange={update} className="field" />
                </Field>
              </div>
              <Field label="Your message" id="message" required>
                <textarea
                  id="message"
                  name="message"
                  rows={5}
                  value={data.message}
                  onChange={update}
                  required
                  placeholder="Student age brackets, the program you're curious about, or lab setup details…"
                  className="field resize-y"
                />
              </Field>
            </>
          ) : (
            <>
              <div className="grid gap-5 md:grid-cols-2">
                <Field label="Student's name" id="studentName" required>
                  <input id="studentName" name="studentName" value={data.studentName} onChange={update} required className="field" />
                </Field>
                <Field label="Parent's name" id="parentName" required>
                  <input id="parentName" name="parentName" autoComplete="name" value={data.parentName} onChange={update} required className="field" />
                </Field>
                <Field label="Parent's email" id="r-email" required>
                  <input id="r-email" name="email" type="email" autoComplete="email" value={data.email} onChange={update} required className="field" />
                </Field>
                <Field label="Parent's phone" id="r-phone" required>
                  <input id="r-phone" name="phone" type="tel" autoComplete="tel" value={data.phone} onChange={update} required className="field" />
                </Field>
                <Field label="Student's age" id="age" required>
                  <input id="age" name="age" type="number" inputMode="numeric" min={5} max={19} value={data.age} onChange={update} required className="field" />
                </Field>
                <Field label="Grade" id="grade" required>
                  <select id="grade" name="grade" value={data.grade} onChange={update} required className="field">
                    <option value="" disabled>
                      Choose a grade
                    </option>
                    {grades.map((g) => (
                      <option key={g}>{g}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Program" id="program" required>
                  <select id="program" name="program" value={data.program} onChange={update} required className="field">
                    <option value="" disabled>
                      Choose a program
                    </option>
                    {programOptions.map((p) => (
                      <option key={p}>{p}</option>
                    ))}
                  </select>
                </Field>
                <Field label="School" id="r-school">
                  <input id="r-school" name="school" value={data.school} onChange={update} className="field" />
                </Field>
              </div>
              <Field label="Anything we should know?" id="r-message">
                <textarea id="r-message" name="message" rows={3} value={data.message} onChange={update} className="field resize-y" />
              </Field>
            </>
          )}

          {status.type === 'error' && (
            <div className="flex items-start gap-3 rounded-2xl border border-red-600/20 bg-red-50 p-4 text-[15px] text-red-800" role="alert">
              <TriangleAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              <p>
                {status.message}{' '}
                <a href={mailtoFor(form, data)} className="font-semibold underline underline-offset-4">
                  Email {site.email}
                </a>
              </p>
            </div>
          )}

          <button type="submit" disabled={sending} className="btn-primary mt-1 w-full disabled:cursor-wait disabled:opacity-60">
            {sending ? 'Sending…' : form === 'register' ? 'Register student' : 'Send enquiry'}
            {!sending && <Send className="h-4 w-4" aria-hidden="true" />}
          </button>
        </motion.form>
      </AnimatePresence>
    </div>
  );
}

export default function Contact() {
  const { search } = useLocation();
  return (
    <div className="overflow-x-clip">
      <PageHeader
        eyebrow="Connect"
        title="Start the"
        highlight="Conversation"
        intro="Interested in booking a school consultation, registering a student, or sponsoring lab setups? We'd love to hear from you."
        compact
      />
      <section className="py-14 md:py-20">
        <div className="mx-auto grid max-w-site gap-8 px-5 sm:px-8 lg:grid-cols-12">
          <Reveal className="flex flex-col gap-6 lg:col-span-5 xl:col-span-4">
            <div className="relative overflow-hidden rounded-[1.75rem] bg-brand-navy p-7 text-white shadow-premium">
              <div className="blueprint-grid-dark pointer-events-none absolute inset-0" />
              <div className="relative">
                <h2 className="flex items-center gap-2 font-heading text-2xl font-bold text-white">
                  <Spark className="h-5 w-5 text-brand-gold" /> Innovation Labs HQ
                </h2>
                <ul className="mt-6 flex flex-col gap-5 text-[15px]">
                  <li>
                    <a href={`mailto:${site.email}`} className="group flex min-w-0 items-start gap-4">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-brand-gold">
                        <Mail className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span>
                        <span className="mono-label block text-[10px] text-brand-secondary">Email</span>
                        <span className="break-words text-white/85 underline-offset-4 group-hover:underline">{site.email}</span>
                      </span>
                    </a>
                  </li>
                  {site.phone && (
                    <li>
                      <a href={`tel:${site.phone.replace(/\s+/g, '')}`} className="group flex items-start gap-4">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-brand-gold">
                          <Phone className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <span>
                          <span className="mono-label block text-[10px] text-brand-secondary">Call</span>
                          <span className="text-white/85 underline-offset-4 group-hover:underline">{site.phone}</span>
                        </span>
                      </a>
                    </li>
                  )}
                  <li className="flex items-start gap-4">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-brand-gold">
                      <MapPin className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span>
                      <span className="mono-label block text-[10px] text-brand-secondary">Based in</span>
                      <span className="text-white/85">{site.address ? `${site.address}, ${site.city}` : site.city}</span>
                    </span>
                  </li>
                </ul>
              </div>
            </div>
            <div className="sheet p-7">
              <h2 className="font-heading text-lg font-bold text-brand-navy">Looking for something specific?</h2>
              <ul className="mt-4 flex flex-col gap-3 text-[15px]">
                <li>
                  <Link to="/#programs" className="inline-flex items-center gap-2 font-semibold text-brand-primary hover:text-brand-gold-deep">
                    Browse all ten programs <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </li>
                <li>
                  <Link to="/ftc" className="inline-flex items-center gap-2 font-semibold text-brand-primary hover:text-brand-gold-deep">
                    FIRST Tech Challenge team <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </li>
                <li>
                  <Link to="/about" className="inline-flex items-center gap-2 font-semibold text-brand-primary hover:text-brand-gold-deep">
                    Meet the founder <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </li>
              </ul>
            </div>
          </Reveal>
          <Reveal delay={0.08} className="lg:col-span-7 xl:col-span-8">
            <Forms key={search} search={search} />
          </Reveal>
        </div>
      </section>
    </div>
  );
}
