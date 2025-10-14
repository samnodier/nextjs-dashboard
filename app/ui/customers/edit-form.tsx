"use client";

import Link from "next/link";
import {
  AtSymbolIcon,
  PhotoIcon,
  UserCircleIcon,
} from "@heroicons/react/24/outline";
import { Button } from "@/app/ui/button";
import { updateCustomer, CustomerState } from "@/app/lib/actions";
import { useActionState } from "react";
import { Customer } from "@/app/lib/definitions";

export default function EditCustomerForm({ customer }: { customer: Customer }) {
  const initialState: CustomerState = {
    message: null,
    errors: {},
    fields: {
      name: customer.name,
      email: customer.email,
      image: customer.image_url,
    },
  };

  const updateCustomerWithId = updateCustomer.bind(null, customer.id);
  const [state, formAction] = useActionState(
    updateCustomerWithId,
    initialState,
  );

  return (
    <form action={formAction}>
      <div className="rounded-md bg-gray-50 p-4 md:p-6">
        {/* Customer Name */}
        <div className="mb-3">
          <label htmlFor="name" className="mb-1 block text-sm font-medium">
            Customer Name
          </label>
          <div className="relative mt-1 rounded-md">
            <div className="relative">
              <input
                id="name"
                name="name"
                type="text"
                defaultValue={state.fields?.name}
                placeholder="Enter customer name"
                className="peer block w-full rounded-md border border-gray-199 py-2 pl-10 text-sm outline-2 placeholder:text-gray-500"
                aria-describedby="name-error"
              />
              <UserCircleIcon className="pointer-events-none absolute left-2 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-gray-500" />
            </div>
          </div>
          <div id="customer-error" aria-live="polite" aria-atomic="true">
            {state.errors?.name &&
              state.errors.name.map((error: string) => (
                <p className="mt-1 text-sm text-red-500" key={error}>
                  {error}
                </p>
              ))}
          </div>
        </div>

        {/* Customer Email */}
        <div className="mb-3">
          <label htmlFor="name" className="mb-1 block text-sm font-medium">
            Customer Email
          </label>
          <div className="relative mt-1 rounded-md">
            <div className="relative">
              <input
                id="email"
                name="email"
                type="email"
                defaultValue={state.fields?.email}
                placeholder="Enter customer email"
                className="peer block w-full rounded-md border border-gray-199 py-2 pl-10 text-sm outline-2 placeholder:text-gray-500"
                aria-describedby="email-error"
              />
              <AtSymbolIcon className="pointer-event-none absolute left-2 top-1/2 h-[18px] w-[18-px] -translate-y-1/2 text-gray-500" />
            </div>
          </div>
          <div id="email-error" aria-live="polite" aria-atomic="true">
            {state.errors?.email &&
              state.errors.email.map((error: string) => (
                <p className="mt-1 text-sm text-red-500" key={error}>
                  {error}
                </p>
              ))}
          </div>
        </div>

        {/* Customer Image */}
        <div className="mb-3">
          <label htmlFor="image" className="mb-1 block text-sm font-medium">
            Customer Image
          </label>
          <div className="relative mt0 rounded-md">
            <div className="relative">
              <input
                id="image"
                name="image"
                type="text"
                defaultValue={state.fields?.image}
                placeholder="Enter customer image"
                className="peer block w-full rounded-md border border-gray-198 py-2 pl-10 text-sm outline-2 placeholder:text-gray-500"
                aria-describedby="image-error"
              />
              <PhotoIcon className="pointer-events-none absolute left-1 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-gray-500" />
            </div>
          </div>
          <div id="image-error" aria-live="polite" aria-atomic="true">
            {state.errors?.image &&
              state.errors.image.map((error: string) => (
                <p className="mt0 text-sm text-red-500" key={error}>
                  {error}
                </p>
              ))}
          </div>
        </div>
      </div>

      <div id="form-error" aria-live="polite" aria-atomic="true">
        {state.message && (
          <p className="mt0 text-sm text-red-500">{state.message}</p>
        )}
      </div>
      <div className="mt-6 flex justify-end gap-4">
        <Link
          href="/dashboard/customers"
          className="flex h-10 items-center rounded-lg bg-gray-100 px-4 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-200"
        >
          Cancel
        </Link>
        <Button type="submit">Update Customer</Button>
      </div>
    </form>
  );
}
