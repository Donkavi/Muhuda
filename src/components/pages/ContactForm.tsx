"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { ErrorText, Field, inputClass } from "@/components/booking/Field";
import { Button } from "@/components/ui/Button";
import { contactSchema, type ContactInput } from "@/lib/bookings/schema";

export function ContactForm() {
  const [sent, setSent] = useState(false);
  const { register, handleSubmit, reset, setError, formState: { errors, isSubmitting } } = useForm<ContactInput>({ resolver: zodResolver(contactSchema), mode: "onTouched", defaultValues: { name: "", email: "", message: "", website: "" } });

  const submit = handleSubmit(async (data) => {
    try {
      const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      if (!res.ok) return setError("root", { message: (await res.json()).error });
      reset();
      setSent(true);
    } catch {
      setError("root", { message: "We couldn't reach the server. Check your connection and send again." });
    }
  });

  if (sent) {
    return (
      <div role="status" className="bg-sand p-8">
        <h2 className="title text-3xl text-ocean">Message sent</h2>
        <p className="mt-3 text-xl">Thank you. We&rsquo;ll reply to the email address you gave us.</p>
        <Button variant="ocean" className="mt-6" onClick={() => setSent(false)}>Send another message</Button>
      </div>
    );
  }
  return (
    <form noValidate onSubmit={submit} className="grid gap-6">
      <Field id="c-name" label="Your name" error={errors.name?.message}>{(a) => <input {...a} {...register("name")} autoComplete="name" className={inputClass} />}</Field>
      <Field id="c-email" label="Email" error={errors.email?.message}>{(a) => <input {...a} {...register("email")} type="email" autoComplete="email" className={inputClass} />}</Field>
      <Field id="c-message" label="Your message" error={errors.message?.message}>{(a) => <textarea {...a} {...register("message")} rows={6} className={inputClass} />}</Field>
      <div aria-hidden="true" className="absolute -left-[999rem]"><label>Website<input {...register("website")} tabIndex={-1} autoComplete="off" /></label></div>
      <ErrorText>{errors.root?.message}</ErrorText>
      <Button type="submit" disabled={isSubmitting} className="justify-self-start">{isSubmitting ? <><LoaderCircle className="size-5 animate-spin" aria-hidden />Sending</> : "Send message"}</Button>
    </form>
  );
}
