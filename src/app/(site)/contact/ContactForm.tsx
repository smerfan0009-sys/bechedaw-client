"use client";

import { useState, type FormEvent } from "react";
import { Send } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const CONTACT_EMAIL = "smerfan0009@gmail.com";

const initialValues = { name: "", email: "", subject: "", message: "" };

type Values = typeof initialValues;
type Field = keyof Values;
type Errors = Partial<Record<Field, string>>;

function validate(values: Values): Errors {
    const errors: Errors = {};

    if (values.name.trim().length < 2) {
        errors.name = "Enter your name (at least 2 characters).";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
        errors.email = "Enter a valid email address.";
    }
    if (!values.subject.trim()) {
        errors.subject = "Enter a subject.";
    }
    if (values.message.trim().length < 10) {
        errors.message = "Write at least 10 characters.";
    }

    return errors;
}

const fieldClass = cn(
    "w-full rounded-xl border border-border bg-background px-4 text-sm",
    "text-foreground placeholder:text-muted-foreground",
    "focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20",
    "aria-invalid:border-destructive",
);

export function ContactForm() {
    const [values, setValues] = useState<Values>(initialValues);
    const [errors, setErrors] = useState<Errors>({});
    const [isOpened, setIsOpened] = useState(false);

    const fieldProps = (field: Field) => ({
        id: `contact-${field}`,
        name: field,
        value: values[field],
        "aria-invalid": Boolean(errors[field]),
        "aria-describedby": errors[field] ? `contact-${field}-error` : undefined,
        onChange: (event: { target: { value: string } }) => {
            const { value } = event.target;
            setValues((previous) => ({ ...previous, [field]: value }));
            setErrors((previous) => ({ ...previous, [field]: undefined }));
            setIsOpened(false);
        },
    });

    const errorText = (field: Field) =>
        errors[field] && (
            <p id={`contact-${field}-error`} className="mt-1.5 text-xs text-destructive">
                {errors[field]}
            </p>
        );

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const nextErrors = validate(values);
        setErrors(nextErrors);

        const firstInvalid = Object.keys(nextErrors)[0];
        if (firstInvalid) {
            document.getElementById(`contact-${firstInvalid}`)?.focus();
            return;
        }

        const body = `${values.message.trim()}\n\n${values.name.trim()}\n${values.email.trim()}`;
        window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
            values.subject.trim(),
        )}&body=${encodeURIComponent(body)}`;
        setIsOpened(true);
    };

    return (
        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
                <div>
                    <label htmlFor="contact-name" className="mb-2 block text-sm font-medium">
                        Name
                    </label>
                    <Input
                        {...fieldProps("name")}
                        autoComplete="name"
                        placeholder="Your name"
                        className={cn(fieldClass, "h-12")}
                    />
                    {errorText("name")}
                </div>

                <div>
                    <label htmlFor="contact-email" className="mb-2 block text-sm font-medium">
                        Email
                    </label>
                    <Input
                        {...fieldProps("email")}
                        type="email"
                        autoComplete="email"
                        placeholder="you@example.com"
                        className={cn(fieldClass, "h-12")}
                    />
                    {errorText("email")}
                </div>
            </div>

            <div>
                <label htmlFor="contact-subject" className="mb-2 block text-sm font-medium">
                    Subject
                </label>
                <Input
                    {...fieldProps("subject")}
                    placeholder="What is this about?"
                    className={cn(fieldClass, "h-12")}
                />
                {errorText("subject")}
            </div>

            <div>
                <label htmlFor="contact-message" className="mb-2 block text-sm font-medium">
                    Message
                </label>
                <textarea
                    {...fieldProps("message")}
                    rows={6}
                    placeholder="Tell us what happened or what you need"
                    className={cn(fieldClass, "resize-y py-3 leading-6")}
                />
                {errorText("message")}
            </div>

            <button
                type="submit"
                className={cn(
                    "inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl px-6 sm:w-auto",
                    "bg-primary text-sm font-semibold text-primary-foreground",
                    "transition-all duration-200 hover:bg-primary/90",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                )}
            >
                Send message
                <Send className="size-4" />
            </button>

            <p role="status" className="text-sm leading-6 text-muted-foreground">
                {isOpened
                    ? `Your email app should open with the message ready. Press send there. If nothing opens, write to ${CONTACT_EMAIL}.`
                    : ""}
            </p>
        </form>
    );
}