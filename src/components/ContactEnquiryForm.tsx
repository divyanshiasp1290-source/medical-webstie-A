import { useState, type FormEvent } from 'react';
import { CheckCircle2 } from 'lucide-react';

interface FormValues {
  name: string;
  phone: string;
  message: string;
}

type FormErrors = Partial<Record<keyof FormValues, string>>;

const INITIAL_VALUES: FormValues = {
  name: '',
  phone: '',
  message: '',
};

function validateForm(values: FormValues): FormErrors {
  const errors: FormErrors = {};
  const trimmedName = values.name.trim();
  const digits = values.phone.replace(/\D/g, '');
  const trimmedMessage = values.message.trim();

  if (trimmedName.length < 2) {
    errors.name = 'Please enter your full name.';
  }

  if (digits.length < 10 || digits.length > 13) {
    errors.phone = 'Please enter a valid 10-digit phone number.';
  }

  if (trimmedMessage.length < 10) {
    errors.message = 'Please enter a brief enquiry (at least 10 characters).';
  }

  return errors;
}

export function ContactEnquiryForm() {
  const [values, setValues] = useState<FormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submittedName, setSubmittedName] = useState<string | null>(null);

  const handleChange = (field: keyof FormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationErrors = validateForm(values);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmittedName(values.name.trim());
    setValues(INITIAL_VALUES);
    setErrors({});
  };

  if (submittedName) {
    return (
      <div className="surface-card enquiry-card">
        <div className="enquiry-success" role="status">
          <CheckCircle2 size={28} color="#267447" aria-hidden="true" />
          <h3>Enquiry validated</h3>
          <p>
            Thank you, {submittedName}. This demo website validates enquiries in the
            browser only and does not transmit messages to a server yet. For immediate
            assistance, please call or chat on WhatsApp.
          </p>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setSubmittedName(null)}
          >
            Send another enquiry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="surface-card enquiry-card">
      <h2 className="enquiry-title">Send an Enquiry</h2>
      <p className="enquiry-subtitle">
        Ask about medicine availability or store timings.
      </p>

      <form className="enquiry-form" onSubmit={handleSubmit} noValidate>
        <div className="form-field">
          <label htmlFor="enquiry-name" className="form-label">
            Full Name
          </label>
          <input
            id="enquiry-name"
            name="name"
            type="text"
            className="form-input"
            placeholder="Your full name"
            value={values.name}
            onChange={(event) => handleChange('name', event.target.value)}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'error-name' : undefined}
          />
          {errors.name && (
            <span id="error-name" className="form-error" role="alert">
              {errors.name}
            </span>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="enquiry-phone" className="form-label">
            Phone Number
          </label>
          <input
            id="enquiry-phone"
            name="phone"
            type="tel"
            className="form-input"
            placeholder="+91 98000 00000"
            value={values.phone}
            onChange={(event) => handleChange('phone', event.target.value)}
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? 'error-phone' : undefined}
          />
          {errors.phone && (
            <span id="error-phone" className="form-error" role="alert">
              {errors.phone}
            </span>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="enquiry-message" className="form-label">
            Enquiry Message
          </label>
          <textarea
            id="enquiry-message"
            name="message"
            className="form-textarea"
            placeholder="Write the medicine name, strength, or your question..."
            value={values.message}
            onChange={(event) => handleChange('message', event.target.value)}
            aria-invalid={Boolean(errors.message)}
            aria-describedby={errors.message ? 'error-message' : undefined}
          />
          {errors.message && (
            <span id="error-message" className="form-error" role="alert">
              {errors.message}
            </span>
          )}
        </div>

        <button type="submit" className="btn btn-primary">
          Submit Enquiry
        </button>

        <p className="form-note">
          Frontend validation demo — no online orders or backend submission yet.
        </p>
      </form>
    </div>
  );
}
